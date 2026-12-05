# CleanMind — Presentation Excellence Roadmap

Status: proposed implementation plan responding to the owner's December 5, 2026 instruction. Track execution in issue #30. Green CI is necessary, not sufficient for release. No current subjective score is assigned.

## Baseline and non-negotiables

PR #28 merged at f416f496: all 14 guided chapters, fixed 1920x1080 logical canvas, Persian-first composition, LTR Python and mathematics, internal Next/Previous, actual Python-backed experiments and offline browser checks. PR #29 merged at 46cdbe6c after five exact-head workflows passed on 2b32e93f; verified portable artifact 15925407071 from run 47502676170. It is an unsigned candidate, not a final release. Physical disconnected rehearsal and owner visual approval remain outstanding. PR #24 and #27 are unresolved follow-ups; reconcile rather than overwrite parallel work.

Keep the classroom route minimal: one teaching purpose per step, visual left and Persian explanation right, no page scrolling, Next/Previous only for the main sequence, optional overview and fullscreen. Keep specialist controls in inspect/lab. Do not invent telemetry, alter the Python autonomy boundary, suggest that SLAM is implemented, or write the spoken script before software acceptance. The 14-chapter 28-minute plan is a target, not a measured result. Add, remove or combine internal steps only to improve teaching and fit the timing; no feature-count objective.

## Proposed 100-point review rubric

| Dimension | Weight | Required evidence |
|---|---:|---|
| Visual design and typography | 20 | All-step screenshots, contrast and projector review, owner approval |
| 3D and purposeful motion | 20 | Real rendered geometry, before/after motion capture, normal and reduced-motion behavior |
| Scientific rigor and algorithms | 20 | Python implementation audit, equations/units/examples checked, limitations and source citations |
| Interactive learning and source | 15 | Inputs, highlighted exact code, observable outputs, relevant measured state |
| Narrative and simplicity | 15 | Timed full run, no redundant steps/controls, meaningful transitions and clear presenter handoff |
| Reliability and performance | 10 | Exact-head CI, offline portable package, real laptop measurements, recovery drill |

Each dimension is assessed only after evidence exists. Use rubric weights for human review, never assign an arbitrary progress percentage. Any critical scientific error, nonfunctional primary demo, clipped required content, unrecoverable crash, external runtime dependency or failed physical rehearsal blocks stable regardless of score. A 10/10 is the target and an owner-reviewed judgment, not a guarantee of universal aesthetic preference.

## Implementation order and gates

| Phase | Deliverable | Exit evidence |
|---|---|---|
| E1 Audit | Capture every internal step, actual motion and current limitations; inventory issues by slide and severity | Complete evidence register with concrete fixes and baseline metrics; no speculative styling |
| E2 Visual system | Unified spacing/type hierarchy, color semantics, balanced compositions, projected contrast and restrained surfaces | Actual 720p/1080p screenshots; no clipping or tiny explanatory text |
| E3 3D and choreography | Detailed conceptual robot, correct part callouts, material/light/camera refinements, physical room geometry and semantic motion | Assembled/exploded views and actual snapshots, readable labels, no geometry or state drift |
| E4 Scientific teaching | Match formulas, symbols, units, examples, code anchors, inputs/outputs and cost/trade-offs to Python; improve decision visualization | Reviewed evidence per algorithm, deterministic tests and real displayed measurements |
| E5 Curated experiments | Blocked target, sensor noise, dynamic obstacle, battery/charge/resume, measured comparison and safe recovery | Reproducible bounded scenarios including failures, clear live/replay distinction, no false success |
| E6 Classroom hardening | Reconcile pending fixes, robust navigation/restart, WebGL/backend fallback, verify complete packed UI offline | Regression suite, actual package, checksum, physical target device and recovery checks |
| E7 Owner acceptance | Review complete presentation with owner; adjust scope and pacing; then prepare spoken scenario collaboratively | 25–30 minute full rehearsal, three presenter handoffs, verified release instructions and approval |

E2/E3 and E4 may run as independent scoped changes where interfaces are stable; integrate deliberately and retest. Never make a separate decorative demo the source of truth.

## Slide-by-slide quality contracts

| Slide | Target experience and evidence | Avoid |
|---|---|---|
| 01 Opening | One cinematic assembled/exploded hero sequence with clear credits; stable resting frame and immediate navigation | Long intro, fake hardware specifications |
| 02 Real-world evolution | Four sourced product examples, distinct documented sensor/navigation capabilities; use images/models only with clear provenance and local assets | Inventing commercial algorithms, presenting conceptual model as exact product |
| 03 Anatomy | Real 3D model isolates the currently discussed part, labels align to actual geometry, clean camera framing | Label clutter, highlighting the wrong mesh |
| 04 Perception | Show measured beam, original and noisy reading, meaningful range equation and real sensor source | Random cosmetic rays unrelated to measurements |
| 05 Occupancy grid | Unknown/free/occupied map develops from actual observations; connect update rule to source and observed changes | Ground truth masquerading as inferred map |
| 06 Localization/SLAM | Clear dependency diagram of known versus estimated variables with conceptual status | Fake localization results or particle filter claims |
| 07 Reactive navigation | Highlight the sensor observation, controller rule and actual velocity decision; show limitation | Pre-scripted success |
| 08 Coverage | Reveal measured cleaned region, planned sweep and remaining area; distinguish visited from cleaned | Drawing a cleaned path not supported by Python |
| 09 A* | Show explored cells, actual route and blocked goal; explain g, h, f and relevant code | Invented search trace or guaranteed path |
| 10 DWA | Show sampled candidates, admissibility, selected velocity and constraints; distinguish static scan assumptions from moving obstacle response | Claiming complete dynamic safety |
| 11 Battery | Show threshold, route reserve, return, dock, charge, resume with actual state evidence | Accelerated model presented as physical timing |
| 12 Integrated mission | Show coordinated planner/supervisor decisions, obstacles, recovery and guard events distinctly | Hiding stops or simulator interventions |
| 13 Battle | Fair seeded experiment, synchronized replay, then concise actual comparison chart with units and caveats | Cherry-picked winner or unequal time budget |
| 14 Conclusion | Memorable visual recap connecting Sense/Map/Plan/Act/Energy, three key findings and concise limits; no redundant controls | Advertising claims, dense recap paragraphs |

