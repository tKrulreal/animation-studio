param([ValidateSet('board','animatic','preview','final')][string]$Mode='animatic')
. "$PSScriptRoot\Environment.ps1"
$StudioLog = Join-Path $StudioRoot "output\ep001\$Mode.log"
$StudioErrorLog = Join-Path $StudioRoot "output\ep001\$Mode-error.log"
New-Item -ItemType Directory -Force -Path (Split-Path -Parent $StudioLog) | Out-Null
$StudioStart = Get-Date
$StudioRender = Start-Process -FilePath (Get-Command node).Source -ArgumentList @('tools/render.mjs',$Mode) -WorkingDirectory $StudioRoot -WindowStyle Hidden -RedirectStandardOutput $StudioLog -RedirectStandardError $StudioErrorLog -PassThru
$StudioPeakRss = 0L
$StudioPeakPrivate = 0L
$StudioSamples = 0
while (-not $StudioRender.HasExited) {
  $StudioProcesses = @(Get-CimInstance Win32_Process -ErrorAction SilentlyContinue)
  $StudioTree = [System.Collections.Generic.HashSet[int]]::new()
  [void]$StudioTree.Add($StudioRender.Id)
  do {
    $StudioAdded = $false
    foreach ($StudioChild in $StudioProcesses) {
      if ($StudioTree.Contains([int]$StudioChild.ParentProcessId)) {
        if ($StudioTree.Add([int]$StudioChild.ProcessId)) { $StudioAdded = $true }
      }
    }
  } while ($StudioAdded)
  $StudioActive = @(Get-Process -Id @($StudioTree) -ErrorAction SilentlyContinue)
  $StudioRss = ($StudioActive | Measure-Object WorkingSet64 -Sum).Sum
  $StudioPrivate = ($StudioActive | Measure-Object PrivateMemorySize64 -Sum).Sum
  $StudioPeakRss = [math]::Max($StudioPeakRss,[long]$StudioRss)
  $StudioPeakPrivate = [math]::Max($StudioPeakPrivate,[long]$StudioPrivate)
  $StudioSamples++
  Start-Sleep -Seconds 1
  $StudioRender.Refresh()
}
$StudioRender.WaitForExit()
$StudioMetrics = @{
  mode=$Mode; elapsed_seconds=[math]::Round(((Get-Date)-$StudioStart).TotalSeconds,2)
  peak_process_tree_working_set_bytes=$StudioPeakRss; peak_process_tree_private_bytes=$StudioPeakPrivate
  samples=$StudioSamples; sample_interval='approximately 1–2 seconds'
  measurement='Only this render process and descendants. Working sets can count shared pages more than once. GPU usage not measured.'
}
$StudioMetrics | ConvertTo-Json | Set-Content -Encoding utf8 "output\ep001\$Mode-resources.json"
Get-Content -LiteralPath $StudioLog
if ($StudioRender.ExitCode -ne 0) {
  Get-Content -LiteralPath $StudioErrorLog
  throw "Render $Mode thất bại: exit $($StudioRender.ExitCode)."
}
if ($Mode -eq 'board') {
  & .venv\Scripts\python.exe tools/make_board.py
  if ($LASTEXITCODE -ne 0) { throw 'Tạo contact sheet thất bại.' }
}
