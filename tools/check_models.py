"""Read-only inventory validation. Never downloads, rewrites or migrates shared models."""
import hashlib
import json
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
records=json.loads((ROOT/'docs/provenance.json').read_text('utf-8'))['models']
folders={'vieneu':Path('D:/ai-models/tts/vieneu-v3-turbo'),'codec':Path('D:/ai-models/tts/moss-nano-onnx')}
checked=0
for name,inventory in records.items():
    for record in inventory['files']:
        file=folders[name]/record['file']
        if not file.is_file():
            raise SystemExit(f'Thiếu model {file}. Khôi phục từ {inventory["repo_id"]}@{inventory["revision"]} vào D:\\ai-models trước khi tiếp tục.')
        digest=hashlib.file_digest(file.open('rb'),'sha256').hexdigest()
        if file.stat().st_size!=record['bytes'] or digest!=record['sha256']:
            raise SystemExit(f'Model không khớp inventory: {file}; không ghi đè file dùng chung.')
        checked+=1
print(json.dumps({'ok':True,'checked_files':checked,'downloaded_bytes':0,'model_root':'D:/ai-models'}))
