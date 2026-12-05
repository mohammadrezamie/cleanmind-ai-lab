param([switch]$SkipBrowser, [ValidateRange(1024,65535)][int]$Port = 8000)
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$python = Join-Path $root "backend\.venv\Scripts\python.exe"
$dist = Join-Path $root "frontend\dist"
if (-not (Test-Path $python) -or -not (Test-Path (Join-Path $dist "index.html")) -or -not (Test-Path (Join-Path $dist "assets"))) {
    throw "Classroom build is not prepared. Run scripts/prepare-classroom.ps1 while online."
}
& $python -c "import cleanmind.classroom, uvicorn"
if ($LASTEXITCODE -ne 0) { throw "Python environment is incomplete. Prepare while online." }
if (Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue) {
    throw "Port $Port is already in use. Choose another port or stop the existing service."
}
$url = "http://127.0.0.1:$Port"
$process = Start-Process -FilePath $python -ArgumentList @("-m","cleanmind.classroom","--dist",('"' + $dist + '"'),"--port",$Port) -PassThru
try {
    $ready = $false
    $deadline = (Get-Date).AddSeconds(30)
    while ((Get-Date) -lt $deadline) {
        if ($process.HasExited) { throw "Classroom server exited. Review its console." }
        try {
            $health = Invoke-RestMethod "$url/api/health" -TimeoutSec 2
            $page = Invoke-WebRequest "$url/" -UseBasicParsing -TimeoutSec 2
            if ($health.status -eq "ok" -and $page.StatusCode -eq 200) { $ready = $true; break }
        } catch { Start-Sleep -Milliseconds 400 }
    }
    if (-not $ready) { throw "Local classroom server was not ready." }
} catch {
    Stop-Process -Id $process.Id -Force -ErrorAction SilentlyContinue
    throw
}
Write-Host "CleanMind classroom ready: $url" -ForegroundColor Green
Write-Host "Close the Python server console to stop. No dependency installation was performed."
if (-not $SkipBrowser) { Start-Process $url }
