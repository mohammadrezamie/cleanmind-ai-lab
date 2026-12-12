# Build on Windows with Python of the desired target architecture and Node available.
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
if (-not (Test-Path (Join-Path $root "frontend/package-lock.json") -PathType Leaf)) {
    throw "Missing frontend/package-lock.json. Restore the complete checkout before building the portable package."
}
Push-Location $root
try {
    python -m pip install -e ./backend "pyinstaller==6.19.0"
    if ($LASTEXITCODE -ne 0) { throw "Portable build dependencies failed." }
    Push-Location frontend
    try {
        npm ci
        if ($LASTEXITCODE -ne 0) { throw "Frontend installation failed." }
        npm run build
        if ($LASTEXITCODE -ne 0) { throw "Frontend build failed." }
    } finally { Pop-Location }
    $buildArgs = @(
        "--noconfirm", "--clean", "--onedir", "--name", "CleanMind",
        "--distpath", "portable-dist", "--workpath", "portable-work",
        "--specpath", "portable-work",
        "--paths", (Join-Path $root "backend/src"),
        "--additional-hooks-dir", (Join-Path $root "packaging/hooks"),
        "--collect-submodules", "uvicorn",
        "--hidden-import", "websockets.legacy.server",
        "--add-data", ((Join-Path $root "frontend/dist") + ":presentation"),
        (Join-Path $root "packaging/portable_entry.py")
    )
    python -m PyInstaller @buildArgs
    if ($LASTEXITCODE -ne 0) { throw "Portable build failed." }
    $bundle = Join-Path $root "portable-dist/CleanMind"
    Copy-Item LICENSE (Join-Path $bundle "LICENSE.txt")
    Copy-Item packaging/PORTABLE_README.txt (Join-Path $bundle "START HERE.txt")
    Copy-Item packaging/DIAGNOSE.cmd (Join-Path $bundle "DIAGNOSE.cmd")
    python packaging/collect_notices.py $bundle
    if ($LASTEXITCODE -ne 0) { throw "Notice collection failed." }
    python packaging/portable_build_evidence.py $bundle
    if ($LASTEXITCODE -ne 0) { throw "Portable build provenance failed." }
} finally { Pop-Location }
