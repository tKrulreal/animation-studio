"""Local provider boundary. No hosted APIs and no voice cloning.

The SDK does not forward codec_dir to its ONNX engine. During construction only,
inject the documented engine constructor with an explicit local codec directory.
No upstream file, shared cache ref, or model is modified.
"""
from __future__ import annotations
import hashlib
import json
import os
from pathlib import Path
from typing import Protocol

ROOT = Path(__file__).resolve().parents[1]
MODEL = Path('D:/ai-models/tts/vieneu-v3-turbo')
CODEC = Path('D:/ai-models/tts/moss-nano-onnx')


def configure_environment() -> None:
    if not Path('D:/').is_dir():
        raise RuntimeError('Không truy cập được D:; không tải model.')
    for key, value in {
        'HF_HOME': 'D:/ai-models/huggingface',
        'HF_HUB_CACHE': 'D:/ai-models/huggingface/hub',
        'TORCH_HOME': 'D:/ai-models/torch',
        'TEMP': str(ROOT / 'tools/tmp'), 'TMP': str(ROOT / 'tools/tmp'),
    }.items():
        os.environ[key] = value
        Path(value).mkdir(parents=True, exist_ok=True)
    os.environ['HF_HUB_OFFLINE'] = '1'
    os.environ['HF_HUB_DISABLE_TELEMETRY'] = '1'


class TTSProvider(Protocol):
    identity: str
    def synthesize(self, text: str, voice: str, target: Path) -> dict: ...


class VieNeuLocalProvider:
    identity = 'vieneu-3.9.2-onnx-fp32-local-v1'

    def __init__(self) -> None:
        configure_environment()
        import functools
        from unittest.mock import patch
        from vieneu import Vieneu
        from vieneu._v3_turbo_engine.onnx_runtime_lite import OnnxV3LiteEngine
        if not (MODEL / 'onnx_update/vieneu_backbone_shared.data').is_file():
            raise FileNotFoundError(f'Thiếu model local tại {MODEL}')
        if not (CODEC / 'moss_audio_tokenizer_decode_full.onnx').is_file():
            raise FileNotFoundError(f'Thiếu codec local tại {CODEC}')
        constructor = functools.partial(OnnxV3LiteEngine, codec_dir=str(CODEC))
        with patch('vieneu._v3_turbo_engine.onnx_runtime_lite.OnnxV3LiteEngine', constructor):
            self.tts = Vieneu(mode='v3turbo', backend='onnx', device='cpu',
                              backbone_repo=str(MODEL), onnx_dir=str(MODEL / 'onnx_update'), threads=6)

    def synthesize(self, text: str, voice: str, target: Path) -> dict:
        import time
        import numpy as np
        import soundfile as sf
        start = time.perf_counter()
        wav = np.asarray(self.tts.infer(text, voice=voice, seed=42), dtype=np.float32)
        if wav.size == 0 or not np.isfinite(wav).all():
            raise RuntimeError('TTS trả về audio rỗng hoặc không hữu hạn')
        # Remove only long exterior silence; retain 70 ms at the head and 120 ms tail.
        mono = wav if wav.ndim == 1 else wav.mean(axis=1)
        active = np.flatnonzero(np.abs(mono) > 0.007)
        if not active.size:
            raise RuntimeError('TTS chỉ tạo im lặng')
        sr = self.tts.sample_rate
        wav = wav[max(0, int(active[0]) - int(.07 * sr)):min(len(wav), int(active[-1]) + int(.12 * sr))]
        target.parent.mkdir(parents=True, exist_ok=True)
        sf.write(target, wav, sr, subtype='PCM_16')
        return {'sample_rate': sr, 'samples': len(wav), 'duration': len(wav) / sr,
                'generation_seconds': round(time.perf_counter() - start, 3),
                'voice': voice, 'provider': self.identity, 'peak': float(np.abs(wav).max())}


def cache_key(text: str, voice: str, identity: str) -> str:
    model_revision = json.loads((MODEL / 'download-inventory.json').read_text('utf-8'))['revision']
    codec_revision = json.loads((CODEC / 'download-inventory.json').read_text('utf-8'))['revision']
    payload = [text, voice, identity, model_revision, codec_revision, 42]
    return hashlib.sha256(json.dumps(payload, ensure_ascii=False).encode()).hexdigest()
