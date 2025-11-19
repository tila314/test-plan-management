Param(
    [switch]$SkipInstall
)

$ErrorActionPreference = 'Stop'

$backendPath = Join-Path $PSScriptRoot 'backend'
Set-Location -LiteralPath $backendPath

if (-not (Test-Path -Path 'venv\Scripts\python.exe')) {
    Write-Host 'Creating virtual environment...' -ForegroundColor Cyan
    python -m venv venv
}

$activateScript = Join-Path $backendPath 'venv\Scripts\Activate.ps1'
if (-not (Test-Path -Path $activateScript)) {
    throw "Could not find virtual environment activation script at $activateScript"
}

. $activateScript

if (-not (Test-Path -Path '.env')) {
    Write-Warning 'No .env file found. Create one with OPENAI_API_KEY=your_key'
}

if (-not $SkipInstall) {
    Write-Host 'Installing dependencies...' -ForegroundColor Cyan
    pip install -q -r requirements.txt
} else {
    Write-Host 'Skipping dependency installation (per --SkipInstall).' -ForegroundColor Yellow
}

Write-Host 'Starting backend server on http://localhost:8000' -ForegroundColor Green
uvicorn app.main:app --reload --port 8000

