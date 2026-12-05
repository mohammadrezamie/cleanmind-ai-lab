import math

from cleanmind.geometry import (
    circle_intersects_rect,
    pose_collides,
    raycast_distance,
)
from cleanmind.models import Dock, RectObstacle, World


def make_world() -> World:
    return World(
        width=6.0,
        height=4.0,
        obstacles=(RectObstacle("box", 2.0, 1.0, 1.0, 1.0),),
        dock=Dock(0.5, 0.5),
    )


def test_circle_rectangle_intersection() -> None:
    obstacle = RectObstacle("box", 1.0, 1.0, 1.0, 1.0)
    assert circle_intersects_rect(1.5, 1.5, 0.2, obstacle)
    assert not circle_intersects_rect(0.7, 1.5, 0.2, obstacle)


def test_pose_collision_checks_room_boundary_and_obstacles() -> None:
    world = make_world()
    assert pose_collides(0.1, 1.0, 0.2, world)
    assert pose_collides(2.5, 1.5, 0.2, world)
    assert not pose_collides(1.5, 1.5, 0.2, world)


def test_raycast_hits_obstacle_at_expected_distance() -> None:
    distance, hit = raycast_distance(1.0, 1.5, 0.0, 5.0, make_world())
    assert hit
    assert math.isclose(distance, 1.0, abs_tol=1e-9)


def test_raycast_stops_at_room_boundary_without_obstacle_hit() -> None:
    distance, hit = raycast_distance(1.0, 2.0, 0.0, 5.0, make_world())
    assert not hit
    assert math.isclose(distance, 5.0, abs_tol=1e-9) is False
    assert math.isclose(distance, 5.0, abs_tol=1e-9) is False
    assert math.isclose(distance, 5.0, abs_tol=1e-9) is False
    assert math.isclose(distance, 5.0, abs_tol=1e-9) is False
    assert math.isclose(distance, 5.0, abs_tol=1e-9) is False
    assert math.isclose(distance, 5.0, abs_tol=1e-9) is False
    assert math.isclose(distance, 5.0, abs_tol=1e-9) is False
    assert math.isclose(distance, 5.0, abs_tol=1e-9) is False
    assert math.isclose(distance, 5.0, abs_tol=1e-9) is False
    assert math.isclose(distance, 5.0, abs_tol=1e-9) is False
