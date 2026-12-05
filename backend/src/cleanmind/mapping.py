"""Sensor-only occupancy mapping with known pose and rectangular bounds."""

from __future__ import annotations

import math
from collections.abc import Iterator

from cleanmind.models import Pose, RangeReading

Cell = tuple[int, int]


def ray_cells(
    x: float, y: float, angle: float, distance: float, resolution: float
) -> Iterator[Cell]:
    """Traverse grid cells intersected over a positive length, excluding endpoint."""
    if distance <= 0:
        return
    dx, dy = math.cos(angle), math.sin(angle)
    dx = 0.0 if abs(dx) < 1e-12 else dx
    dy = 0.0 if abs(dy) < 1e-12 else dy
    col, row = math.floor(x / resolution), math.floor(y / resolution)
    sx, sy = (1 if dx > 0 else -1), (1 if dy > 0 else -1)
    tx = ((col + (dx > 0)) * resolution - x) / dx if dx else math.inf
    ty = ((row + (dy > 0)) * resolution - y) / dy if dy else math.inf
    dtx = resolution / abs(dx) if dx else math.inf
    dty = resolution / abs(dy) if dy else math.inf
    t = 0.0
    while t < distance:
        next_t = min(tx, ty)
        if next_t > t:
            yield col, row
        if next_t >= distance or math.isclose(next_t, distance, rel_tol=0, abs_tol=1e-12):
            break
        if math.isclose(tx, ty, rel_tol=0, abs_tol=1e-12):
            col, row = col + sx, row + sy
            tx, ty = tx + dtx, ty + dty
        elif tx < ty:
            col += sx
            tx += dtx
        else:
            row += sy
            ty += dty
        t = next_t


class OccupancyGrid:
    """Bounded log odds inferred from range readings, not furniture geometry."""

    def __init__(self, width_m: float, height_m: float, resolution_m: float) -> None:
        if not all(math.isfinite(v) and v > 0 for v in (width_m, height_m, resolution_m)):
            raise ValueError("map dimensions and resolution must be finite and positive")
        self.width_m, self.height_m, self.resolution_m = width_m, height_m, resolution_m
        self.columns = math.ceil(width_m / resolution_m)
        self.rows = math.ceil(height_m / resolution_m)
        self._odds: dict[Cell, float] = {}
        self.scan_count = 0

    def inside(self, cell: Cell) -> bool:
        col, row = cell
        return 0 <= col < self.columns and 0 <= row < self.rows

    def cell_at(self, x: float, y: float) -> Cell:
        return math.floor(x / self.resolution_m), math.floor(y / self.resolution_m)

    def update_scan(self, pose: Pose, readings: tuple[RangeReading, ...]) -> None:
        """Fuse one range scan: free along rays, occupied at detected endpoints."""
        free: set[Cell] = set()
        occupied: set[Cell] = set()
        resolution = self.resolution_m
        for reading in readings:
            if (
                not reading.valid
                or not math.isfinite(reading.angle)
                or not math.isfinite(reading.distance_m)
                or reading.distance_m < 0
            ):
                continue
            angle = pose.heading + reading.angle
            distance = reading.distance_m
            if distance > math.hypot(self.width_m, self.height_m):
                continue
            free.update(
                cell for cell in ray_cells(pose.x, pose.y, angle, distance, resolution)
                if self.inside(cell)
            )
            if reading.hit:
                # A tiny offset selects the obstacle side of a grid-boundary hit.
                endpoint = distance + resolution * 1e-8
                hit = self.cell_at(
                    pose.x + endpoint * math.cos(angle),
                    pose.y + endpoint * math.sin(angle),
                )
                if self.inside(hit):
                    occupied.add(hit)

        # L = log(p/(1-p)); at most one observation per cell per scan.
        for cell in free - occupied:
            self._odds[cell] = max(-4.0, self._odds.get(cell, 0.0) - 0.7)
        for cell in occupied:
            self._odds[cell] = min(4.0, self._odds.get(cell, 0.0) + 1.4)
        self.scan_count += 1

    def probability(self, cell: Cell) -> float:
        return 1.0 / (1.0 + math.exp(-self._odds.get(cell, 0.0)))

    def state(self, cell: Cell) -> str:
        probability = self.probability(cell)
        if probability >= 0.65:
            return "occupied"
        if probability <= 0.35:
            return "free"
        return "unknown"

    def snapshot(self) -> dict:
        """Return inferred map in row-major order."""
        probabilities = []
        states = []
        counts = {"unknown": 0, "free": 0, "occupied": 0}
        for row in range(self.rows):
            for col in range(self.columns):
                cell = (col, row)
                state = self.state(cell)
                states.append(state)
                probabilities.append(round(self.probability(cell), 4))
                counts[state] += 1
        return {
            "columns": self.columns,
            "rows": self.rows,
            "resolution_m": self.resolution_m,
            "probabilities": probabilities,
            "states": states,
            "counts": counts,
            "scan_count": self.scan_count,
        }
