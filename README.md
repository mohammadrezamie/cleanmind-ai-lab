<p align="center">
  <img src="docs/images/cleanmind-overview.svg" alt="CleanMind AI Lab — conceptual autonomous vacuum and mapping illustration" width="100%">
</p>

# CleanMind AI Lab

**Autonomous robotic vacuum simulation · Interactive 3D laboratory · Classical AI in Python**

CleanMind AI Lab is an open-source educational robotics project for exploring how an autonomous vacuum cleaner perceives its environment, maps space, plans routes, cleans reachable areas and manages its energy. The application combines an executable Python robotics engine with an interactive Persian-language 3D laboratory, mathematical explanations and reproducible experiments.

[**Download v1.0.1**](https://github.com/mohammadrezamie/cleanmind-ai-lab/releases/tag/v1.0.1) · [Explore the Python algorithms](PYTHON_ALGORITHMS.md) · [Scientific guide](docs/SCIENTIFIC_STUDY_GUIDE.md) · [Documentation](docs/README.md)

## Inside the laboratory

<table>
<tr>
<td width="42%"><img src="docs/images/apartment-preview.webp" alt="Cropped screenshot of the rendered furnished apartment in CleanMind AI Lab" width="360"></td>
<td valign="top">

**From perception to autonomous motion**

Explore a furnished apartment, inspect simulated LiDAR readings and inferred maps, compare path-planning methods, and observe a battery-aware cleaning mission. The interactive guide connects mathematical models to the actual Python source.

<sub>Application capture from a qualified development build; cropped and resized for documentation. See [image provenance](docs/images/README.md).</sub>

</td>
</tr>
</table>

## Download and run

The stable release is **v1.0.1**. Choose the package that matches your Windows operating system.

| Platform | Download |
| --- | --- |
| Windows 64-bit (x64) | [**Download ZIP**](https://github.com/mohammadrezamie/cleanmind-ai-lab/releases/download/v1.0.1/CleanMind-Windows-x64.zip) |
| Windows 32-bit (x86) | [**Download ZIP**](https://github.com/mohammadrezamie/cleanmind-ai-lab/releases/download/v1.0.1/CleanMind-Windows-x86.zip) |

1. Download one ZIP and extract the entire archive.
2. Open `CleanMind.exe`. Keep the `_internal` folder next to the executable.
3. Explore the interactive guide or open the laboratory.

No separate Python or Node.js installation is required for the portable application. It runs locally without a hosted AI API or internet access. A modern browser is required; a 2D fallback is available if WebGL is unavailable. The executable may be unsigned; verify the matching SHA-256 checksum on the [release page](https://github.com/mohammadrezamie/cleanmind-ai-lab/releases/tag/v1.0.1).

**Legacy Windows:** Windows 7 SP1 (32-bit) has a [separate experimental preview](https://github.com/mohammadrezamie/cleanmind-ai-lab/releases/tag/v1.0.1-win7-x86-preview), with different prerequisites and launcher. Actual Windows 7 startup and rendering remain unverified. See [Windows compatibility](docs/WINDOWS_ARCHITECTURE_COMPATIBILITY.md).

## What the laboratory demonstrates

| Area | Implemented methods and experiments |
| --- | --- |
| Perception and mapping | Range sensing, seeded noise, known-pose probabilistic occupancy grids |
| Global route planning | A* and Dijkstra on identical grids, explored nodes and route costs |
| Coverage and local control | Systematic cleaning, reactive navigation and Dynamic Window Approach (DWA) |
| Energy-aware autonomy | Return reserve, docking, simulated charging and resumed cleaning |
| Interactive visualization | Furnished apartments, virtual robot viewpoint, cutaway, sensor console, pause/step/reset and 2D fallback |
| Scientific analysis | Real Python source, formulas, measured comparisons and research references |

Explore the [algorithm catalogue](docs/ALGORITHMS.md) and [scientific study guide](docs/SCIENTIFIC_STUDY_GUIDE.md) for the underlying mathematics and experiment design.

## A closer look: matched route planning

![Recorded A* and Dijkstra route comparison on the same furnished grid](docs/images/route-comparison.svg)

*Visualized from the project's [recorded Python experiment](frontend/src/routeComparisonRecording.json) (furnished scenario; source revision `cb52cb2`). Both methods find a path costing 24 grid cells; A* expands 54 nodes and Dijkstra expands 181. This is one controlled scenario, not a general speed guarantee. See the [planning implementation](backend/src/cleanmind/planning.py). The cover image is a conceptual illustration, not an application screenshot.*

### Recorded results across three matched environments

| Grid scenario | A* expanded nodes | Dijkstra expanded nodes | Route cost (both) |
| --- | ---: | ---: | ---: |
| Furnished | 54 | 181 | 24 |
| Open | 153 | 228 | 24 |
| Blocked | 108 | 108 | No path |

The experiments share a 20 × 12 grid, endpoints, cardinal moves, edge costs and tie-breaking rules. A* uses Manhattan distance; Dijkstra sets the heuristic to zero. The measured quantity is search effort, not wall-clock runtime. The blocked case demonstrates correct failure reporting rather than an invented route.

[**Reproduce the experiments**](docs/EXPERIMENTS.md) · [Recorded JSON](frontend/src/routeComparisonRecording.json) · [Python implementation](backend/src/cleanmind/route_benchmark.py)

## Architecture

```mermaid
flowchart LR
    A["Python robotics engine"] --> B["FastAPI / WebSocket"]
    B --> C["React / Three.js laboratory"]
    C -->|Experiment commands| B
    B -->|Validated commands| A
```

Python owns robot decisions, simulation state and measured results. The browser renders snapshots and sends commands; it does not duplicate autonomy. Seeded scenarios and fixed-step simulation allow controlled, repeatable comparisons.

| Component | Purpose |
| --- | --- |
| [backend/](backend/) | Python robotics engine, simulation, API and tests |
| [frontend/](frontend/) | React, TypeScript, 3D scenes and browser tests |
| [docs/](docs/README.md) | Scientific and technical documentation |
| [packaging/](packaging/) | Portable Windows distribution and diagnostics |
| [scripts/](scripts/) | Development and build utilities |

## Study or build from source

The [complete Python source index](PYTHON_ALGORITHMS.md) links each algorithm to its implementation and tests. It also explains how to execute experiments without the graphical interface.

For the full application, clone the repository. On Windows, run from the project root:

```powershell
.\scripts\start-dev.ps1
```

Initial dependency setup requires Python 3.11+, Node.js and access to packages. See the [backend](backend/README.md) and [frontend](frontend/README.md) instructions for manual setup. The simulator runs locally after setup.

## Verification and scientific scope

The published v1.0.1 packages were qualified by six automated workflows, including Python, frontend, browser and hosted Windows checks. The x86 package was executed on hosted x64 Windows through WOW64; physical 32-bit systems and older devices were not independently certified. See the [release evidence](https://github.com/mohammadrezamie/cleanmind-ai-lab/releases/tag/v1.0.1) and [exact released source](https://github.com/mohammadrezamie/cleanmind-ai-lab/tree/221859819761087cb6fc69818a6e9ba47ede4065).

CleanMind implements classical AI, not trained neural networks. Mapping uses known simulator pose rather than independent SLAM. Battery and docking are simplified simulations, not physical measurements. Procedural human and pet animations are visual; the Python engine models the actual navigation obstacles, including the optional moving cart. The virtual viewpoint is not an RGB input to the controller. No guaranteed collision avoidance or complete exploration is claimed.

## Project and license

Developed as an academic robotics project for the Artificial Intelligence and Digital Transformation course. The original project team and instructor credits are preserved in the [application's canonical credit record](frontend/src/presentationCredits.ts). For academic reuse, cite the project name, the [v1.0.1 release](https://github.com/mohammadrezamie/cleanmind-ai-lab/releases/tag/v1.0.1) and the exact source revision. Scientific references are available in the [research documentation](docs/research/).

Released under the [MIT license](LICENSE). Third-party licenses and notices are retained in the source and distributed package.
