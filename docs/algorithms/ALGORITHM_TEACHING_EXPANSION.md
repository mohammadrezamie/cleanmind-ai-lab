# Expanded algorithm teaching and cleaning/docking research

Owner instruction, 2026-12-05. Proposed scope, not implementation evidence. Keep the 16-chapter / 30-minute proposed presentation from ../research/HISTORY_MEDIA_AND_FUTURE_AI.md; add progressive steps or optional appendix cards rather than crowding the core. Priority is a coherent, deep set of real Python lessons plus a concise alternatives atlas. The selection reflects educational relevance and established robotics literature, not measured commercial market prevalence; proprietary robot implementations are generally undisclosed.

## Tier A: explain algorithm, source, mathematics and actual behavior

| Technique | Current status | Required next teaching/implementation work |
|---|---|---|
| Range ray casting and seeded sensor noise | Real Python range-sensor source | Show ray geometry, hit/free/no-hit, noise vs true range and sensor limits |
| Occupancy grid / log odds | Known-pose Python mapping | Reveal observed cells, update equation and actual source; verify constants and unknown state |
| A* | Real grid search | Show priority queue, g/h/f, explored cells, actual route and no-path case |
| Dijkstra | Proposed comparison; do not claim independent implementation yet | Add a tested zero-heuristic A* specialization or distinct Python reference; compare on equal graph and costs, record expanded nodes |
| Reactive navigation | Real baseline | Show actual range thresholds, speed/turn and limits; distinguish from pure random walk |
| Systematic sweep / Boustrophedon-style | Real row-wise reachable known-space coverage, not full cellular decomposition | Show planned rows, swept footprint, residual cells and obstacle detours; explain difference from full BCD |
| DWA | Real standalone controller and bounded recovery supervisor | Show feasible v/w pairs, sampled trajectories, stopping/clearance, objective and no-safe-action; static scan assumptions remain explicit |
| Energy-aware return | Real simplified battery mission | Show threshold and estimated return reserve, real A* route to known dock, unreachable/insufficient-energy behavior |
| Dock / charge / resume state machine | Real simplified position-tolerance and percentage charging model | Animate actual state transitions; show preserved coverage; distinguish physical docking pose/contacts and electrical charging from simulator model |
| Integrated mission | Real bounded supervisor | Show nominal tracking vs recovery and simulator guard interventions separately |
| SLAM and MCL | Conceptual localization chapter; no actual pose estimator/SLAM | Explain SLAM vs known-pose map and MCL in known map. Prioritize a deterministic educational MCL Python exercise only if implemented and tested; full joint SLAM is not a release prerequisite. Show particle weights, resampling, pose error and uncertainty if real. Never present conceptual equations as executed code. |

Each executable lesson requires a real function/path and source anchor, typed readable English Python, natural Persian explanation, one mathematical relationship with defined variables/units, worked example labeled illustrative, inputs/outputs, actual observed trace, limitation, implementation-specific complexity and edge-case tests. Do not equate heuristic worst-case complexity with measured timing. Present concise blocks in physically LTR code view, no fake execution cursor, no manual page scrolling. Explain familiar concepts first; full reference source remains in lab/appendix. No new dependencies merely for algorithm count.

## Tier B: short alternative-method atlas

Use 1–2 sentence Persian summaries, small meaningful comparison diagrams and documented use case; no mandatory full implementation. Group by function so the audience does not face a wall of names.

| Family | Alternatives and distinction |
|---|---|
| Cleaning / coverage | Spiral spot coverage, wall-following edge coverage, random/bounce baseline, full boustrophedon cellular decomposition, Spanning Tree Coverage (STC), backtracking spiral, frontier exploration for unknown regions. The latter is exploration, not proof of clean coverage. |
| Global routes | D* Lite incremental replanning; Theta* any-angle grid paths; Hybrid A* heading/kinematic constraints; RRT/RRT* sampling methods. Not all are preferable for a circular indoor vacuum. |
| Localization | EKF sensor fusion / localization; particle filters; graph SLAM / visual SLAM. Distinguish estimation from map building. |
| Local control | Pure Pursuit geometric tracking; VFH obstacle histogram; potential fields and local minima; MPC/MPPI predictive control. |
| Mission and learning | Behavior Trees, priority/zone scheduling, dirt-triggered repeat passes, reinforcement learning and learned visual recognition. Label research or potential use; no specific proprietary implementation claims. |

For named methods not backed by a source in this register, verify a primary paper or official documentation before publishing the card. Do not imply rare/common market share without evidence.

## Cleaning, return and docking choreography

