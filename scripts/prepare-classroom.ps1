# Run once with network access before the classroom presentation.
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$backend = Join-Path $root "backend"
$frontend = Join-Path $root "frontend"
if (-not (Test-Path (Join-Path $frontend "package-lock.json") -PathType Leaf)) {
    throw "Missing frontend/package-lock.json. Restore the complete checkout before preparing the classroom."
}
$python = Join-Path $backend ".venv\Scripts\python.exe"
if (-not (Test-Path $python)) {
    & py -3 -m venv (Join-Path $backend ".venv")
    if ($LASTEXITCODE -ne 0) { throw "Python environment creation failed." }
}
Push-Location $backend
try {
    & $python -m pip install -e "."
    if ($LASTEXITCODE -ne 0) { throw "Python preparation failed." }
} finally { Pop-Location }
Push-Location $frontend
try {
    & npm ci
    if ($LASTEXITCODE -ne 0) { throw "Frontend preparation failed." }
    & npm run build
    if ($LASTEXITCODE -ne 0) { throw "Frontend build failed." }
} finally { Pop-Location }
Write-Host "Prepared. Run scripts/start-classroom.ps1 offline." -ForegroundColor Green
