# CleanMind AI Lab — Current agent handoff

## Integrated baseline

- Main inspected: [5f6f857](https://github.com/mohammadrezamie/cleanmind-ai-lab/commit/5f6f8573ead388db9ec1fafc08eab3bd6f571082), after #54 mission-state integration. All five main checks passed: [Python](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/47612049758), [frontend](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/47612049761), [browser](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/47612049721), [launcher](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/47612049753), [portable](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/47612049803). This is not a stable classroom release.
- 21 core chapters, two appendix views, approximately 31 planned minutes (not rehearsed). Final live lab follows conclusion and precedes references. Persian narrative RTL, source and math LTR.
- Default final lab: complete apartment, integrated controller, 100% initial battery. Sensor console and virtual POV are distinct from perception inputs.

## Completed organization and quality work

- #56–#58 reorganized repository documentation. #59 separated scene furniture, rug and architecture. #60 separated simulation configuration. #61–#62 revised conclusion and mathematical/code evidence. #63–#68 improved robot anatomy, lighting, interior details and room framing.
- #72 merged DWA teaching evidence. #54 merged measured mission progress and Persian mission status. Current main checks are linked above.

## Active integration and next actions

- [PR #78](https://github.com/mohammadrezamie/cleanmind-ai-lab/pull/78) consolidates #73–#76 onto current main, retaining #72 and #54. Do not separately merge those older PRs. Close them as superseded only after the combined candidate merges.
- Candidate `ed0f2d7` passed Python, frontend, launcher, portable and all 69 development browser tests. Production offline browser suite had one pass and one failure because its guided A-star assertion still used the old English telemetry selector. The corrective commit updates only the guided assertion to the authoritative route status; manual mode is unchanged. Fresh exact-head checks required.
- Actual browser artifact [15972276313](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/47612439726/artifacts/15972276313) was visually reviewed: A-star search, occupancy and DWA panels are present; baseline 3D room looks small and labels remain small for projection. Apartment A-star shows Route: found and goal (10, 7), but the screenshot was taken with an empty 3D canvas. Corrective screenshot test now waits for actual floor, robot and finish render markers. This is a capture-readiness check, not proof of the cause or a fix for a runtime rendering defect. Inspect the new artifact; investigate rendering if still blank.
- Next: verify all five combined-head checks; visually inspect actual screenshots; merge #78 only when green; close superseded branches' PRs; then prioritize projector legibility, robot assembly gaps, improved home/robot geometry, and scientifically grounded coverage and battery lesson evidence.

## Authority and release gates

Read [documentation index](README.md), [product contract](PROJECT_SPEC.md), [architecture](ARCHITECTURE.md), [technology policy](TECHNOLOGY_POLICY.md), [canonical presentation structure](FINAL_PRESENTATION_STRUCTURE.md), [final lab order](FINAL_LIVE_SIMULATION.md) and [excellence roadmap](PRESENTATION_EXCELLENCE_ROADMAP.md). The latest canonical narrative overrides earlier storyboard timing/order. Maintain real Python execution, actual source, deterministic experiments, English repository documentation and Persian-first UI.

- [#4](https://github.com/mohammadrezamie/cleanmind-ai-lab/issues/4): complete autonomy verification.
- [#30](https://github.com/mohammadrezamie/cleanmind-ai-lab/issues/30): visual, scientific, recovery and physical offline classroom acceptance.
- [#55](https://github.com/mohammadrezamie/cleanmind-ai-lab/issues/55): repository organization and quality reset.

Known-pose occupancy mapping is not full SLAM. Virtual POV is not an RGB autonomy input. A physical disconnected laptop/projector rehearsal, owner approval and spoken scenario remain outstanding. See [session lifecycle](simulation/SESSION_LIFECYCLE.md) for abrupt-disconnect limitations.

## Historical records

[Archived handoff](history/AGENT_HANDOFF_2026-12-05.md) preserves earlier checkpoint details. The previous handoff is available in Git history at [ed0f2d7](https://github.com/mohammadrezamie/cleanmind-ai-lab/blob/ed0f2d718420b853d7ef71e16593974132114db9/docs/AGENT_HANDOFF.md). Use actual GitHub state before implementing.

## Latest owner review — 2026-12-06

Owner tested Windows preview `2c0d483`; commercial examples #82 merged as `5e834721`. Read [OWNER_CLASSROOM_REVIEW_2026-12-06.md](OWNER_CLASSROOM_REVIEW_2026-12-06.md) first; this supersedes older presentation instructions. Main verified package was shared separately; physical feedback is qualitative. Prioritize audience-facing cleanup and compact algorithm narrative, then source teaching, battery/mission/route issues and final lab speed/fullscreen, with actual performance/visual review. #87 concise math remains a separate candidate until verified and reconciled. No final release.

## Compact classroom checkpoint — 2026-12-07

Main `dc35c3d` merged #89; exact candidate `5402e55` passed all five push workflows ([browser](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/47697592222)). Actual screenshot reviewed from artifact 16008036965; the seven-method overview is readable and distinct. #88 was merged with all five checks as `171b685`. Default compact deck has 45 physical reveals, not 16 physical slides; timing not rehearsed. #105 adds a real paused simulation visual guide before occupancy, expected 46 reveals. Fresh CI and rendered review pending. Next prioritize measured off-dock return-to-charge, playback-speed controls, source teaching, route responsiveness, and remaining owner-review acceptance. #87 passed on its own head but is still open; reconcile without overwriting compact navigation or guide changes. Do not equate older CI with current combined main.
