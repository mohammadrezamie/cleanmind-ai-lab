import asyncio

from fastapi import WebSocket
from fastapi.testclient import TestClient

from cleanmind.api import ACTIVE_STREAMS, app, session_stream

client = TestClient(app)


def test_health_endpoint() -> None:
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_session_creation_and_snapshot() -> None:
    created = client.post("/api/sessions", json={"seed": 41})
    assert created.status_code == 201
    payload = created.json()
    assert payload["snapshot"]["seed"] == 41
    assert payload["snapshot"]["tick"] == 0

    snapshot = client.get("/api/sessions/" + payload["session_id"])
    assert snapshot.status_code == 200
    assert snapshot.json()["world"]["width_m"] == 8.0


def test_session_commands_are_applied_by_python_engine() -> None:
    created = client.post("/api/sessions", json={"seed": 5}).json()
    session_id = created["session_id"]

    started = client.post(
        "/api/sessions/" + session_id + "/commands",
        json={"command": "start"},
    )
    assert started.status_code == 200
    assert started.json()["running"] is True

    stepped = client.post(
        "/api/sessions/" + session_id + "/commands",
        json={"command": "single_step", "dt_s": 0.1},
    )
    assert stepped.status_code == 200
    assert stepped.json()["tick"] == 1
    assert stepped.json()["running"] is False


def test_algorithm_source_endpoint_returns_real_python_source() -> None:
    response = client.get("/api/algorithms/baseline-reactive-avoidance/source")
    assert response.status_code == 200
    payload = response.json()
    assert payload["language"] == "python"
    assert payload["path"].endswith("simulation.py")
    assert "front_clearance" in payload["code"]


def test_unknown_algorithm_source_is_not_found() -> None:
    response = client.get("/api/algorithms/not-implemented/source")
    assert response.status_code == 404


def test_websocket_stream_reflects_python_engine_ticks() -> None:
    created = client.post("/api/sessions", json={"seed": 13}).json()
    session_id = created["session_id"]
    started = client.post(
        "/api/sessions/" + session_id + "/commands",
        json={"command": "start"},
    )
    assert started.status_code == 200

    with client.websocket_connect("/api/sessions/" + session_id + "/stream") as websocket:
        streamed = websocket.receive_json()
        assert streamed["tick"] == 1
        assert streamed["running"] is True


def test_stream_disconnect_pauses_session_even_if_sends_continue_to_succeed() -> None:
    session = client.post("/api/sessions", json={"seed": 13}).json()
    path = "/api/sessions/" + session["session_id"]
    assert client.post(path + "/commands", json={"command": "start"}).status_code == 200

    async def reconnect() -> None:
        frames: list[dict] = []

        async def run_stream() -> None:
            async def receive() -> dict:
                if scope["connected"]:
                    return {"type": "websocket.disconnect", "code": 1000}
                scope["connected"] = True
                return {"type": "websocket.connect"}

            async def send(message: dict) -> None:
                # Model adapters that do not fail an outbound send promptly.
                frames.append(message)

            scope = {"type": "websocket", "connected": False}
            socket = WebSocket(scope, receive, send)
            await asyncio.wait_for(session_stream(socket, session["session_id"]), 0.75)
            assert session["session_id"] not in ACTIVE_STREAMS

        await run_stream()
        await run_stream()
        assert [message["type"] for message in frames] == [
            "websocket.accept", "websocket.send", "websocket.accept", "websocket.send"
        ]

    try:
        asyncio.run(reconnect())
        snapshot = client.get(path).json()
        assert snapshot["tick"] == 1
        assert snapshot["running"] is False
    finally:
        client.delete(path)


def test_unknown_session_returns_not_found() -> None:
    response = client.get("/api/sessions/does-not-exist")
    assert response.status_code == 404


def test_mapping_source_and_live_snapshot() -> None:
    source = client.get("/api/algorithms/occupancy-grid/source").json()
    assert source["path"].endswith("mapping.py")
    assert "def update_scan" in source["code"]
    session = client.post("/api/sessions", json={"seed": 7}).json()
    occupancy = session["snapshot"]["occupancy"]
    assert occupancy["counts"]["unknown"] > 0
    assert occupancy["scan_count"] == 1


