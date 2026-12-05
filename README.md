# CleanMind AI Lab

**An interactive 3D laboratory for understanding the intelligence behind autonomous robotic vacuum cleaners.**

CleanMind AI Lab is a presentation-first software project for the university course **Artificial Intelligence and Digital Transformation**. It demonstrates how a robotic vacuum can perceive an environment, build a map, estimate its position, plan cleaning coverage, avoid moving obstacles, manage battery energy, and return to its charging dock.

This is not a static slide deck. The audience should watch real Python algorithms control a live simulation, inspect the exact source code, and see how changing an algorithm or scenario changes the robot's behaviour.

## Product principles

- **Python is the source of truth for autonomy.** Only the robot's code and intelligence algorithms are required to be Python. The algorithms shown in the code viewer must be the same Python implementations that control the simulator. All other application and presentation technology is unrestricted; choose it for the highest quality and classroom reliability.
- **Visible cause and effect.** Algorithm execution, robot motion, sensor readings, maps, and metrics must remain connected.
- **Classical AI, not an API wrapper.** The project uses implemented search, planning, probabilistic estimation, and autonomous decision-making. It does not depend on an LLM, hosted AI API, or cloud agent.
- **Presentation-first.** A polished 25–30 minute classroom experience is the primary deliverable.
- **Local-first and reliable.** The demonstration must run on a laptop without internet access after dependencies are installed.
- **Focused quality.** A small number of deeply explained, well-tested algorithms is better than a large collection of superficial demos.

## Current experience

The first end-to-end web simulator was merged into main via PR #5:
- Python FastAPI service and WebSocket telemetry.
- React + TypeScript + Three.js room with robot, obstacles, dock, and range rays.
- Live telemetry and actual Python baseline source viewer.
- Start, pause, single-step, and reset controls.
- Playwright browser test and Windows one-command launcher.

