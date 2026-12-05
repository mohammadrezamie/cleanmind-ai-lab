# CleanMind AI Lab — Agent Handoff

Read [PROJECT_SPEC.md](PROJECT_SPEC.md), [ARCHITECTURE.md](ARCHITECTURE.md), [ALGORITHMS.md](ALGORITHMS.md), [PRESENTATION_PLAN.md](PRESENTATION_PLAN.md), and [ROADMAP.md](ROADMAP.md) before editing. These documents define the final 25–30 minute classroom deliverable and acceptance criteria.

## Checkpoint — 2026-12-05

- Phase 1 merged via PR #2.
- Phase 2 merged via [PR #5](https://github.com/mohammadrezamie/cleanmind-ai-lab/pull/5) at 6762e67bfa2d78c698fd9e1d8fc74ef4a8ab5491. All four checks on PR head aba46421fe0e4b2f7f7ba2ff54484914ac9dbd05 succeeded: [Python](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/47476473737), [frontend](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/47476473709), [browser](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/47476473730), [Windows launcher](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/47476473700).
- Phase 3 tracker: [issue #4](https://github.com/mohammadrezamie/cleanmind-ai-lab/issues/4).
- Active branch: feat/occupancy-grid-astar. Inspect its actual head and open PR before editing.
- Phase 3A implementation commits: 8baa50d8a4f66f00168fa848bdc4d95817a6bf3a (core), 2d861cd9f6319f31ba4f8a1c6e1f8d5f37ff4bb2 (API and browser).
- Windows development launch: run scripts/start-dev.ps1 from repo root. Initial setup requires internet; offline restart still needs verification.

## Phase 3A work

Added Python occupancy-grid mapping from range observations, DDA ray traversal, bounded per-scan log-odds updates, live inferred map telemetry, separate browser map and exact source selector. The mapper assumes known pose and rectangular map extents, not ground-truth furniture geometry. It is not SLAM.

Added standalone Python A* with cardinal and optional diagonal movement, octile/Manhattan heuristics, no diagonal corner cutting, explored/frontier traces, and randomized tests against a Dijkstra reference. A* does not yet control the robot and has no footprint inflation adapter yet.

Tests are authored but must be verified on the exact branch head. Do not mark the phase complete until the corresponding CI and integration gates pass.

## Next actions

1. Inspect CI and fix actual failures; independently review mapper edge cases and A* oracle tests.
2. Connect A* to a conservative traversability mask derived from occupancy probabilities and robot footprint, expose target/route/search traces, then execute waypoints in Python. Unknown cells are not free. Distinguish path preview from control.
3. Add systematic coverage, DWA, deterministic moving obstacles, battery-aware docking and resume; preserve the baseline for fair comparisons.
4. Add synchronized source annotations, bilingual presentation chapters, sourced real-world research and rehearsal/fallback packaging per the roadmap.

## Language boundary — explicit owner clarification

Only the robot's code and its intelligence algorithms are required to be Python. All other aspects of the presentation are deliberately technology-agnostic: use whatever languages, libraries, 3D engines, animation systems, design tools, or packaging methods best serve the classroom experience. React/TypeScript/Three.js are current choices, not mandatory constraints. Do not move robot intelligence into a rendering layer or show illustrative code in place of the real Python implementation. Preserve the 25–30 minute presentation, local reliability, excellent typography, and quality-over-quantity priorities.

## Known limitations and quality gates

Only reactive baseline movement is currently implemented. Phase 2 has a single room; the Windows launcher smoke test is not a disconnected-network rehearsal. Session lifetime and multiple WebSocket subscribers need hardening. The map uses simple point-ray measurements and known pose; the inferred grid is not a safety-certified representation. No final presentation release exists.

Keep every showcased intelligence algorithm in Python and display its actual executed source. No LLM or cloud dependency, fabricated metrics, or duplicated TypeScript decision logic. Repository documentation, issues and comments must be English; UI can be bilingual. Use coherent PRs, report exact test results, and update this checkpoint after every meaningful milestone. Preserve MIT license and cite external sources. No credentials in the repository.
