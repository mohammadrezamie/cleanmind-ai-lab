# Persian guided mathematics and measurement hierarchy

All 23 guided formula headings are Persian; inspect-mode titles and equation strings remain unchanged. The guided live evidence becomes a compact labeled readout sourced directly from the same Python snapshot, retaining actual source and formula orientation LTR. Coverage shows measured cleanable-cell denominator rather than remaining planner targets; battery uses percent for state and percentage points (pp) for reserve and charge increments. No new controller or fabricated measurement. The illustrative worked example remains explicitly hypothetical. A browser regression verifies the frozen coverage readout against the actual pause response, Persian titles, equation/code direction and projector fit. Existing all-step audits remain required; actual visual review and exact-head CI pending.

## Battery model and source links

The battery lesson previously returned only the decision function, so the code link for consumption, return reserve, and charging pointed to an unrelated condition. The allowlisted endpoint now returns the exact battery module with one-based source lines. Each of the four formulas highlights its own line: energy per tick, return segments, low-battery decision, or capped charge per tick. The simulator calls the same extracted charging expression, preserving the rate, target, transitions, and numerical behavior. No added slide, synthetic measurement, network dependency, or physical battery-performance claim.

## Shortest-path correctness on small grids

The offline Python test evaluates both A* and Dijkstra across all 512 occupancy
masks of a 3×3 grid, all 81 ordered start/goal pairs, and both motion rules:
165,888 search cases. An independent Floyd–Warshall distance matrix checks
shortest path cost without reusing the production priority queue or heuristic.
The test distinguishes invalid endpoints, disconnected endpoints, and real
paths; valid diagonals require both adjacent orthogonal cells, and the actual
path edges must sum to the same cost as the reference. This establishes only
the stated discrete-grid correctness, not a sensor, timing, or robot result.