Phase 3A (PR #6) adds live sensor-derived occupancy mapping and A* graph search. Phase 3B adds map-constrained Python A* route execution: choose a grid target, plan, then Start to follow the route. The route and search traces are visualized in the map, and the path in 3D. Unknown cells are excluded and unsafe routes stop. Reactive baseline remains selectable. Phase 3C adds a systematic row-wise coverage scheduler of reachable known free space, pose-derived swept memory and automatic map-change replanning; merged via PR #8. Phase 3D adds a standalone DWA local-goal demonstration with velocity sampling, predicted paths and candidate scoring, merged via PR #9. The moving-cart challenge merged via PR #10; integrated autonomous avoidance and unknown-space exploration are still open.

## Planned experience

- Cinematic, keyboard-operable presentation mode.
- Live inferred occupancy map and coverage overlay.
- Real Python source with synchronized line-by-line explanations.
- A* global path planning, DWA local avoidance, and systematic coverage planning.
- Battery-aware return-to-dock and mission resume.
- Research-backed comparison of selected real-world robotic vacuum designs and their sensor approaches.

## Technology

- Frontend: React, TypeScript, Vite, Three.js / React Three Fiber.
- Python runtime: FastAPI local service hosting the simulation and algorithms.
- Simulation: deterministic fixed-step Python engine with WebSocket telemetry.
- Tests: pytest, Ruff, Vite production build, Playwright E2E, Windows launcher smoke test.

## Repository guide

| Document | Purpose |
| --- | --- |
| [Project specification](docs/PROJECT_SPEC.md) | Product requirements, constraints, and acceptance criteria |
| [Architecture](docs/ARCHITECTURE.md) | Runtime design, components, data flow, and proposed folders |
| [Algorithms](docs/ALGORITHMS.md) | Algorithm scope, teaching goals, and implementation expectations |
| [Presentation plan](docs/PRESENTATION_PLAN.md) | 25–30 minute story and three-person delivery plan |
| [Roadmap](docs/ROADMAP.md) | Delivery phases and quality gates |
| [Agent handoff](docs/AGENT_HANDOFF.md) | Current checkpoint and instructions for the next developer or agent |

## Quick start on Windows

From the repository root:

~~~powershell
.\scripts\start-dev.ps1
~~~

First launch creates the Python environment and installs local dependencies, requiring internet access. After setup, the presentation runs locally without a cloud AI service. See [backend/README.md](backend/README.md) and [frontend/README.md](frontend/README.md) for manual commands.

## Phase 3 tracker

The next algorithm milestone is tracked in [issue #4](https://github.com/mohammadrezamie/cleanmind-ai-lab/issues/4): occupancy-grid mapping, A*, DWA, systematic coverage, battery-aware docking, and a deterministic moving-obstacle scenario.

## Language policy

Repository documentation, issues, commit messages, and code comments are maintained in English. The presentation UI may support Persian and English. Technical names, algorithm names, equations, and Python identifiers should remain in their standard English form.

## License

MIT. See [LICENSE](LICENSE).

### Moving cart challenge (development)

Select Moving cart in the scenario selector to reset the room with a moving obstacle. The cart follows a deterministic crossing path; sensors measure its current geometry. Cart yields and robot collision-guard interventions are reported separately. DWA currently predicts against stationary scan points, so this challenge is not a guarantee of autonomous avoidance or global convergence.

## Agent skills

See [AGENTS.md](AGENTS.md) for task-specific skill routing and [the curated skill catalog](docs/AGENT_SKILLS.md) for scope, attribution and licensing.

## Presentation experience

The [owner-approved experience and storyboard](docs/PRESENTATION_EXPERIENCE.md) defines a fixed 16:9 guided classroom deck. PR #28 merged all 14 core chapters, automatic demonstrations, internal Next/Previous steps, paired mathematics and actual Python source, and measured comparison. The four exact-head workflows passed, including every chapter fit audit and production browser network-blocking checks. Use `/?view=inspect` for specialist controls or `/?view=lab` for the full lab. Physical disconnected laptop/projector rehearsal remains required.

### Classroom presentation sequence

The development storyboard has 21 core chapters (31 minutes provisionally planned) and two optional appendix views. The chapter overview groups slides by presenter role; /?view=lab still opens the full lab. The final live simulation follows the conclusion, then the grouped references end the presentation. PR #33 passed all five exact-head workflows. Projector and offline rehearsal remain release gates. See [final structure](docs/FINAL_PRESENTATION_STRUCTURE.md) and [final live simulation](docs/FINAL_LIVE_SIMULATION.md).

## Prepared classroom launch (development)

On Windows, run `scripts/prepare-classroom.ps1` once online to install dependencies and build the frontend. Then run `scripts/start-classroom.ps1` on the same laptop. The prepared launcher serves local static assets and the same Python API/WebSocket on a single loopback port; no npm, Vite, pip install, or CDN at launch. This is a prepared source-tree runtime, not a standalone installer. Repeat preparation after code changes. A disconnected physical-laptop rehearsal remains necessary; CI disables package indexes but does not disconnect the network.

## Windows x64 portable classroom (release candidate)

The Windows Portable Package workflow builds an unsigned PyInstaller onedir package from the exact current revision. Extract the entire ZIP, keep `_internal` beside `CleanMind.exe`, then double-click the EXE. The default browser opens the guided deck on loopback. If port 8000 is occupied, the launcher selects an available loopback port. If startup fails, use DIAGNOSE.cmd and the log at %LOCALAPPDATA%/CleanMind/Logs/startup.log. See [launch reliability](docs/PORTABLE_LAUNCH_RELIABILITY.md). Python and Node are not required on the target machine. Successful Windows runs publish the tested ZIP and SHA-256 checksum as Actions artifacts. This candidate is not a stable release until verified on the latest revision and rehearsed on the target laptop. See [portable instructions](packaging/PORTABLE_README.txt).

## Visual identity

See [visual identity](docs/VISUAL_IDENTITY.md) for the new editorial palette, separate data semantics, framing and acceptance criteria. The room material update is not the final Iranian-inspired interior design.

## Integrated classroom candidate

The Iranian-inspired L-shaped environment is selectable in the final lab. The route tournament compares actual A* and Dijkstra expansion traces and measured costs on matched grids. The combined Windows bundle must pass the original package checks plus irregular-home, route-search and port-fallback checks. This candidate is not a stable release; the owner's physical Windows double-click and offline rehearsal remain required. See [home geometry](docs/IRANIAN_HOME_SCENARIO.md), [route tournament](docs/ROUTE_TOURNAMENT_ARENA.md) and [technology policy](docs/TECHNOLOGY_POLICY.md).

The sensor evolution atlas adds four guided steps after the real range-sensor experiment, with documented historical/current examples, conceptual research directions, and explicit simulation boundaries. See [sensor atlas](docs/SENSOR_ATLAS.md). The revised 31-minute estimate is provisional until physical rehearsal.