1. Show difference between destination navigation and coverage: random/bounce, serpentine sweep, edge/spot as conceptual overlays, then actual coverage state. Use cleaned floor footprint, residual reachable area, repeated-pass ratio if measured; do not invent dirty-cell sensors or repeat metrics. Add controlled spot/edge/zone scenarios only if actual Python state and tests support them.
2. Return is a decision, not a timer: compare remaining battery with threshold and route-energy estimate; show actual selected return path, unreachable dock and changed-route reserve checks. Exact thresholds and coefficients must come from Python source.
3. Physical industry architecture: travel to pre-dock staging pose, detect/refine dock pose (e.g. IR or visual fiducial depending on product), align and approach, verify contact/current or charging state, retry/abort within bounds, undock and resume. This is a conceptual comparison with general mobile robotics docking, not a claim about a particular vacuum. Current CleanMind uses known dock coordinates and position tolerance, not physical connectors/heading alignment. Add educational pose/alignment demo only with real Python validation and clear label.
4. Show charging and resume as actual FSM transitions, accelerated simulated percentage-points per second (not electrical physics), preserved cleaned-cell memory, route selection and recovery failure.
5. Fair Algorithm Battle: equal world/seed/budget; show actual data even when differences are small. Add a cleaning-focused and low-battery experiment where meaningful, not a fabricated dramatic winner.

## References (accessed 2026-12-05)

- Hart, Nilsson, Raphael (1968), A* foundational paper: https://doi.org/10.1109/TSSC.1968.300136
- Galceran and Carreras (2013), coverage planning survey: https://www.sciencedirect.com/science/article/pii/S092188901300167X
- Choset (2000), boustrophedon cellular decomposition: https://doi.org/10.1023/A:1008958800904
- STC / Spiral-STC original paper: https://www.sciencedirect.com/science/article/pii/S0925772102001104
- Fox, Burgard, Thrun (1997), DWA: https://publications.ri.cmu.edu/the-dynamic-window-approach-to-collision-avoidance
- Koenig and Likhachev (2002), D* Lite: https://ocs.aaai.org/Library/AAAI/2002/aaai02-072.php
- Nav2 state estimation (AMCL and SLAM Toolbox): https://ros-navigation.github.io/mkdocs.nav2.org/lyrical/getting_started/navigation_concepts/state_estimation/
- Nav2 planner/controller catalogue: https://docs.nav2.org/jazzy/configuration_and_development/configuration_guide/
- Nav2 Smac A* planner family: https://docs.nav2.org/jazzy/configuration_and_development/configuration_guide/planners_plugins/smac/
- Nav2 docking architecture: https://docs.nav2.org/jazzy/configuration_and_development/configuration_guide/core_servers/configuring_docking_server/ and https://api.nav2.org/nav2-jazzy/html/md_nav2_docking_README.html
- Preserve prior SLAM and product sources in ../research/PRODUCT_RESEARCH.md. Validate each algorithm against the project implementation before quoting equations, constants or capabilities.

## Visual evidence baseline

Verified artifact 15925731384, browser workflow 47502676183, exact PR #29 head 2b32e93f. Downloaded archive and inspected actual contact sheet from six selected images (opening, anatomy, A* math/source, inspection-mode live room, integrated mission source, benchmark results). Archive contains 27 PNG screenshots. Existing opening/anatomy model occupies too little visual space, comparison chart is small with low information hierarchy, and text can be difficult at projection size. IDE alignment and actual Python examples are visible. This is baseline evidence, not proof of motion quality or new scope. Preserve before/after comparison. No generated mockup as evidence. Next: implement scope, then verify every actual step, media playback, code and live state, and repackage.

## Latest owner clarification — lightweight expanded deck

[MINIMAL_CINEMATIC_STORYBOARD.md](../MINIMAL_CINEMATIC_STORYBOARD.md) is the proposed replacement page-level blueprint: 42 focused core pages / 30 minutes plus optional Q&A/lab, split explanation, execution, code and measured comparisons. Preserve the verified 14-chapter runtime until incremental replacement passes. The 16-page proposal is superseded as a design target. Eight narrative sections and 7/11/12-minute planned speaker groups; no claim of implementation or rehearsed timing. Start with a shared-session A* concept/arena/code slice, then expand. Real robot behavior and evidence override decorative effects.

## Owner clarification — references and algorithm tournament

See [ALGORITHM_TOURNAMENT_AND_REFERENCES.md](ALGORITHM_TOURNAMENT_AND_REFERENCES.md) for projected bibliography, historical/current/research classification, matched competition lanes, metrics, and implementation gates. Current candidate adds 18 core chapters with 30 planned minutes; existing two-controller benchmark remains, new competitions are proposed. References before closing; do not falsely classify classical algorithms as obsolete.
