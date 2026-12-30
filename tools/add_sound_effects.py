"""Original non-musical SFX, frame-cued to the existing animation; copy picture unchanged."""
from __future__ import annotations
import hashlib
import importlib.util
import json
import math
import subprocess
from pathlib import Path

import numpy as np
import soundfile as sf

from master_media import measure

ROOT = Path(__file__).resolve().parents[1]
DSP_PATH = ROOT / '.agents/skills/animated-video/templates/remotion-film/audio/dsp.py'
spec = importlib.util.spec_from_file_location('cstack_dsp', DSP_PATH)
dsp = importlib.util.module_from_spec(spec)
spec.loader.exec_module(dsp)
SR = dsp.SR


def effect(kind: str) -> np.ndarray:
    """Aperiodic/noise-based effects. No tunes, chords, music samples or voice generation."""
    durations = {'wood-tap':.13,'bread-rustle':.46,'air-swish':.40,'scale-creak':.43,
                 'soft-drop':.20,'air-pop':.12,'table-slide':.58}
    t = dsp.secs(durations[kind])
    seed = int.from_bytes(hashlib.sha256(kind.encode()).digest()[:4], 'little')
    noise = dsp.noise(len(t), seed)
    if kind == 'wood-tap':
        y = dsp.bp(noise,180,1900) * np.exp(-t/0.022)
        y += .17*dsp.bp(noise,2300,5600)*np.exp(-t/.004)
    elif kind == 'bread-rustle':
        rng = np.random.default_rng(seed+1)
        grains = np.zeros_like(t)
        for centre in rng.uniform(.025, t[-1]-.03, 19):
            grains += rng.uniform(.2,1)*np.exp(-((t-centre)/rng.uniform(.002,.012))**2)
        y = dsp.bp(noise,650,7500) * grains * np.sin(np.pi*t/t[-1])
    elif kind == 'air-swish':
        y = dsp.bp(noise,350,4000) * np.sin(np.pi*t/t[-1])**2
    elif kind == 'scale-creak':
        slow = dsp.lp(np.abs(dsp.noise(len(t),seed+2)),90)
        y = dsp.bp(noise,300,2100)*slow*(.35+.65*np.sin(2*np.pi*13*t)**8)
        y *= np.sin(np.pi*t/t[-1])**1.5
    elif kind == 'soft-drop':
        y = dsp.lp(noise,620)*np.exp(-t/.035)
        y += .12*dsp.bp(noise,1500,5000)*np.exp(-t/.012)
    elif kind == 'air-pop':
        y = dsp.bp(noise,450,2800)*np.exp(-t/.014)
    else:
        y = dsp.bp(noise,350,3500)*np.sin(np.pi*t/t[-1])**1.6
        y *= .4+.6*dsp.lp(np.abs(dsp.noise(len(t),seed+3)),130)
    y = dsp.fade(y,.002,.025)
    peak = float(np.abs(y).max())
    return y/max(peak,1e-8)


def picture_hash(video: Path) -> str:
    return subprocess.check_output(['ffmpeg','-v','error','-nostdin','-i',str(video),
        '-map','0:v:0','-c','copy','-f','hash','-hash','sha256','-'],text=True).strip()


