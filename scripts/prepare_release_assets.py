"""Prepare verified portable release assets, without publishing or approving a release."""
import argparse
import hashlib
import io
import json
from pathlib import Path, PurePosixPath
import re
import struct
import zipfile

ZIP_NAME = "CleanMind-Windows-x64.zip"
CHECKSUM_NAME = "CleanMind-Windows-x64.sha256"
PROVENANCE_NAME = "BUILD-PROVENANCE.json"
REQUIRED = {"CleanMind.exe", "_internal/presentation/index.html", "third-party-notices/python-build-inventory.txt"}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def sha(data):
    return hashlib.sha256(data).hexdigest()


def validate_archive(z):
    names = z.namelist()
    require(len(names) == len(set(names)), "Duplicate archive member")
    for name in names:
        p = PurePosixPath(name)
        require(not p.is_absolute() and ".." not in p.parts and "\\" not in name and ":" not in name,
                "Unsafe archive member")
    require(z.testzip() is None, "Archive CRC mismatch")


def prepare(archive, expected_outer, commit, tree, output, architecture="x64"):
    require(architecture in ("x86", "x64"), "Unsupported architecture")
    zip_name = f"CleanMind-Windows-{architecture}.zip"
    checksum_name = f"CleanMind-Windows-{architecture}.sha256"
    machine, magic, directory_offset = (0x14c, 0x10b, 96) if architecture == "x86" else (0x8664, 0x20b, 112)
    require(re.fullmatch(r"[0-9a-f]{64}", expected_outer), "Expected outer SHA-256 must be lowercase hex")
    require(re.fullmatch(r"[0-9a-f]{40}", commit) and re.fullmatch(r"[0-9a-f]{40}", tree), "Expected commit/tree must be full lowercase SHAs")
    outer = Path(archive).read_bytes()
    require(sha(outer) == expected_outer, "Outer artifact SHA-256 mismatch")
    with zipfile.ZipFile(io.BytesIO(outer)) as z:
        validate_archive(z)
        require(set(z.namelist()) == {zip_name, checksum_name}, "Unexpected outer archive contents")
        portable = z.read(zip_name)
        checksum = z.read(checksum_name).decode("ascii").split()
    digest = sha(portable)
    require(checksum == [digest, zip_name], "Inner portable checksum mismatch")
    with zipfile.ZipFile(io.BytesIO(portable)) as z:
        validate_archive(z)
        require(all(name.startswith("CleanMind/") for name in z.namelist()), "Unexpected package root")
        provenance = z.read("CleanMind/" + PROVENANCE_NAME)
        p = json.loads(provenance)
        require(p.get("schemaVersion") == 1 and p.get("source") == {"commit": commit, "tree": tree, "trackedFilesClean": True}, "Source provenance mismatch")
        hashes = p.get("bundleFileSha256", {})
        require(REQUIRED.issubset(hashes), "Missing required bundle hashes")
        for name, digest_expected in hashes.items():
            require(sha(z.read("CleanMind/" + name)) == digest_expected, f"Bundle hash mismatch: {name}")
        exe = z.read("CleanMind/CleanMind.exe")
        offset = struct.unpack_from("<I", exe, 0x3c)[0]
        require(exe[:2] == b"MZ" and exe[offset:offset+4] == b"PE\0\0", "Invalid executable header")
        require(struct.unpack_from("<H", exe, offset + 4)[0] == machine, f"Wrong executable machine for {architecture}")
        require(struct.unpack_from("<H", exe, offset + 24)[0] == magic, f"Wrong executable optional header for {architecture}")
        certificate = struct.unpack_from("<II", exe, offset + 24 + directory_offset + 4 * 8)
        unsigned = certificate == (0, 0)
        require("CleanMind/DIAGNOSE.cmd" in z.namelist() and "CleanMind/START HERE.txt" in z.namelist(), "Recovery files missing")
    output = Path(output)
    output.mkdir(parents=True, exist_ok=True)
    assets = {zip_name: portable, checksum_name: f"{digest}  {zip_name}\n".encode("ascii"), PROVENANCE_NAME: provenance}
    require(not any((output / name).exists() for name in assets), "Refusing to overwrite existing release assets")
    for name, data in assets.items():
        (output / name).write_bytes(data)
    return {"commit": commit, "tree": tree, "portable_sha256": digest, "unsigned": unsigned, "assets": list(assets)}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path)
    parser.add_argument("--outer-sha256", required=True)
    parser.add_argument("--commit", required=True)
    parser.add_argument("--tree", required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--architecture", choices=("x86", "x64"), default="x64")
    args = parser.parse_args()
    print(json.dumps(prepare(args.archive, args.outer_sha256, args.commit, args.tree, args.output, args.architecture), indent=2))


if __name__ == "__main__":
    main()