def test_navigation_api_returns_real_search_and_source() -> None:
    created = client.post("/api/sessions", json={"beam_count": 180}).json()
    path = "/api/sessions/" + created["session_id"] + "/commands"
    plan = client.post(path, json={"command": "navigate", "target": [10, 5]})
    assert plan.status_code == 200
    assert plan.json()["navigation"]["status"] == "found"
    assert plan.json()["navigation"]["path"][-1] == [10, 5]
    assert client.get("/api/algorithms/astar/source").json()["code"].startswith("def astar")
    assert client.post(path, json={"command": "navigate", "target": [400, 0]}).status_code == 400


def test_transport_sequence_increases_across_commands_and_reset() -> None:
    created = client.post("/api/sessions", json={}).json()
    path = "/api/sessions/" + created["session_id"]
    initial = created["snapshot"]
    stepped = client.post(path + "/commands", json={"command": "single_step"}).json()
    reset = client.post(path + "/commands", json={"command": "reset"}).json()
    read = client.get(path).json()
    assert initial["sequence"] < stepped["sequence"] < reset["sequence"] < read["sequence"]
    assert stepped["tick"] == 1
    assert reset["tick"] == 0


def test_coverage_command_and_source() -> None:
    created = client.post("/api/sessions", json={"beam_count": 180}).json()
    path = "/api/sessions/" + created["session_id"] + "/commands"
    plan = client.post(path, json={"command": "coverage"})
    assert plan.status_code == 200
    assert plan.json()["active_behaviour"] == "systematic_coverage"
    assert plan.json()["coverage_mission"]["targets_selected"] == 1
    assert plan.json()["navigation"]["status"] == "found"
    source = client.get("/api/algorithms/systematic-coverage/source").json()
    assert source["code"].startswith("def choose_coverage_target")
    assert client.post(path, json={"command": "reset"}).json()["coverage_mission"]["enabled"] is False


def test_dwa_source_preview_and_execution() -> None:
    created = client.post("/api/sessions", json={}).json()
    path = "/api/sessions/" + created["session_id"] + "/commands"
    plan = client.post(path, json={"command": "dwa", "target": [10, 5]}).json()
    assert plan["active_behaviour"] == "dwa_local"
    assert plan["local_planner"]["decision"]["selected"] is not None
    stepped = client.post(path, json={"command": "single_step"}).json()
    decision = stepped["local_planner"]["decision"]
    selected = decision["candidates"][decision["selected"]]
    assert abs(stepped["robot"]["linear_velocity_mps"] - selected["linear"]) < 1e-6
    assert client.get("/api/algorithms/dwa/source").json()["code"].startswith("def dynamic_window")


def test_moving_cart_scenario_api() -> None:
    created = client.post("/api/sessions", json={}).json()
    path = "/api/sessions/" + created["session_id"] + "/commands"
    state = client.post(path, json={"command": "moving_room"}).json()
    assert state["scenario"] == "moving-room"
    assert state["world"]["obstacles"][-1]["id"] == "moving-cart"
    stepped = client.post(path, json={"command": "single_step"}).json()
    assert stepped["world"]["obstacles"][-1]["y"] > state["world"]["obstacles"][-1]["y"]
    assert client.post(path, json={"command": "static_room"}).json()["scenario"] == "baseline-room"


def test_battery_mission_api_validates_initial_energy() -> None:
    created = client.post("/api/sessions", json={
        "beam_count": 180, "initial_battery_percent": 19,
    }).json()
    path = "/api/sessions/" + created["session_id"] + "/commands"
    state = client.post(path, json={"command": "battery_mission"}).json()
    assert state["battery_mission"]["phase"] == "returning"
    assert state["robot"]["battery_percent"] == 19
    assert "def battery_decision" in client.get("/api/algorithms/battery-mission/source").json()["code"]
    assert client.post("/api/sessions", json={"initial_battery_percent": 101}).status_code == 422


