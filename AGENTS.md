# CleanMind AI Lab — agent instructions

## Scope and source of truth

Work only in this repository. Read README.md, docs/PROJECT_SPEC.md, docs/ARCHITECTURE.md, docs/ALGORITHMS.md, docs/PRESENTATION_PLAN.md, docs/PRESENTATION_EXPERIENCE.md, docs/ROADMAP.md and docs/AGENT_HANDOFF.md before implementing. Owner requirements override generic skill suggestions. Other repositories are read-only unless the owner explicitly requests a separate change.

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

## Completion

Inspect the actual head and PR state before editing; use scoped commits. Run applicable tests and record exact-head evidence. Do not mark untested functionality, visual quality, offline operation or scientific claims as verified. Update docs/AGENT_HANDOFF.md and the active issue with changes, test results, limitations and the next step so another agent can resume.

## Presentation content policy

Deliver a local interactive 3D web application, never PPTX, PDF or a static deck. The existing React/Vite architecture remains suitable; ignore upstream format defaults that conflict with this brief. Preserve standard English technical terms and provide natural Persian explanations at first appearance. Use the canonical UI credit data in frontend/src/presentationCredits.ts; do not alter or guess transliterations of the owner-supplied names. Local variable fonts are required; inspect real rendered Persian and English text and projector layouts.

## Mixed-direction presentation QA

The presentation is Persian-first: the global shell, slide sequence, cards, dialogs and navigation flow are RTL. Previous is right, Next is left; ArrowLeft/PageDown advances and ArrowRight/PageUp goes back. English technical titles, code, math, telemetry, numeric controls and geometry remain independently LTR. Use frontend/src/components/PersianText.tsx for mixed Persian prose and explicit double-bracket groups for whole mathematical expressions. Use logical CSS layout properties and never mirror scientific coordinates or rely on text-align alone. Keep direction regressions and projection screenshots in browser CI.
