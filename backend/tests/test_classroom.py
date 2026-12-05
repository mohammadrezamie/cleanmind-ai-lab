from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from cleanmind.classroom import create_classroom_app


def test_classroom_serves_local_assets_api_and_websocket(tmp_path: Path) -> None:
    (tmp_path / "assets").mkdir()
    (tmp_path / "index.html").write_text("<h1>CleanMind</h1>", encoding="utf-8")
    (tmp_path / "assets" / "app.js").write_text("console.log('local')", encoding="utf-8")
    with TestClient(create_classroom_app(tmp_path)) as client:
        assert client.get("/").text == "<h1>CleanMind</h1>"
        assert "console.log" in client.get("/assets/app.js").text
        assert client.get("/api/health").json()["status"] == "ok"
        assert client.get("/api/missing").status_code == 404
        assert client.get("/assets/missing.js").status_code == 404
        created = client.post("/api/sessions", json={"seed": 7}).json()
        with client.websocket_connect("/api/sessions/" + created["session_id"] + "/stream") as ws:
            assert ws.receive_json()["tick"] == 0


def test_classroom_requires_built_assets(tmp_path: Path) -> None:
    with pytest.raises(ValueError, match="Missing built presentation"):
        create_classroom_app(tmp_path)
