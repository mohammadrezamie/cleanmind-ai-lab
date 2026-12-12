# Curated agent skills

## Selection and scope (2026-12-05)

The owner requested a read-only review of their other GitHub projects for reusable skills. Seven accessible repositories were inspected for SKILL.md files and relevant agent instructions. The main sources were the existing Three.js and typography reference collection, frontend design and UX guidance, and engineering/continuity practices from the owner's projects. No source repository was modified.

Only general, relevant guidance was transferred. No private operational records, product-specific code, credentials, deployment paths, commercial font files or unrelated assets are included.

## Bundled upstream skills

These six complete skills were taken from the owner's existing vendored collection. Each preserves the adjacent MIT license; the performance worksheet is also included. The source revisions below are the upstream pins recorded in the source collection, not independent assertions of an upstream re-fetch.

| Skill | Upstream / recorded revision |
| --- | --- |
| threejs-animation | [cesartevisual/threejs-skills](https://github.com/cesartevisual/threejs-skills) — 84f9bcb4bea1f7a28d57fe7f0af78f7f9c3dc467 |
| threejs-performance | Same upstream and recorded revision |
| threejs-shaders | Same upstream and recorded revision |
| threejs-testing | Same upstream and recorded revision |
| font-loading-and-performance | [jpoindexter/typography-skills](https://github.com/jpoindexter/typography-skills) — 615006a142464d1a5abfa16304fbafa5e2ffef20 |
| international-typography | Same upstream and recorded revision |

## Project-native skills

Five new guides synthesize applicable principles from the inspected design, immersive graphics, accessibility, bilingual typography, browser QA, factual-content and project-quality workflows. They are adapted for the CleanMind product, not copies of another project's operating instructions.

- cleanmind-presentation-design: story, art direction, progressive disclosure and projector layout.
- cleanmind-bilingual-type: script-aware local fonts, technical English and Persian readability.
- cleanmind-immersive-3d: lighting/materials, picking, animation, GPU fallback, actual Python telemetry.
- cleanmind-quality-gate: algorithm validation, end-to-end testing, accessibility, offline verification, dependency review and handoff.
- cleanmind-scientific-content: primary-source research, code-linked explanations and honest comparisons.

These original CleanMind guides fall under the repository license.

## Deliberate exclusions

The full UI UX Pro Max package includes a substantial script/data corpus, per-file provenance and dependencies on its own reference layout. This PR does not install a partial or nonfunctional copy; relevant design principles are covered by the native presentation guide. A future complete vendoring decision requires reviewing all runtime files and data licenses and testing the local CLI. The Apache-licensed frontend-design package was reviewed for general principles; its text is not copied into the native guide. Unrelated SEO, Laravel, company-specific deployment/security workflows, production CI constraints and product-specific requirements were excluded. Other Three.js lighting/materials/interaction/postprocessing principles are reflected in the native 3D guide; their standalone packages are not installed.

## Discovery and verification

Canonical paths are .agents/skills/<name>/SKILL.md, routed by root AGENTS.md. Do not duplicate them in other agent directories without a specific compatibility need. Tools may support different discovery conventions, so automated discovery for every agent is not assumed; agents can read the explicit paths. These additions are documentation only and do not install plugins or change application dependencies. Before claiming a skill runner works, test it in that runner's actual environment.

## Second curation — presentation-first (2026-12-05)

Three additional MIT skills are bundled with complete references and adjacent license/provenance files: [presentation-creator](../.agents/skills/presentation-creator/SKILL.md) (story, copy, notes, web-deck structure); [web-motion](../.agents/skills/web-motion/SKILL.md) (accessible transitions and motion); [data-visualization](../.agents/skills/data-visualization/SKILL.md) (honest experimental comparisons). This brings the project to 14 skills. Source folders were inspected at recorded revisions; use AGENTS.md to resolve conflicts. Reviewed candidates include zarazhangrui/frontend-slides, pjhprojects/dynamic-decks-skill and Anthropic web-artifacts-builder. Their full template/script workflows overlap with existing architecture and are not installed. No upstream scripts were executed, no private data imported, and no PPTX/PDF generation workflow added. Installed plugin-specific instructions remain in their host environment, not copied into a public repository.
