"""Exhaustive small-grid checks for the educational coverage scheduler.

Use an independent fixed-point connectivity oracle rather than repeating
the production queue algorithm. The contract is reachable known space,
not a promise to cover an entire physical room.
"""

import math
from itertools import product

from cleanmind.coverage import choose_coverage_target, swept_at_pose
from cleanmind.models import Pose


GRID = tuple(product(range(3), repeat=2))


def reachable_oracle(safe, start):
    if start not in safe:
        return set()
    connected = {start}
    while True:
        grown = connected | {
            cell for cell in safe
            if any(
                abs(cell[0] - x) + abs(cell[1] - y) == 1
                for x, y in connected
            )
        }
        if grown == connected:
            return grown
        connected = grown


def test_every_three_by_three_mask_start_and_sweep_pattern():
    """512 masks × 9 starts × 4 sweep patterns = 18,432 cases."""
    for mask in range(1 << len(GRID)):
        safe = {cell for i, cell in enumerate(GRID) if mask & (1 << i)}
        for start in GRID:
            reachable = reachable_oracle(safe, start)
            patterns = (
                set(),
                {start},
                {cell for cell in GRID if sum(cell) % 2 == 0},
                set(GRID) | {(9, 9)},
            )
            for swept in patterns:
                before_safe, before_swept = safe.copy(), swept.copy()
                result = choose_coverage_target(safe, start, swept)
                remaining = reachable - swept
                assert result.reachable == len(reachable)
                assert result.remaining == len(remaining)
                assert safe == before_safe and swept == before_swept
                if not remaining:
                    assert result.goal is None
                    continue
                assert result.goal in remaining
                first_row = min(y for _, y in remaining)
                row_columns = [x for x, y in remaining if y == first_row]
                expected_x = max(row_columns) if first_row % 2 else min(row_columns)
                assert result.goal == (expected_x, first_row)


def test_disconnected_cells_remain_unswept_when_known_component_is_exhausted():
    safe = {(0, 0), (1, 0), (2, 1), (2, 2)}
    swept = {(0, 0), (1, 0)}
    result = choose_coverage_target(safe, (0, 0), swept)
    assert result.goal is None
    assert result.reachable == 2
    assert result.remaining == 0
    assert safe - swept == {(2, 1), (2, 2)}


def test_sweep_matches_cell_center_geometry_at_grid_edges():
    """Compare clipped production bounds with a full-grid distance oracle."""
    for columns, rows in ((1, 1), (3, 5), (7, 4)):
        for resolution in (0.1, 0.2, 0.5):
            for x, y in product(
                (-resolution, 0.0, resolution / 2, resolution,
                 columns * resolution, (columns + 1) * resolution),
                (-resolution, 0.0, resolution / 2,
                 rows * resolution, (rows + 1) * resolution),
            ):
                for radius in (0.0, resolution / 2, resolution, resolution * 2.1):
                    expected = {
                        (col, row)
                        for col in range(columns)
                        for row in range(rows)
                        if math.hypot(
                            (col + 0.5) * resolution - x,
                            (row + 0.5) * resolution - y,
                        ) <= radius
                    }
                    assert swept_at_pose(
                        Pose(x, y, 0.0), radius, resolution, columns, rows
                    ) == expected
