# CleanMind AI Lab — development instructions

Work only in this repository. Read [README](README.md), [documentation index](docs/README.md), [project specification](docs/PROJECT_SPEC.md), [architecture](docs/ARCHITECTURE.md), [algorithm catalogue](docs/ALGORITHMS.md), [technical handoff](docs/AGENT_HANDOFF.md) and [quality gate](docs/CLASSROOM_QUALITY_RELEASE_GATE.md).

Active development is paused; the [technical handoff](docs/AGENT_HANDOFF.md) records the current boundary. Repository maintenance does not authorize application development or publication. See [contribution guidance](CONTRIBUTING.md) and [security reporting](SECURITY.md).

## Technical boundaries

- All robot intelligence, control and measured experiment outputs are Python-owned. TypeScript handles rendering, UI and transport; never fabricate telemetry or duplicate autonomy.
- Preserve the local-first runtime, deterministic scenarios, exact source endpoints, self-hosted assets, dependency locks and third-party licenses.
- Use relevant repository skills in [.agents/skills/](.agents/skills/) and [provenance](docs/AGENT_SKILLS.md). Check Graphify when the repository is indexed; otherwise document the unavailable index and use exact source and tests.
- Persian narrative is RTL; code, mathematics, scientific coordinates and technical identifiers are independently LTR. Text is on the right, major visual/code on the left. Retain the shared Python editor, actual source spans and fixed 16:9 guided navigation, accessible controls, 2D fallback and optional detailed views.
- Preserve the canonical application credits. Clearly distinguish simulated state, conceptual diagrams, commercial claims, procedural actors and research proposals.

## Development workflow

Develop substantial coherent batches. Review main and existing PRs first; stage changes on a non-triggering work branch; consolidate related code, regressions and docs into one review candidate. Avoid parallel heavyweight qualification, micro-PR churn, force pushes, permission changes and overwriting unrelated work. Prefer exact-source review and focused local diagnostics before a single applicable complete CI cycle. Never weaken or skip required tests.

Review actual rendered evidence; source inspection and screenshots alone do not prove continuous motion or physical-device performance. Require the exact qualified merged commit and the documented acceptance route in the [release gate](docs/CLASSROOM_QUALITY_RELEASE_GATE.md) before publishing. Retain the last qualified fallback, checksum, provenance and unsigned disclosure. Never invent approval or publish unverified assets.

Keep public project documentation concise, current and English. Preserve source, technical references, licenses, tests, genuine QA and reproducible setup. Keep every public surface (source, documentation, issues, pull requests, artifacts and releases) focused exclusively on the product, its scientific evidence and reproducible engineering. Personal or non-product materials must remain outside the repository. Record technical changes and blockers in the active issue and update the concise handoff. Historical implementation records remain in Git history, not competing current instructions.
