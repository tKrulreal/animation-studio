"""Three independent local audio layers. Only rights-declared imported music is read."""
from __future__ import annotations
import json
import subprocess
import sys
from pathlib import Path
import numpy as np
import soundfile as sf
from tts_provider import ROOT, configure_environment

def envelope(length, sr, fade_in, fade_out):
    gain=np.ones(length,dtype=np.float32)
    head=min(length,round(fade_in*sr));tail=min(length,round(fade_out*sr))
    if head:gain[:head]*=np.linspace(0,1,head)
    if tail:gain[-tail:]*=np.linspace(1,0,tail)
    return gain

def combine_layers(voice,sfx,music,sr,duck_enabled):
    if not all(np.isfinite(x).all() for x in (voice,sfx,music)):raise ValueError('Non-finite audio')
    # 20 ms energy windows; attack 30 ms, release 200 ms. Duck only the music bed.
    hop=max(1,sr//50);levels=[];state=1.
    for start in range(0,len(voice),hop):
        rms=float(np.sqrt(np.mean(voice[start:start+hop]**2)))
        target=.22 if duck_enabled and rms>.008 else 1.
        seconds=.03 if target<state else .2
        state=target+(state-target)*np.exp(-hop/(sr*seconds))
        levels.append(state)
    duck=np.interp(np.arange(len(voice)),np.arange(len(levels))*hop,levels).astype(np.float32)
    mix=voice+sfx+music*duck[:,None]
    peak=float(np.abs(mix).max(initial=0))
    if peak>.92:mix*=.92/peak
    return mix,duck

def decoded(file,sr=48000):
    raw=subprocess.check_output(['ffmpeg','-v','error','-nostdin','-protocol_whitelist','file,pipe','-format_whitelist','wav,mp3,mov,ogg','-i',str(file),'-f','f32le','-ar',str(sr),'-ac','2','-'])
    return np.frombuffer(raw,dtype=np.float32).reshape(-1,2).copy()

def build(episode_id):
    import re
    if not re.fullmatch(r'[a-zA-Z0-9_-]{1,90}',episode_id):raise ValueError('Invalid ID')
    configure_environment();folder=ROOT/'episodes'/episode_id
    timing=json.loads((folder/'timing.json').read_text('utf-8'))
    spec=json.loads((folder/'audio-plan.json').read_text('utf-8'));settings=spec['settings']
    sr=48000;n=round(timing['durationInFrames']/timing['fps']*sr)
    voice=np.zeros((n,2),dtype=np.float32);sfx=np.zeros_like(voice);music=np.zeros_like(voice)
    if settings['voice']['enabled']:
        v=decoded(folder/'narration.wav');voice[:min(n,len(v))]=v[:n]
    if settings['sfx']['enabled']:
        for cue in spec['cues']:
            source=(ROOT/'public'/cue['src']).resolve() if cue.get('src') else ROOT/'public/assets/sfx'/f'{cue["kind"]}.wav'
            if not any(source.is_relative_to(p.resolve()) for p in [ROOT/'public/assets/sfx',ROOT/'public/assets/imported']):raise ValueError('SFX outside library')
            if not source.is_file():raise FileNotFoundError(f'Missing original SFX: {source.name}')
            wave=decoded(source)*.22;start=round(cue['frame']/timing['fps']*sr);end=min(n,start+len(wave))
            sfx[start:end]+=wave[:end-start]
    if settings['music']['enabled']:
        relative=spec.get('musicPath')
        if not relative:raise ValueError('Missing rights-declared music asset')
        source=(ROOT/'public'/relative).resolve()
        if not source.is_relative_to((ROOT/'public/assets/imported').resolve()):raise ValueError('Music path outside imported library')
        wave=decoded(source)
        if not len(wave):raise ValueError('Empty music')
        if settings['music']['loop']:music=np.tile(wave,(int(np.ceil(n/len(wave))),1))[:n]
        else:music[:min(n,len(wave))]=wave[:n]
    for key,layer in [('voice',voice),('sfx',sfx),('music',music)]:
        cfg=settings[key];layer*=cfg['volume']*envelope(n,sr,cfg['fadeIn'],cfg['fadeOut'])[:,None]
    mix,duck=combine_layers(voice,sfx,music,sr,settings['music']['duck'])
    public=ROOT/'public/episodes'/episode_id;public.mkdir(parents=True,exist_ok=True)
    raw=folder/'mix-raw.wav';sf.write(raw,mix,sr,subtype='PCM_24')
    target=public/'mix.wav'
    # Measured static gain preserves intended relative layer volumes and avoids pumping.
    from master_media import measure
    levels=measure(raw);silent=float(np.abs(mix).max(initial=0))<1e-6
    gain=0. if silent else min(-17.-float(levels['input_i']),-2.-float(levels['input_tp']))
    subprocess.run(['ffmpeg','-v','error','-nostdin','-y','-i',str(raw),'-af',f'volume={gain}dB','-ar','48000','-c:a','pcm_s24le',str(target)],check=True)
    report={'layers':settings,'gain_db':gain,'source_loudness':levels,'silent':silent,'peak_before_master':float(np.abs(mix).max(initial=0)),'minimum_music_duck':float(duck.min(initial=1.)),'cues':spec['cues'],'normalization':'measured static gain targeting -17 LUFS, maximum -2 dBTP','rights':'Original local SFX; imported music rights stored in SQLite; no music generated or fetched'}
    (folder/'audio-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
    print(f'Audio mix ready: {episode_id}; gain {gain:.2f} dB',flush=True)
if __name__=='__main__':build(sys.argv[1])
