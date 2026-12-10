"""Record and verify the source and build inputs for a Windows review ZIP."""

import hashlib
import json
import platform
import re
import subprocess
import sys
from pathlib import Path

RECORD = "BUILD-PROVENANCE.json"
SOURCE_FILES = ("frontend/package-lock.json", "backend/pyproject.toml")
BUNDLE_FILES = (
    "CleanMind.exe",
    "_internal/presentation/index.html",
    "third-party-notices/python-build-inventory.txt",
)
GIT_HASH = re.compile(r"[0-9a-f]{40}|[0-9a-f]{64}")


def digest(path: Path) -> str:
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def source_identity(root: Path) -> dict | None:
    def git(*args: str) -> str:
        return subprocess.check_output(
            ["git", "-C", str(root), *args], stderr=subprocess.DEVNULL,
            encoding="utf-8", timeout=10,
        ).strip()

    try:
        # A ZIP may be extracted inside an unrelated checkout.
        if Path(git("rev-parse", "--show-toplevel")).resolve() != root.resolve():
            return None
        commit = git("rev-parse", "HEAD")
        tree = git("rev-parse", "HEAD^{tree}")
        if len(tree) != len(commit) or not all(GIT_HASH.fullmatch(s) for s in (commit, tree)):
            return None
        return {
            "commit": commit,
            "tree": tree,
            "trackedFilesClean": not bool(git("status", "--porcelain", "--untracked-files=no")),
        }
    except (OSError, UnicodeError, subprocess.SubprocessError):
        return None


def build_record(root: Path, bundle: Path) -> dict:
    return {
        "schemaVersion": 1,
        "source": source_identity(root),
        "pythonVersion": platform.python_version(),
        "sourceInputSha256": {name: digest(root / name) for name in SOURCE_FILES},
        "bundleFileSha256": {name: digest(bundle / name) for name in BUNDLE_FILES},
    }


def write_record(root: Path, bundle: Path) -> None:
    record = build_record(root, bundle)
    (bundle / RECORD).write_text(
        json.dumps(record, sort_keys=True, indent=2) + "\n", encoding="utf-8", newline="\n",
    )


def verify_record(root: Path, bundle: Path, expected_commit: str | None = None) -> None:
    record = json.loads((bundle / RECORD).read_text(encoding="utf-8"))
    actual = build_record(root, bundle)
    identity = actual["source"]
    if expected_commit is not None and (
        identity is None or identity["commit"] != expected_commit or not identity["trackedFilesClean"]
    ):
        raise ValueError("Portable build source differs from the clean CI checkout.")
    if record != actual:
        raise ValueError("Portable build provenance does not match this checkout or extracted files.")


def main() -> None:
    if len(sys.argv) != 2:
        raise SystemExit("Usage: python packaging/portable_build_evidence.py <portable folder>")
    write_record(Path(__file__).resolve().parents[1], Path(sys.argv[1]))


if __name__ == "__main__":
    main()
