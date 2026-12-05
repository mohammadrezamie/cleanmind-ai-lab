"""Systematic row-wise coverage of the currently reachable inferred free space."""

from __future__ import annotations

import math
from collections import deque
from dataclasses import dataclass

from cleanmind.mapping import Cell
from cleanmind.models import Pose


@dataclass(frozen=True, slots=True)
class CoverageChoice:
    goal: Cell | None
    reachable: int
    remaining: int


def choose_coverage_target(
    safe: set[Cell], start: Cell, swept: set[Cell]
) -> CoverageChoice:
    """Flood-fill the reachable component, then select in alternating row order.

    This is a grid-based serpentine scheduler, not exact cellular decomposition.
    Connectivity and visitation are derived from the robot's own map and pose.
    """
    if start not in safe:
        return CoverageChoice(None, 0, 0)
    reachable = {start}
    queue = deque([start])
    while queue:
        x, y = queue.popleft()
        for cell in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if cell in safe and cell not in reachable:
                reachable.add(cell)
                queue.append(cell)

    remaining = reachable - swept
    if not remaining:
        return CoverageChoice(None, len(reachable), 0)

    # Alternate the direction in each successive grid row.
    goal = min(remaining, key=lambda cell: (cell[1], cell[0] if cell[1] % 2 == 0 else -cell[0]))
    return CoverageChoice(goal, len(reachable), len(remaining))


def swept_at_pose(
    pose: Pose, radius: float, resolution: float, columns: int, rows: int
) -> set[Cell]:
    """Estimate swept cell centres from the footprint and known pose alone."""
    return {
        (x, y)
        for x in range(max(0, math.floor((pose.x - radius) / resolution)),
                       min(columns, math.floor((pose.x + radius) / resolution) + 1))
        for y in range(max(0, math.floor((pose.y - radius) / resolution)),
                       min(rows, math.floor((pose.y + radius) / resolution) + 1))
        if math.hypot((x + 0.5) * resolution - pose.x, (y + 0.5) * resolution - pose.y)
        <= radius
    }
