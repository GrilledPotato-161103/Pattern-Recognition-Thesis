<#
.SYNOPSIS
  Build, watch, lint, or clean the collaborative LaTeX report or Beamer presentation.

.DESCRIPTION
  Executes latexmk with config/latexmkrc from the repository root so all
  intermediate compilation files go to temp/ and the final PDF goes to pdf/.

.EXAMPLE
  .\config\build.ps1
  .\config\build.ps1 -Target presentation
  .\config\build.ps1 -Target all
  .\config\build.ps1 -Engine xelatex
  .\config\build.ps1 -Target presentation -Watch
  .\config\build.ps1 -Clean
  .\config\build.ps1 -Clean -All
  .\config\build.ps1 -Target all -Lint
#>
[CmdletBinding()]
param(
  [ValidateSet('report', 'presentation', 'all')]
  [string]$Target = 'report',

  [ValidateSet('pdflatex', 'xelatex', 'lualatex')]
  [string]$Engine = 'pdflatex',

  [string]$JobName = '',

  [switch]$Watch,
  [switch]$Clean,
  [switch]$All,
  [switch]$Lint
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$RepoRoot  = Resolve-Path (Join-Path $PSScriptRoot '..')
$LatexmkRc = Join-Path $RepoRoot 'config/latexmkrc'
$ChktexRc  = Join-Path $RepoRoot 'config/chktexrc'

$Targets = @()
if ($Target -eq 'all') {
  $Targets = @(
    @{ Name = 'report';       Entry = 'src/main.tex';          Job = 'report';       LintDir = 'src' },
    @{ Name = 'presentation'; Entry = 'presentation/main.tex'; Job = 'presentation'; LintDir = 'presentation' }
  )
} elseif ($Target -eq 'presentation') {
  $job = if ($JobName) { $JobName } else { 'presentation' }
  $Targets = @(
    @{ Name = 'presentation'; Entry = 'presentation/main.tex'; Job = $job; LintDir = 'presentation' }
  )
} else {
  $job = if ($JobName) { $JobName } else { 'report' }
  $Targets = @(
    @{ Name = 'report'; Entry = 'src/main.tex'; Job = $job; LintDir = 'src' }
  )
}

Push-Location $RepoRoot
try {
  if ($Lint) {
    $chktex = Get-Command chktex -ErrorAction SilentlyContinue
    if (-not $chktex) {
      Write-Warning 'chktex was not found on PATH. Install TeX Live chktex to run linting.'
      exit 1
    }
    $texFiles = @()
    foreach ($t in $Targets) {
      if (Test-Path $t.LintDir) {
        $texFiles += Get-ChildItem -Path $t.LintDir -Filter '*.tex' -Recurse | ForEach-Object { $_.FullName }
      }
    }
    Write-Host "Running ChkTeX on $($texFiles.Count) .tex files ($Target)..." -ForegroundColor Cyan
    & chktex -l $ChktexRc -I0 -q $texFiles
    exit $LASTEXITCODE
  }

  $env:LATEX_ENGINE = $Engine

  if ($Clean) {
    $cleanFlag = if ($All) { '-C' } else { '-c' }
    Write-Host "Cleaning build artifacts ($cleanFlag) for target '$Target'..." -ForegroundColor Cyan
    foreach ($t in $Targets) {
      if (Test-Path $t.Entry) {
        & latexmk -r $LatexmkRc "-jobname=$($t.Job)" $cleanFlag $t.Entry
      }
    }
    Get-ChildItem -Path 'temp' -Force -ErrorAction SilentlyContinue |
      Where-Object { $_.Name -ne '.gitkeep' } |
      Remove-Item -Force -Recurse
    if ($All) {
      Get-ChildItem -Path 'pdf' -Force -ErrorAction SilentlyContinue |
        Where-Object { $_.Name -ne '.gitkeep' } |
        Remove-Item -Force -Recurse
    }
    Write-Host 'Clean complete.' -ForegroundColor Green
    exit 0
  }

  if ($Watch -and $Target -eq 'all') {
    Write-Error 'Cannot use -Watch with -Target all. Specify -Target report or -Target presentation.'
    exit 1
  }

  foreach ($t in $Targets) {
    $argsList = @('-r', $LatexmkRc, "-jobname=$($t.Job)")
    if ($Watch) {
      $argsList += '-pvc'
      Write-Host "Starting continuous watch build ($Engine) -> pdf/$($t.Job).pdf ..." -ForegroundColor Cyan
    } else {
      Write-Host "Building $($t.Name) ($Engine) -> pdf/$($t.Job).pdf (aux in temp/) ..." -ForegroundColor Cyan
    }
    $argsList += $t.Entry

    & latexmk @argsList
    $exitCode = $LASTEXITCODE

    if ($exitCode -ne 0) {
      Write-Error "LaTeX build for '$($t.Name)' failed with exit code $exitCode. Inspect temp/$($t.Job).log for details."
      exit $exitCode
    }

    if (-not $Watch) {
      $pdfPath = Join-Path $RepoRoot "pdf/$($t.Job).pdf"
      if (Test-Path $pdfPath) {
        $sizeKB = [math]::Round((Get-Item $pdfPath).Length / 1KB, 1)
        Write-Host "Build succeeded: pdf/$($t.Job).pdf ($sizeKB KB)" -ForegroundColor Green
      } else {
        Write-Error "Build exited 0 but expected PDF was not found at $pdfPath."
        exit 1
      }
    }
  }
}
finally {
  Pop-Location
}
