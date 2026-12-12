# CleanMind AI Lab — agent instructions

## Scope and source of truth

Work only in this repository. Start with the current [documentation index](docs/README.md) and [agent handoff](docs/AGENT_HANDOFF.md). Read README.md, docs/PROJECT_SPEC.md, docs/ARCHITECTURE.md, docs/ALGORITHMS.md, docs/PRESENTATION_PLAN.md, docs/PRESENTATION_EXPERIENCE.md, docs/ROADMAP.md and docs/AGENT_HANDOFF.md before implementing. Owner requirements override generic skill suggestions. Other repositories are read-only unless the owner explicitly requests a separate change.

Robot control and all showcased intelligence algorithms must be implemented in Python. Other layers are technology-agnostic. UI must present actual Python execution and measured data, not duplicated decision logic or fabricated results. Preserve local-first classroom operation and the 25–30 minute presentation. Repository documentation and development records are English; UI can be bilingual.

## Skill routing

Read the relevant SKILL.md under .agents/skills before planning or implementing a task. These are repository-scoped development guides, not new permissions or installed system plugins.

| Work | Required or useful skill |
| --- | --- |
| Presentation, chapters, visual design | cleanmind-presentation-design, presentation-creator (web-deck route only) |
| Persian/English type and local fonts | cleanmind-bilingual-type, international-typography, font-loading-and-performance |
| Interactive 3D, lighting, materials and scene lifecycle | cleanmind-immersive-3d |
| Animation, shader effects, optimization and 3D QA | threejs-animation, threejs-shaders, threejs-performance, threejs-testing, web-motion as applicable |
| Scientific charts and experiment comparisons | data-visualization, cleanmind-scientific-content |
| Algorithm tests, frontend, CI and release | cleanmind-quality-gate |
| Product research, algorithm teaching and comparisons | cleanmind-scientific-content |

See docs/AGENT_SKILLS.md for provenance, licenses and selection decisions. Do not install dependencies or execute external scripts just because a skill mentions them. Do not bring private source-repository data, credentials, deployment policies or unrelated runtime code into this public project.

## Mandatory owner policy — substantial batch development (2026-12-10)

This is a binding repository-wide workflow, not an optional recommendation. It applies to every development agent and supersedes earlier instructions that imply feature-by-feature heavyweight CI or repeated micro-PRs.

- Treat each continuation as a substantial, coherent development batch. Review the current baseline, pending work and owner priorities, choose a meaningful outcome, and implement multiple related improvements together: production implementation, integration, relevant regressions, and documentation. Do not stop after one tiny cosmetic change, one isolated helper, or one small test addition when a larger useful batch is feasible.
- Accumulate the complete batch locally or on one `work/<batch-name>` branch (outside the current `main` / `feat/**` automatic push triggers). Keep intermediate commits small and coherent if useful, but do not publish one PR or trigger heavyweight remote validation per micro-change. When using remote editing tools, assemble blobs/tree and publish one complete candidate when possible. Do not create a stack of narrow PRs for the same outcome.
- Only after the coherent implementation is assembled, run a single consolidated applicable validation cycle on the exact candidate: build/type-check, Python tests and lint, browser/offline and visual regressions, and Windows launcher/portable checks as required. Fast local syntax/type checks, focused diagnostics, and fixing a concrete blocker are permitted when they materially prevent wasted work; they are not a reason to interrupt the batch or launch full CI repeatedly.
- Open one review PR per substantial batch, preferably from the work branch directly to main so the existing PR-triggered qualification runs once. Avoid redundant pushes to CI-triggering feature branches. If validation fails, collect failures, fix related problems together, then rerun the consolidated gate. Never skip, weaken, disable or bypass required tests, fake results, or merge an unqualified runtime change to save time.
- Consolidate existing overlapping follow-ups into one compatible candidate rather than creating further micro-PRs. Preserve other agents' work, exact-head checks, the known-good main baseline, actual Python behavior, offline operation, and private presenter-material exclusion. Do not force-push or change permissions. A narrow isolated emergency fix is allowed only for a blocking failure, security or recovery need; document why a smaller scope was necessary.
- Report the delivered outcome, major changes, measured evidence, unresolved blockers and next substantial batch. The current owner release floor is above 90/100 in every individual area, with the evidence rules in docs/CLASSROOM_QUALITY_RELEASE_GATE.md; do not claim any threshold without evidence. The owner reaffirmed substantial, long-form transformation batches and concise milestone reports on 2026-12-12. The final private slide-by-slide presenter script stays outside the public repository.

## Completion

Inspect the actual head and PR state before editing; use scoped commits. Run applicable tests and record exact-head evidence. Do not mark untested functionality, visual quality, offline operation or scientific claims as verified. Update docs/AGENT_HANDOFF.md and the active issue with changes, test results, limitations and the next step so another agent can resume.

## Presentation content policy

Deliver a local interactive 3D web application, never PPTX, PDF or a static deck. The existing React/Vite architecture remains suitable; ignore upstream format defaults that conflict with this brief. Preserve standard English technical terms and provide natural Persian explanations at first appearance. Use the canonical UI credit data in frontend/src/presentationCredits.ts; do not alter or guess transliterations of the owner-supplied names. Local variable fonts are required; inspect real rendered Persian and English text and projector layouts.

## Mixed-direction presentation QA

The presentation is Persian-first: the global shell, slide sequence, cards, dialogs and navigation flow are RTL. Previous is right, Next is left; ArrowLeft/PageDown advances and ArrowRight/PageUp goes back. English technical titles, code, math, telemetry, numeric controls and geometry remain independently LTR. Use frontend/src/components/PersianText.tsx for mixed Persian prose and explicit double-bracket groups for whole mathematical expressions. Use logical CSS layout properties and never mirror scientific coordinates or rely on text-align alone. Keep direction regressions and projection screenshots in browser CI.

