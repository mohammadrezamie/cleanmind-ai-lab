from dataclasses import replace

import pytest

from cleanmind.mapping import OccupancyGrid
from cleanmind.models import Pose
from cleanmind.navigation import traversable_cells, waypoint_command
from cleanmind.simulation import SimulationEngine, create_baseline_config


def test_unknown_cells_are_not_traversable() -> None:
    grid = OccupancyGrid(4, 4, 0.2)
    assert traversable_cells(grid, 0.18) == set()


def test_waypoint_speed_and_turn_limits() -> None:
    linear, angular = waypoint_command(Pose(0, 0, 0), (0.01, 0), 0.1, 0.25, 1.2)
    assert linear == pytest.approx(0.1)
    assert angular == 0
    assert waypoint_command(Pose(0, 0, 0), (0, 1), 0.1, 0.25, 1.2) == (0, 1.2)


def make_engine() -> SimulationEngine:
    config = create_baseline_config()
    return SimulationEngine(replace(config, sensor=replace(config.sensor, beam_count=180)))


def test_navigation_reaches_known_goal_using_python() -> None:
    engine = make_engine()
    planned = engine.apply_command("navigate", target=(10, 5))
    assert planned["navigation"]["status"] == "found"
    assert planned["navigation"]["path"]
    assert not planned["running"]
    engine.start()
    for _ in range(200):
        snapshot = engine.step(0.1)
        if not snapshot["running"]:
            break
    assert snapshot["navigation"]["status"] == "arrived"
    assert snapshot["robot"]["pose"]["x"] == pytest.approx(2.1)
    assert snapshot["robot"]["pose"]["y"] == pytest.approx(1.1)
    assert snapshot["metrics"]["blocked_motion_events"] == 0
    assert engine.reset()["navigation"]["status"] == "idle"


def test_invalid_goal_never_falls_back_to_reactive_motion() -> None:
    engine = make_engine()
    before = engine.snapshot()["robot"]["pose"]
    plan = engine.apply_command("navigate", target=(39, 29))
    assert plan["navigation"]["status"] == "invalid_endpoint"
    engine.start()
    assert engine.step()["robot"]["pose"] == before
    assert not engine.snapshot()["running"]
    with pytest.raises(ValueError):
        engine.apply_command("navigate", target=(400, 0))
