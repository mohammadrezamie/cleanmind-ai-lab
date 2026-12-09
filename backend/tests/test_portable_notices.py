import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
UPSTREAM_NOTICE = ROOT / "packaging/notices/react-three-fiber-9.8.2-LICENSE.txt"


def collect(tmp_path, version, supplied_notice=None):
    fiber = tmp_path / "frontend/node_modules/@react-three/fiber"
    fiber.mkdir(parents=True)
    (fiber / "package.json").write_text(json.dumps({"version": version}), encoding="utf-8")
    if supplied_notice is not None:
        (fiber / "LICENSE").write_bytes(supplied_notice)
    bundle = tmp_path / "bundle"
    bundle.mkdir()
    run = subprocess.run(
        [sys.executable, str(ROOT / "packaging/collect_notices.py"), str(bundle)],
        cwd=tmp_path,
        capture_output=True,
        text=True,
        check=False,
        timeout=30,
    )
    return run, bundle / "third-party-notices/npm/@react-three/fiber/LICENSE"


def test_bundles_vetted_notice_when_exact_npm_version_omits_it(tmp_path):
    run, notice = collect(tmp_path, "9.8.2")
    assert run.returncode == 0, run.stderr
    assert notice.read_bytes() == UPSTREAM_NOTICE.read_bytes()


def test_preserves_an_upstream_license_supplied_in_the_install(tmp_path):
    original = b"Original upstream notice from this installed package\n"
    run, notice = collect(tmp_path, "9.8.3", original)
    assert run.returncode == 0, run.stderr
    assert notice.read_bytes() == original


def test_rejects_missing_notice_for_a_version_without_a_vetted_fallback(tmp_path):
    run, notice = collect(tmp_path, "9.8.3")
    assert run.returncode != 0
    assert "@react-three/fiber@9.8.3" in run.stderr
    assert not notice.exists()