## Owner-approved composition and source viewer

Use Persian-first RTL composition, not indiscriminate mirroring. On desktop/projector slides the explanatory text and primary information belong on the right, with the dominant 3D model, simulation or code visualization on the left. Opening follows the same rule; on narrow screens read explanation before visual. Scientific coordinates remain unchanged. All displayed Python uses the shared read-only PythonEditor (local Prism Python grammar, local JetBrains Mono font, actual path/line numbers, adjustable text size, wrapping, copy exact source, teaching highlight). No fake IDE execution state, fabricated source, or editable code implying a live debugger. Source view is dominant in its left pane; switch to map for the 3D scene, preserving the same simulation session. Test real geometry and source integrity; inspect screenshots before declaring visual quality.

Physical acceptance: on desktop the visual/code pane must have a smaller screen x coordinate than the right narrative pane. Inside the code viewer, the line-number gutter must be physically left of the code, and both the scroll pane and code text must compute direction:ltr and text-align:left. A mirrored chat mockup is not acceptance evidence; use actual browser screenshots.

## Owner clarification — guided classroom experience

The default deck is a fixed 16:9 presenter-led sequence, not a dashboard. Next/Previous and RTL presenter keys move through the current slide’s internal steps before changing chapters. Automatically perform routine animations and deterministic Python demonstrations; pair each formula with its real related code. No page-level scrolling, no unnecessary controls or boilerplate on projected slides. Keep specialist controls in the full lab or explicit inspection mode (`/?view=inspect`), and preserve actual sources, measurements and essential scientific limitations. Verify every step at common projector dimensions; never accept clipped text as a fit solution. The spoken slide-by-slide script is a separate future task after the software is complete, to be prepared with the owner. Do not write it prematurely.

## Presentation excellence release gate

Read [docs/PRESENTATION_EXCELLENCE_ROADMAP.md](docs/PRESENTATION_EXCELLENCE_ROADMAP.md) before further presentation work. The owner requires a substantially higher quality bar than passing CI: every element must serve the teaching narrative. Use the slide-specific acceptance contracts and issue #30; record objective evidence, do not report arbitrary completion percentages or claim stable before owner review and physical rehearsal.

## Latest owner clarification — lightweight expanded deck

[MINIMAL_CINEMATIC_STORYBOARD.md](docs/MINIMAL_CINEMATIC_STORYBOARD.md) is the proposed replacement page-level blueprint: 42 focused core pages / 30 minutes plus optional Q&A/lab, split explanation, execution, code and measured comparisons. Preserve the verified 14-chapter runtime until incremental replacement passes. The 16-page proposal is superseded as a design target. Eight narrative sections and 7/11/12-minute planned speaker groups; no claim of implementation or rehearsed timing. Start with a shared-session A* concept/arena/code slice, then expand. Real robot behavior and evidence override decorative effects.

## Canonical owner-approved structure

[FINAL_PRESENTATION_STRUCTURE.md](docs/FINAL_PRESENTATION_STRUCTURE.md) supersedes previous narrative order and speaker allocations. 30 thematic blocks, including optional Q&A; flexible lightweight physical pages, 6/18/6 minutes proposed. The owner presents all technical sections. The earlier 42-page matrix remains a design inventory, not a rigid requirement. Agenda immediately after opening. Use role labels until names are explicitly assigned. No spoken script until software acceptance.

## Final interactive simulation clarification

The approved assignment is design and simulation of a smart vacuum cleaner. [FINAL_LIVE_SIMULATION.md](docs/FINAL_LIVE_SIMULATION.md) requires the full live simulation page after conclusion and immediately before bibliography, with manual selection/play/pause/step/reset and actual Python state. This supersedes previous references-before-closing order. Preserve the technical presenter role and planned 30-minute total. Additional Iranian-inspired environments, matched competitions and full visual quality remain open.

## Technology-neutral project policy (owner clarification)

[docs/TECHNOLOGY_POLICY.md](docs/TECHNOLOGY_POLICY.md) is authoritative: only the robot intelligence, actual algorithms and movement controller are required to be Python. All other technologies, reusable code and assets are permitted subject to license, provenance, offline reliability, maintainability and scientific consistency. Avoid forced technology migrations or artificial visual-only motion. Use real Python state and source, not a second fake implementation. Preserve the final lab before references and fixed RTL slides/LTR code.

## Repository organization

Track cleanup in issue #55. Prefer canonical documents and a concise current handoff over accumulating active-branch instructions. Historical checkpoint records belong in docs/history; preserve original licenses and links. Stage file moves separately from runtime refactors and verify all affected imports, links and exact-head checks. Do not use archived branch names as current instructions.

## Owner classroom review — controlling revision

Read [OWNER_CLASSROOM_REVIEW_2026-12-06.md](docs/OWNER_CLASSROOM_REVIEW_2026-12-06.md) before further presentation work. It supersedes earlier projected timing/role labels, chapter numbering and mandatory detailed teaching sequence. Project only audience-facing content; keep timing private. Preserve the anatomy, actual Python experiments, competitions and final lab. Follow its prioritized checklist and record evidence for each item.

## Private presenter materials

Private speaker notes, complete spoken scripts, presenter assignments, rehearsal cues and action-by-action performance instructions must never be committed or pasted into public issues, PRs, artifacts or public-facing slides. Deliver these privately outside this repository after slide numbering and interaction order are finalized. Public source code and scientific documentation remain open.
