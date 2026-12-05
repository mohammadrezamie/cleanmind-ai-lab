param(
    [switch]$SkipBrowser
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$backendPath = Join-Path $root "backend"
$frontendPath = Join-Path $root "frontend"
$venvPython = Join-Path $backendPath ".venv\Scripts\python.exe"

Write-Host ""
Write-Host "  CLEANMIND AI LAB" -ForegroundColor Cyan
Write-Host "  Local Python + 3D web simulator launcher" -ForegroundColor DarkGray
Write-Host ""

if (-not (Get-Command py -ErrorAction SilentlyContinue)) {
    throw "Python Launcher (py) was not found. Install Python 3.11 or newer."
}

$pythonCheck = & py -3 -c "import sys; print('ok' if sys.version_info >= (3, 11) else 'old')"
if ($LASTEXITCODE -ne 0 -or $pythonCheck -ne "ok") {
    throw "Python 3.11 or newer is required."
}

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    throw "Node.js was not found. Install Node.js 22.12 or newer."
}

$nodeParts = ((& node --version).Trim().TrimStart("v")).Split(".")
$nodeMajor = [int]$nodeParts[0]
$nodeMinor = [int]$nodeParts[1]
if ($nodeMajor -lt 22 -or ($nodeMajor -eq 22 -and $nodeMinor -lt 12)) {
    throw "Node.js 22.12 or newer is required. Detected $(& node --version)."
}

if (Test-NetConnection 127.0.0.1 -Port 8000 -InformationLevel Quiet) {
    throw "Port 8000 is already in use. Stop the existing service before launching CleanMind."
}
if (Test-NetConnection 127.0.0.1 -Port 5173 -InformationLevel Quiet) {
    throw "Port 5173 is already in use. Stop the existing frontend before launching CleanMind."
}

if (-not (Test-Path $venvPython)) {
    Write-Host "[1/4] Creating Python environment..." -ForegroundColor Cyan
    Push-Location $backendPath
    try {
        & py -3 -m venv .venv
        if ($LASTEXITCODE -ne 0) { throw "Could not create the Python virtual environment." }
    }
    finally {
        Pop-Location
    }
}

Write-Host "[2/4] Checking Python dependencies..." -ForegroundColor Cyan
Push-Location $backendPath
try {
    & $venvPython -m pip install -e ".[dev]"
    if ($LASTEXITCODE -ne 0) { throw "Python dependency installation failed." }
}
finally {
    Pop-Location
}

if (-not (Test-Path (Join-Path $frontendPath "node_modules"))) {
    Write-Host "[3/4] Installing frontend dependencies (first launch only)..." -ForegroundColor Cyan
    Push-Location $frontendPath
    try {
        npm install
        if ($LASTEXITCODE -ne 0) { throw "Frontend dependency installation failed." }
    }
    finally {
        Pop-Location
    }
}
else {
    Write-Host "[3/4] Frontend dependencies already installed." -ForegroundColor DarkGray
}

Write-Host "[4/4] Starting local services..." -ForegroundColor Cyan
$backendProcess = Start-Process -FilePath $venvPython -ArgumentList @("-m", "uvicorn", "cleanmind.api:app", "--host", "127.0.0.1", "--port", "8000") -WorkingDirectory $backendPath -PassThru
$frontendProcess = Start-Process -FilePath $env:ComSpec -ArgumentList @("/k", "npm run dev") -WorkingDirectory $frontendPath -PassThru

$apiReady = $false
$deadline = (Get-Date).AddSeconds(40)
while ((Get-Date) -lt $deadline) {
    try {
        $health = Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/health" -TimeoutSec 2
        if ($health.status -eq "ok") {
            $apiReady = $true
            break
        }
    }
    catch {
        Start-Sleep -Milliseconds 500
    }
}
if (-not $apiReady) {
    Stop-Process -Id $backendProcess.Id -Force -ErrorAction SilentlyContinue
    Stop-Process -Id $frontendProcess.Id -Force -ErrorAction SilentlyContinue
    throw "The Python API did not become ready. Check the backend console."
}

$webReady = $false
$deadline = (Get-Date).AddSeconds(40)
while ((Get-Date) -lt $deadline) {
    try {
        $null = Invoke-WebRequest -Uri "http://127.0.0.1:5173" -TimeoutSec 2 -UseBasicParsing
        $webReady = $true
        break
    }
    catch {
        Start-Sleep -Milliseconds 500
    }
}
if (-not $webReady) {
    Stop-Process -Id $backendProcess.Id -Force -ErrorAction SilentlyContinue
    Stop-Process -Id $frontendProcess.Id -Force -ErrorAction SilentlyContinue
    throw "The frontend did not become ready. Check the frontend console."
}

Write-Host ""
Write-Host "CleanMind AI Lab is ready." -ForegroundColor Green
Write-Host "Presentation: http://127.0.0.1:5173" -ForegroundColor White
Write-Host "Python API:  http://127.0.0.1:8000/docs" -ForegroundColor DarkGray
Write-Host "Close the two service windows to stop the local servers." -ForegroundColor DarkGray
Write-Host ""

if (-not $SkipBrowser) {
    Start-Process "http://127.0.0.1:5173"
}
