"""Observe the unprompted loopback navigation from a no-argument Windows launch."""

import argparse
import hashlib
import os
import re
import shutil
import subprocess
import sys
import time
from pathlib import Path
from tempfile import TemporaryDirectory

PAGE_OK = re.compile(r'^.*uvicorn\.access: 127\.0\.0\.1:\d+ - "GET / HTTP/1\.[01]" 200\s*$', re.M)
MODULE_OK = re.compile(r'^.*uvicorn\.access: 127\.0\.0\.1:\d+ - "GET /assets/[^" ?]+\.js HTTP/1\.[01]" 200\s*$', re.M)


def browser_fetched_presentation(log: str) -> bool:
    """Require the page and its module, after the launcher announced readiness."""
    _, ready, after = log.partition("Local presentation ready at http://127.0.0.1:")
    page = PAGE_OK.search(after)
    return bool(ready and page and MODULE_OK.search(after, page.end()))


def digest(path: Path) -> str:
    with path.open("rb") as binary:
        return hashlib.file_digest(binary, "sha256").hexdigest()


def run(archive: Path, archive_hash: str, exe_hash: str) -> None:
    if sys.platform != "win32":
        raise RuntimeError("The default Windows browser association must be exercised on Windows")
    if digest(archive) != archive_hash:
        raise RuntimeError("Pinned package archive SHA-256 mismatch")

    # The browser can survive the launcher. Keep its temporary profile
    # separate so an Edge file lock cannot hide the actual launch result.
    # The disposable Windows runner reaps the browser and its profile.
    with (
        TemporaryDirectory(prefix="CleanMind browser handoff ") as directory,
        TemporaryDirectory(prefix="CleanMind temporary browser profile ", ignore_cleanup_errors=True) as profile,
    ):
        root = Path(directory)
        bundle = root / "\u0622\u0632\u0645\u0627\u06cc\u0634 \u0627\u0631\u0627\u0626\u0647"
        shutil.unpack_archive(archive, bundle)
        exe = bundle / "CleanMind" / "CleanMind.exe"
        if digest(exe) != exe_hash:
            raise RuntimeError("Pinned launcher SHA-256 mismatch")
        windows = Path(os.environ["SystemRoot"]) / "System32"
        env = dict(os.environ, PATH=str(windows), LOCALAPPDATA=profile)
        for key in ("PYTHONPATH", "PYTHONHOME", "BROWSER"):
            env.pop(key, None)
        log = Path(profile) / "CleanMind" / "Logs" / "startup.log"
        with (root / "process.log").open("w+b") as output:
            app = subprocess.Popen([str(exe)], cwd=root, env=env, stdout=output, stderr=output)
            try:
                # The harness never makes HTTP requests. Only an independent
                # browser fetching the HTML and JS can produce these lines.
                deadline = time.monotonic() + 60
                while time.monotonic() < deadline:
                    content = log.read_text(encoding="utf-8", errors="replace") if log.exists() else ""
                    if browser_fetched_presentation(content):
                        print("No-argument Windows launch: the default browser fetched the HTML and JavaScript.")
                        return
                    if app.poll() is not None:
                        raise RuntimeError(f"No-argument launcher exited early ({app.returncode})")
                    if "Automatic browser launch failed" in content:
                        raise RuntimeError("The launcher reported that browser handoff failed")
                    time.sleep(0.25)
                raise RuntimeError("The hosted Windows browser did not fetch the page and module")
            finally:
                if app.poll() is None:
                    subprocess.run(
                        [str(windows / "taskkill.exe"), "/PID", str(app.pid), "/T", "/F"],
                        capture_output=True, timeout=10, check=False,
                    )
                    app.wait(timeout=10)


if __name__ == "__main__":
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument("archive", type=Path)
    args.add_argument("archive_hash")
    args.add_argument("exe_hash")
    values = args.parse_args()
    run(values.archive, values.archive_hash, values.exe_hash)