This matrix specifies design/teaching outcomes, not claims that all targets are already implemented. Preserve canonical names, credits and planned chapter timing.

## Design and engineering rules

- Maintain semantic colors and redundant labels/shapes for unknown, free, occupied, route, cleaned area, warning, energy and selected candidates. Keep highlights local to the current teaching point. Aim for 7:1 normal text and 4.5:1 large text where practical for projection; minimum 4.5:1 normal and 3:1 large per WCAG 2.2 contrast criterion. Physical projection is a separate check, not implied by CSS ratios.
- Provisional motion tokens: 120–180 ms feedback, 250–400 ms routine reveal, 450–650 ms chapter transition, 2–4 s hero choreography. These are project design defaults to test, not requirements from a standard. Camera/geometry movement must stop at a readable state; use cancellable transitions, no forced waiting for Next. Respect prefers-reduced-motion. Prefer transform/opacity for DOM animation; do not animate semantic values independent of Python data.
- Prefer Three.js demand rendering when static, instancing/merged geometry for suitable repeated static objects, bounded DPR and measured shadow budgets. Preserve independently animated parts, true geometry and semantic overlays. Do not adopt a new framework or expensive post-processing without measured benefit. Measure cold start, time to first actual frame, frame-time distribution, responsiveness and memory on the target laptop. Proposed target: stable 30 fps minimum during active 3D (prefer 60 fps), no progressive memory growth across repeated complete deck runs. Define device, scene, resolution and measurement window in evidence; no claim before measuring.
- Code stays physically LTR, exact source and actual line numbers, local syntax highlighting, automatic focus on meaningful code block. Formula/illustrative example/live measurement clearly distinguished; avoid requiring presenter to scroll or read full files. Validate math from actual code, not generic textbook formulas alone.
- Research before adding visuals or libraries. Prefer primary manufacturer/academic documentation, official library docs and clearly licensed local assets. Record URL, purpose, attribution, license and version/date for reused material. Do not treat web examples as automatic permission to copy code or assets. No runtime external requests.

## Reference basis

- Material Design 3 motion physics: https://m3.material.io/styles/motion/overview/how-it-works — consistent motion schemes, expressive hero moments versus quieter functional transitions.
- WCAG 2.2 contrast: https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html and https://www.w3.org/TR/WCAG22/ — text contrast thresholds, not a projector certification.
- MDN reduced motion: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion — honor OS preference.
- web.dev high-performance CSS animations: https://web.dev/articles/animations-guide — prefer compositor-friendly movement and opacity, profile results.
- Three.js optimization: https://threejs.org/manual/pages/optimize-lots-of-objects.html — draw-call and scene-graph overhead; choose instancing/merging only where appropriate.

## Evidence and release procedure

For each task, record slide/step, before and after screenshot or clip, expected behavior, test results on exact commit, limitations and next action in issue #30 and handoff. Store full guided screenshots at 1280x720 and 1920x1080, plus 1440x900 letterbox and normal-motion recordings of key transitions. Confirm meaningful content visibility, actual rendered meshes, source/telemetry, keyboard and reduced motion. Verify packed application starts with Python/Node absent from application PATH and external HTTP blocked; then rehearse on physical target with network disconnected. Include a clearly labeled deterministic fallback/recovery plan, checksum, unsigned status, license notices and final source revision. Do not mark the release complete until user reviews quality and final rehearsal passes. The spoken script is a separate final collaboration, not part of this software plan.

## Expanded owner curriculum request

The proposed 16-chapter, 30-minute revision and source-verified historical timeline, real-media candidates and future AI teaching contract are in [HISTORY_MEDIA_AND_FUTURE_AI.md](research/HISTORY_MEDIA_AND_FUTURE_AI.md). This extends the 14-chapter baseline and supersedes its proposed scope only after implementation and testing. Real media and the future chapter are not yet shipped.

## Algorithm depth and breadth

Follow [ALGORITHM_TEACHING_EXPANSION.md](algorithms/ALGORITHM_TEACHING_EXPANSION.md): explain established core algorithms with actual Python, math and measured behavior; cover specialized alternatives briefly. Include cleaning coverage patterns, energy-aware return, physical docking concept and actual charge/resume transitions. No false proprietary algorithm claims or feature inflation. Artifact 15925731384 provides baseline visual evidence.

## Latest owner clarification — lightweight expanded deck

[MINIMAL_CINEMATIC_STORYBOARD.md](MINIMAL_CINEMATIC_STORYBOARD.md) is the proposed replacement page-level blueprint: 42 focused core pages / 30 minutes plus optional Q&A/lab, split explanation, execution, code and measured comparisons. Preserve the verified 14-chapter runtime until incremental replacement passes. The 16-page proposal is superseded as a design target. Eight narrative sections and 7/11/12-minute planned speaker groups; no claim of implementation or rehearsed timing. Start with a shared-session A* concept/arena/code slice, then expand. Real robot behavior and evidence override decorative effects.
