from fastapi.testclient import TestClient

from cleanmind import api


def setup_sessions(monkeypatch, capacity=2):
    now = [100.0]
    monkeypatch.setattr(api, "monotonic", lambda: now[0], raising=False)
    monkeypatch.setattr(api, "MAX_SESSIONS", capacity, raising=False)
    monkeypatch.setattr(api, "SESSION_REUSE_GRACE_S", 600.0, raising=False)
    monkeypatch.setattr(api, "SESSIONS", {})
    monkeypatch.setattr(api, "SEQUENCES", {})
    monkeypatch.setattr(api, "SESSION_LAST_TOUCH", {}, raising=False)
    monkeypatch.setattr(api, "ACTIVE_STREAMS", set())
    return now


def create(client, seed):
    response = client.post("/api/sessions", json={"seed": seed})
    assert response.status_code == 201
    return response.json()["session_id"]


def test_pressure_evicts_only_the_oldest_dormant_session(monkeypatch):
    now = setup_sessions(monkeypatch)
    with TestClient(api.app) as client:
        old = create(client, 1)
        now[0] += 5
        recent = create(client, 2)
        now[0] += 601
        latest = create(client, 3)
        assert client.get(f"/api/sessions/{old}").status_code == 404
        assert old not in api.SEQUENCES and old not in api.SESSION_LAST_TOUCH
        assert client.get(f"/api/sessions/{recent}").json()["seed"] == 2
        assert client.get(f"/api/sessions/{latest}").json()["seed"] == 3
        assert len(api.SESSIONS) == 2


def test_recent_or_streaming_sessions_are_kept_at_capacity(monkeypatch):
    now = setup_sessions(monkeypatch)
    with TestClient(api.app) as client:
        active = create(client, 10)
        stepped = client.post(f"/api/sessions/{active}/commands", json={"command": "single_step"}).json()
        recent = create(client, 11)
        crowded = client.post("/api/sessions", json={"seed": 12})
        assert crowded.status_code == 503
        assert len(api.SESSIONS) == 2
        with client.websocket_connect(f"/api/sessions/{active}/stream") as stream:
            assert stream.receive_json()["tick"] == stepped["tick"] == 1
            now[0] += 601
            create(client, 13)
            assert client.get(f"/api/sessions/{recent}").status_code == 404
            assert stream.receive_json()["tick"] == 1
        assert client.get(f"/api/sessions/{active}").json()["tick"] == 1
        assert len(api.SESSIONS) == 2


def test_idle_sessions_are_retained_without_pressure_and_access_refreshes_recency(monkeypatch):
    now = setup_sessions(monkeypatch, capacity=3)
    with TestClient(api.app) as client:
        resumed = create(client, 21)
        now[0] += 5
        dormant = create(client, 22)
        now[0] += 601
        create(client, 23)
        assert len(api.SESSIONS) == 3
        assert client.get(f"/api/sessions/{resumed}").status_code == 200
        create(client, 24)
        assert client.get(f"/api/sessions/{resumed}").json()["seed"] == 21
        assert client.get(f"/api/sessions/{dormant}").status_code == 404
        assert len(api.SESSIONS) == 3