def build() -> None:
    out = ROOT/'output/ep001'
    folder = ROOT/'episodes/ep001'
    timing = json.loads((folder/'timing.json').read_text('utf-8'))
    design = json.loads((folder/'sound-design.json').read_text('utf-8'))
    voice,sr = sf.read(folder/'narration.wav',dtype='float32')
    assert sr == SR and voice.ndim == 1
    stereo_voice = np.repeat(voice[:,None],2,axis=1)
    sfx = np.zeros_like(stereo_voice)
    assets = ROOT/'public/assets/sfx'
    assets.mkdir(parents=True,exist_ok=True)
    sounds = {kind:effect(kind) for kind in sorted({e['kind'] for e in design['events']})}
    # Store reusable effects at a fixed peak. Per-event mix gain remains in the cue sheet.
    for kind,wave in sounds.items():
        sf.write(assets/f'{kind}.wav',wave*.5,SR,subtype='PCM_16')
        sounds[kind] = sf.read(assets/f'{kind}.wav',dtype='float32')[0]*2
    events = []
    for event in design['events']:
        scene = next(s for s in timing['scenes'] if s['scene_id']==event['scene_id'])
        lines = [s for s in timing['segments'] if s['scene_id']==event['scene_id']]
        anchor = scene['from']+scene['durationInFrames'] if event.get('anchor')=='scene_end' else lines[event['line_index']]['from']
        frame = anchor+event['offset_frames']
        assert scene['from']<=frame<scene['from']+scene['durationInFrames'], 'SFX cue left its scene'
        wave = sounds[event['kind']]
        index = round(frame/timing['fps']*SR)
        assert 0 <= index < len(voice)
        local_voice = voice[index:min(len(voice),index+len(wave))]
        under_speech = float(np.sqrt(np.mean(local_voice**2)))>.018
        duck_db = -5 if under_speech else 0
        gain = dsp.db(event['peak_dbfs']+duck_db)
        pan = event['pan']
        # Centre maintains equal amplitude in both channels; modest pan avoids distraction.
        sound = np.stack([wave*math.sqrt(1-max(0,pan)),wave*math.sqrt(1+min(0,pan))],axis=1)*gain
        dsp.put(sfx,sound,index/SR)
        events.append({**event,'frame':frame,'seconds':frame/timing['fps'],
                       'duration_seconds':len(wave)/SR,'speech_duck_db':duck_db,
                       'source':f'public/assets/sfx/{event["kind"]}.wav'})
    mix = stereo_voice+sfx
    assert np.isfinite(mix).all() and np.max(np.abs(mix))<1
    mixed_wav = out/'mix-sfx-v2.wav'
    stem = out/'sfx-stem-v2.wav'
    sf.write(mixed_wav,mix,SR,subtype='PCM_24')
    sf.write(stem,sfx,SR,subtype='PCM_24')
    source_levels = measure(mixed_wav)
    gain_db = min(-17.5-float(source_levels['input_i']),-2-float(source_levels['input_tp']))
    original = out/'final.mp4'
    target = out/'final-sfx-v2.mp4'
    subprocess.run(['ffmpeg','-v','error','-nostdin','-y','-i',str(original),'-i',str(mixed_wav),
                    '-map','0:v:0','-map','1:a:0','-c:v','copy','-af',f'volume={gain_db:.4f}dB',
                    '-c:a','aac','-b:a','192k','-ar',str(SR),'-movflags','+faststart',str(target)],check=True)
    final_levels = measure(target)
    assert float(final_levels['input_tp'])<=-1.5, 'True peak exceeds delivery ceiling'
    assert -20<=float(final_levels['input_i'])<=-15, 'Unexpected loudness'
    original_hash = picture_hash(original)
    output_hash = picture_hash(target)
    assert original_hash==output_hash, 'Picture changed during audio update'
    active = np.abs(voice)>.015
    voice_band = dsp.bp(stereo_voice,1000,4000)
    sfx_band = dsp.bp(sfx,1000,4000)
    ratio = 10*np.log10((np.mean(voice_band[active]**2)+1e-12)/(np.mean(sfx_band[active]**2)+1e-12))
    report = {'version':'sfx-v2','music':None,'effects':events,'sample_rate':SR,
              'samples':len(voice),'duration_seconds':len(voice)/SR,'master_gain_db':gain_db,
              'levels':final_levels,'voice_to_sfx_db_1_4khz_during_speech':float(ratio),
              'picture_stream_hash':output_hash,'picture_unchanged':True,
              'source_ownership':'Original procedural non-musical SFX; CStack DSP MIT attribution preserved.',
              'review':'Timing, audio levels, voice/SFX band ratio and unchanged picture measured; listening review requested from user.'}
    (out/'sfx-v2-qa.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
    (folder/'sound-cues.json').write_text(json.dumps(events,ensure_ascii=False,indent=2),encoding='utf-8')
    subprocess.run(['ffmpeg','-v','error','-nostdin','-y','-i',str(target),'-vf','scale=540:960:flags=lanczos',
                    '-c:v','libx264','-crf','23','-preset','fast','-c:a','copy','-movflags','+faststart',
                    str(out/'preview-sfx-v2.mp4')],check=True)
    print(json.dumps({'video':str(target),'effects':len(events),'music':False,
                      'lufs':final_levels['input_i'],'true_peak':final_levels['input_tp'],
                      'voice_to_sfx_db':round(float(ratio),1),'picture_unchanged':True},ensure_ascii=False,indent=2))


if __name__=='__main__':
    build()
