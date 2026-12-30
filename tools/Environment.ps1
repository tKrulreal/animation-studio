$ErrorActionPreference = 'Stop'
$StudioRoot = Split-Path -Parent $PSScriptRoot
if (-not (Test-Path -LiteralPath 'D:\')) { throw 'Không truy cập được ổ D. Dừng trước khi tải hoặc render.' }
$env:HF_HOME = 'D:\ai-models\huggingface'
$env:HF_HUB_CACHE = 'D:\ai-models\huggingface\hub'
$env:TORCH_HOME = 'D:\ai-models\torch'
$env:UV_CACHE_DIR = Join-Path $StudioRoot 'tools\cache\uv'
$env:npm_config_cache = Join-Path $StudioRoot 'tools\cache\npm'
$env:TEMP = Join-Path $StudioRoot 'tools\tmp'
$env:TMP = $env:TEMP
$env:PYTHONUTF8 = '1'
$env:PYTHONIOENCODING = 'utf-8'
foreach ($StudioDir in $env:HF_HOME,$env:HF_HUB_CACHE,$env:TORCH_HOME,$env:UV_CACHE_DIR,$env:npm_config_cache,$env:TEMP) {
  New-Item -ItemType Directory -Force -Path $StudioDir | Out-Null
}
Set-Location -LiteralPath $StudioRoot
