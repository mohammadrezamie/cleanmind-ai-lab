# CleanMind AI Lab — Agent Handoff

> This file is the continuity checkpoint for any developer or AI agent taking over the repository. Read it first, then read the linked specification documents. Do not ask the user to repeat requirements already recorded here.

## 1. Repository

- **Repository:** https://github.com/mohammadrezamie/cleanmind-ai-lab
- **Default branch:** main
- **Visibility:** Public
- **Project:** CleanMind AI Lab
- **Current phase:** Phase 1 — Python simulation core
- **Current implementation state:** The headless Python core is implemented on branch feat/python-simulation-core: typed world/robot models, geometry and collision checks, a 24-beam ray-cast range sensor, deterministic fixed-step simulation, a baseline reactive behaviour, coverage/energy/distance metrics, a CLI demo, and initial pytest coverage. No FastAPI service, frontend, 3D renderer, A*, DWA, coverage planner, or localization filter is implemented yet.

## 2. Mission

Build a polished, interactive, local-first web application for a 25–30 minute university presentation about the AI and autonomous decision-making methods used in robotic vacuum cleaners.

The application itself is the presentation. It must combine:
- A guided, chapter-based presentation.
- A live 3D robotic-vacuum simulation.
- Real Python algorithms that control the simulated robot.
- A source viewer showing the exact Python code being executed.
- Synchronized line-by-line explanations.
- Sensor visualization, mapping, metrics, and scenario controls.
- A sourced comparison of selected real-world robotic vacuum product families.

The team has three students. Do not invent team-member or instructor names; use clearly marked placeholders until the user supplies exact details.

## 3. Critical user requirements

1. **All showcased robot-intelligence algorithms must be Python.** The user knows Python and needs to explain the code in class.
2. Frontend technology is unrestricted; choose it for quality, maintainability, and presentation performance.
3. The simulator must actually execute the Python algorithms. Do not create a frontend-only fake animation or hardcoded metrics.
4. The presentation should be visually exceptional: strong typography, polished colour system, restrained animations, and meaningful 3D elements.
5. English technical terms and algorithm names should remain in English. The UI may support Persian and English.
6. Quality is more important than feature quantity. The presentation lasts only 25–30 minutes.
7. The user wants a project repository so a different development agent can take over immediately. Keep this handoff file current after meaningful milestones.
8. The classroom demo must work locally and should not rely on LLM APIs, hosted AI APIs, or an internet connection during presentation.

## 4. Architecture decisions

Initial recommended direction:
- React + TypeScript + Vite.
- Three.js through React Three Fiber for the 3D environment.
- Python 3.11+ simulation and algorithms.
- FastAPI as a local adapter/API.
- WebSocket telemetry from Python to the browser.
- NumPy for numerical algorithms where appropriate.
- pytest for backend tests.
- CodeMirror 6 or an equivalent code viewer for exact Python source and line highlighting.

The Python simulation core must be importable and testable without the API server. The frontend renders state received from Python; it must not implement a second copy of the robot's planning algorithms.

See ARCHITECTURE.md for boundaries, API direction, telemetry, and proposed folders.

## 5. Algorithm priorities

Primary:
- Occupancy-grid mapping from simulated range readings.
- Systematic/boustrophedon-style coverage planning.
- A* global path planning.
- Dynamic Window Approach (DWA), or a justified local planner, for dynamic obstacle avoidance.

Supporting:
- Mission state machine for cleaning, avoiding, docking, charging, and resuming.
- Battery/energy model.

Advanced, only after primary quality is secure:
- Monte Carlo Localization (particle filter).

Do not add algorithms just to increase the count. Every showcased method needs tests, a live scenario, exact source display, and an explanation linked to source lines.

See ALGORITHMS.md.

## 6. Presentation direction

The target story is:
1. Introduce the real problem.
2. Show the robot and sensors.
3. Show how mapping/localization works.
4. Compare random movement with systematic coverage.
5. Show A* global route planning.
6. Introduce a moving obstacle and show local avoidance.
7. Trigger low battery and show docking/charging/resume.
8. Run one audience-controlled challenge and compare real metrics.
9. Discuss limitations and the gap between simulation and physical robots.

See PRESENTATION_PLAN.md.

## 7. Immediate next actions

The next agent should:

1. Read README.md, docs/PROJECT_SPEC.md, docs/ARCHITECTURE.md, docs/ALGORITHMS.md, docs/PRESENTATION_PLAN.md, and docs/ROADMAP.md.
2. Inspect the repository and current branch before editing.
3. Create the initial project skeleton with pinned Python and frontend dependencies.
4. Implement the headless deterministic Python simulation core first.
5. Add unit tests before connecting the frontend.
6. Deliver one end-to-end vertical slice: a room, a robot, one sensor model, one Python-driven behaviour, and a browser visualization.
7. Keep this file and the roadmap updated with commit/PR references, test results, and the exact next action.

Do not start by building a large decorative UI disconnected from the Python engine.

## 8. Development and review rules

- Keep repository documentation, issues, commit messages, and code comments in English.
- Use small, coherent commits or PRs with clear descriptions.
- Do not claim tests passed unless they were actually run.
- Do not claim an algorithm is implemented until its Python implementation and tests exist.
- Do not add credentials, private data, or unnecessary personal information.
- Do not add GitHub Actions workflows without a clear need; local test commands must always be documented.
- Verify dependencies and license compatibility before adopting third-party code or assets.
- Cite public sources for real-world product claims.
- Preserve the public repository's MIT license obligations.

## 9. Handoff update template

After each meaningful milestone, update this file with:

- Date/time (UTC).
- Current branch and commit/PR.
- What changed.
- Tests actually run and their results.
- Known bugs or incomplete work.
- Exact next action.
- Any decision that needs user approval.

## 10. Latest checkpoint

- **Checkpoint date:** 2026-12-05.
- **Branch:** main.
- **Baseline commit before project specification:** 66dffebecc2fba8309e96265d7919192b6ba510a.
- **Current feature branch:** feat/python-simulation-core.
- **Current feature branch head at checkpoint:** 75aab14703559471c865edfea00894652decb2f8.
- **Foundation documentation commit:** 55dc8a6a7cd8c63088f8579152d26e5da47be4c2.
- **Implementation tracker:** issue #1 — https://github.com/mohammadrezamie/cleanmind-ai-lab/issues/1.
- **Draft implementation PR:** #2 — https://github.com/mohammadrezamie/cleanmind-ai-lab/pull/2.
- **Tests:** 19 tests passed in a local source-mirrored workspace; Python compileall passed; a 200-tick CLI smoke run completed. A fresh checkout of the exact branch has not yet been tested and remains a pre-merge gate.
- **Known limitations:** the current controller is intentionally a simple reactive baseline, not an advanced AI planner. The coverage metric measures cells touched by the cleaning footprint; it is not a coverage path-planning algorithm. The current simulator has no occupancy mapping, A*, DWA, MCL, FastAPI, or frontend.
- **Next action:** independently test the exact branch checkout, fix any discrepancies, then implement the local FastAPI/WebSocket adapter and the first React/Three.js vertical slice.
