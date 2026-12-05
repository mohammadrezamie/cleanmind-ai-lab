from dataclasses import replace

import pytest

from cleanmind.dynamic_world import moving_obstacle
from cleanmind.geometry import pose_collides
from cleanmind.models import Pose
from cleanmind.simulation import SimulationEngine, create_baseline_config


def test_cart_motion_reverses_deterministically() -> None:
    assert moving_obstacle(0).y == pytest.approx(0.25)
    assert moving_obstacle(4).y == pytest.approx(1.45)
    assert moving_obstacle(8).y == pytest.approx(2.65)
    assert moving_obstacle(12).y == pytest.approx(1.45)
    assert moving_obstacle(16) == moving_obstacle(0)


def test_scenario_switch_pause_and_reset() -> None:
    engine = SimulationEngine()
    initial = engine.apply_command("moving_room")
    assert initial["scenario"] == "moving-room"
    assert len(initial["world"]["obstacles"]) == 4
    assert engine.step() == initial
    engine.start()
    after = engine.step(0.1)
    assert after["world"]["obstacles"][-1]["y"] > initial["world"]["obstacles"][-1]["y"]
    assert after["dynamic_environment"]["cart_time_s"] == pytest.approx(0.1)
    assert after["coverage"]["cleanable_cell_count"] == initial["coverage"]["cleanable_cell_count"]
    assert engine.reset() == initial
    assert engine.apply_command("static_room")["scenario"] == "baseline-room"


def test_cart_yield_is_measured_not_hidden() -> None:
    class StationaryEngine(SimulationEngine):
        def _baseline_command(self, readings):
            return 0.0, 0.0, False

    config = replace(create_baseline_config(), initial_pose=Pose(2.375, 1.1, 0),
                     moving_cart=True)
    engine = StationaryEngine(config)
    engine.start()
    for _ in range(40):
        state = engine.step(0.1)
        assert not pose_collides(engine._pose.x, engine._pose.y,
                                 config.robot_radius_m, engine._current_world())
    assert state["dynamic_environment"]["cart_yields"] > 0
    assert state["dynamic_environment"]["robot_guard_events"] == 0


def test_dwa_in_moving_room_replays_and_reports_rejected_candidates() -> None:
    def replay():
        config = create_baseline_config()
        config = replace(config, moving_cart=True, sensor=replace(config.sensor, beam_count=180))
        engine = SimulationEngine(config)
        engine.apply_command("dwa", target=(13, 5))
        engine.start()
        rejected = 0
        for _ in range(100):
            state = engine.step(0.1)
            assert not pose_collides(engine._pose.x, engine._pose.y,
                                     config.robot_radius_m, engine._current_world())
            decision = state["local_planner"]["decision"]
            rejected += sum(c["score"] is None for c in decision["candidates"])
            if not state["running"]:
                break
        assert rejected > 0
        return state, rejected

    assert replay() == replay()
