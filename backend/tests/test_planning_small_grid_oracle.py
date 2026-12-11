"""All 3x3 occupancy masks, with an independent Floyd–Warshall path oracle."""

from collections.abc import Callable
from itertools import product
from math import hypot, inf, isclose

import pytest

from cleanmind.planning import SearchResult, astar, dijkstra

Cell = tuple[int, int]
GRID = tuple(product(range(3), repeat=2))


def edges(cells: tuple[Cell, ...], diagonal: bool) -> dict[tuple[Cell, Cell], float]:
    free = set(cells)
    weights = {}
    for a, b in product(cells, repeat=2):
        dx, dy = abs(a[0] - b[0]), abs(a[1] - b[1])
        if max(dx, dy) != 1:
            continue
        if dx == dy and (not diagonal or not {(a[0], b[1]), (b[0], a[1])} <= free):
            continue
        weights[a, b] = hypot(dx, dy)
    return weights


def verify_search(
    search: Callable[..., SearchResult],
    a: Cell,
    b: Cell,
    diagonal: bool,
    free: set[Cell],
    weights: dict[tuple[Cell, Cell], float],
    reference: float,
) -> None:
    result = search(free, a, b, diagonal=diagonal)
    assert len(set(result.explored)) == len(result.explored)
    assert len(set(result.frontier)) == len(result.frontier)
    assert set(result.explored) | set(result.frontier) <= free
    assert not set(result.explored) & set(result.frontier)
    if a not in free or b not in free:
        assert result == SearchResult((), (), (), None, "invalid_endpoint")
    elif reference == inf:
        assert result.status == "no_path"
        assert result.cost is None and not result.path and not result.frontier
        assert result.explored[0] == a and b not in result.explored
    else:
        assert result.status == "found" and result.cost is not None
        assert result.path[0] == a and result.path[-1] == b
        assert result.explored[0] == a and result.explored[-1] == b
        assert len(set(result.path)) == len(result.path)
        path_cost = sum(weights[s, t] for s, t in zip(result.path, result.path[1:]))
        assert isclose(path_cost, reference, abs_tol=1e-12)
        assert isclose(result.cost, reference, abs_tol=1e-12)


@pytest.mark.parametrize("diagonal", [False, True])
def test_every_occupancy_and_endpoint_pair_matches_independent_distance_matrix(
    diagonal: bool,
) -> None:
    for mask in range(1 << len(GRID)):
        cells = tuple(cell for idx, cell in enumerate(GRID) if mask & (1 << idx))
        free = set(cells)
        weights = edges(cells, diagonal)
        distance = {
            (a, b): 0.0 if a == b else weights.get((a, b), inf)
            for a, b in product(cells, repeat=2)
        }
        # The reference relaxes all routes by allowed intermediate vertices.
        # It shares neither the production priority queue nor its heuristic.
        for via, a, b in product(cells, repeat=3):
            distance[a, b] = min(distance[a, b], distance[a, via] + distance[via, b])
        for a, b in product(GRID, repeat=2):
            reference = distance.get((a, b), inf)
            for search in (astar, dijkstra):
                verify_search(search, a, b, diagonal, free, weights, reference)
