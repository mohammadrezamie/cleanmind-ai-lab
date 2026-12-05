# CleanMind AI Lab — Current agent handoff

## Verified baseline

- Main inspected: [014c19e](https://github.com/mohammadrezamie/cleanmind-ai-lab/commit/014c19ed6da71a2d23db223fb7c4921472ea3e49), PR #53 (complete apartment and full-charge final lab).
- All five workflows succeeded on that exact main revision: [Python](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/47566266096), [frontend](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/47566266084), [browser](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/47566266019), [Windows launcher](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/47566265991), [portable package](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/47566266028).
- Current runtime: 21 core chapters, two appendix views, approximately 31 planned minutes (not rehearsed). Final live lab follows conclusion and precedes references. Persian narrative RTL, source and math LTR.
- #52 session cleanup is included in this baseline. See [session lifecycle](simulation/SESSION_LIFECYCLE.md) for remaining abrupt-disconnect limitations.
- Latest final lab defaults: complete apartment, integrated controller, 100% initial battery. Sensor console and virtual POV remain distinct from actual perception inputs.

## Active work

Issue [#55](https://github.com/mohammadrezamie/cleanmind-ai-lab/issues/55): owner requests clearer repository structure and significantly higher presentation quality. PR #56 merged at `5f333993` after Python, frontend, browser and Windows launcher checks passed on `0c8b679`. The Windows portable workflow did not trigger because its path filter excludes documentation-only edits. PR #57 merged at `ea8b5c27` and #58 at `fc002b50`; four applicable checks passed on each exact PR head. Simulation, algorithm and research notes now have dedicated folders. Core contract paths remain unchanged.

Next: verify the scene decomposition candidate, then continue targeted source organization and real 720p/1080p slide review.

## Authority and release gates

Read [documentation index](README.md), [product contract](PROJECT_SPEC.md), [architecture](ARCHITECTURE.md), [technology policy](TECHNOLOGY_POLICY.md), [canonical presentation structure](FINAL_PRESENTATION_STRUCTURE.md), [final lab order](FINAL_LIVE_SIMULATION.md) and [excellence roadmap](PRESENTATION_EXCELLENCE_ROADMAP.md). The latest canonical narrative overrides earlier storyboard timing/order. Maintain real Python execution, actual source, deterministic experiments, English repository documentation and Persian-first UI.

- [#4](https://github.com/mohammadrezamie/cleanmind-ai-lab/issues/4): complete autonomy verification, including moving-obstacle behavior, unknown-space exploration and limitations.
- [#30](https://github.com/mohammadrezamie/cleanmind-ai-lab/issues/30): visual, scientific, recovery and physical offline classroom acceptance.
- [#55](https://github.com/mohammadrezamie/cleanmind-ai-lab/issues/55): repository organization and quality reset.

No stable release claim. Known-pose occupancy mapping is not full SLAM. Virtual POV is not an RGB autonomy input. A physical disconnected laptop/projector rehearsal, owner approval and spoken scenario remain outstanding.

## Historical records

[Archived handoff](history/AGENT_HANDOFF_2026-12-05.md) preserves earlier checkpoint details, including old branch names and candidate statuses. Treat it as chronology, never as current action instructions. Use the actual GitHub head and PR state before implementing.

## Scene architecture follow-up

Candidate extracts furniture meshes, local carpet texture and room architecture/finishes from RoomScene into `frontend/src/components/scene/`. The parent keeps camera, simulation overlays, fallback, canvas and controls. Geometry, material values, render markers, Python data and public props are unchanged. Candidate build, browser and packaging checks pending. Keep parallel autonomy changes independent.
