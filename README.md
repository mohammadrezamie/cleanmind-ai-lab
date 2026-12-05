# CleanMind AI Lab

**An interactive 3D laboratory for understanding the intelligence behind autonomous robotic vacuum cleaners.**

CleanMind AI Lab is a presentation-first software project for the university course **Artificial Intelligence and Digital Transformation**. It demonstrates how a robotic vacuum can perceive an environment, build a map, estimate its position, plan cleaning coverage, avoid moving obstacles, manage battery energy, and return to its charging dock.

This is not a static slide deck. The audience should watch real Python algorithms control a live simulation, inspect the exact source code, and see how changing an algorithm or scenario changes the robot's behaviour.

## Product principles

- **Python is the source of truth for autonomy.** The algorithms shown in the code viewer must be the same Python implementations that control the simulator.
- **Visible cause and effect.** Algorithm execution, robot motion, sensor readings, maps, and metrics must remain connected.
- **Classical AI, not an API wrapper.** The project uses implemented search, planning, probabilistic estimation, and autonomous decision-making. It does not depend on an LLM, hosted AI API, or cloud agent.
- **Presentation-first.** A polished 25–30 minute classroom experience is the primary deliverable.
- **Local-first and reliable.** The demonstration must run on a laptop without internet access after dependencies are installed.
- **Focused quality.** A small number of deeply explained, well-tested algorithms is better than a large collection of superficial demos.

## Planned experience

- Cinematic, keyboard-operable presentation mode.
- Detailed but uncluttered 3D room, robot, charging dock, furniture, and obstacles.
- Live sensor visualization and a compact 2D occupancy/coverage overlay.
- Real Python source with synchronized line-by-line explanations.
- Interactive scenarios and algorithm controls.
- Live metrics: coverage, collisions, path length, energy, completion time, and docking status.
- Research-backed comparison of selected real-world robotic vacuum designs and their sensor approaches.

## Technology direction

- **Frontend:** React, TypeScript, Vite, and Three.js through React Three Fiber.
- **Python runtime:** FastAPI-based local service hosting the simulation and algorithm implementations.
- **Simulation:** deterministic, step-based Python engine with a WebSocket telemetry stream.
- **Code education:** source files served directly from the Python implementation; explanations are linked to source ranges.
- **Testing:** pytest for Python, frontend production build, and Playwright browser end-to-end tests.

These are initial architecture decisions. Any change must preserve the core contract: the algorithms shown to the audience are real Python code and are the algorithms driving the simulation.

## Repository guide

| Document | Purpose |
| --- | --- |
| [Project specification](docs/PROJECT_SPEC.md) | Product requirements, constraints, and acceptance criteria |
| [Architecture](docs/ARCHITECTURE.md) | Runtime design, components, data flow, and proposed repository structure |
| [Algorithms](docs/ALGORITHMS.md) | Algorithm scope, teaching goals, and implementation expectations |
| [Presentation plan](docs/PRESENTATION_PLAN.md) | 25–30 minute story and three-person delivery plan |
| [Roadmap](docs/ROADMAP.md) | Delivery phases and quality gates |
| [Agent handoff](docs/AGENT_HANDOFF.md) | Current checkpoint and instructions for the next developer or agent |

## Project status

**Phase 2 in progress — first end-to-end 3D web simulator.** The Python API, React/Three.js room, live sensor rays, telemetry, Python source panel, Playwright browser test, and Windows development launcher are implemented on the feat/first-3d-web-simulator branch. Advanced planning algorithms and the final slide-by-slide presentation are still future milestones.

## Quick start

On Windows, run the following from the repository root:

~~~powershell
.\scripts\start-dev.ps1
~~~

The first launch installs local dependencies and requires internet access. After setup, the simulation runs locally without a cloud AI service. Manual backend/frontend instructions are in [backend/README.md](backend/README.md) and [frontend/README.md](frontend/README.md).

## Language policy

Repository documentation, issues, commit messages, and code comments are maintained in English. The presentation UI may support Persian and English. Technical names, algorithm names, equations, and Python identifiers should remain in their standard English form.

## License

MIT. See [LICENSE](LICENSE).
