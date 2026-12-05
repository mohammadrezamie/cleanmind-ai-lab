# CleanMind AI Lab — Delivery Roadmap

## Delivery principle

Build a complete, testable vertical slice before expanding. Every milestone should leave the repository in a state that another developer or agent can understand and continue.

## Phase 0 — Product contract and handoff

**Status:** Complete

- [x] Initialize public repository.
- [x] Record product specification.
- [x] Record architecture direction.
- [x] Define algorithm teaching scope.
- [x] Define 25–30 minute presentation narrative.
- [x] Define agent handoff contract.
- [x] Create tracked implementation issue: #1 — https://github.com/mohammadrezamie/cleanmind-ai-lab/issues/1.
- [ ] Confirm team names and instructor details before adding them to the UI.

**Exit gate:** A new agent can start without asking the user to repeat the product vision.

## Phase 1 — Python simulation core

**Status:** Complete — implementation and clean-checkout CI verification passed in PR #2.

- [x] Create the Python package and development dependency configuration.
- [x] Define world, robot pose, obstacle, dock, sensor-reading, and metrics models.
- [x] Implement deterministic fixed-step execution and seeded random generation.
- [x] Implement collision geometry and unicycle-model motion integration.
- [x] Implement a 360-degree ray-cast range sensor with optional seeded noise.
- [x] Add a furnished baseline room and repeatable reset.
- [x] Add unit tests for geometry, sensors, configuration, commands, metrics, and deterministic replay.
- [x] Add a headless command-line demo and setup instructions.
- [x] Run the test suite from a fresh GitHub Actions checkout of the exact feature branch and review the resulting source before merge.

**Verification:** GitHub Actions run #14 passed on the feature branch: 17 pytest tests passed, Ruff reported all checks passed, Python compileall passed, and the 200-tick deterministic smoke simulation completed successfully.

**Exit gate:** A headless Python test can run a robot through a scenario and produce deterministic snapshots and metrics.

## Phase 2 — First end-to-end vertical slice

**Status:** Ready to start — tracked by issue #3: https://github.com/mohammadrezamie/cleanmind-ai-lab/issues/3.

- [ ] Add FastAPI health, scenario, session, and telemetry endpoints.
- [ ] Add a minimal React/Vite shell.
- [ ] Render the room, robot, dock, and obstacles in 3D.
- [ ] Stream Python snapshots to the browser.
- [ ] Implement start, pause, step, and reset.
- [ ] Prove that Python state changes drive visible robot motion.

**Exit gate:** A user can launch locally, start one scenario, see the Python-driven robot move, pause, and reset.

## Phase 3 — Core algorithms

Recommended implementation order:

1. [ ] Occupancy-grid mapping.
2. [ ] A* global path planning.
3. [ ] Systematic coverage planning.
4. [ ] DWA local obstacle avoidance.
5. [ ] Battery-aware return-to-dock and resume.
6. [ ] MCL particle-filter localization, if schedule and quality permit.

For each algorithm:
- [ ] Unit tests and edge cases.
- [ ] Runtime event/decision trace.
- [ ] Actual source-code endpoint.
- [ ] Source-linked teaching annotations.
- [ ] A scenario that visibly demonstrates its effect.

**Exit gate:** The primary algorithms run in Python and are independently tested.

## Phase 4 — Presentation experience

- [ ] Build chapter-based presentation navigation.
- [ ] Build premium visual system and self-hosted fonts.
- [ ] Build sensor callouts and compact map overlay.
- [ ] Build synchronized Python code viewer and explanations.
- [ ] Add curated scenario controls and comparison mode.
- [ ] Add live metrics and decision trace.
- [ ] Add Persian/English UI handling without translating standard technical terms.
- [ ] Add reduced-motion and keyboard support.

**Exit gate:** The complete story can be presented without leaving the application.

## Phase 5 — Research and academic polish

- [ ] Research selected real-world robotic vacuum product families.
- [ ] Cite manufacturer documentation and reputable technical sources.
- [ ] Separate verified product facts from inference and unknown details.
- [ ] Add limitations and simulation-vs-reality explanation.
- [ ] Add algorithm complexity notes and key equations.
- [ ] Verify all algorithm descriptions against the actual code.

**Exit gate:** The research chapter is accurate, sourced, and does not overclaim.

## Phase 6 — Classroom hardening and release

- [ ] One-command Windows launcher.
- [ ] Offline launch verification.
- [ ] Dependency and asset pinning.
- [ ] Full end-to-end test suite.
- [ ] Browser compatibility check on the presentation laptop.
- [ ] Full 25–30 minute rehearsal.
- [ ] Fallback scenario and recovery instructions.
- [ ] Screenshots/GIFs for README.
- [ ] First classroom release.

**Exit gate:** Another person can clone/setup/launch the project by following the README, and the full demonstration works reliably.

## Quality gates

Do not mark a phase complete based only on UI screenshots. Require tests and an end-to-end demonstration for the behaviour being claimed.

Do not merge a change that:
- Breaks the deterministic baseline scenario.
- Duplicates algorithm logic in TypeScript.
- Displays code that is not the code being executed.
- Adds an external runtime/API dependency to the classroom demo.
- Introduces dead controls, fake metrics, or unsupported product claims.
