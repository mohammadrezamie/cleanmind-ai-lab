"""The automatic demo target must not relax the explicit navigation contract."""

from dataclasses import replace

import pytest

from cleanmind.navigation import choose_demo_goal, traversable_cells
from cleanmind.simulation import SimulationEngine, create_baseline_config


def test_demo_target_uses_only_connected_non_start_cells() -> None:
    safe = {(0, 0), (1, 0), (2, 0), (2, 2)}
    assert choose_demo_goal(safe, (0, 0), (2, 2)) == (2, 0)
    assert choose_demo_goal(safe, (0, 0), (1, 0)) == (1, 0)
    assert choose_demo_goal(safe, (0, 0), (0, 0)) == (1, 0)
    assert choose_demo_goal(safe, (9, 9), (2, 2)) is None
    assert choose_demo_goal({(0, 0)}, (0, 0), (2, 2)) is None
    assert choose_demo_goal({(0, 0), (1, 0), (0, 1)}, (0, 0), (1, 1)) == (0, 1)


@pytest.mark.parametrize("layout", ["baseline", "iranian-home", "apartment"])
def test_demo_route_is_valid_in_each_static_layout(layout: str) -> None:
    config = create_baseline_config(layout)
    config = replace(config, sensor=replace(config.sensor, beam_count=180))
    engine = SimulationEngine(config, seed=7)
    before = engine.snapshot()
    planned = engine.apply_command("navigate_auto")
    route = planned["navigation"]["path"]
    safe = traversable_cells(engine._occupancy, config.robot_radius_m)
    assert planned["navigation"]["status"] == "found"
    assert len(route) > 1
    assert all(cell in safe for cell in route)
    assert route[-1] == planned["navigation"]["goal"]
    assert planned["robot"]["pose"] == before["robot"]["pose"]
    assert not planned["running"]
    assert engine.apply_command("navigate_auto")["navigation"] == planned["navigation"]


def test_missing_demo_goal_cannot_fall_back_to_reactive_motion(monkeypatch) -> None:
    engine = SimulationEngine(create_baseline_config(), seed=7)
    monkeypatch.setattr("cleanmind.simulation.traversable_cells", lambda *_: set())
    before = engine.snapshot()["robot"]["pose"]
    plan = engine.apply_command("navigate_auto")
    assert plan["navigation"]["status"] == "no_reachable_goal"
    assert plan["navigation"]["goal"] is None
    assert plan["active_behaviour"] == "astar_navigation"
    engine.start()
    after = engine.step(0.1)
    assert after["robot"]["pose"] == before
    assert not after["running"]
    assert after["navigation"]["status"] == "no_reachable_goal"
    engine.apply_command("baseline")
    assert engine.snapshot()["active_behaviour"] == "baseline_reactive_avoidance"
