# CleanMind AI Lab — Current agent handoff

## Verified baseline

- Main inspected: [014c19e](https://github.com/mohammadrezamie/cleanmind-ai-lab/commit/014c19ed6da71a2d23db223fb7c4921472ea3e49), PR #53 (complete apartment and full-charge final lab).
- All five workflows succeeded on that exact main revision: [Python](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/47566266096), [frontend](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/47566266084), [browser](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/47566266019), [Windows launcher](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/47566265991), [portable package](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/47566266028).
- Current runtime: 21 core chapters, two appendix views, approximately 31 planned minutes (not rehearsed). Final live lab follows conclusion and precedes references. Persian narrative RTL, source and math LTR.
- #52 session cleanup is included in this baseline. See [session lifecycle](simulation/SESSION_LIFECYCLE.md) for remaining abrupt-disconnect limitations.
- Latest final lab defaults: complete apartment, integrated controller, 100% initial battery. Sensor console and virtual POV remain distinct from actual perception inputs.

## Active work

Issue [#55](https://github.com/mohammadrezamie/cleanmind-ai-lab/issues/55): owner requests clearer repository structure and significantly higher presentation quality. PR #56 merged at `5f333993` after Python, frontend, browser and Windows launcher checks passed on `0c8b679`. The Windows portable workflow did not trigger because its path filter excludes documentation-only edits. The next scoped candidate moves ten simulation feature notes to `docs/simulation/`, preserving their original Git blobs and updating current index/handoff links. Core contract paths, source, packaging and algorithms are unchanged. Candidate checks remain pending.

Next: verify the simulation-doc grouping, continue other document groups with reference audits, then decompose large frontend and simulation files in separate tested PRs. Review real 720p/1080p slide renders, prioritizing narrative clarity and scientific correctness, before adding visual complexity.

## Authority and release gates

Read [documentation index](README.md), [product contract](PROJECT_SPEC.md), [architecture](ARCHITECTURE.md), [technology policy](TECHNOLOGY_POLICY.md), [canonical presentation structure](FINAL_PRESENTATION_STRUCTURE.md), [final lab order](FINAL_LIVE_SIMULATION.md) and [excellence roadmap](PRESENTATION_EXCELLENCE_ROADMAP.md). The latest canonical narrative overrides earlier storyboard timing/order. Maintain real Python execution, actual source, deterministic experiments, English repository documentation and Persian-first UI.

- [#4](https://github.com/mohammadrezamie/cleanmind-ai-lab/issues/4): complete autonomy verification, including moving-obstacle behavior, unknown-space exploration and limitations.
- [#30](https://github.com/mohammadrezamie/cleanmind-ai-lab/issues/30): visual, scientific, recovery and physical offline classroom acceptance.
- [#55](https://github.com/mohammadrezamie/cleanmind-ai-lab/issues/55): repository organization and quality reset.

No stable release claim. Known-pose occupancy mapping is not full SLAM. Virtual POV is not an RGB autonomy input. A physical disconnected laptop/projector rehearsal, owner approval and spoken scenario remain outstanding.

## Historical records

[Archived handoff](history/AGENT_HANDOFF_2026-12-05.md) preserves earlier checkpoint details, including old branch names and candidate statuses. Treat it as chronology, never as current action instructions. Use the actual GitHub head and PR state before implementing.

## Documentation grouping follow-up

A stacked candidate after PR #57 groups five teaching/experiment documents in `docs/algorithms/` and two research notes in `docs/research/`, updating relative links while preserving core contracts. Do not merge this follow-up until #57 and its own applicable checks are verified. No runtime files changed.
