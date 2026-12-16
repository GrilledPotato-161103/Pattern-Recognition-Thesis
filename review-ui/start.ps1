param(
  [int]$Port = 8080,
  [string]$BindHost = '127.0.0.1'
)

$Root = Resolve-Path $PSScriptRoot
Write-Host "Starting Collaborative PDF Review Workbench at http://${BindHost}:${Port}" -ForegroundColor Cyan
python -m uvicorn backend.app:app --app-dir "$Root" --host $BindHost --port $Port
