# CleanMind AI Lab

**An interactive 3D laboratory for the intelligence behind autonomous robotic vacuum cleaners.**

University course: Artificial Intelligence and Digital Transformation. A Persian-first, three-presenter classroom experience combining real Python robotics, interactive 3D, mathematics, actual source code and measured experiments.

> Development candidate, not a stable classroom release. The latest verified baseline passed automated checks; visual acceptance and a physical offline laptop/projector rehearsal remain open.

## Open-source Python algorithms

**[Browse every Python algorithm and its complete source code](PYTHON_ALGORITHMS.md)** — a public study index with implementation files, key functions, verification tests and commands for running the algorithms independently of the 3D presentation.

| Source | Explore |
| --- | --- |
| [All 21 Python modules](backend/src/cleanmind/) | Complete simulator and robotics code |
| [Algorithm source index](PYTHON_ALGORITHMS.md) | Mapping, A*, Dijkstra, coverage, DWA, obstacle avoidance, sensing and energy-aware missions |
| [Python tests](backend/tests/) | Automated verification and reproducible experiments |
| [MIT license](LICENSE) | Open-source reuse terms |

## Run the application

| Method | Instructions |
| --- | --- |
| Windows classroom rehearsal preview | [Download the verified Windows x64 preview](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/47968262817/artifacts/16127750118) before going offline. GitHub sign-in is required. This temporary artifact expires on **December 22, 2026 at 02:09 UTC**. See the steps below; use the prepared-source option if it has expired. |
| Prepared offline source tree | Get the [public source ZIP](https://github.com/mohammadrezamie/cleanmind-ai-lab/archive/refs/heads/main.zip) or clone the repository. With Python and Node installed, run `scripts/prepare-classroom.ps1` once online, then `scripts/start-classroom.ps1` on the same laptop. Repeat preparation after code changes. This builds the checked-out source, not the exact preview. |
| Development | From repository root run `.\\scripts\\start-dev.ps1` in PowerShell; initial setup requires internet. See [backend](backend/README.md) and [frontend](frontend/README.md). |

### Rehearse with the Windows preview

1. Extract the downloaded artifact. It contains `CleanMind-Windows-x64.zip` and a SHA-256 checksum file.
2. In that folder, run `Get-FileHash -LiteralPath .\CleanMind-Windows-x64.zip -Algorithm SHA256` in PowerShell. The hash must match `5321c3fe9ed0b211ee67c6f20d6b0345034b4e2b465ab3584d70fcdd47c6102c` (case does not matter). If it differs, do not run the package. A matching checksum checks file integrity, not the publisher's identity; this build is unsigned.
3. Extract the entire inner ZIP. Open `CleanMind.exe` from the extracted `CleanMind` folder, keep `_internal` beside it, and leave the console open. An installed browser is required, but Python and Node are not.
4. If the browser does not open, run `DIAGNOSE.cmd` in the same folder and open the local address it prints. If the host cannot start, review `%LOCALAPPDATA%/CleanMind/Logs/startup.log`. Do not disable Windows security. See the [portable instructions](packaging/PORTABLE_README.txt).

This is an unsigned rehearsal build from [exact preview source `eadcfe1`](https://github.com/mohammadrezamie/cleanmind-ai-lab/tree/eadcfe159a9ffa43dae619b8290972c18e846d5d), not a build of current `main` or a stable release. The [exact Windows workflow](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/47968262817) verified native startup; offline browser checks against the extracted package are separate from physical acceptance. Rehearse without internet on the actual classroom laptop and projector before relying on it.

## Explore

| View | Purpose |
| --- | --- |
| Default | Guided 16:9 Persian presentation, 21 core chapters and two appendix views; text RTL, code/math LTR. |
| `/?view=inspect` | Specialist inspection controls and algorithm details. |
| `/?view=lab` | Full interactive laboratory with actual Python simulation state. |

The final live simulation follows the conclusion and precedes references. The default final lab uses the complete two-bedroom apartment with full initial battery. Live range telemetry and virtual robot viewpoint are available; the viewpoint is not an RGB input to autonomy.

## Architecture

```mermaid
flowchart LR
    A[Python autonomy and simulation] --> B[FastAPI HTTP / WebSocket]
    B --> C[React guided presentation and 3D]
    C -->|Commands| B
    B -->|Validated commands| A
```

| Path | Responsibility |
| --- | --- |
| [backend/](backend/) | Python algorithms, world models, simulation, API and unit tests |
| [frontend/](frontend/) | React, TypeScript, Vite, Three.js, presentation and browser tests |
| [docs/](docs/README.md) | Indexed project contracts, research, design, verification and handoff |
| [packaging/](packaging/) | Windows portable entry, diagnostics and package smoke checks |
| [scripts/](scripts/) | Development, prepared classroom and portable build launchers |
| [.github/workflows/](.github/workflows/) | Python, frontend, browser, Windows launcher and portable CI |
| [.agents/skills/](.agents/skills/) | Project-specific and attributed development guides |

Python is the sole source of truth for robot intelligence. The browser displays actual Python source and measured telemetry; it never duplicates autonomy or invents results. No LLM, hosted AI API or cloud service is required at runtime.

## Scientific scope

The project implements sensor-derived occupancy mapping with known pose, A* and Dijkstra search, systematic known-space coverage, local DWA, battery-aware docking and bounded integrated autonomy demonstrations. It also exposes measured comparisons and limitations. Mapping is not full SLAM; virtual camera rendering is not an RGB sensor model. Complete unknown-space exploration and robust moving-obstacle mission acceptance remain open.

## Verification and release

- [Current development checkpoint](docs/AGENT_HANDOFF.md)
- [Project requirements](docs/PROJECT_SPEC.md) and [canonical presentation structure](docs/FINAL_PRESENTATION_STRUCTURE.md)
- [Classroom release acceptance (#30)](https://github.com/mohammadrezamie/cleanmind-ai-lab/issues/30)
- [Autonomy milestone (#4)](https://github.com/mohammadrezamie/cleanmind-ai-lab/issues/4)
- [Repository cleanup (#55)](https://github.com/mohammadrezamie/cleanmind-ai-lab/issues/55)
- [All workflow runs](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions)

The project is presentation-first. Do not equate green CI with scientific, visual or physical classroom acceptance. Real rendered screenshots will be added after review; no placeholder or fabricated product preview is included.

Repository documentation, issues, commit messages and code comments are in English. The presentation is Persian-first with standard English technical identifiers. MIT license: [LICENSE](LICENSE).
