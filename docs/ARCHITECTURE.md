# CleanMind AI Lab — Architecture

## 1. Architecture goals

The architecture must keep autonomy logic real, testable, explainable, and independent from the presentation layer.

- Python owns robot decisions and simulation state transitions.
- The browser owns presentation, interaction, and 3D rendering.
- The browser visualizes backend state; it must not invent robot decisions.
- The system runs locally and does not need a cloud service.
- A simulation step must be deterministic for a fixed initial state, configuration, and random seed.

## 2. Initial technology direction

**Language boundary (owner clarification, 2026-12-05):** Python is mandatory for the robot control and intelligence algorithms only. The presentation shell, 2D/3D graphics, animation, typography, educational interactions, packaging, transport, and other non-robot components may use any suitable technology. The stack below is a provisional implementation choice, not a language constraint. Replace or extend it where doing so materially improves quality, while preserving execution of the real Python robot code, offline reliability, and source traceability.

**Frontend**
- React + TypeScript.
- Vite for development and production bundling.
- Three.js through React Three Fiber for the 3D scene.
- Drei for reusable Three.js helpers where useful.
- Zustand or a similarly small state store for UI/presentation state.
- CodeMirror 6 for readable Python source and synchronized line highlighting.
- CSS variables and a small design-token layer for the visual system.

**Backend and simulation**
- Python 3.11+.
- FastAPI for the local HTTP/WebSocket interface.
- Pydantic for request and telemetry schemas.
- NumPy for numerical work such as particle filtering and sensor models.
- pytest for Python tests.

Pin versions in lockfiles once implementation begins. Avoid adding dependencies without a concrete need.

## 3. Runtime boundaries

### Python simulation core

The core should be importable and testable without starting FastAPI. It owns:

- World geometry and scenario definitions.
- Robot pose, velocity, footprint, battery, and mission state.
- Sensor models and sensor noise.
- Map representation.
- Algorithm implementations.
- Mission orchestration.
- Collision checks and motion integration.
- Metrics and event history.
- Deterministic random-number generators.

The core should expose a small API equivalent to:

- SimulationEngine.reset(config, seed)
- SimulationEngine.step(dt)
- SimulationEngine.apply_command(command)
- SimulationEngine.snapshot()

Names may be refined during implementation, but preserve this separation.

### API adapter

FastAPI wraps the core. It must not contain algorithm logic.

Suggested endpoints:

- GET /api/health — runtime readiness and version.
- GET /api/scenarios — available curated scenarios.
- GET /api/algorithms — algorithm catalogue and lesson metadata.
- GET /api/algorithms/{algorithm_id}/source — exact Python source and source annotations.
- POST /api/sessions — create/reset a deterministic simulation session.
- GET /api/sessions/{session_id} — current snapshot.
- POST /api/sessions/{session_id}/commands — pause, resume, single-step, reset, parameter change.
- WS /api/sessions/{session_id}/stream — telemetry, events, and state updates.

The exact API can be simplified if a single-session classroom mode makes that more reliable.

### Frontend

The frontend should have clear feature boundaries:

- Presentation shell and chapter navigation.
- 3D room and robot renderer.
- Sensor visualization.
- Compact map/coverage overlay.
- Algorithm/source viewer.
- Live telemetry and metrics.
- Scenario selector and simulation controls.
- Research/product comparison chapter.
- Accessibility, keyboard controls, and language handling.

The frontend must not contain a second implementation of A*, DWA, coverage planning, or localization.

## 4. Simulation data flow

1. The user selects a scenario and algorithm configuration.
2. The frontend asks Python to create or reset a session with a known seed.
3. Python initializes the world, robot, sensors, map, and mission manager.
4. On each simulation tick, Python obtains sensor observations, updates state estimates/maps, runs planning and control, integrates motion, checks collisions, updates coverage/energy, and emits events.
5. Python publishes a compact snapshot and event list.
6. The frontend renders the new state and highlights the relevant source-code explanation.
7. User commands are sent to Python; the next state transition reflects those commands.

