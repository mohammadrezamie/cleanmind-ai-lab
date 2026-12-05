"""Geometry helpers shared by sensors and motion integration."""

from __future__ import annotations

import math

from cleanmind.models import RectObstacle, World


_EPSILON = 1e-10


def point_in_rect(x: float, y: float, rect: RectObstacle) -> bool:
    """Return whether a point lies inside or on a rectangle."""

    return rect.left <= x <= rect.right and rect.bottom <= y <= rect.top


def circle_intersects_rect(
    x: float,
    y: float,
    radius: float,
    rect: RectObstacle,
) -> bool:
    """Return whether a circle overlaps an axis-aligned rectangle."""

    closest_x = min(max(x, rect.left), rect.right)
    closest_y = min(max(y, rect.bottom), rect.top)
    dx = x - closest_x
    dy = y - closest_y
    return dx * dx + dy * dy <= radius * radius


def pose_collides(
    x: float,
    y: float,
    radius: float,
    world: World,
) -> bool:
    """Check room boundaries and static obstacles for a circular robot footprint."""

    if x - radius < 0.0 or y - radius < 0.0:
        return True
    if x + radius > world.width or y + radius > world.height:
        return True
    return any(circle_intersects_rect(x, y, radius, obstacle) for obstacle in world.obstacles)


def ray_rect_distance(
    origin_x: float,
    origin_y: float,
    direction_x: float,
    direction_y: float,
    rect: RectObstacle,
) -> float | None:
    """Return the nearest non-negative ray/rectangle intersection distance."""

    t_min = -math.inf
    t_max = math.inf

    for origin, direction, lower, upper in (
        (origin_x, direction_x, rect.left, rect.right),
        (origin_y, direction_y, rect.bottom, rect.top),
    ):
        if abs(direction) < _EPSILON:
            if origin < lower or origin > upper:
                return None
            continue

        first = (lower - origin) / direction
        second = (upper - origin) / direction
        near, far = sorted((first, second))
        t_min = max(t_min, near)
        t_max = min(t_max, far)
        if t_max < t_min:
            return None

    if t_max < 0.0:
        return None
    return max(0.0, t_min)


def ray_world_exit_distance(
    origin_x: float,
    origin_y: float,
    direction_x: float,
    direction_y: float,
    world: World,
) -> float:
    """Return the distance at which a ray exits the rectangular room."""

    candidates: list[float] = []

    if direction_x > _EPSILON:
        candidates.append((world.width - origin_x) / direction_x)
    elif direction_x < -_EPSILON:
        candidates.append((0.0 - origin_x) / direction_x)

    if direction_y > _EPSILON:
        candidates.append((world.height - origin_y) / direction_y)
    elif direction_y < -_EPSILON:
        candidates.append((0.0 - origin_y) / direction_y)

    positive = [distance for distance in candidates if distance >= 0.0]
    return min(positive) if positive else math.inf


def raycast_distance(
    origin_x: float,
    origin_y: float,
    angle: float,
    max_range_m: float,
    world: World,
) -> tuple[float, bool]:
    """Cast one ray and return (measured distance, whether an obstacle was hit).

    The room boundary limits the ray but is not reported as an obstacle hit.
    Static obstacles are reported as hits.
    """

    direction_x = math.cos(angle)
    direction_y = math.sin(angle)
    nearest_obstacle = math.inf

    for obstacle in world.obstacles:
        distance = ray_rect_distance(
            origin_x,
            origin_y,
            direction_x,
            direction_y,
            obstacle,
        )
        if distance is not None:
            nearest_obstacle = min(nearest_obstacle, distance)

    room_exit = ray_world_exit_distance(
        origin_x,
        origin_y,
        direction_x,
        direction_y,
        world,
    )
    nearest_limit = min(max_range_m, room_exit)
    if nearest_obstacle <= nearest_limit:
        return nearest_obstacle, True
    return nearest_limit, False
