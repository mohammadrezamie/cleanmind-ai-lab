import heapq
import math
import random

import pytest

from cleanmind.planning import astar, dijkstra


def test_optimal_diagonal_and_cardinal_paths() -> None:
    cells = {(x, y) for x in range(5) for y in range(5)}
    result = astar(cells, (0, 0), (4, 3))
    assert result.cost == pytest.approx(3 * math.sqrt(2) + 1)
    assert result.path[0] == (0, 0) and result.path[-1] == (4, 3)
    assert astar(cells, (0, 0), (4, 3), diagonal=False).cost == 7


def test_corner_cutting_and_unreachable_goal() -> None:
    result = astar({(0, 0), (1, 1)}, (0, 0), (1, 1))
    assert result.status == "no_path"
    assert result.cost is None
    assert not result.path


def test_invalid_endpoint_and_start_equals_goal() -> None:
    assert astar({(0, 0)}, (0, 0), (1, 1)).status == "invalid_endpoint"
    result = astar({(0, 0)}, (0, 0), (0, 0))
    assert result.path == ((0, 0),)
    assert result.cost == 0


def reference_cost(cells: set, start: tuple, goal: tuple, diagonal: bool) -> float | None:
    """Independent Dijkstra oracle for randomized grid comparisons."""
    queue = [(0.0, start)]
    visited = set()
    while queue:
        cost, cell = heapq.heappop(queue)
        if cell in visited:
            continue
        visited.add(cell)
        if cell == goal:
            return cost
        x, y = cell
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                if not (dx or dy) or (dx and dy and not diagonal):
                    continue
                neighbour = (x + dx, y + dy)
                if neighbour not in cells or neighbour in visited:
                    continue
                if dx and dy and not {(x + dx, y), (x, y + dy)} <= cells:
                    continue
                heapq.heappush(queue, (cost + math.hypot(dx, dy), neighbour))
    return None


@pytest.mark.parametrize("diagonal", [False, True])
def test_astar_matches_dijkstra_on_100_seeded_grids(diagonal: bool) -> None:
    rng = random.Random(612)
    start, goal = (0, 0), (7, 7)
    for _ in range(100):
        cells = {(x, y) for x in range(8) for y in range(8) if rng.random() > 0.25}
        cells.update((start, goal))
        result = astar(cells, start, goal, diagonal=diagonal)
        expected = reference_cost(cells, start, goal, diagonal)
        zero_heuristic = dijkstra(cells, start, goal, diagonal=diagonal)
        assert zero_heuristic.status == result.status
        if expected is None:
            assert zero_heuristic.cost is None
        else:
            assert zero_heuristic.cost == pytest.approx(expected)
        assert zero_heuristic == astar(cells, start, goal, diagonal=diagonal, use_heuristic=False)
        if expected is None:
            assert result.cost is None
            assert not result.path
        else:
            assert result.cost == pytest.approx(expected)
            assert result.path[0] == start and result.path[-1] == goal
            assert set(result.path) <= cells
            for (x, y), (nx, ny) in zip(result.path, result.path[1:]):
                dx, dy = nx - x, ny - y
                assert max(abs(dx), abs(dy)) == 1
                if dx and dy:
                    assert diagonal and (nx, y) in cells and (x, ny) in cells
        assert result == astar(cells, start, goal, diagonal=diagonal)
