# CleanMind AI Lab — Agent Handoff

Read [PROJECT_SPEC.md](PROJECT_SPEC.md), [ARCHITECTURE.md](ARCHITECTURE.md), [ALGORITHMS.md](ALGORITHMS.md), [PRESENTATION_PLAN.md](PRESENTATION_PLAN.md), and [ROADMAP.md](ROADMAP.md) before editing. These documents define the final 25–30 minute classroom deliverable and acceptance criteria.

## Checkpoint — 2026-12-05

- Phase 1 merged via PR #2.
- Phase 2 merged via [PR #5](https://github.com/mohammadrezamie/cleanmind-ai-lab/pull/5) at 6762e67bfa2d78c698fd9e1d8fc74ef4a8ab5491. All four checks on PR head aba46421fe0e4b2f7f7ba2ff54484914ac9dbd05 succeeded: [Python](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/47476473737), [frontend](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/47476473709), [browser](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/47476473730), [Windows launcher](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/47476473700).
- Phase 3 tracker: [issue #4](https://github.com/mohammadrezamie/cleanmind-ai-lab/issues/4).
- Phase 3A merged via PR #6 at cb5dd2814729f0346cff95e757285a37f67df64d; all four CI workflows passed on the PR head.
- Active branch: feat/astar-navigation. Inspect its actual head and open PR before editing.
- Phase 3B implementation: 4d08858e6332cb85608f5c207ddd942d5bc1ab1d (Python control), 340a3084af6f9059cdb46d393605c0d4f1597f63 (browser, API tests). Python CI run 47483326289: 46 tests passed, Ruff, compile and smoke checks passed. Other exact-head workflow results must be checked before merging.
- Phase 3A implementation commits: 8baa50d8a4f66f00168fa848bdc4d95817a6bf3a (core), 2d861cd9f6319f31ba4f8a1c6e1f8d5f37ff4bb2 (API and browser).
- Windows development launch: run scripts/start-dev.ps1 from repo root. Initial setup requires internet; offline restart still needs verification.

## Phase 3A work

Added Python occupancy-grid mapping from range observations, DDA ray traversal, bounded per-scan log-odds updates, live inferred map telemetry, separate browser map and exact source selector. The mapper assumes known pose and rectangular map extents, not ground-truth furniture geometry. It is not SLAM.

Added standalone Python A* with cardinal and optional diagonal movement, octile/Manhattan heuristics, no diagonal corner cutting, explored/frontier traces, and randomized tests against a Dijkstra reference. Phase 3B connects A* to motion using a conservative footprint-clearance mask derived only from inferred free cells. Python executes stop-turn-drive waypoints. The browser allows selecting a target and visualizes the path and explored/frontier cells. Planning pauses the robot; Start executes the path. Unsafe or invalid routes stop instead of falling back to reactive movement. The browser uses 180 sensor beams for a sufficiently dense map; 3D displays a sampled subset.

Mapping and standalone A* tests passed and were merged. Navigation implementation and tests are on the active branch. Do not mark the entire autonomy phase complete until all integration gates pass.

## Next actions

1. Inspect exact-head CI for feat/astar-navigation; fix actual failures, merge only when green.
2. Add systematic coverage with reachable-free-cell scheduling, measured coverage and deterministic tests. Add a map-change replan policy (current A* stops and requires a new route), then integrate local avoidance.
3. Add systematic coverage, DWA, deterministic moving obstacles, battery-aware docking and resume; preserve the baseline for fair comparisons.
4. Add synchronized source annotations, bilingual presentation chapters, sourced real-world research and rehearsal/fallback packaging per the roadmap.

## Language boundary — explicit owner clarification

Only the robot's code and its intelligence algorithms are required to be Python. All other aspects of the presentation are deliberately technology-agnostic: use whatever languages, libraries, 3D engines, animation systems, design tools, or packaging methods best serve the classroom experience. React/TypeScript/Three.js are current choices, not mandatory constraints. Do not move robot intelligence into a rendering layer or show illustrative code in place of the real Python implementation. Preserve the 25–30 minute presentation, local reliability, excellent typography, and quality-over-quantity priorities.

## Known limitations and quality gates

Reactive baseline and map-constrained A* waypoint movement are implemented on the active branch. A* is cardinal-only in motion mode; diagonal graph search exists independently. Automatic replanning, moving-obstacle avoidance and battery-aware docking remain unimplemented. Phase 2 has a single room; the Windows launcher smoke test is not a disconnected-network rehearsal. Session lifetime and multiple WebSocket subscribers need hardening. The map uses simple point-ray measurements and known pose; the inferred grid is not a safety-certified representation. No final presentation release exists.

Keep every showcased intelligence algorithm in Python and display its actual executed source. No LLM or cloud dependency, fabricated metrics, or duplicated TypeScript decision logic. Repository documentation, issues and comments must be English; UI can be bilingual. Use coherent PRs, report exact test results, and update this checkpoint after every meaningful milestone. Preserve MIT license and cite external sources. No credentials in the repository.
