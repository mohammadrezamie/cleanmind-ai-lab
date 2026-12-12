# CleanMind AI Lab

**An interactive 3D laboratory for autonomous robotic vacuum cleaners.**

CleanMind makes robotic intelligence observable: a real Python engine perceives a simulated home, builds an occupancy map, plans cleaning and navigation, reacts to obstacles and manages energy. Explore the algorithms through interactive experiments, measured comparisons, mathematical explanations and the exact implementation.

[Python source](PYTHON_ALGORITHMS.md) · [Scientific guide](docs/SCIENTIFIC_STUDY_GUIDE.md) · [Architecture](docs/ARCHITECTURE.md) · [Downloads and releases](https://github.com/mohammadrezamie/cleanmind-ai-lab/releases)

## Features

| Capability | What you can explore |
| --- | --- |
| Perception and mapping | Range beams, seeded noise, known-pose probabilistic occupancy |
| Global search | A* and Dijkstra on identical grids, search traces and route costs |
| Cleaning and local control | Systematic coverage, reactive navigation and DWA |
| Energy-aware autonomy | Return reserve, docking, simulated charging and resumed cleaning |
| Interactive 3D | Furnished apartments, virtual viewpoint, robot cutaway, sensor console, pause/step/reset and 2D fallback |
| Scientific exploration | Actual Python source, formulas, reproducible measurements and research references |

## Run CleanMind

[**Latest stable Windows release**](https://github.com/mohammadrezamie/cleanmind-ai-lab/releases/latest)

| Windows system | What to download |
| --- | --- |
| Modern 64-bit Windows | [Portable x64 ZIP](https://github.com/mohammadrezamie/cleanmind-ai-lab/releases/latest/download/CleanMind-Windows-x64.zip) |
| Modern 32-bit Windows | [Portable x86 ZIP](https://github.com/mohammadrezamie/cleanmind-ai-lab/releases/latest/download/CleanMind-Windows-x86.zip). This is not a Windows 7 build. |
| Windows 7 SP1 (32-bit) | [Separate experimental preview](https://github.com/mohammadrezamie/cleanmind-ai-lab/releases/tag/v1.0.1-win7-x86-preview). Read its prerequisites first; startup and browser rendering on actual Windows 7 are unverified. |

For a stable download, compare the ZIP's SHA-256 with the matching checksum on the release page, extract the complete ZIP, and open `CleanMind.exe`. Keep `_internal` beside the executable. No Python or Node installation is needed for either stable ZIP. Use a supported modern browser and switch to the 2D view if WebGL is unavailable. See [Windows compatibility](docs/WINDOWS_ARCHITECTURE_COMPATIBILITY.md) for what was tested.

**From source:** Clone or [download the repository](https://github.com/mohammadrezamie/cleanmind-ai-lab/archive/refs/heads/main.zip). On Windows, run from the project root:

```powershell
.\scripts\start-dev.ps1
```

The first setup requires internet for dependencies (Python 3.11+ and Node.js). For manual setup, see [backend](backend/README.md) and [frontend](frontend/README.md). After setup, the simulation operates locally without a hosted AI API or external runtime resources. See [portable launch and diagnostics](packaging/PORTABLE_README.txt).

## Explore the application

| View | Purpose |
| --- | --- |
| Default | Persian-first interactive educational guide |
| `/?view=study` | Expanded algorithm and mathematical lessons |
| `/?view=inspect` | Detailed source and experiment inspection |
| `/?view=lab` | Interactive laboratory with selectable Python experiments |

## How it works

```mermaid
flowchart LR
    A[Python robotics engine] --> B[FastAPI HTTP / WebSocket]
    B --> C[React and Three.js visualization]
    C -->|Experiment commands| B
    B -->|Validated commands| A
```

| Directory | Contents |
| --- | --- |
| [backend/](backend/) | Python algorithms, world model, API and unit tests |
| [frontend/](frontend/) | React, TypeScript, 3D scenes and browser tests |
| [docs/](docs/README.md) | Scientific, architectural and technical documentation |
| [packaging/](packaging/) | Windows portable packaging and diagnostics |
| [scripts/](scripts/) | Development and build utilities |

Python owns the robot's decisions and measured results. The browser renders snapshots and sends commands; it does not duplicate autonomy.

## Scientific scope and limits

CleanMind implements classical AI, not a trained neural network. Mapping uses known simulator pose; independent localization and SLAM are explained as concepts. The energy model and docking are simplified simulations, not physical hardware tests. Procedural human and pet animation is decorative; Python models the actual navigation obstacles, including the optional moving cart. The virtual viewpoint is not an RGB input to the controller. No guaranteed physical collision avoidance or complete exploration is claimed.

Explore the [algorithm catalogue](docs/ALGORITHMS.md), [Python tests](backend/tests/) and [verification workflows](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions). Compare methods with identical initial conditions and use actual measured results.

## Credits and license

CleanMind AI Lab includes original project contributor credits and scientific references in the application.

[MIT license](LICENSE). Third-party notices and licenses are retained in the repository and distributed package.
