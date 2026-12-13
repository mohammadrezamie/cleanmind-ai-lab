# Reproducible experiments

CleanMind AI Lab separates the simulation, controller decisions and measured results from presentation and rendering. This page documents the matched search experiment included in the published source.

## Reproduce the route comparison

Use Python 3.11 or newer. Follow the [backend installation instructions](../backend/README.md) to create and activate a virtual environment and install the development dependencies. To reproduce the published version rather than later documentation changes, use [the exact v1.0.1 source](https://github.com/mohammadrezamie/cleanmind-ai-lab/tree/221859819761087cb6fc69818a6e9ba47ede4065).

From the backend directory, run:

```bash
python -c "import json; from cleanmind.route_benchmark import run_route_comparison; print(json.dumps({s: run_route_comparison(s) for s in ('furnished', 'open', 'blocked')}, indent=2))"
python -m pytest tests/test_planning.py tests/test_route_benchmark.py
```

## Experiment design

Both methods search the same 20 by 12 grid, starting at (1, 1) and targeting (17, 9). Only four cardinal moves with unit edge costs are allowed; forbidden robot-center cells are excluded. Both methods share queue implementation and tie-breaking rules. A* uses Manhattan distance and Dijkstra uses a zero heuristic.

![Recorded furnished-grid search comparison](images/route-comparison.svg)

| Scenario | A* cost | Dijkstra cost | A* expansions | Dijkstra expansions | Result |
| --- | ---: | ---: | ---: | ---: | --- |
| Furnished | 24 | 24 | 54 | 181 | Both found a route |
| Open | 24 | 24 | 153 | 228 | Both found a route |
| Blocked | — | — | 108 | 108 | Neither found a route |

In the furnished case A* expands 70.2% fewer nodes; in the open case the reduction is 32.9%. No reduction occurs in the blocked case. Percentages are derived from the recorded expansion counts, not measured execution times. Route cost is expressed in grid-cell units, not metres. These are bounded discrete examples, not evidence of universal performance or physical navigation safety.

Source: [recorded Python experiment](../frontend/src/routeComparisonRecording.json) (recording source revision `cb52cb26435ba1f1d250250d067675f4c534341a`), [route benchmark](../backend/src/cleanmind/route_benchmark.py), and [shared planner](../backend/src/cleanmind/planning.py).

## Controller and energy experiments

The separate [paired controller benchmark](../backend/src/cleanmind/benchmark.py) compares independent Python engines with the same initial world, seed and time budget. It records simulation snapshots at one-second intervals; a fixed 0.1-second simulation step is used. Coverage, distance, battery and the controller state can be inspected without treating rendering frame rate as a scientific measurement. In the moving-cart scenario, simulator interventions can differ between controllers and must be considered when interpreting results.

The [battery model](../backend/src/cleanmind/battery.py) uses a simplified percentage-point energy cost, a 20% return threshold and an 80% charge target. Its accelerated charging demonstration is not measured electrical power or a physical docking test.

Further reading: [scientific study guide](SCIENTIFIC_STUDY_GUIDE.md), [complete Python source index](../PYTHON_ALGORITHMS.md), [project specification](PROJECT_SPEC.md), and [release verification](https://github.com/mohammadrezamie/cleanmind-ai-lab/releases/tag/v1.0.1).
