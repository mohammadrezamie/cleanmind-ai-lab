# CleanMind AI Lab — Current agent handoff

## Integrated baseline

- Main inspected: [fca3136](https://github.com/mohammadrezamie/cleanmind-ai-lab/commit/fca3136d4c0d483f2a3d20881dbad5309713e54a). This is an integration checkpoint, not a stable release.
- Latest fully verified combined main before the two latest merges: [b5475b52](https://github.com/mohammadrezamie/cleanmind-ai-lab/commit/b5475b52f108d3aad75b93049418ee4ec5d6b116). All five workflows succeeded: [Python](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/47574046509), [frontend](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/47574046507), [browser](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/47574046555), [launcher](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/47574046613), [portable](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/47574046513).
- All five PR checks succeeded on each exact head of #66 (`0d1abf8`) and #68 (`4dee68b0`); both merged. Combined main checks on `fca3136` were still in progress at inspection. Verify actual current GitHub state before release.
- 21 core chapters, two appendix views, approximately 31 planned minutes (not rehearsed). Final live lab follows conclusion and precedes references. Persian narrative RTL, source and math LTR.
- Default final lab: complete apartment, integrated controller, 100% initial battery. Sensor console and virtual POV are distinct from perception inputs.

## Completed organization and quality work

- #56–#58 reorganized repository documentation; applicable checks passed, portable workflow not triggered for documentation-only changes.
- #59 isolated furniture, rug and architecture components. #60 separated simulation configuration while retaining the engine behavior. #61–#62 revised conclusion and mathematical/code evidence. #63–#64 enriched conceptual robot anatomy and centered home lighting. #65 separated sanitary fixtures. #67 fitted the camera to the actual floor polygon. All five exact-head workflows passed on each of #59–#65 and #67 before merging.
- #66 fixed lab algorithm selector text and available scene height; #68 extracted and refined kitchen cabinetry. All five exact-head workflows passed on their reconciled heads before merging.

## Active work and next actions

- [PR #69](https://github.com/mohammadrezamie/cleanmind-ai-lab/pull/69): Persian guided anatomy narrative. Original head `75cec583` failed frontend compilation due to an unclosed JSX expression. Corrected in `516c912`; Python and push frontend build observed successful, remaining exact-head PR checks pending. Do not merge until all five pass and mergeability is confirmed.
- Visual QA: actual #62 artifact [15953783334](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/47571663687/artifacts/15953783334) and #67 artifact [15955691098](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/47573260493/artifacts/15955691098) were reviewed. Camera framing improved modestly; the model remains stylized, with substantial room for improvement. Review new #66/#68 and corrected #69 screenshots before claiming visual acceptance.
- Next: verify current main and #69; inspect current screenshot evidence; then prioritize opening choreography, scientific visual explanations, robot/camera presentation, and classroom delivery. Keep open autonomy work (#54) separate; inspect its current state before touching overlapping code.

## Authority and release gates

Read [documentation index](README.md), [product contract](PROJECT_SPEC.md), [architecture](ARCHITECTURE.md), [technology policy](TECHNOLOGY_POLICY.md), [canonical presentation structure](FINAL_PRESENTATION_STRUCTURE.md), [final lab order](FINAL_LIVE_SIMULATION.md) and [excellence roadmap](PRESENTATION_EXCELLENCE_ROADMAP.md). The latest canonical narrative overrides earlier storyboard timing/order. Maintain real Python execution, actual source, deterministic experiments, English repository documentation and Persian-first UI.

- [#4](https://github.com/mohammadrezamie/cleanmind-ai-lab/issues/4): complete autonomy verification, including moving-obstacle behavior, unknown-space exploration and limitations.
- [#30](https://github.com/mohammadrezamie/cleanmind-ai-lab/issues/30): visual, scientific, recovery and physical offline classroom acceptance.
- [#55](https://github.com/mohammadrezamie/cleanmind-ai-lab/issues/55): repository organization and quality reset.

No stable release claim. Known-pose occupancy mapping is not full SLAM. Virtual POV is not an RGB autonomy input. A physical disconnected laptop/projector rehearsal, owner approval and spoken scenario remain outstanding. See [session lifecycle](simulation/SESSION_LIFECYCLE.md) for abrupt-disconnect limitations.

## Historical records

[Archived handoff](history/AGENT_HANDOFF_2026-12-05.md) preserves earlier checkpoint details. Treat it as chronology, never as current action instructions. Use the actual GitHub head and PR state before implementing.
