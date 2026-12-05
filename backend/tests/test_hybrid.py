from dataclasses import replace

from cleanmind.hybrid import supervise_waypoint
from cleanmind.models import Pose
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
            if not state["running"]:
                break
        assert state["scenario"] == "moving-room"
        assert state["dynamic_environment"]["cart_time_s"] > 0
        assert state["metrics"]["blocked_motion_events"] >= 0
        return states
    assert run() == run()
