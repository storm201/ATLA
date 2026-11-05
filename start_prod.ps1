# Production launcher for ATLA Backend (PowerShell)
$ErrorActionPreference = "Stop"

$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location "$Root\backend"

Write-Host "▶ Starting production WSGI server (Waitress) on :5001..."
$env:FLASK_ENV = "production"
$env:CORS_ORIGIN = "http://localhost:5173,https://atla.yourdomain.com"

if (Test-Path "$Root\backend\.venv\Scripts\waitress-serve.exe") {
    & "$Root\backend\.venv\Scripts\waitress-serve.exe" --port=5001 --host=0.0.0.0 app:app
} else {
    waitress-serve --port=5001 --host=0.0.0.0 app:app
}
