"""Conservative map-based navigation and a stop-turn-drive waypoint controller."""

from __future__ import annotations

import math

from cleanmind.mapping import Cell, OccupancyGrid
from cleanmind.models import Pose


def traversable_cells(grid: OccupancyGrid, radius_m: float) -> set[Cell]:
    """Inflate all non-free cells, including unknown space, for a circular robot.

    The extra half-cell diagonal covers motion anywhere inside a chosen cell.
    This conservative mask can reject physically feasible paths on sparse maps.
    No ground-truth furniture geometry enters this function.
    """
    r = grid.resolution_m
    clearance = radius_m + r / math.sqrt(2)
    reach = math.ceil(clearance / r + 0.5)
    offsets = [
        (dx, dy)
        for dx in range(-reach, reach + 1)
        for dy in range(-reach, reach + 1)
        if math.hypot(max(abs(dx) - 0.5, 0) * r, max(abs(dy) - 0.5, 0) * r)
        <= clearance
    ]
    free = {
        (x, y)
        for y in range(grid.rows)
        for x in range(grid.columns)
        if grid.state((x, y)) == "free"
    }
    return {
        (x, y)
        for x, y in free
        if clearance <= (x + 0.5) * r <= grid.width_m - clearance
        and clearance <= (y + 0.5) * r <= grid.height_m - clearance
        and all((x + dx, y + dy) in free for dx, dy in offsets)
    }


def waypoint_command(
    pose: Pose,
    target: tuple[float, float],
    dt: float,
    max_linear: float,
    max_angular: float,
) -> tuple[float, float]:
    """Rotate toward a waypoint, then drive straight without overshooting."""
    dx, dy = target[0] - pose.x, target[1] - pose.y
    distance = math.hypot(dx, dy)
    if distance <= 1e-6:
        return 0.0, 0.0
    error = (math.atan2(dy, dx) - pose.heading + math.pi) % (2 * math.pi) - math.pi
    if abs(error) > 1e-8:
        return 0.0, max(-max_angular, min(max_angular, error / dt))
    return min(max_linear, distance / dt), 0.0
