"""Retain available dependency notices and build provenance in the portable folder."""
import importlib.metadata as md
import shutil
import sys
from pathlib import Path

bundle = Path(sys.argv[1])
notices = bundle / "third-party-notices"
notices.mkdir(exist_ok=True)
inventory = []
for dist in sorted(md.distributions(), key=lambda d: d.metadata["Name"].lower()):
    name = dist.metadata["Name"]
    inventory.append(f"{name}=={dist.version}")
    for path in dist.files or []:
        if path.name.lower().startswith(("license", "copying", "notice", "ofl")):
            source = dist.locate_file(path)
            if source.is_file():
                dest = notices / "python" / name / Path(str(path))
                dest.parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(source, dest)
for path in Path("frontend/node_modules").rglob("*"):
    if path.is_file() and path.name.lower().startswith(("license", "copying", "notice", "ofl")):
        dest = notices / "npm" / path.relative_to("frontend/node_modules")
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(path, dest)
for name in ("LICENSE.txt", "LICENSE"):
    source = Path(sys.base_prefix) / name
    if source.is_file():
        shutil.copyfile(source, notices / "CPython-LICENSE.txt")
        break
(notices / "python-build-inventory.txt").write_text("\n".join(inventory), encoding="utf-8")
