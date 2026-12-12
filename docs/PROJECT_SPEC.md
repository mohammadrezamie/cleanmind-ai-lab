# CleanMind AI Lab — project specification

## Purpose

Design and simulate an autonomous robotic vacuum cleaner. The project makes perception, mapping, planning, control, coverage and energy management observable through executable experiments and an interactive educational interface.

## Architecture and requirements

- Python implements all robot algorithms, world geometry, sensing, motion, mission logic and measured comparisons. FastAPI exposes local HTTP and WebSocket state.
- React, TypeScript and Three.js visualize actual Python snapshots. The shared read-only source viewer shows genuine packaged code and line ranges.
- Seeded fixed-step simulation supports start, pause, step and reset, different furnished rooms, an optional physical moving cart, and selectable controllers.
- The guided application uses fixed 16:9 Persian RTL composition, LTR math/code, sequential keyboard navigation, 3D/2D fallback, optional inspection and a live lab. It operates offline after setup.
- Use licensed local assets, meaningful scientific visuals, bounded failure recovery and no unnecessary controls. Keep the public source and scientific references reproducible.

## Implemented scope

Known-pose occupancy mapping, reactive control, A* and Dijkstra on matched grids, systematic reachable-space coverage, local DWA, energy-aware mission and accelerated charging, actual sensor/decision telemetry, route and cleaning comparisons, and procedural household rendering. See the [algorithm catalogue](ALGORITHMS.md), [source index](../PYTHON_ALGORITHMS.md) and [study guide](SCIENTIFIC_STUDY_GUIDE.md).

## Explicit limitations

The current robot does not implement independent localization/SLAM, learned neural policies, physical contact/docking, full unknown-space exploration or guaranteed dynamic-obstacle avoidance. The simplified battery model is not a hardware power measurement. Visual household actors are not sensor obstacles; physical geometry and the optional cart are Python-owned.

## Acceptance

Use [product quality and release criteria](CLASSROOM_QUALITY_RELEASE_GATE.md), real Python tests, real rendered evidence, exact package provenance, offline operation and owner acceptance. A passing build alone is insufficient to label a release stable. Private scheduling and spoken narration are outside project scope.
