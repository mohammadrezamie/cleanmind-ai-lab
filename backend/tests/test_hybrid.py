import math
from dataclasses import replace

import pytest

from cleanmind.geometry import pose_collides
from cleanmind.hybrid import supervise_waypoint
from cleanmind.models import Dock, Pose, RangeReading, World
from cleanmind.simulation import SimulationEngine, create_baseline_config


def run_supervisor(obstacles, safe):
    return supervise_waypoint(
        Pose(0.5, 0.5, 0), (0.7, 0.5), (0.25, 0), (0, 0),
        obstacles, safe, 0.2, 0.1, 0.18, (0.25, 1.2),
    )


def test_nominal_and_actual_dwa_recovery() -> None:
    safe = {(x, y) for x in range(1, 5) for y in range(1, 5)}
    assert run_supervisor((), safe).mode == "tracking"
    result = run_supervisor(((0.82, 0.5),), safe)
    assert result.mode == "dwa_recovery"
    assert result.decision is not None and result.decision.selected is not None
    candidate = result.decision.candidates[result.decision.selected]
    assert result.command == (candidate.linear, candidate.angular)
    assert candidate.score is not None
    assert result == run_supervisor(((0.82, 0.5),), safe)


def test_fails_closed_for_unknown_and_near_obstacle() -> None:
    assert run_supervisor((), set()).mode == "blocked"
    safe = {(x, y) for x in range(1, 5) for y in range(1, 5)}
    result = run_supervisor(((0.6, 0.5),), safe)
    assert result.mode == "blocked"
    assert result.command == (0, 0)


def test_integrated_static_return_and_resume() -> None:
    config = create_baseline_config()
    config = replace(config, initial_battery_percent=19,
                     sensor=replace(config.sensor, beam_count=180))
    engine = SimulationEngine(config)
    initial = engine.apply_command("integrated_mission")
    assert initial["local_supervisor"]["enabled"]
    assert initial["battery_mission"]["phase"] == "returning"
    engine.start()
    seen = set()
    for _ in range(400):
        state = engine.step(0.2)
        seen.add(state["local_supervisor"]["mode"])
        if state["battery_mission"]["charge_cycles"] or not state["running"]:
            break
    assert "tracking" in seen
    assert state["battery_mission"]["charge_cycles"] == 1
    assert state["battery_mission"]["phase"] == "cleaning"
    assert state["metrics"]["blocked_motion_events"] == 0
    assert engine.apply_command("baseline")["local_supervisor"]["enabled"] is False
    assert engine.reset()["local_supervisor"]["enabled"] is False


def test_moving_cart_integrated_mission_replay() -> None:
    config = create_baseline_config()
    config = replace(config, moving_cart=True, initial_battery_percent=19,
                     sensor=replace(config.sensor, beam_count=180))
    def run():
        engine = SimulationEngine(config)
        engine.apply_command("integrated_mission")
        engine.start()
        states = []
        for _ in range(120):
            state = engine.step(0.2)
            states.append(state)
            pose = state["robot"]["pose"]
            assert not pose_collides(pose["x"], pose["y"], config.robot_radius_m,
                                     engine._current_world())
            if not state["running"]:
                break
        assert state["scenario"] == "moving-room"
        assert state["dynamic_environment"]["cart_time_s"] > 0
        assert state["local_supervisor"]["enabled"]
        assert state["battery_mission"]["phase"] in ("returning", "charging", "cleaning", "blocked", "complete")
        return states
    assert run() == run()


def test_engine_executes_selected_recovery_on_fresh_sensor_observation(monkeypatch) -> None:
    config = create_baseline_config()
    config = replace(
        config, world=World(4, 3, (), Dock(0.7, 1.1)),
        initial_pose=Pose(1.3, 1.1, math.pi), initial_battery_percent=19,
        sensor=replace(config.sensor, beam_count=180),
    )
    engine = SimulationEngine(config)
    assert engine.apply_command("integrated_mission")["navigation"]["status"] == "found"
    original = engine._sensor.scan

    def unexpected_observation(pose, world, rng):
        readings = original(pose, world, rng)
        return (RangeReading(0.0, 0.32, True), *readings[1:])

    # A synthetic new sensor hit isolates the local supervisor from global map
    # updates. It is not a claim of passing a moving physical obstacle.
    monkeypatch.setattr(engine._sensor, "scan", unexpected_observation)
    engine.start()
    state = engine.step(0.1)
    assert state["local_supervisor"]["mode"] == "dwa_recovery"
    assert state["local_supervisor"]["recovery_ticks"] == 1
    decision = state["local_planner"]["decision"]
    selected = decision["candidates"][decision["selected"]]
    assert state["robot"]["linear_velocity_mps"] == pytest.approx(selected["linear"], abs=1e-6)
    assert state["robot"]["angular_velocity_rps"] == pytest.approx(selected["angular"], abs=1e-6)
    assert state["metrics"]["distance_travelled_m"] > 0
    assert state["metrics"]["blocked_motion_events"] == 0



