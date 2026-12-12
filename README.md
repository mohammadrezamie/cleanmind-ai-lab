# CleanMind AI Lab

**An interactive 3D laboratory for the intelligence behind autonomous robotic vacuum cleaners.**

University course: Artificial Intelligence and Digital Transformation. A Persian-first, three-presenter classroom experience combining real Python robotics, interactive 3D, mathematics, actual source code and measured experiments.

> **Windows rehearsal build — qualified, not a Stable release.** [Merged commit d779880](https://github.com/mohammadrezamie/cleanmind-ai-lab/tree/d779880cc82f96d1aea81e0886299c8f20e9bc14) ([#192](https://github.com/mohammadrezamie/cleanmind-ai-lab/pull/192)) matches the qualified candidate content. All five PR and all five post-merge main workflows passed; the PR counted 199 Python, 78 development and 98 offline browser tests, and main repeated 78 development and 98 offline browser tests. Native portable verification and independent archive inspection passed. Owner visual signoff, target-laptop screen-sharing rehearsal, and timed delivery remain open. See [classroom evidence and acceptance](docs/CLASSROOM_QUALIFICATION.md).

## Interactive project and source for students

CleanMind integrates the technical project and its scientific presentation in one local application. The same Python implementation generates the sensor readings, decisions and numerical experiments shown in the interactive slides. The public [scientific study guide](docs/SCIENTIFIC_STUDY_GUIDE.md) connects each topic to its implementation, equations, test evidence and limits, including the independent geometric household animation layer.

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
| Windows portable candidate | Download the [verified Windows x64 review artifact](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/48877367480/artifacts/16570112053) (GitHub sign-in required; expires December 25, 2026, 21:17 UTC). The [previous qualified #191 package](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/48863978373/artifacts/16564616360) is the fallback. Extract the artifact ZIP, then the contained portable ZIP. Launch `CleanMind.exe` inside the extracted application folder; keep `_internal` beside the EXE. |
| Complete source | [Download public main source ZIP](https://github.com/mohammadrezamie/cleanmind-ai-lab/archive/refs/heads/main.zip) or [download the exact review source ZIP](https://github.com/mohammadrezamie/cleanmind-ai-lab/archive/d779880cc82f96d1aea81e0886299c8f20e9bc14.zip). Source ZIPs are not standalone executables. |
| Prepared offline source tree | Run `scripts/prepare-classroom.ps1` once online, then `scripts/start-classroom.ps1` on the same laptop. Repeat preparation after code changes. |
| Development | From repository root run `.\\scripts\\start-dev.ps1` in PowerShell; initial setup requires internet. See [backend](backend/README.md) and [frontend](frontend/README.md). |

The portable package is unsigned and uses the installed default browser; no separate Python or Node installation is needed on the target machine. If port 8000 is occupied the launcher selects an available loopback port. If startup fails use `DIAGNOSE.cmd` and the log at `%LOCALAPPDATA%/CleanMind/Logs/startup.log`. See [portable instructions](packaging/PORTABLE_README.txt) and [launch reliability](docs/PORTABLE_LAUNCH_RELIABILITY.md).

To verify the downloaded inner portable ZIP, use PowerShell `Get-FileHash -Algorithm SHA256 <path-to-inner-zip>` and compare the result with the adjacent `CleanMind-Windows-x64.sha256` supplied in the same artifact. Do not compare the inner ZIP to the outer workflow artifact digest. See [the portable verification run](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/48877367480) and the [classroom rehearsal checklist](docs/COMPACT_CLASSROOM_REHEARSAL.md). If the artifact has expired or sign-in is unavailable, the exact source ZIP is still public; prepare its dependencies online before attempting an offline rehearsal.

## Explore

| View | Purpose |
| --- | --- |
| Default | Guided 16:9 Persian presentation; text RTL, code/math LTR. The current review build contains 17 core chapter groups and 46 sequential reveals, plus appendix views. |
| `/?view=study` | Expanded guided algorithm lessons. |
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

The project is presentation-first. Do not equate green CI with scientific, visual or physical classroom acceptance. Actual rendered screenshots and five viewport manifests are available in the [visual QA artifact](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/48873153606/artifacts/16570616397) (sign-in required; expires December 18, 2026, 21:14 UTC). No fabricated product preview is included.

Repository documentation, issues, commit messages and code comments are in English. The presentation is Persian-first with standard English technical identifiers. MIT license: [LICENSE](LICENSE).
