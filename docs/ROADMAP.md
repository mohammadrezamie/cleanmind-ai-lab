# Development status and roadmap

## Implemented foundation

- Local Python simulation and FastAPI, seeded sensing and fixed-step motion.
- Known-pose occupancy mapping, A*/Dijkstra, reachable-space coverage, reactive control, DWA and battery-aware mission.
- Interactive guide, mathematical explanations, actual Python source, matched search and controller comparisons, furnished rooms and full laboratory.
- Portable Windows build, local diagnostics, automated Python/frontend/browser and Windows checks.

These are capabilities, not a claim that every scenario succeeds. Refer to [scientific limitations](PROJECT_SPEC.md) and [verified build evidence](CLASSROOM_QUALIFICATION.md).

## Remaining work

| Area | Tracking |
| --- | --- |
| Integrated release acceptance and verified delivery | [#30](https://github.com/mohammadrezamie/cleanmind-ai-lab/issues/30) |
| Autonomy limits and dynamic-obstacle qualification | [#4](https://github.com/mohammadrezamie/cleanmind-ai-lab/issues/4) |
| Repository organization | [#55](https://github.com/mohammadrezamie/cleanmind-ai-lab/issues/55) |
| Living-home enhancements and physical obstacle distinctions | [#128](https://github.com/mohammadrezamie/cleanmind-ai-lab/issues/128) |
| Actual rendered readability, motion and offline device verification | [#146](https://github.com/mohammadrezamie/cleanmind-ai-lab/issues/146) |

Do not treat conceptual localization, SLAM, learned models or procedural actors as implemented physical intelligence. Prioritize reliability, correctness and quality before expanding scope. Follow the [release gate](CLASSROOM_QUALITY_RELEASE_GATE.md).
