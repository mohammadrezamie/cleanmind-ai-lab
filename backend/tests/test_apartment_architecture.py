"""Verify the apartment is connected at physical robot clearance."""

import math
from dataclasses import replace

import pytest

from cleanmind.geometry import pose_collides, raycast_distance
from cleanmind.planning import astar
from cleanmind.scenarios import apartment_world
from cleanmind.simulation import SimulationEngine, create_baseline_config


def test_apartment_outline_and_clearance() -> None:
    world = apartment_world()
    assert world.floor_outline == (
        (0.0, 0.0), (10.0, 0.0), (10.0, 5.8), (8.4, 5.8),
        (8.4, 8.0), (1.6, 8.0), (1.6, 6.3), (0.0, 6.3),
    )
    for x, y in ((0.8, 7.0), (9.0, 7.0), (4.07, 3.0), (5.92, 3.0)):
        assert pose_collides(x, y, 0.18, world)
    for x, y in ((4.07, 1.85), (4.07, 5.25), (5.92, 2.05), (5.92, 5.25), (4.07, 7.1), (5.92, 7.1)):
        assert not pose_collides(x, y, 0.18, world)
    distance, hit = raycast_distance(5.0, 3.0, 0.0, 4.0, world)
    assert hit and distance == pytest.approx(0.85)
    distance, hit = raycast_distance(1.0, 6.0, math.pi / 2, 4.0, world)
    assert hit and distance == pytest.approx(0.3)


def test_all_six_rooms_reachable_in_physical_clearance_graph() -> None:
    world = apartment_world()
    r = 0.20
    free = {(x, y) for x in range(50) for y in range(40)
            if not pose_collides((x + 0.5) * r, (y + 0.5) * r, 0.18, world)}
    start = (6, 5)
    targets = ((10, 8), (15, 27), (33, 12), (33, 25), (16, 35), (33, 35))
    for target in targets:
        assert target in free
        result = astar(free, start, target, diagonal=False)
        assert result.status == "found"
        assert result.path[0] == start and result.path[-1] == target
        assert all(cell in free for cell in result.path)
    engine = SimulationEngine(create_baseline_config("apartment"), seed=7)
    for x, y in engine._cleanable_cells:
        px, py = (x + 0.5) * r, (y + 0.5) * r
        assert not (px <= 1.6 and py >= 6.3)
        assert not (px >= 8.4 and py >= 5.8)


def test_apartment_zones_are_architectural_metadata() -> None:
    world = apartment_world()
    zones = {z.room_id: z for z in world.zones}
    assert set(zones) == {
        "living", "kitchen", "main-bedroom", "guest-bedroom", "bathroom", "wc", "hallway",
    }
    assert zones["bathroom"].finish == zones["wc"].finish == "tile"
    assert zones["living"].finish == "wood"
    state = SimulationEngine(create_baseline_config("apartment"), seed=7).snapshot()
    assert {zone["room_id"] for zone in state["world"]["zones"]} == set(zones)


@pytest.mark.parametrize("layout", ["baseline", "iranian-home", "apartment"])
def test_full_charge_integrated_mission_moves_and_cleans(layout: str) -> None:
    """Check actual motion and new cleaned cells, not merely advancing ticks."""
    config = create_baseline_config(layout)
    config = replace(config, sensor=replace(config.sensor, beam_count=180),
                     initial_battery_percent=100.0)
    engine = SimulationEngine(config, seed=7)
    initial = engine.apply_command("integrated_mission")
    assert initial["battery_mission"]["phase"] == "cleaning"
    engine.start()
    state = initial
    previous_cleaned = initial["coverage"]["cleaned_cell_count"]
    for _ in range(180):
        state = engine.step(0.1)
        pose = state["robot"]["pose"]
        assert not pose_collides(pose["x"], pose["y"], config.robot_radius_m, config.world)
        assert state["coverage"]["cleaned_cell_count"] >= previous_cleaned
        previous_cleaned = state["coverage"]["cleaned_cell_count"]
        assert 0 <= state["robot"]["battery_percent"] <= 100
        if not state["running"]:
            break

    print(f"MISSION {layout}: ticks={state['tick']} "
          f"distance={state['metrics']['distance_travelled_m']}m "
          f"coverage={state['metrics']['coverage_percent']}% "
          f"phase={state['battery_mission']['phase']} "
          f"reason={state['battery_mission']['reason']} "
          f"guard={state['metrics']['blocked_motion_events']}")
    assert state["metrics"]["distance_travelled_m"] > 0.05
    assert state["coverage"]["cleaned_cell_count"] > initial["coverage"]["cleaned_cell_count"]
    assert state["metrics"]["blocked_motion_events"] == 0
    assert state["battery_mission"]["phase"] != "blocked"
