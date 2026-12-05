# Algorithm tournament and bibliography contract

Owner clarification, 2026-12-05. Add final reference pages, a historical-to-current-to-research comparison of algorithm families, and meaningful simulated robot competitions. The user owns the technical middle. References are projected in three lightweight steps immediately before the final closing page, not crammed onto a single page. Optional Q&A can open the lab. Keep citations local with author, title, year when known, source link and compact reference ID. Link opening is optional; no network request on rendering. Add source IDs next to the relevant scientific/product claim in subsequent implementation; register actual licensed media and attribution separately once obtained. Do not list candidate media as bundled.

## Classification

Basic historical strategies: random/bounce, simple reactive behavior, wall-following and spiral/spot coverage. They may still be useful as fallback, inexpensive behavior or specialized mode; do not describe them as universally obsolete. Classical methods: Dijkstra, A*, grid mapping, localization/SLAM, systematic coverage, DWA. Nav2's current general robotics catalogue lists A*/Dijkstra, DWB (DWA-derived family), Regulated Pure Pursuit, Hybrid A* and MPPI; this demonstrates ongoing robotics relevance, not vacuum-market prevalence. Advanced/research directions: semantic mapping, learned perception, predictive control, RL, VLM/VLA and hybrid task planning with independent safety. Do not claim all these are implemented or used by specific commercial products. Sources: coverage survey https://doi.org/10.1016/j.robot.2013.09.004 ; https://docs.nav2.org/rolling/configuration_and_development/navigation_plugins/ ; https://docs.nav2.org/rolling/configuration_and_development/tuning_guide/ ; https://deepmind.google/models/gemini-robotics/ .

## Competition lanes (proposed, not all implemented)

| Event | Entrants | Same conditions | Report actual metrics |
|---|---|---|---|
| Global route challenge | A* / Dijkstra | Same graph, start/goal, cost and obstacles | Found/no path, cost, expanded nodes; no-path handled |
| Obstacle challenge | Reactive / DWA | Same task, pose, world, seed, velocity limits, budget | Goal success, stops, guards, collisions if independently measured, distance; distinguish static scan and dynamic obstacle |
| Cleaning tournament | Reactive baseline / systematic coverage / optional integrated mission; spot/edge only with valid comparable task | Same accessible-floor denominator, time, seed, initial energy, sensors | Coverage, distance, energy, repeat passes only if measured |
| Return and recharge | Battery threshold vs reserve-aware strategy only after both exist | Same battery model, dock, route obstacles and mission | Dock reached, time, energy reserve, charge cycles, resume success |
| Endurance/failure replay | Integrated mission vs baseline | Matched protocols including blocked routes and moving obstacles | Completion, coverage, guard/recovery events; distinguish world reactions |

Multiple separate arenas, not one crowded dashboard. Compare approaches solving the same objective; no arbitrary composite winner. Display per-metric winner/tie only when computed, do not imply universal superiority; record failures and uncertainty. Run repeated fixed seeds for aggregate claims, preserve all runs and report sample size. Precomputed synchronized Python trajectories labeled replay, real live runs labeled live, deterministic seed and initial conditions visible. No staged race or invented numbers. Larger 3D arenas, then dedicated results pages, clear units. Preserve the existing measured two-controller benchmark; implement new backend experiments independently with unit/API/browser tests. Old/modern/future families all explained; only implemented algorithms receive real executable Python/source highlights. Scientific conceptual alternatives have sources and status.

## Runtime increment

PR #31 adds an algorithm evolution page, three bibliography reveals, and references in agenda. 18 core chapters / 30 minutes planned (6/18/6). References precede final closing so the conclusion remains last; full bibliography can be reopened in overview. Existing real two-controller comparison remains unchanged. New tournament fixtures, media and full visual redesign pending. Exact-head tests and actual screenshots required before merge. Physical rehearsal and owner acceptance still open.
