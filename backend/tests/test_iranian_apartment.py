"""Independent family apartment geometry and physical reachability."""

from dataclasses import replace

import pytest

from cleanmind.dynamic_world import moving_obstacle
from cleanmind.geometry import pose_collides, raycast_distance
from cleanmind.planning import astar
from cleanmind.scenarios import iranian_apartment_world
from cleanmind.simulation import SimulationEngine, create_baseline_config


def test_family_apartment_geometry_and_room_reachability() -> None:
    world = iranian_apartment_world()
    assert world.floor_outline == (
        (0.0, 0.0), (12.0, 0.0), (12.0, 7.0), (10.5, 7.0),
        (10.5, 9.0), (1.5, 9.0), (1.5, 7.0), (0.0, 7.0),
    )
    assert {zone.room_id for zone in world.zones} == {
        "living", "kitchen", "main-bedroom", "guest-bedroom", "bathroom", "wc", "hallway",
    }
    free = {(x, y) for x in range(60) for y in range(45)
            if not pose_collides((x + 0.5) * 0.2, (y + 0.5) * 0.2, 0.18, world)}
    # Independent known points in each room, not the inferred robot map.
    for target in ((10, 8), (21, 27), (39, 12), (39, 27), (20, 40), (38, 40), (29, 20)):
        assert target in free
        assert astar(free, (6, 5), target, diagonal=False).status == "found"
    for y in (2.05, 5.6, 8.0):
        assert not pose_collides(5.07, y, 0.18, world)
        assert not pose_collides(6.92, y, 0.18, world)
    for x, y in ((5.07, 3.0), (6.92, 3.0), (0.7, 8.0), (11.4, 8.0)):
        assert pose_collides(x, y, 0.18, world)
    distance, hit = raycast_distance(6.0, 3.0, 0.0, 4.0, world)
    assert hit and distance == pytest.approx(0.85)


@pytest.mark.parametrize("moving", [False, True])
def test_family_apartment_session_uses_actual_python_world(moving: bool) -> None:
    base = create_baseline_config("iranian-apartment")
    config = replace(base, moving_cart=moving, sensor=replace(base.sensor, beam_count=180))
    engine = SimulationEngine(config, seed=7)
    before = engine.snapshot()
    assert before["room_layout"] == "iranian-apartment"
    assert before["world"]["width_m"] == 12.0
    assert before["world"]["height_m"] == 9.0
    assert len(before["world"]["zones"]) == 7
    if moving:
        assert moving_obstacle(0.0, "iranian-apartment").x == 5.65
        assert any(o["id"] == "moving-cart" for o in before["world"]["obstacles"])
    engine.apply_command("integrated_mission")
    engine.start()
    for _ in range(30):
        state = engine.step(0.1)
        pose = state["robot"]["pose"]
        assert not pose_collides(pose["x"], pose["y"], config.robot_radius_m, config.world)
        if not state["running"]:
            break
    assert state["metrics"]["distance_travelled_m"] > 0.05
    assert state["metrics"]["blocked_motion_events"] == 0
    assert state["coverage"]["cleaned_cell_count"] >= before["coverage"]["cleaned_cell_count"]
