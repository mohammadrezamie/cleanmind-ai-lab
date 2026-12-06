# Owner-approved presentation structure

Confirmed by owner on 2026-12-05. This is the canonical narrative, replacing the earlier speaker allocations and page-count targets. The owner presents the full technical middle; the other two presenters handle introduction/history and future/conclusion. Keep the canonical opening credits unchanged. Do not infer named speaker-role assignments from credit order; use role labels until exact assignment is supplied.

## 30 topic blocks (29 core, one optional Q&A)

| # | Topic | Role |
|---:|---|---|
| 1 | Opening | Introduction |
| 2 | Table of contents | Introduction |
| 3 | Problem and importance | Introduction |
| 4 | Origin of the idea | Introduction |
| 5 | Early prototypes and first commercial generations | Introduction |
| 6 | Historical evolution | Introduction |
| 7 | Real contemporary products | Introduction |
| 8 | Functional architecture | Technical (owner) |
| 9 | Hardware and 3D anatomy | Technical |
| 10 | Sensors and perception | Technical |
| 11 | Uncertainty and sensor noise | Technical |
| 12 | Mapping | Technical |
| 13 | Localization and SLAM | Technical |
| 14 | Global planning | Technical |
| 15 | Local navigation and obstacle avoidance | Technical |
| 16 | Cleaning coverage and modes | Technical |
| 17 | Energy, return to dock, charge and resume | Technical |
| 18 | Mission decision-making | Technical |
| 19 | Live 3D algorithm execution | Technical |
| 20 | Matched algorithm comparisons | Technical |
| 21 | Measured results and limits | Technical |
| 22 | Mathematical foundations | Technical |
| 23 | Actual Python, explained line/block by line/block | Technical |
| 24 | From equations and code to robot behavior | Technical |
| 25 | Next-generation vacuums | Future |
| 26 | AI model integration | Future |
| 27 | LLM/VLM/VLA, embodied AI and smart homes | Future |
| 28 | Opportunities, risks and privacy | Future |
| 29 | Conclusion | Future |
| 30 | Q&A and live lab (optional) | Future / team |

The numbers describe thematic blocks, not a rigid physical slide count. Split dense topics into lightweight concept/arena/code/result pages using MINIMAL_CINEMATIC_STORYBOARD.md as a design inventory; add the agenda immediately after opening. Integrate mathematics and code adjacent to their own algorithm demonstration rather than repeat a disconnected textbook section. The 42-page matrix is a flexible visual-page design inventory, not a competing curriculum. Target 30 minutes: introduction 6, technical 18, future 6, subject to timed rehearsal. Q&A is additional. Do not assign named roles by guesswork. Keep the user in charge of all technical material, including DWA, battery, mission and benchmark.

## On-screen table of contents

Three visual sections (no interactive controls): introduction/history/current products; architecture/sensors/mapping/navigation/cleaning/energy/simulation/code/math/comparison; future/AI/limits/conclusion. Show after title, before history. Use Next/Previous, physical RTL and fixed 16:9. The chapter overview is a separate navigation aid and uses role names rather than assumed speaker identities.

## Implementation and evidence

The first runtime change adds actual agenda and a three-step sourced future concept chapter. It moves every technical chapter to the technical role and makes current runtime 16 core chapters with 6/18/6 proposed minute allocation. This is an incremental baseline, not the finished 30 topic blocks. The future chapter separates manufacturer-described products, conceptual hybrid architecture and privacy/safety; no LLM execution claim. History, licensed real footage, full simulation arenas, expanded comparisons and scientific/visual polish remain outstanding. The 30 topics will be progressively developed, with physical page count decided by readability rather than forced limits.

Track in issue #30, preserve existing real Python simulation, no extra presenter controls, no clipping/scrolling, local-first, actual screenshots and exact-head CI before merge. Physical rehearsal and owner visual acceptance still required; no spoken script until software is complete.

## Owner clarification — references and algorithm tournament

See [ALGORITHM_TOURNAMENT_AND_REFERENCES.md](algorithms/ALGORITHM_TOURNAMENT_AND_REFERENCES.md) for projected bibliography, historical/current/research classification, matched competition lanes, metrics, and implementation gates. Current candidate adds 18 core chapters with 30 planned minutes; existing two-controller benchmark remains, new competitions are proposed. References before closing; do not falsely classify classical algorithms as obsolete.

## Final interactive simulation clarification

The approved assignment is design and simulation of a smart vacuum cleaner. [FINAL_LIVE_SIMULATION.md](FINAL_LIVE_SIMULATION.md) requires the full live simulation page after conclusion and immediately before bibliography, with manual selection/play/pause/step/reset and actual Python state. This supersedes previous references-before-closing order. Preserve the technical presenter role and planned 30-minute total. Additional Iranian-inspired environments, matched competitions and full visual quality remain open.

## Superseding owner review (2026-12-06)

[OWNER_CLASSROOM_REVIEW_2026-12-06.md](OWNER_CLASSROOM_REVIEW_2026-12-06.md) now controls the projected structure: no on-screen timing or presenter allocations, continuous slide numbers, no external links in the guided deck, one concise algorithm overview with optional detailed inspection, final lab before bibliography and a thank-you page after bibliography. Earlier topic inventories and pacing remain internal only. The previous long mandatory reveal sequence is not final acceptance.
