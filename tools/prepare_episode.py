"""Synthesize separately authored caption units; derive every scene from real WAV lengths."""
from __future__ import annotations
import argparse
import json
import math
import shutil
from pathlib import Path
from tts_provider import ROOT, VieNeuLocalProvider, cache_key, configure_environment


def write_json(path: Path, value) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')


def srt_stamp(seconds: float) -> str:
    ms = round(seconds * 1000)
    return f'{ms // 3600000:02}:{ms // 60000 % 60:02}:{ms // 1000 % 60:02},{ms % 1000:03}'


def prepare(episode_id: str) -> None:
    import numpy as np
    import soundfile as sf
    configure_environment()
    folder = ROOT / 'episodes' / episode_id
    data = json.loads((folder / 'episode.json').read_text('utf-8'))
    fps = data['fps']
    cache = ROOT / 'tools/cache/tts'
    cache.mkdir(parents=True, exist_ok=True)
    public = ROOT / 'public/episodes' / episode_id
    audio_dir = public / 'audio'
    audio_dir.mkdir(parents=True, exist_ok=True)
    provider = None
    current_frame = 0
    captions = []
    segments = []
    mixed = []
    sr = 48000
    for scene in data['scenes']:
        start_frame = current_frame
        for i, line in enumerate(scene['lines']):
            voice = data['voices'][line['speaker']]
            key = cache_key(line['text'], voice, VieNeuLocalProvider.identity)
            wav_path, meta_path = cache / f'{key}.wav', cache / f'{key}.json'
            if not wav_path.exists() or not meta_path.exists():
                if provider is None:
                    provider = VieNeuLocalProvider()
                print(f'TTS {scene["scene_id"]}.{i + 1}: {line["text"]}', flush=True)
                meta = provider.synthesize(line['text'], voice, wav_path)
                write_json(meta_path, meta)
            meta = json.loads(meta_path.read_text('utf-8'))
            wav, actual_sr = sf.read(wav_path, dtype='float32')
            if actual_sr != sr:
                raise ValueError('Expected 48kHz local voice')
            if wav.ndim > 1:
                wav = wav.mean(axis=1)
            duration_frames = math.ceil(len(wav) / sr * fps)
            gap_frames = round((.20 if i < len(scene['lines']) - 1 else scene.get('hold', .50)) * fps)
            destination = audio_dir / f'{scene["scene_id"]}-{i + 1}.wav'
            shutil.copyfile(wav_path, destination)
            # All timings are sentence units, measured from each separately generated WAV.
            caption = {'text': line['text'], 'startMs': current_frame / fps * 1000,
                       'endMs': (current_frame / fps + len(wav) / sr) * 1000,
                       'timestampMs': None, 'confidence': None}
            captions.append(caption)
            hop = sr // fps
            env = [float(np.sqrt(np.mean(wav[j:j + hop] ** 2))) for j in range(0, len(wav), hop)]
            segments.append({'scene_id': scene['scene_id'], 'speaker': line['speaker'],
                             'from': current_frame, 'durationInFrames': duration_frames,
                             'src': f'episodes/{episode_id}/audio/{destination.name}',
                             'caption': caption, 'envelope': env, 'cache_key': key, **meta})
            pad_samples = round((duration_frames + gap_frames) / fps * sr) - len(wav)
            mixed.extend([wav, np.zeros(pad_samples, dtype='float32')])
            current_frame += duration_frames + gap_frames
        scene['from'] = start_frame
        scene['durationInFrames'] = current_frame - start_frame
        scene['duration'] = scene['durationInFrames'] / fps
    data.update({'durationInFrames': current_frame, 'duration': current_frame / fps,
                 'timing_source': 'measured-per-caption-unit-wav', 'captions': captions, 'segments': segments})
    write_json(folder / 'timing.json', data)
    write_json(public / 'timing.json', data)
    sf.write(folder / 'narration.wav', np.concatenate(mixed), sr, subtype='PCM_16')
    (folder / 'captions.srt').write_text('\n\n'.join(
        f'{i + 1}\n{srt_stamp(c["startMs"] / 1000)} --> {srt_stamp(c["endMs"] / 1000)}\n{c["text"]}'
        for i, c in enumerate(captions)) + '\n', encoding='utf-8')
    print(f'{episode_id}: {current_frame / fps:.2f}s / {current_frame} frames; {len(captions)} câu.', flush=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('episode')
    episode_id = parser.parse_args().episode
    import re
    if not re.fullmatch(r'[a-zA-Z0-9_-]{1,90}', episode_id):
        parser.error('Invalid episode ID')
    prepare(episode_id)
