"""Verify the frozen Windows launcher diagnoses missing frontend files before serving."""

import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path


def check_extracted(directory: Path, env: dict[str, str]) -> None:
    bundle = directory / "CleanMind"
    exe = bundle / "CleanMind.exe"
    assets = bundle / "_internal" / "presentation" / "assets"
    for extension in ("js", "css"):
        # The production Vite build has exactly one hashed index file of each kind.
        entries = list(assets.glob(f"index-*.{extension}"))
        if len(entries) != 1:
            raise RuntimeError(f"Expected one built index {extension} asset; found {entries!r}")
        original = entries[0]
        hidden = original.with_suffix(f".{extension}.smoke-hidden")
        log = directory / f"missing-{extension}.log"
        original.rename(hidden)
        try:
            failed = subprocess.run(
                [str(exe), "--no-browser", "--log-file", str(log)],
                cwd=directory,
                env=env,
                capture_output=True,
                timeout=20,
                check=False,
            )
        finally:
            hidden.rename(original)
        if failed.returncode != 1 or not log.is_file():
            raise RuntimeError(f"Missing {extension} asset did not produce a startup diagnostic")
        diagnostic = log.read_text(encoding="utf-8")
        if (
            f"Presentation asset missing or empty: /assets/{original.name}." not in diagnostic
            or b"Extract the complete ZIP" not in failed.stderr
            or "Starting local presentation:" in diagnostic
            or b"CleanMind AI Lab: http://" in failed.stdout
        ):
            raise RuntimeError(f"Wrong startup diagnostic for missing {original.name}: {diagnostic}")
        print(f"Relocated portable ZIP: missing {extension} blocked before advertising a URL.")


def main() -> None:
    archive = Path(sys.argv[1]).resolve()
    env = dict(os.environ)
    env["PATH"] = str(Path(os.environ["SystemRoot"]) / "System32")
    env.pop("PYTHONPATH", None)
    env.pop("PYTHONHOME", None)
    env["PIP_NO_INDEX"] = "1"
    env["npm_config_offline"] = "true"
    with tempfile.TemporaryDirectory(prefix="CleanMind damaged fixture ") as directory:
        root = Path(directory)
        shutil.unpack_archive(archive, root)
        check_extracted(root, env)


if __name__ == "__main__":
    main()
