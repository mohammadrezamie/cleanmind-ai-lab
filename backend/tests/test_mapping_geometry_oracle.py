"""Independent cell clipping and ordinary-odds oracle for the classroom map."""

import itertools
import math
import random

import pytest

from cleanmind.mapping import OccupancyGrid
from cleanmind.models import Dock, Pose, RangeReading, RectObstacle, World
from cleanmind.sensors import RangeSensor, RangeSensorConfig

RESOLUTION = 0.5
COLS, ROWS = 12, 8
CELLS = tuple((col, row) for row in range(ROWS) for col in range(COLS))


def crossed_cells(pose: Pose, direction: tuple[float, float], distance: float) -> set:
    """Clip the finite segment independently against each half-open cell."""
    crossed = set()
    for cell in CELLS:
        entry, exit_ = 0.0, distance
        for start, speed, index in zip((pose.x, pose.y), direction, cell, strict=True):
            lower = index * RESOLUTION
            upper = lower + RESOLUTION
            if abs(speed) < 1e-12:
                if not lower <= start < upper:
                    break
            else:
                first, second = sorted(((lower - start) / speed, (upper - start) / speed))
                entry, exit_ = max(entry, first), min(exit_, second)
        else:
            if exit_ - entry > 1e-10:
                crossed.add(cell)
    return crossed


def observations(pose: Pose, readings: tuple[RangeReading, ...]) -> tuple[set, set]:
    free, occupied = set(), set()
    for beam in readings:
        if not beam.valid or not math.isfinite(beam.angle):
            continue
        if not 0 <= beam.distance_m <= math.hypot(COLS * RESOLUTION, ROWS * RESOLUTION):
            continue
        angle = pose.heading + beam.angle
        direction = math.cos(angle), math.sin(angle)
        free |= crossed_cells(pose, direction, beam.distance_m)
        if beam.hit:
            # At exact grid boundaries, the upper cell belongs to the hit only
            # when the beam is not travelling in the negative direction.
            point = tuple(
                start + speed * beam.distance_m
                for start, speed in zip((pose.x, pose.y), direction, strict=True)
            )
            indices = []
            for part, speed in zip(point, direction, strict=True):
                scaled = part / RESOLUTION
                grid_line = round(scaled)
                if math.isclose(scaled, grid_line, abs_tol=1e-10, rel_tol=0):
                    indices.append(grid_line - int(speed < -1e-12))
                else:
                    indices.append(math.floor(scaled))
            cell = tuple(indices)
            if cell in CELLS:
                occupied.add(cell)
    return free - occupied, occupied


def check_trace(scans: list[tuple[Pose, tuple[RangeReading, ...]]]) -> None:
    grid = OccupancyGrid(COLS * RESOLUTION, ROWS * RESOLUTION, RESOLUTION)
    odds = dict.fromkeys(CELLS, 1.0)
    for count, (pose, beams) in enumerate(scans, 1):
        free, occupied = observations(pose, beams)
        for cell in free:
            odds[cell] = max(math.exp(-4), odds[cell] * math.exp(-0.7))
        for cell in occupied:
            odds[cell] = min(math.exp(4), odds[cell] * math.exp(1.4))
        probabilities = [odds[cell] / (1 + odds[cell]) for cell in CELLS]
        states = [
            "free" if p <= 0.35 else "occupied" if p >= 0.65 else "unknown"
            for p in probabilities
        ]
        snapshot = grid.snapshot()
        assert snapshot["scan_count"] == count - 1
        grid.update_scan(pose, beams)
        snapshot = grid.snapshot()
        assert (snapshot["scan_count"], snapshot["rows"], snapshot["columns"]) == (
            count, ROWS, COLS
        )
        assert snapshot["probabilities"] == [round(p, 4) for p in probabilities]
        assert snapshot["states"] == states
        assert snapshot["counts"] == {s: states.count(s) for s in ("free", "occupied", "unknown")}


@pytest.mark.parametrize("quadrant", range(4))
def test_grid_trace_handles_corners_conflicts_saturation_and_invalid_beams(quadrant: int) -> None:
    heading = quadrant * math.pi / 2
    pose = Pose(3.0, 2.0, heading)
    trace = (
        RangeReading(0.0, 0.5, True),
        RangeReading(0.0, 2.0, False),
        RangeReading(math.pi / 4, math.sqrt(0.5), True),
        RangeReading(math.pi / 4, math.sqrt(2.0), False),
        RangeReading(math.pi, 3.0, False),
    )
    invalid = (
        RangeReading(0.0, 0.5, True, False),
        RangeReading(math.nan, 0.5, True),
        RangeReading(0.0, math.nan, True),
        RangeReading(0.0, 10.0, True),
        RangeReading(0.0, -0.5, True),
    )
    check_trace([(pose, trace + trace + invalid)] * 12 + [(pose, (trace[1], trace[3]))] * 16)


@pytest.mark.parametrize("seed", [41, 79, 181])
def test_measured_scans_fuse_to_independent_occupancy_snapshots(seed: int) -> None:
    generator = random.Random(seed)
    world = World(6.0, 4.0, (
        RectObstacle("primary", 2.1, 0.8, 0.7, 1.2),
        RectObstacle("secondary", 3.7, 2.4, 1.0, 0.6),
    ), Dock(0.3, 0.3))
    scanner = RangeSensor(RangeSensorConfig(beam_count=24, max_range_m=2.3, noise_std_m=0.02))
    points = ((0.75, 0.75), (5.25, 1.25), (2.25, 3.25), (4.15, 0.55))
    scans = []
    for x, y in itertools.islice(itertools.cycle(points), 48):
        pose = Pose(x, y, generator.uniform(-math.pi, math.pi))
        scans.append((pose, scanner.scan(pose, world, generator)))
    check_trace(scans)