@pytest.mark.parametrize("moving", [False, True])
def test_integrated_supervisor_waits_only_in_dynamic_mode(monkeypatch, moving) -> None:
    from cleanmind.dwa import Decision
    from cleanmind.hybrid import SupervisorResult

    base = create_baseline_config()
    config = replace(base, moving_cart=moving, initial_battery_percent=19,
                     sensor=replace(base.sensor, beam_count=180))
    engine = SimulationEngine(config)
    initial = engine.apply_command("integrated_mission")
    assert initial["battery_mission"]["phase"] == "returning"
    assert initial["navigation"]["status"] == "found"
    monkeypatch.setattr("cleanmind.simulation.supervise_waypoint",
                        lambda *args: SupervisorResult((0, 0), "blocked", Decision((), None)))
    engine.start()
    state = engine.step(0.1)
    assert state["robot"]["pose"] == initial["robot"]["pose"]
    if not moving:
        assert state["battery_mission"]["reason"] == "local_recovery_blocked"
        assert not state["running"]
        assert state["dynamic_environment"]["wait_s"] == 0
        return
    assert state["local_supervisor"]["mode"] == "waiting_for_clearance"
    assert state["battery_mission"]["phase"] == "returning"
    assert state["running"]
    assert state["dynamic_environment"]["wait_s"] == pytest.approx(0.1)
    assert state["battery_mission"]["return_estimate"] == initial["battery_mission"]["return_estimate"]
    assert state["robot"]["battery_percent"] < initial["robot"]["battery_percent"]
    for _ in range(29):
        state = engine.step(0.1)
        assert state["robot"]["pose"] == initial["robot"]["pose"]
    assert state["battery_mission"]["reason"] == "dynamic_wait_timeout"
    assert state["dynamic_environment"]["wait_timeouts"] == 1
    assert state["dynamic_environment"]["wait_s"] == pytest.approx(3.0)
    assert not state["running"]


def test_integrated_wait_resumes_only_on_admissible_scan_decision(monkeypatch) -> None:
    from cleanmind.dwa import Decision
    from cleanmind.hybrid import SupervisorResult

    base = create_baseline_config()
    engine = SimulationEngine(replace(base, moving_cart=True, initial_battery_percent=19,
                                      sensor=replace(base.sensor, beam_count=180)))
    initial = engine.apply_command("integrated_mission")
    engine.start()
    with monkeypatch.context() as patch:
        patch.setattr("cleanmind.simulation.supervise_waypoint",
                      lambda *args: SupervisorResult((0, 0), "blocked", Decision((), None)))
        state = engine.step(0.1)
        assert state["local_supervisor"]["mode"] == "waiting_for_clearance"
    state = engine.step(0.1)
    assert state["local_supervisor"]["mode"] in ("tracking", "dwa_recovery")
    assert state["dynamic_environment"]["wait_resumes"] == 1
    assert state["dynamic_environment"]["wait_timeouts"] == 0
    assert state["battery_mission"]["phase"] == "returning"
    assert state["navigation"]["goal"] == initial["navigation"]["goal"]
    assert state["metrics"]["blocked_motion_events"] == 0


def test_integrated_wait_preserves_return_reserve(monkeypatch) -> None:
    from cleanmind.dwa import Decision
    from cleanmind.hybrid import SupervisorResult

    base = create_baseline_config()
    engine = SimulationEngine(replace(base, moving_cart=True, initial_battery_percent=19,
                                      sensor=replace(base.sensor, beam_count=180)))
    initial = engine.apply_command("integrated_mission")
    assert initial["battery_mission"]["phase"] == "returning"
    # Isolate a near-reserve condition after a valid route has been planned.
    engine._battery_percent = engine._return_estimate
    monkeypatch.setattr("cleanmind.simulation.supervise_waypoint",
                        lambda *args: SupervisorResult((0, 0), "blocked", Decision((), None)))
    engine.start()
    state = engine.step(0.1)
    assert state["battery_mission"]["reason"] == "insufficient_reserve"
    assert not state["running"]
    assert state["dynamic_environment"]["wait_s"] == 0
    assert state["robot"]["pose"] == initial["robot"]["pose"]



def test_supervisor_reports_all_applicable_constraints_without_changing_selection() -> None:
    blocked = run_supervisor((), set())
    assert blocked.decision is not None
    assert blocked.decision.selected is None
    assert all("unknown_space" in c.rejection_reasons for c in blocked.decision.candidates)
    assert any("stationary_command" in c.rejection_reasons for c in blocked.decision.candidates)
    result = run_supervisor(((0.82, 0.5),), {(x, y) for x in range(1, 5) for y in range(1, 5)})
    assert result.decision is not None
    assert result.decision.selected is not None
    assert result.decision.candidates[result.decision.selected].rejection_reasons == ()
    for c in result.decision.candidates:
        assert bool(c.rejection_reasons) == (c.score is None)
        assert c.required_clearance > 0
