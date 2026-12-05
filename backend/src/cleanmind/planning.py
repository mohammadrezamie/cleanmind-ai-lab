"""Explainable A* search on an explicitly supplied traversable grid."""

from __future__ import annotations

import heapq
import math
from dataclasses import dataclass

from cleanmind.mapping import Cell


@dataclass(frozen=True, slots=True)
class SearchResult:
    path: tuple[Cell, ...]
    explored: tuple[Cell, ...]
    frontier: tuple[Cell, ...]
    cost: float | None
    status: str


def astar(
    traversable: set[Cell], start: Cell, goal: Cell, *, diagonal: bool = True
) -> SearchResult:
    """Find a shortest grid path using Manhattan or octile distance.

    Costs are in grid-cell units. Unknown and blocked cells must not appear
    in traversable. Footprint inflation belongs to the caller.
    """
    if start not in traversable or goal not in traversable:
        return SearchResult((), (), (), None, "invalid_endpoint")

    def heuristic(cell: Cell) -> float:
        dx, dy = abs(cell[0] - goal[0]), abs(cell[1] - goal[1])
        if diagonal:
            return max(dx, dy) + (math.sqrt(2.0) - 1.0) * min(dx, dy)
        return float(dx + dy)

    moves = [(1, 0), (0, 1), (-1, 0), (0, -1)]
    if diagonal:
        moves += [(1, 1), (-1, 1), (-1, -1), (1, -1)]
    costs = {start: 0.0}
    parents: dict[Cell, Cell] = {}
    explored: list[Cell] = []
    closed: set[Cell] = set()
    queue = [(heuristic(start), 0.0, start)]

    while queue:
        _, current_cost, current = heapq.heappop(queue)
        if current in closed or current_cost > costs[current]:
            continue
        closed.add(current)
        explored.append(current)
        if current == goal:
            path = [goal]
            while path[-1] != start:
                path.append(parents[path[-1]])
            return SearchResult(
                tuple(reversed(path)), tuple(explored),
                tuple(sorted(set(costs) - closed)), current_cost, "found"
            )

        x, y = current
        for dx, dy in moves:
            neighbour = (x + dx, y + dy)
            if neighbour not in traversable or neighbour in closed:
                continue
            # Both adjacent cardinal cells must be safe before a diagonal move.
            if dx and dy and (
                (x + dx, y) not in traversable or (x, y + dy) not in traversable
            ):
                continue
            step_cost = math.sqrt(2.0) if dx and dy else 1.0
            new_cost = current_cost + step_cost
            if new_cost >= costs.get(neighbour, math.inf):
                continue
            costs[neighbour] = new_cost
            parents[neighbour] = current
            heapq.heappush(queue, (new_cost + heuristic(neighbour), new_cost, neighbour))

    return SearchResult((), tuple(explored), (), None, "no_path")
