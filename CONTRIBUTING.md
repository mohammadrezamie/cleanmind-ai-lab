# Contributing to CleanMind AI Lab

Active product development is paused. Maintenance is limited to explicitly approved work; do not infer authorization to change or publish the application from repository access.

Start with [AGENTS.md](AGENTS.md), the [documentation index](docs/README.md), the [technical handoff](docs/AGENT_HANDOFF.md), and the applicable repository skills. Review the current main revision and open issues and pull requests before starting a coherent maintenance branch.

## Local verification

For authorized source changes, follow the [Python setup and checks](backend/README.md) (Python 3.11) and [frontend setup and browser checks](frontend/README.md) (Node 22, locked `npm ci`). The committed [browser workflow](.github/workflows/e2e.yml) also runs the production classroom test with external HTTP blocked. Use the actual workflow commands relevant to the change; local source or browser checks are not Windows packaging acceptance.

## Review and release boundaries

Keep documentation and GitHub records English; preserve the Persian RTL learning experience, Python-owned simulation, reproducible evidence, license notices and exact release history. Use synthetic fixtures, do not commit generated packages or browser output, and report exact revision, actual checks and any unverified limitations. Never weaken a quality gate.

The [release criteria](docs/CLASSROOM_QUALITY_RELEASE_GATE.md) and [release runbook](docs/CLASSROOM_RELEASE_RUNBOOK.md) govern any separately authorized executable publication; do not replace released assets or treat expiring CI artifacts as public releases.

See [SECURITY.md](SECURITY.md) for private vulnerability reporting.
