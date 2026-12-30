. "$PSScriptRoot\Environment.ps1"
& .venv\Scripts\python.exe tools/add_sound_effects.py
if ($LASTEXITCODE -ne 0) { throw 'Không tạo được bản sound effect.' }
