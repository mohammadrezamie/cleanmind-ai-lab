import asyncio

import pytest
from fastapi import WebSocketDisconnect
from fastapi.testclient import TestClient

from cleanmind import api
from cleanmind.api import app

client = TestClient(app)


def test_playback_preserves_the_fixed_step_trajectory() -> None:
    observations = []
    for rate in (0.5, 1, 2):
        session_id = client.post("/api/sessions", json={"seed": 7}).json()["session_id"]
        url = "/api/sessions/" + session_id
        try:
            assert client.get(url + "/playback").json() == {"rate": 1}
            updated = client.put(url + "/playback", json={"rate": rate})
            assert updated.status_code == 200
            assert updated.json() == {"rate": rate}
            assert client.get(url).json()["tick"] == 0
            assert client.post(url + "/commands", json={"command": "start"}).json()["running"]
            with client.websocket_connect(url + "/stream") as stream:
                frames = [stream.receive_json() for _ in range(5)]
                paused = client.post(url + "/commands", json={"command": "pause"}).json()
                assert not paused["running"]
                stepped = client.post(url + "/commands", json={"command": "single_step"}).json()
                assert not stepped["running"] and stepped["tick"] == paused["tick"] + 1
                reset = client.post(url + "/commands", json={"command": "reset"}).json()
                assert not reset["running"] and reset["tick"] == 0
            assert [frame["tick"] for frame in frames] == [1, 2, 3, 4, 5]
            assert frames[-1]["simulation_time_s"] == pytest.approx(0.5)
            observations.append([{k: v for k, v in frame.items() if k != "sequence"} for frame in frames])
        finally:
            assert client.delete(url).status_code == 204
        assert client.get(url + "/playback").status_code == 404
    assert observations[0] == observations[1] == observations[2]


@pytest.mark.parametrize("rate", [0, -1, 0.75, 4, "1", True, None])
def test_playback_rejects_unlisted_values(rate: object) -> None:
    session_id = client.post("/api/sessions", json={}).json()["session_id"]
    url = "/api/sessions/" + session_id
    try:
        assert client.put(url + "/playback", json={"rate": rate}).status_code == 422
        assert client.get(url + "/playback").json() == {"rate": 1}
    finally:
        client.delete(url)


def test_stream_paces_running_frames_and_keeps_paused_cadence(monkeypatch: pytest.MonkeyPatch) -> None:
    session_id = client.post("/api/sessions", json={}).json()["session_id"]
    url = "/api/sessions/" + session_id
    engine = api.get_engine(session_id)
    engine.start()
    delays: list[float] = []
    ticks: list[int] = []

    async def record_delay(tasks: tuple[asyncio.Task, ...], *, timeout: float) -> tuple[set, set]:
        assert len(tasks) == 1
        delays.append(timeout)
        return set(), set(tasks)

    class Stream:
        async def accept(self) -> None:
            pass

        async def receive(self) -> dict:
            # This cadence fixture stays connected until the final send.
            return await asyncio.Future()

        async def send_json(self, frame: dict) -> None:
            ticks.append(frame["tick"])
            match len(ticks):
                case 2:
                    await api.change_playback(session_id, api.PlaybackRequest(rate=2))
                case 3:
                    await api.change_playback(session_id, api.PlaybackRequest(rate=0.5))
                case 4:
                    engine.pause()
                case 6:
                    raise WebSocketDisconnect()

    monkeypatch.setattr(api, "wait", record_delay)
    try:
        asyncio.run(api.session_stream(Stream(), session_id))
        assert ticks == [1, 2, 3, 4, 4, 4]
        assert delays == pytest.approx([0.1, 0.05, 0.2, 0.2, 0.1])
    finally:
        client.delete(url)