A UI animation must never be treated as evidence that the Python algorithm ran. The backend event stream is the source of truth.

## 5. Telemetry contract

A snapshot should contain enough information to render the scene without leaking implementation details. Candidate fields:

- simulation_time and tick.
- robot pose (x, y, heading), velocity, battery, mission_state, and target.
- sensors: typed readings, validity, confidence, and timestamp.
- map: resolution, dimensions, and occupancy/known-state representation.
- coverage: cleaned-cell state or compact grid.
- planned_path.
- local_trajectory_candidates (optional, for DWA explanation).
- metrics.
- events: algorithm decisions, obstacle detections, dock transitions, and warnings.
- active_algorithm.
- source_trace: algorithm ID and source-line/range reference when available.

Keep payloads compact. Send full map data only when it changes or when the frontend requests a fresh snapshot; otherwise use deltas if needed.

## 6. Algorithm execution and code teaching

The Python files are the canonical source. The code viewer should request source from the backend or load a generated source manifest derived from those files.

For synchronized explanation, each algorithm should expose lesson metadata with:

- Algorithm ID and display title.
- Short problem statement.
- Input and output description.
- Source path.
- Named explanation sections.
- Source line ranges or stable code anchors.
- Events that can trigger the explanation/highlight.

Avoid maintaining a hand-copied code sample in the frontend. A test should verify that every referenced source path exists and every referenced line range is valid.

## 7. Determinism and simulation timing

- Use an explicit seeded random generator per simulation session.
- Avoid wall-clock-dependent decisions in the simulation core.
- Support continuous run and single-step mode.
- Use a fixed simulation timestep; rendering frame rate must not alter algorithm outcomes.
- Separate simulation time from browser animation time.
- Define collision and sensor update order and test it.

## 8. Suggested repository structure

~~~text
cleanmind-ai-lab/
├── backend/
│   ├── pyproject.toml
│   ├── src/cleanmind/
│   │   ├── api/
│   │   ├── algorithms/
│   │   │   ├── mapping/
│   │   │   ├── localization/
│   │   │   ├── planning/
│   │   │   └── coverage/
│   │   ├── simulation/
│   │   ├── sensors/
│   │   ├── missions/
│   │   ├── models/
│   │   └── lessons/
│   └── tests/
├── frontend/
│   ├── package.json
│   ├── public/fonts/
│   └── src/
│       ├── app/
│       ├── features/
│       │   ├── presentation/
│       │   ├── simulator/
│       │   ├── algorithms/
│       │   ├── research/
│       │   └── metrics/
│       ├── components/
│       ├── styles/
│       └── i18n/
├── docs/
├── scripts/
└── README.md
~~~

This is a target structure, not a claim that these directories already exist.

## 9. Local classroom operation

The intended final workflow:

1. Install pinned Python and Node dependencies before class.
2. Run one launcher script.
3. The launcher starts the local backend and serves the built frontend.
4. The browser opens the presentation at a local address.
5. The presentation works with the network disconnected.

Prefer one origin for frontend and API in the final packaged mode to avoid CORS and port confusion. Do not introduce Docker as a classroom prerequisite unless it clearly improves reliability.

## 10. Quality and testing layers

- **Algorithm unit tests:** correctness, edge cases, deterministic behaviour.
- **Simulation tests:** collisions, sensor events, battery transitions, docking, reset.
- **API tests:** schemas, commands, session lifecycle, WebSocket events.
- **Frontend tests:** presentation navigation, controls, source highlighting, error states.
- **End-to-end tests:** launch a scenario, observe Python-driven movement, change a condition, verify metrics/events, reset.
- **Manual presentation rehearsal:** run the complete 25–30 minute flow on the target Windows laptop, offline.

No feature is complete merely because its UI renders.
