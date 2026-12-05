"""Bounded deterministic planning contest; no simulated motion or wall-clock race."""

from __future__ import annotations

from dataclasses import asdict
from typing import Literal

from cleanmind.planning import astar, dijkstra

RouteScenario = Literal["furnished", "blocked", "open"]


def run_route_comparison(scenario: RouteScenario = "furnished") -> dict:
    """Compare two searches on one explicit configuration-space grid.

    Blocks are already forbidden robot-center cells, not raw physical
    furniture footprints. Both searches receive exactly the same graph.
    Expanded cells are ordered search traces, not physical robot positions
    or timing measurements. Costs use cardinal unit-length edges.
    """
    columns, rows = 20, 12
    start, goal = (1, 1), (17, 9)
    cells = {(x, y) for x in range(columns) for y in range(rows)}
    blocked = set()
    if scenario == "furnished":
        for x, y, width, height in ((5, 1, 3, 7), (10, 6, 5, 3), (15, 2, 2, 3)):
            blocked.update(
                (i, j) for i in range(x, x + width) for j in range(y, y + height)
            )
    elif scenario == "blocked":
        blocked = {(9, y) for y in range(rows)}
    elif scenario != "open":
        raise ValueError("Unknown route scenario")
    traversable = cells - blocked
    results = []
    for name, search in (("astar", astar), ("dijkstra", dijkstra)):
        result = search(traversable, start, goal, diagonal=False)
        results.append({
            "algorithm": name,
            **asdict(result),
            "expanded_count": len(result.explored),
        })
    return {
        "scenario": scenario,
        "columns": columns,
        "rows": rows,
        "start": start,
        "goal": goal,
        "blocked": sorted(blocked),
        "movement": "cardinal",
        "cost_unit": "grid_cells",
        "tie_break": "priority, accumulated cost, cell coordinates",
        "results": results,
    }
