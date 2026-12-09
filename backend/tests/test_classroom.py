import subprocess
import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from cleanmind.classroom import create_classroom_app

INDEX = """
<!doctype html>
<html>
<head>
    <script type="module" crossorigin src="/assets/app.js"></script>
    <link rel="modulepreload" href="/assets/vendor.js">
    <link rel="stylesheet" crossorigin href="/assets/app.css">
</head>
<body><h1>CleanMind</h1></body>
</html>
"""


@pytest.fixture
def prepared_dist(tmp_path: Path) -> Path:
    assets = tmp_path / "assets"
    assets.mkdir()
    (tmp_path / "index.html").write_text(INDEX, encoding="utf-8")
    (assets / "app.js").write_text("console.log('local')", encoding="utf-8")
    (assets / "vendor.js").write_text("export {};", encoding="utf-8")
    (assets / "app.css").write_text("body { color: white; }", encoding="utf-8")
    return tmp_path


def test_classroom_serves_local_assets_api_and_websocket(prepared_dist: Path) -> None:
    with TestClient(create_classroom_app(prepared_dist)) as client:
        assert client.get("/").text == INDEX
        assert "console.log" in client.get("/assets/app.js").text
        assert "color: white" in client.get("/assets/app.css").text
        assert client.get("/api/health").json()["status"] == "ok"
        assert client.get("/api/missing").status_code == 404
        assert client.get("/assets/missing.js").status_code == 404
        created = client.post("/api/sessions", json={"seed": 7}).json()
        with client.websocket_connect("/api/sessions/" + created["session_id"] + "/stream") as ws:
            assert ws.receive_json()["tick"] == 0


def test_classroom_requires_built_assets(tmp_path: Path) -> None:
    with pytest.raises(ValueError, match="Missing built presentation"):
        create_classroom_app(tmp_path)


@pytest.mark.parametrize("filename", ["app.js", "vendor.js", "app.css"])
@pytest.mark.parametrize("empty", [False, True])
def test_classroom_reports_missing_or_empty_referenced_files(
    prepared_dist: Path, filename: str, empty: bool,
) -> None:
    broken = prepared_dist / "assets" / filename
    if empty:
        broken.write_bytes(b"")
    else:
        broken.unlink()
    with pytest.raises(ValueError, match=rf"{filename}.*Extract the entire ZIP"):
        create_classroom_app(prepared_dist)


@pytest.mark.parametrize("entry", ["", "/src/main.tsx", "https://example.invalid/app.js"])
def test_classroom_rejects_an_index_without_a_built_local_entry(
    prepared_dist: Path, entry: str,
) -> None:
    index = prepared_dist / "index.html"
    index.write_text(INDEX.replace("/assets/app.js", entry), encoding="utf-8")
    with pytest.raises(ValueError, match=r"module entry.*Run preparation"):
        create_classroom_app(prepared_dist)

@pytest.mark.parametrize("reference", ["/assets/persian.woff2", "./persian.woff2", "persian.woff2"])
@pytest.mark.parametrize("empty", [False, True])
def test_classroom_requires_stylesheet_fonts(
    prepared_dist: Path, reference: str, empty: bool,
) -> None:
    assets = prepared_dist / "assets"
    (assets / "app.css").write_text(
        f"@font-face {{ font-family: Test; src: url('{reference}') format('woff2'); }}",
        encoding="utf-8",
    )
    font = assets / "persian.woff2"
    if empty:
        font.write_bytes(b"")
    with pytest.raises(ValueError, match=r"/assets/persian\.woff2.*Extract the entire ZIP"):
        create_classroom_app(prepared_dist)
    font.write_bytes(b"fixture")
    with TestClient(create_classroom_app(prepared_dist)) as client:
        assert client.get("/assets/persian.woff2").content == b"fixture"


def test_inlined_fonts_and_commented_urls_need_no_packaged_file(prepared_dist: Path) -> None:
    (prepared_dist / "assets" / "app.css").write_text(
        "/* @font-face {src: url(/assets/comment.woff2);} */"
        "@font-face {font-family: Test; src: local('Test'), url(data:font/woff2;base64,d09GMg==);}",
        encoding="utf-8",
    )
    assert create_classroom_app(prepared_dist)


@pytest.mark.parametrize(
    "reference", ["https://example.invalid/font.woff2", "//example.invalid/font.woff2", "../font.woff2"]
)
def test_nonpackaged_font_references_are_rejected(prepared_dist: Path, reference: str) -> None:
    (prepared_dist / "assets" / "app.css").write_text(
        f'@font-face {{font-family: Test; src: url("{reference}");}}', encoding="utf-8"
    )
    with pytest.raises(ValueError, match="stylesheet font is not a packaged local asset"):
        create_classroom_app(prepared_dist)


def test_incomplete_portable_layout_reports_the_missing_file_without_starting(
    tmp_path: Path, prepared_dist: Path,
) -> None:
    bundle = tmp_path / "bundle"
    bundle.mkdir()
    presentation = bundle / "presentation"
    source = prepared_dist / "index.html"
    (presentation / "assets").mkdir(parents=True)
    (presentation / "index.html").write_bytes(source.read_bytes())
    log = tmp_path / "startup.log"
    entry = Path(__file__).resolve().parents[2] / "packaging" / "portable_entry.py"
    launch = (
        "import runpy, sys; sys._MEIPASS = sys.argv.pop(1); "
        "runpy.run_path(sys.argv.pop(1), run_name='__main__')"
    )
    result = subprocess.run(
        [sys.executable, "-c", launch, str(bundle), str(entry), "--no-browser",
         "--log-file", str(log)],
        check=False, capture_output=True, text=True, timeout=10,
    )
    assert result.returncode == 1
    assert "CleanMind could not start." in result.stderr
    assert "Extract the entire ZIP" in result.stderr
    diagnostic = log.read_text(encoding="utf-8")
    assert "/assets/app.js" in diagnostic
    assert "Starting local presentation:" not in diagnostic
