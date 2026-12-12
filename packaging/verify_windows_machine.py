"""Verify the machine architecture of all native PE files in a Windows bundle."""
import struct
import sys
from pathlib import Path


def machine_of(path):
    with path.open("rb") as stream:
        if stream.read(2) != b"MZ":
            raise ValueError(f"Missing DOS header: {path}")
        stream.seek(0x3c)
        offset, = struct.unpack("<I", stream.read(4))
        stream.seek(offset)
        if stream.read(4) != b"PE\0\0":
            raise ValueError(f"Missing PE header: {path}")
        return struct.unpack("<H", stream.read(2))[0]


def verify(root, architecture):
    expected = {"x86": 0x14c, "x64": 0x8664}[architecture]
    root = Path(root)
    if not (root / "CleanMind.exe").is_file() or not (root / "_internal/python311.dll").is_file():
        raise ValueError("Missing executable or Python 3.11 runtime")
    files = [p for p in root.rglob("*") if p.is_file() and p.suffix.lower() in {".exe", ".dll", ".pyd"}]
    for path in files:
        if machine_of(path) != expected:
            raise ValueError(f"Wrong native architecture: {path}")
    print(f"Verified {len(files)} native PE files for {architecture}")


if __name__ == "__main__":
    verify(sys.argv[1], sys.argv[2])
