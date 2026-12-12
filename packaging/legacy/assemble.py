"""Build the legacy portable bundle from verified v1.0.1 files, without rewriting the app."""
import hashlib
import json
import shutil
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
INPUT = ROOT / "legacy-input"
OUT = ROOT / "legacy-dist" / "CleanMind"
SOURCE_COMMIT = "221859819761087cb6fc69818a6e9ba47ede4065"


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def manifest(root):
    return {p.relative_to(root).as_posix(): sha(p) for p in sorted(root.rglob("*")) if p.is_file()}


def main():
    modern = INPUT / "CleanMind-Windows-x86.zip"
    expected = (INPUT / "CleanMind-Windows-x86.sha256").read_text().split()[0].lower()
    assert sha(modern) == expected, "Released archive checksum mismatch"
    embed = INPUT / "python-3.8.10-embed-win32.zip"
    # The published Python.org 3.8.10 release record provides this MD5 and size.
    # Download is exclusively from the official HTTPS origin; record SHA-256 too.
    assert embed.stat().st_size == 7348969
    assert hashlib.md5(embed.read_bytes()).hexdigest() == "659adf421e90fba0f56a9631f79e70fb"
    original = INPUT / "modern"
    with zipfile.ZipFile(modern) as z:
        assert z.testzip() is None
        z.extractall(original)
    reference = original / "CleanMind"
    provenance = json.loads((reference / "BUILD-PROVENANCE.json").read_text(encoding="utf-8"))
    assert provenance["source"]["commit"] == SOURCE_COMMIT
    OUT.mkdir(parents=True, exist_ok=False)
    runtime = OUT / "runtime"
    runtime.mkdir()
    with zipfile.ZipFile(embed) as z:
        assert z.testzip() is None
        z.extractall(runtime)
    # Never carry a modern UCRT binary from the hosted builder into Windows 7.
    assert not (runtime / "ucrtbase.dll").exists(), "Unexpected private UCRT"
    (runtime / "python38._pth").write_text("python38.zip\n.\nsite-packages\n..\n../backend/src\n", encoding="ascii")
    shutil.copytree(reference / "_internal" / "presentation", OUT / "presentation")
    shutil.copytree(ROOT / "backend" / "src", OUT / "backend" / "src",
                    ignore=shutil.ignore_patterns("__pycache__", "*.pyc"))
    shutil.copy2(ROOT / "packaging" / "portable_entry.py", OUT / "portable_entry.py")
    shutil.copy2(ROOT / "packaging" / "legacy" / "legacy_bootstrap.py", OUT / "legacy_bootstrap.py")
    shutil.copy2(ROOT / "packaging" / "legacy" / "requirements-win7.txt", OUT / "requirements-win7.txt")
    shutil.copy2(ROOT / "LICENSE", OUT / "LICENSE.txt")
    shutil.copytree(reference / "third-party-notices" / "npm", OUT / "third-party-notices" / "npm")
    (OUT / "CleanMind.cmd").write_bytes(
        b'@echo off\r\nsetlocal\r\ncd /d "%~dp0"\r\n"%~dp0runtime\\python.exe" "%~dp0legacy_bootstrap.py" %*\r\nif errorlevel 1 (\r\n echo Startup failed. See the diagnostic output above.\r\n pause\r\n exit /b 1\r\n)\r\n'
    )
    (OUT / "START HERE.txt").write_text(
        "CleanMind AI Lab v1.0.1 - Windows 7 SP1 x86 experimental compatibility build\n"
        "Extract the complete ZIP; double-click CleanMind.cmd. Keep all folders together.\n"
        "Requires Windows 7 SP1 with Microsoft Universal CRT update KB2999226 and a compatible browser (Firefox ESR 115 or Chrome 109).\n"
        "See https://support.microsoft.com/help/2999226 for official prerequisites.\n"
        "The original presentation and algorithm source files are unchanged.\n"
        "Python 3.8 and Windows 7 are legacy software; run offline and do not expose the local server.\n"
        "Hosted Windows tests are not Windows 7 qualification. Target OS and graphics compatibility remain unverified.\n",
        encoding="utf-8",
    )
    source_files = manifest(ROOT / "backend" / "src")
    assert manifest(OUT / "backend" / "src") == source_files
    presentation_files = manifest(reference / "_internal" / "presentation")
    assert manifest(OUT / "presentation") == presentation_files
    assert sha(OUT / "portable_entry.py") == sha(ROOT / "packaging" / "portable_entry.py")
    record = {
        "sourceCommit": SOURCE_COMMIT, "releaseArchiveSha256": expected,
        "pythonEmbedSha256": sha(embed), "sourceFiles": source_files,
        "presentationFiles": presentation_files, "portableEntrySha256": sha(OUT / "portable_entry.py"),
        "qualification": "Experimental; Windows 7 SP1 x86 not independently exercised",
    }
    (OUT / "LEGACY-PROVENANCE.json").write_text(json.dumps(record, indent=2, sort_keys=True), encoding="utf-8")
    print("Verified byte-identical presentation and source files:", len(presentation_files), len(source_files))


if __name__ == "__main__":
    main()