def test_integrated_mission_source_and_scenario() -> None:
    created = client.post("/api/sessions", json={
        "beam_count": 180, "initial_battery_percent": 19, "moving_cart": True,
    }).json()
    path = "/api/sessions/" + created["session_id"] + "/commands"
    state = client.post(path, json={"command": "integrated_mission"}).json()
    assert state["scenario"] == "moving-room"
    assert state["local_supervisor"]["enabled"]
    assert state["battery_mission"]["phase"] == "returning"
    stepped = client.post(path, json={"command": "single_step"}).json()
    assert stepped["local_supervisor"]["mode"] == "tracking"
    assert client.get("/api/algorithms/integrated-mission/source").json()["code"].startswith(
        "def supervise_waypoint"
    )


def test_benchmark_isolated_and_validated() -> None:
    from cleanmind.api import SESSIONS

    before = len(SESSIONS)
    response = client.post("/api/benchmark", json={"duration_s": 1, "moving_cart": True})
    assert response.status_code == 200
    result = response.json()
    assert result["scenario"] == "moving-room"
    assert result["beam_count"] == 180
    assert len(result["frames"]) == 2
    assert len(result["frames"][1]["snapshots"]) == 2
    assert len(SESSIONS) == before
    assert client.post("/api/benchmark", json={"duration_s": 31}).status_code == 422


def test_perception_experiment_is_seeded_bounded_and_isolated() -> None:
    from cleanmind.api import SESSIONS

    before = len(SESSIONS)
    options = {"seed": 7, "beam_count": 24, "steps": 0}
    clean = client.post("/api/perception", json=options).json()
    noisy = client.post("/api/perception", json={**options, "noise_std_m": 0.05}).json()
    assert noisy == client.post(
        "/api/perception", json={**options, "noise_std_m": 0.05}
    ).json()
    assert len(clean["snapshot"]["sensors"]["range"]) == 24
    assert clean["snapshot"]["robot"]["pose"] == noisy["snapshot"]["robot"]["pose"]
    assert clean["snapshot"]["sensors"] != noisy["snapshot"]["sensors"]
    advanced = client.post("/api/perception", json={**options, "steps": 3}).json()
    assert advanced["snapshot"]["tick"] == 3
    assert advanced["snapshot"]["occupancy"]["scan_count"] == 4
    assert not advanced["snapshot"]["running"]
    assert len(SESSIONS) == before
    for invalid in ({"steps": 31}, {"noise_std_m": 0.2}, {"beam_count": 1}):
        assert client.post("/api/perception", json=invalid).status_code == 422
    assert client.get("/api/algorithms/range-sensor/source").json()["code"].startswith("def scan")


def test_iranian_home_has_real_furniture_geometry_and_live_engine() -> None:
    created = client.post("/api/sessions", json={
        "room_layout": "iranian-home", "beam_count": 180, "seed": 7,
    })
    assert created.status_code == 201
    payload = created.json()
    state = payload["snapshot"]
    assert state["room_layout"] == "iranian-home"
    obstacles = {item["id"]: item for item in state["world"]["obstacles"]}
    assert {"living-sofa", "coffee-table", "tv-console", "dining-table",
            "dining-chair-left", "dining-chair-right", "dining-chair-upper",
            "dining-chair-lower", "accent-chair", "outside-floor",
            "wall-partition-west", "wall-partition-east"} == set(obstacles)
    assert state["world"]["floor_outline"] == [
        [0.0, 0.0], [8.0, 0.0], [8.0, 6.0], [2.4, 6.0], [2.4, 3.8], [0.0, 3.8],
    ]
    assert all("rug" not in name for name in obstacles)
    path = "/api/sessions/" + payload["session_id"] + "/commands"
    for command in ("baseline", "coverage", "navigate", "dwa",
                    "battery_mission", "integrated_mission"):
        assert client.post(path, json={"command": "reset"}).status_code == 200
        configured = client.post(path, json={"command": command, "target": [10, 5]})
        assert configured.status_code == 200
        assert configured.json()["room_layout"] == "iranian-home"
        stepped = client.post(path, json={"command": "single_step"})
        assert stepped.status_code == 200
        assert stepped.json()["tick"] == 1
        assert stepped.json()["world"]["obstacles"] == state["world"]["obstacles"]
    moving_state = client.post(path, json={"command": "moving_room"}).json()
    assert moving_state["scenario"] == "moving-room"
    assert moving_state["room_layout"] == state["room_layout"]
    assert moving_state["world"]["obstacles"][:-1] == state["world"]["obstacles"]
    assert client.post(path, json={"command": "static_room"}).json()["world"] == state["world"]
    assert client.post("/api/sessions", json={"room_layout": "unknown"}).status_code == 422
    moving = client.post("/api/sessions", json={
        "room_layout": "iranian-home", "moving_cart": True,
    })
    assert moving.status_code == 201
    assert moving.json()["snapshot"]["world"]["obstacles"][-1]["id"] == "moving-cart"
    assert client.delete("/api/sessions/" + moving.json()["session_id"]).status_code == 204


