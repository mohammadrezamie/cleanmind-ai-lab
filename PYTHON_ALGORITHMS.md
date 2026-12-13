# Python algorithms — complete source code

CleanMind AI Lab is an open-source educational implementation of a robotic vacuum cleaner. This index links to the **complete Python files used by the actual simulator**, not shortened lecture excerpts or independently rewritten examples. The [full source directory](backend/src/cleanmind/) is public under the [MIT license](LICENSE).

The implementation uses classical AI search, mapping, planning and control. No LLM, hosted AI API or separate JavaScript decision engine is needed. The frontend visualizes the Python results.

For the equations, experiment design and the separate procedural human/pet animation implementation, see the [scientific study guide](docs/SCIENTIFIC_STUDY_GUIDE.md).

## 1. Intelligence algorithms

| Method | Complete implementation | Where to start | Verification |
| --- | --- | --- | --- |
| 2D range sensing | [sensors.py](backend/src/cleanmind/sensors.py) | `RangeSensor.scan`: seeded noise, beam angles and measured distances | [Sensor tests](backend/tests/test_sensors.py) |
| Occupancy-grid mapping | [mapping.py](backend/src/cleanmind/mapping.py) | `OccupancyGrid.update_scan`: ray tracing and bounded log-odds evidence | [Mapping tests](backend/tests/test_mapping.py) |
| Reactive obstacle avoidance | [simulation.py](backend/src/cleanmind/simulation.py) | `SimulationEngine._baseline_command`: range-based forward/turn decisions | [Simulation tests](backend/tests/test_simulation.py) |
| Systematic coverage planning | [coverage.py](backend/src/cleanmind/coverage.py) | `choose_coverage_target`: reachable unswept cells and alternating rows | [Coverage tests](backend/tests/test_coverage.py), [exhaustive contract](backend/tests/test_coverage_exhaustive_contract.py) |
| A* search | [planning.py](backend/src/cleanmind/planning.py) | `astar`: heuristic graph search, path and explored nodes | [Planning tests](backend/tests/test_planning.py) |
| Dijkstra search | [planning.py](backend/src/cleanmind/planning.py) | `dijkstra`: equivalent grid search with a zero heuristic | [Planning tests](backend/tests/test_planning.py), [comparison tests](backend/tests/test_route_benchmark.py) |
| Navigation and footprint clearance | [navigation.py](backend/src/cleanmind/navigation.py) | `traversable_cells`, `choose_demo_goal`, `waypoint_command` | [Navigation tests](backend/tests/test_navigation.py), [demo-goal tests](backend/tests/test_demo_navigation.py) |
| Dynamic Window Approach (DWA) | [dwa.py](backend/src/cleanmind/dwa.py) | `dynamic_window`: velocity candidates, clearance checks and scoring | [DWA tests](backend/tests/test_dwa.py) |
| Hybrid route following and recovery | [hybrid.py](backend/src/cleanmind/hybrid.py) | `supervise_waypoint`: waypoint supervision and bounded local recovery | [Hybrid tests](backend/tests/test_hybrid.py) |
| Energy-aware return to dock | [battery.py](backend/src/cleanmind/battery.py) | `battery_decision`, `energy_cost`, `estimate_return_energy` | [Battery mission tests](backend/tests/test_battery_mission.py) |
| Integrated cleaning mission | [simulation.py](backend/src/cleanmind/simulation.py) | `SimulationEngine._mission_command`, `_begin_return`, `_plan_coverage`, `step`: coordination, charging and resumed cleaning | [Battery mission tests](backend/tests/test_battery_mission.py), [simulation tests](backend/tests/test_simulation.py) |

A* and Dijkstra share a source module and the same graph model deliberately, so the comparison does not hide differences in the underlying environment.

## 2. Simulation, experiments and supporting Python

| File | Responsibility |
| --- | --- |
| [geometry.py](backend/src/cleanmind/geometry.py) | Collision geometry, ray casting and world boundaries |
| [motion.py](backend/src/cleanmind/motion.py) | Robot pose integration |
| [dynamic_world.py](backend/src/cleanmind/dynamic_world.py) | Moving obstacle and swept obstacle geometry |
| [models.py](backend/src/cleanmind/models.py) | Pose, obstacles, world, dock and sensor reading data models |
| [scenarios.py](backend/src/cleanmind/scenarios.py) | Baseline world, Iranian-inspired home and apartment |
| [simulation_config.py](backend/src/cleanmind/simulation_config.py) | Validated simulator configuration and initial conditions |
| [benchmark.py](backend/src/cleanmind/benchmark.py) | Controlled robot behavior comparison |
| [route_benchmark.py](backend/src/cleanmind/route_benchmark.py) | Matched A* / Dijkstra search experiments |
| [demo.py](backend/src/cleanmind/demo.py) | Deterministic command-line demonstration |
| [api.py](backend/src/cleanmind/api.py) | Local HTTP/WebSocket adapter and exact source-code endpoint |
| [classroom.py](backend/src/cleanmind/classroom.py) | Local classroom application and frontend serving |
| [__init__.py](backend/src/cleanmind/__init__.py) | Python package initialization |

Together the two tables cover all 21 Python modules in the current source directory (some modules serve multiple algorithms). The [complete test directory](backend/tests/) is also public. Supporting simulation code is included so students can follow the algorithms all the way from inputs to measured robot behavior.

## 3. Run and study without the 3D frontend

Python 3.11 or newer is required. Clone or download the repository:

```bash
git clone https://github.com/mohammadrezamie/cleanmind-ai-lab.git
cd cleanmind-ai-lab/backend
python -m venv .venv
```

Activate the environment: on Windows PowerShell, run `.\.venv\Scripts\Activate.ps1`; on macOS/Linux, run `source .venv/bin/activate`. Then:

```bash
python -m pip install -e ".[dev]"
python -m cleanmind.demo --ticks 200 --seed 7
python -m pytest
```

Run the matched route comparison directly:

```bash
python -c "import json; from cleanmind.route_benchmark import run_route_comparison; print(json.dumps(run_route_comparison('furnished'), indent=2))"
```

To explore individual algorithms, run their linked tests from the backend directory, for example:

```bash
python -m pytest tests/test_planning.py tests/test_mapping.py tests/test_dwa.py
```

The initial dependency installation requires access to the packages (or a prepared local cache); the headless experiments themselves do not require a cloud service. See the [backend instructions](backend/README.md) for further setup and the local API.

## 4. Scientific boundaries and further reading

- Implemented: known-pose occupancy mapping, classical search, systematic coverage, local motion planning, energy-aware mission control and deterministic simulation comparisons.
- Conceptual only: independent localization/MCL, full SLAM and learned visual perception. A virtual robot camera is a rendered viewpoint, not an RGB input to the controller.
- Charging, docking, sensors and movement are simulated; no physical hardware or universal cleaning guarantee is claimed.
- Start with the [algorithm teaching contract](docs/ALGORITHMS.md), [architecture](docs/ARCHITECTURE.md) and [documentation index](docs/README.md) for assumptions, limitations and research references.

The published stable baseline is [v1.0.1](https://github.com/mohammadrezamie/cleanmind-ai-lab/releases/tag/v1.0.1). For version-specific reproduction use its [exact source revision](https://github.com/mohammadrezamie/cleanmind-ai-lab/tree/221859819761087cb6fc69818a6e9ba47ede4065). See the [experiment guide](docs/EXPERIMENTS.md) for all three matched route scenarios.

## License

[MIT License](LICENSE). You may study, reuse and modify the code under the license terms, retaining its copyright and license notice.
