# CleanMind AI Lab — Delivery Roadmap

## Delivery principle

Build a complete, testable vertical slice before expanding. Every milestone should leave the repository in a state that another developer or agent can understand and continue.

## Phase 0 — Product contract and handoff

**Status:** Complete.

- [x] Initialize public repository.
- [x] Record product specification.
- [x] Record architecture direction.
- [x] Define algorithm teaching scope.
- [x] Define 25–30 minute presentation narrative.
- [x] Define agent handoff contract.
- [x] Create tracked implementation issue #1.
- [x] Confirm team names and instructor details before adding them to the UI.

## Phase 1 — Python simulation core

**Status:** Complete and merged into main by PR #2.

- [x] Python package and development dependencies.
- [x] Typed world, robot pose, obstacle, dock, and sensor models.
- [x] Deterministic fixed-step execution and seeded random generation.
- [x] Collision geometry and unicycle motion integration.
- [x] 360-degree ray-cast range sensor with optional seeded noise.
- [x] Furnished baseline room and repeatable reset.
- [x] Simple reactive baseline behaviour.
- [x] Distance, battery/energy, coverage-footprint, and blocked-motion metrics.
- [x] Unit tests, headless CLI demo, and setup instructions.

**Verification:** Phase 1 CI passed with 17 tests, Ruff, compileall, and a 200-tick smoke run.

## Phase 2 — First end-to-end 3D web simulator

**Status:** Merged into main by PR #5 (6762e67bfa2d78c698fd9e1d8fc74ef4a8ab5491); exact PR-head CI passed.

- [x] FastAPI health, scenario, session, command, and algorithm-source endpoints.
- [x] Python WebSocket snapshot stream.
- [x] React + TypeScript + Vite application.
- [x] Three.js room, robot, dock, obstacles, sensor rays, and coverage overlay.
- [x] Live telemetry for pose, velocity, sensors, battery, distance, and coverage.
- [x] Start, pause, single-step, and reset controls.
- [x] Actual Python controller source served into the code panel.
- [x] Python API tests.
- [x] Playwright end-to-end test for browser connection, robot movement, pause, and reset.
- [x] Frontend TypeScript/Vite production build.
- [x] One-command Windows launcher.
- [x] Windows-runner launcher smoke test.
- [x] Merge the verified Phase 2 pull request into main.

**Verification on commit 86a9e79:** 24 pytest tests passed; Ruff, compileall, and 200-tick simulation passed; frontend build passed; Playwright E2E passed; Windows launcher smoke test passed.

## Phase 3 — Core autonomy algorithms

**Tracked by issue #4:** https://github.com/mohammadrezamie/cleanmind-ai-lab/issues/4

Recommended order:

1. [x] Occupancy-grid mapping from sensor observations — merged in PR #6.
2. [x] A* global path planning — PR #7 merged after exact-head CI passed.
3. [x] Grid-based serpentine coverage of reachable known free cells — PR #8 merged, all checks passed. Not full cellular decomposition or unknown-space exploration.
4. [ ] DWA local obstacle avoidance — standalone mode merged in PR #9; bounded scan-based recovery supervisor merged in PR #17. Full moving-obstacle mission acceptance remains open.
5. [x] Battery-aware return-to-dock and mission resume — PR #16 merged after all four exact-head workflows passed; simplified battery and docking model.
6. [x] Deterministic moving-obstacle scenario — merged in PR #10; autonomous avoidance remains a separate verification gate.
7. [ ] Source-linked teaching annotations and algorithm decision traces.

For each algorithm:
- [ ] Python implementation with explicit inputs/outputs.
- [ ] Unit tests and edge cases.
- [ ] Deterministic replay tests.
- [ ] Runtime event/decision trace.
- [ ] Actual source-code endpoint.
- [ ] Source-linked teaching annotations.
- [ ] A scenario that visibly demonstrates its effect.

**Exit gate:** A complete Python-driven mission maps/uses the environment, plans coverage, avoids an obstacle, returns to dock, and reports measured metrics.

## Phase 4 — Presentation experience

- [x] Chapter-based presentation navigation — 14 core chapters and two appendix views merged in PR #21.
- [ ] Premium visual system and self-hosted fonts.
- [ ] Synchronized line-by-line Python explanation.
- [ ] Sensor callouts and compact inferred-map overlay — perception and map lessons implemented; studio visuals and camera controls in development.
- [ ] Curated scenario controls and comparison mode.
- [x] Algorithm comparison with measured metrics — paired Python benchmark and sampled 3D replay merged in PR #19; hardware visual QA remains open.
- [ ] Persian/English UI handling without translating standard technical terms.
- [ ] Reduced-motion and keyboard support.
- [ ] Three-person presenter handoff cues — proposed 7/11/10-minute groups in chapter overview; rehearsal and approval pending.

**Exit gate:** The complete story can be presented without leaving the application.

## Phase 5 — Research and academic polish

- [ ] Research selected real-world robotic-vacuum product families — four sourced examples merged in PR #20.
- [ ] Cite manufacturer documentation and reputable technical sources.
- [ ] Separate verified product facts from inference and unknown details.
- [ ] Add limitations and simulation-vs-reality explanation.
- [ ] Add algorithm complexity notes and key equations.
- [ ] Verify all algorithm descriptions against the actual code.

**Exit gate:** The research chapter is accurate, sourced, and does not overclaim.

## Phase 6 — Classroom hardening and release

- [x] One-command Windows launcher.
- [x] Windows CI smoke verification of launcher and local services.
- [ ] Offline launch verification after dependency setup.
- [ ] Dependency and asset lockfiles.
- [ ] Full end-to-end test suite.
- [ ] Browser compatibility check on the presentation laptop.
- [ ] Full 25–30 minute rehearsal.
- [ ] Fallback scenario and recovery instructions.
- [ ] Screenshots/GIFs for README.
- [ ] First classroom release.

**Exit gate:** Another person can clone/setup/launch the project by following the README, and the full presentation works reliably.

## Phase 7 — Living-home expansion (planned)

Tracked in [issue #128](https://github.com/mohammadrezamie/cleanmind-ai-lab/issues/128). Owner requested inhabited homes with people, pets, natural walking, sofa/TV, laptop and kitchen activities. Schedule incrementally after existing P0/P1 classroom-quality work; this is not a new blocker for the first stable classroom release. Begin with optional clearly labeled ambient activity, then seeded geometry-aware behaviors, then a separate opt-in Python-backed moving-resident experiment. Preserve baseline comparisons, authentic sensor data, offline assets, performance, pause/reset and scientific clarity. No implementation or completion claim yet.

## Quality gates

Do not mark a phase complete based only on UI screenshots. Require tests and an end-to-end demonstration for the behaviour being claimed.

Do not merge a change that:
- Breaks the deterministic baseline scenario.
- Duplicates algorithm logic in TypeScript.
- Displays code that is not the code being executed.
- Adds an external runtime/API dependency to the classroom demo.
- Introduces dead controls, fake metrics, or unsupported product claims.