def test_route_comparison_is_bounded_and_isolated() -> None:
    from cleanmind.api import SESSIONS

    before = len(SESSIONS)
    response = client.post("/api/route-comparison", json={"scenario": "furnished"})
    assert response.status_code == 200
    result = response.json()
    assert result == client.post("/api/route-comparison", json={}).json()
    a, d = result["results"]
    assert a["cost"] == d["cost"]
    assert a["expanded_count"] == len(a["explored"])
    assert d["expanded_count"] == len(d["explored"])
    blocked = client.post("/api/route-comparison", json={"scenario": "blocked"}).json()
    assert all(r["status"] == "no_path" for r in blocked["results"])
    assert client.post("/api/route-comparison", json={"scenario": "invalid"}).status_code == 422
    assert len(SESSIONS) == before
    source = client.get("/api/algorithms/dijkstra/source").json()
    assert source["code"].startswith("def dijkstra")
    assert "use_heuristic=False" in source["code"]


def test_apartment_layout_is_selectable_and_stays_fixed() -> None:
    created = client.post("/api/sessions", json={"room_layout": "apartment", "beam_count": 180})
    assert created.status_code == 201
    payload = created.json()
    state = payload["snapshot"]
    assert state["room_layout"] == "apartment"
    assert len(state["world"]["floor_outline"]) == 8
    assert len(state["world"]["obstacles"]) == 29
    assert {"bath-shower", "bath-basin", "wc-toilet", "wc-basin"} <= {
        item["id"] for item in state["world"]["obstacles"]
    }
    path = "/api/sessions/" + payload["session_id"] + "/commands"
    for command in ("baseline", "coverage", "navigate", "dwa",
                    "battery_mission", "integrated_mission"):
        assert client.post(path, json={"command": "reset"}).status_code == 200
        assert client.post(path, json={"command": command, "target": [10, 5]}).status_code == 200
        step = client.post(path, json={"command": "single_step"}).json()
        assert step["tick"] == 1
        assert step["world"] == state["world"]
    moving_state = client.post(path, json={"command": "moving_room"}).json()
    assert moving_state["scenario"] == "moving-room"
    assert moving_state["room_layout"] == state["room_layout"]
    assert moving_state["world"]["obstacles"][:-1] == state["world"]["obstacles"]
    assert client.post(path, json={"command": "static_room"}).json()["world"] == state["world"]
    moving = client.post("/api/sessions", json={
        "room_layout": "apartment", "moving_cart": True,
    })
    assert moving.status_code == 201
    assert moving.json()["snapshot"]["world"]["obstacles"][-1]["id"] == "moving-cart"
    assert client.delete("/api/sessions/" + moving.json()["session_id"]).status_code == 204


