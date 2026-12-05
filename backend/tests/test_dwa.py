import math

import pytest

from cleanmind.dwa import dynamic_window, scan_points
from cleanmind.models import Pose, RangeReading
from cleanmind.simulation import SimulationEngine


def test_window_limits_and_deterministic_selection() -> None:
    args = (Pose(0, 0, 0), (2, 0), (0.1, 0.0), (), 0.1, 0.18, (0.25, 1.2))
    decision = dynamic_window(*args)
    assert decision == dynamic_window(*args)
    assert decision.selected is not None
    for candidate in decision.candidates:
        assert 0.05 - 1e-9 <= candidate.linear <= 0.15 + 1e-9
        assert abs(candidate.angular) <= 0.24 + 1e-9
        assert len(candidate.points) == 9
    selected = decision.candidates[decision.selected]
    assert selected.linear == pytest.approx(0.15)
    assert selected.angular == pytest.approx(0)


def test_close_obstacle_rejects_all_unsafe_rollouts() -> None:
    decision = dynamic_window(
        Pose(0, 0, 0), (2, 0), (0.2, 0), ((0.15, 0),),
        0.1, 0.18, (0.25, 1.2),
    )
    assert decision.selected is None
    assert all(candidate.score is None for candidate in decision.candidates)


def test_scan_points_include_wall_returns_not_max_range_misses() -> None:
    readings = (RangeReading(0, 4, False), RangeReading(math.pi / 2, 1, False),
                RangeReading(0, 2, True), RangeReading(0, 1, True, False))
    points = scan_points(Pose(0, 0, 0), readings, 4)
    assert len(points) == 2
    assert points[0] == pytest.approx((0, 1))
    assert points[1] == (2, 0)


def test_local_goal_executes_and_reset_restores_baseline() -> None:
    engine = SimulationEngine()
    initial = engine.apply_command("dwa", target=(10, 5))
    assert initial["active_behaviour"] == "dwa_local"
    assert initial["local_planner"]["decision"]["selected"] is not None
    assert not initial["running"]
    engine.start()
    for _ in range(100):
        state = engine.step(0.1)
        if not state["running"]:
            break
    assert state["local_planner"]["status"] == "arrived"
    assert state["metrics"]["blocked_motion_events"] == 0
    assert state["robot"]["pose"]["x"] == pytest.approx(2.1, abs=0.12)
    assert engine.reset()["local_planner"]["status"] == "idle"
