"""Deterministic moving obstacle for a curated educational room."""

from __future__ import annotations

from cleanmind.models import RectObstacle


def moving_obstacle(time_s: float) -> RectObstacle:
    """A small cart travels vertically at 0.30 m/s and reverses at endpoints."""
    span = 2.4
    phase = (0.30 * time_s) % (2 * span)
    y = 0.25 + min(phase, 2 * span - phase)
    return RectObstacle("moving-cart", 2.2, y, 0.35, 0.35, "Moving cart")


def swept_obstacle(before: RectObstacle, after: RectObstacle) -> RectObstacle:
    """Conservative bounding rectangle covering both cart positions."""
    left, bottom = min(before.left, after.left), min(before.bottom, after.bottom)
    right, top = max(before.right, after.right), max(before.top, after.top)
    return RectObstacle(before.obstacle_id, left, bottom, right - left, top - bottom, before.label)
