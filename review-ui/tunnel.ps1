<#
.SYNOPSIS
  Start the Collaborative PDF Review Workbench and expose it online via Cloudflare Quick Tunnel.

.EXAMPLE
  .\review-ui\tunnel.ps1
  .\review-ui\tunnel.ps1 -Port 8088
#>
param(
  [int]$Port = 8080,
  [string]$BindHost = '127.0.0.1'
)

$ErrorActionPreference = 'Stop'
$Root = Resolve-Path $PSScriptRoot

function Find-Cloudflared {
  $cmd = Get-Command cloudflared -ErrorAction SilentlyContinue
  if ($cmd) { return $cmd.Source }
  $candidates = @(
    'C:\Program Files (x86)\cloudflared\cloudflared.exe',
    'C:\Program Files\cloudflared\cloudflared.exe',
    "$env:LOCALAPPDATA\Microsoft\WinGet\Links\cloudflared.exe"
  )
  foreach ($c in $candidates) {
    if (Test-Path $c) { return $c }
  }
  throw 'cloudflared.exe not found. Install via: winget install Cloudflare.cloudflared'
}

$cfExe = Find-Cloudflared
$healthUrl = "http://${BindHost}:${Port}/api/health"

# Start review-ui server in background if not already healthy on target port
$serverProc = $null
$alreadyRunning = $false
try {
  $resp = Invoke-WebRequest -Uri $healthUrl -TimeoutSec 2 -UseBasicParsing
  if ($resp.StatusCode -eq 200 -and $resp.Content -match '"status":"ok"') {
    $alreadyRunning = $true
    Write-Host "Review UI server already running at http://${BindHost}:${Port}" -ForegroundColor Green
  }
} catch {}

if (-not $alreadyRunning) {
  Write-Host "Starting Review UI server on http://${BindHost}:${Port} ..." -ForegroundColor Cyan
  $serverProc = Start-Process -FilePath 'python' `
    -ArgumentList @('-m', 'uvicorn', 'backend.app:app', '--app-dir', "$Root", '--host', $BindHost, '--port', "$Port") `
    -PassThru -NoNewWindow

  $ready = $false
  for ($i = 0; $i -lt 30; $i++) {
    Start-Sleep -Milliseconds 500
    try {
      $resp = Invoke-WebRequest -Uri $healthUrl -TimeoutSec 2 -UseBasicParsing
      if ($resp.StatusCode -eq 200) { $ready = $true; break }
    } catch {}
  }
  if (-not $ready) {
    if ($serverProc -and -not $serverProc.HasExited) { Stop-Process -Id $serverProc.Id -Force }
    throw "Review UI server failed to start on port $Port."
  }
  Write-Host "Review UI server is ready at http://${BindHost}:${Port}" -ForegroundColor Green
}

Write-Host "Opening Cloudflare Quick Tunnel to http://${BindHost}:${Port} ..." -ForegroundColor Cyan
Write-Host "Press Ctrl+C to stop the tunnel." -ForegroundColor DarkGray
try {
  & $cfExe tunnel --url "http://${BindHost}:${Port}"
} finally {
  if ($serverProc -and -not $serverProc.HasExited) {
    Write-Host "Stopping background Review UI server (PID $($serverProc.Id))..." -ForegroundColor Yellow
    Stop-Process -Id $serverProc.Id -Force
  }
}