def test_range_telemetry_reports_actual_sensor_configuration() -> None:
    result = client.post("/api/perception", json={
        "beam_count": 90, "noise_std_m": 0.05, "steps": 2,
    })
    assert result.status_code == 200
    payload = result.json()
    sensors = payload["snapshot"]["sensors"]
    config = sensors["range_config"]
    assert config == {"beam_count": 90, "max_range_m": payload["max_range_m"],
                      "noise_std_m": 0.05}
    assert len(sensors["range"]) == config["beam_count"]
    assert all(0 <= reading["distance_m"] <= config["max_range_m"]
               for reading in sensors["range"])
    created = client.post("/api/sessions", json={"beam_count": 180, "room_layout": "apartment"})
    assert created.status_code == 201
    session = created.json()
    initial = session["snapshot"]["sensors"]["range_config"]
    stepped = client.post("/api/sessions/" + session["session_id"] + "/commands",
                          json={"command": "single_step"})
    assert stepped.status_code == 200
    assert stepped.json()["sensors"]["range_config"] == initial
    assert initial["beam_count"] == 180


def test_dispose_session_is_idempotent_and_releases_sequence_state() -> None:
    from cleanmind.api import SEQUENCES, SESSIONS

    created = client.post("/api/sessions", json={"room_layout": "apartment"}).json()
    sid = created["session_id"]
    path = "/api/sessions/" + sid
    engine = SESSIONS[sid]
    assert client.post(path + "/commands", json={"command": "start"}).status_code == 200
    assert client.delete(path).status_code == 204
    assert sid not in SESSIONS
    assert sid not in SEQUENCES
    assert not engine.snapshot()["running"]
    assert client.get(path).status_code == 404
    assert client.post(path + "/commands", json={"command": "single_step"}).status_code == 404
    assert client.delete(path).status_code == 204


def test_repeated_create_dispose_does_not_accumulate_engines() -> None:
    from cleanmind.api import SEQUENCES, SESSIONS

    engines, sequences = set(SESSIONS), set(SEQUENCES)
    for index in range(24):
        created = client.post("/api/sessions", json={"seed": index}).json()
        assert client.delete("/api/sessions/" + created["session_id"]).status_code == 204
    assert set(SESSIONS) == engines
    assert set(SEQUENCES) == sequences


def test_battery_lesson_starts_inside_the_static_room_only() -> None:
    usual = client.post("/api/sessions", json={}).json()
    assert usual["snapshot"]["robot"]["pose"] == {"x": 1.3, "y": 1.1, "heading": 0.0}
    assert client.delete("/api/sessions/" + usual["session_id"]).status_code == 204

    options = {"start_pose": "battery-lesson", "beam_count": 180, "initial_battery_percent": 19}
    created = client.post("/api/sessions", json=options)
    assert created.status_code == 201
    lesson = created.json()
    assert lesson["snapshot"]["robot"]["pose"] == {"x": 2.1, "y": 1.9, "heading": 0.0}
    try:
        prepared = client.post("/api/sessions/" + lesson["session_id"] + "/commands",
                               json={"command": "battery_mission"}).json()
        assert prepared["battery_mission"]["phase"] == "returning"
        assert prepared["navigation"]["status"] == "found"
        assert prepared["robot"]["battery_percent"] == 19
    finally:
        assert client.delete("/api/sessions/" + lesson["session_id"]).status_code == 204
    for incompatible in ({"room_layout": "apartment"}, {"moving_cart": True}):
        assert client.post("/api/sessions", json={**options, **incompatible}).status_code == 422


def test_battery_source_returns_every_mathematical_model_with_exact_lines() -> None:
    from pathlib import Path

    result = client.get("/api/algorithms/battery-mission/source").json()
    assert result["path"] == "backend/src/cleanmind/battery.py"
    source = (Path(__file__).resolve().parents[2] / result["path"]).read_text(encoding="utf-8").splitlines()
    assert result["code"].splitlines() == source[result["line_start"] - 1:result["line_end"]]
    for anchor in ("def energy_cost(", "segments = steps + 1", "if battery > LOW_BATTERY:",
                   "def charging_increment(", "return min(CHARGE_TARGET - battery, CHARGE_RATE * dt)"):
        assert anchor in result["code"]
