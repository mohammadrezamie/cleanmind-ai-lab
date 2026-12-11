"""Deterministic physical moving-cart challenge for curated layouts."""

from __future__ import annotations

from cleanmind.geometry import circle_intersects_rect
from cleanmind.models import Pose, RectObstacle, World

# Lower-left x, start y, vertical travel in metres. Baseline is unchanged.
_ROUTES = {
    "baseline": (2.2, 0.25, 2.4),
    "iranian-home": (1.85, 0.25, 3.10),
    "apartment": (4.70, 1.60, 4.0),
    "iranian-apartment": (5.65, 1.60, 5.5),
}
CART_SPEED_MPS = 0.30


def moving_obstacle(time_s: float, layout: str = "baseline") -> RectObstacle:
    """Travel at a fixed speed and reverse at the route endpoints."""
    x, start, span = _ROUTES[layout]
    phase = (CART_SPEED_MPS * time_s) % (2 * span)
    y = start + min(phase, 2 * span - phase)
    return RectObstacle("moving-cart", x, y, 0.35, 0.35, "Moving cart")


def swept_obstacle(before: RectObstacle, after: RectObstacle) -> RectObstacle:
    """Conservative bounding rectangle covering both cart positions."""
    left, bottom = min(before.left, after.left), min(before.bottom, after.bottom)
    right, top = max(before.right, after.right), max(before.top, after.top)
    return RectObstacle(before.obstacle_id, left, bottom, right - left, top - bottom, before.label)


def validate_cart_route(world: World, layout: str, initial_pose: Pose, radius: float) -> None:
    """Reject the entire route if it crosses static geometry or the dock."""
    start = moving_obstacle(0, layout)
    span = _ROUTES[layout][2]
    route = swept_obstacle(start, moving_obstacle(span / CART_SPEED_MPS, layout))
    if route.left < 0 or route.bottom < 0 or route.right > world.width or route.top > world.height:
        raise ValueError("moving cart route outside room")
    if any(route.left <= obstacle.right and route.right >= obstacle.left
           and route.bottom <= obstacle.top and route.top >= obstacle.bottom
           for obstacle in world.obstacles):
        raise ValueError("moving cart route intersects static geometry")
    if circle_intersects_rect(world.dock.x, world.dock.y, 0.34, route):
        raise ValueError("moving cart route intersects dock")
    if circle_intersects_rect(initial_pose.x, initial_pose.y, radius, start):
        raise ValueError("moving cart intersects initial robot pose")
