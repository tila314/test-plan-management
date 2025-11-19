$ErrorActionPreference = 'Stop'

$frontendPath = Join-Path $PSScriptRoot 'frontend'
Set-Location -LiteralPath $frontendPath

if (-not (Test-Path -Path 'node_modules')) {
    Write-Host 'Installing dependencies...' -ForegroundColor Cyan
    npm install
}

Write-Host 'Starting frontend server on http://localhost:3000' -ForegroundColor Green
npm run dev

