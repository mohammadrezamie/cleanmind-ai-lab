"""Retain available dependency notices and build provenance in the portable folder."""
import importlib.metadata as md
import json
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
frontend_modules = Path("frontend/node_modules")
for path in frontend_modules.rglob("*"):
    if path.is_file() and path.name.lower().startswith(("license", "copying", "notice", "ofl")):
        dest = notices / "npm" / path.relative_to(frontend_modules)
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(path, dest)

# This npm distribution omits the repository's MIT text. Only reuse the
# version-matched upstream file; never treat a metadata label as a notice.
fiber = frontend_modules / "@react-three/fiber"
fiber_version = json.loads((fiber / "package.json").read_text(encoding="utf-8"))["version"]
has_fiber_license = any(
    path.is_file() and path.stat().st_size
    and path.name.lower().startswith(("license", "copying"))
    for path in fiber.iterdir()
)
if not has_fiber_license:
    if fiber_version != "9.8.2":
        raise SystemExit(f"No vetted license text for @react-three/fiber@{fiber_version}")
    fallback = Path(__file__).parent / "notices/react-three-fiber-9.8.2-LICENSE.txt"
    dest = notices / "npm/@react-three/fiber/LICENSE"
    dest.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(fallback, dest)

for name in ("LICENSE.txt", "LICENSE"):
    source = Path(sys.base_prefix) / name
    if source.is_file():
        shutil.copyfile(source, notices / "CPython-LICENSE.txt")
        break
(notices / "python-build-inventory.txt").write_text("\n".join(inventory), encoding="utf-8")
