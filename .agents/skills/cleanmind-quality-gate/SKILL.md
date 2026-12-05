---
name: cleanmind-quality-gate
description: Verify Python algorithms, web UI, 3D browser integration, offline classroom reliability, dependencies, and reproducible GitHub handoff.
---

# Quality gate

Inspect actual repository head and current PR. Read AGENTS.md, the roadmap, architecture and handoff. Keep changes scoped to CleanMind.

- Use independent expected results for Python algorithm tests; test failure cases, bounds, collisions, deterministic seeds, reset, and unchanged baseline behavior. Do not weaken assertions to make CI green.
- Maintain separation between ground truth, sensor observations, inferred maps, predicted trajectories and executed actions. Report simulator guard interventions independently of autonomous success.
- Check API validation and sequence ordering. Browser tests should wait for meaningful readiness/command acknowledgements and verify actual state changes, not merely a canvas or CSS class.
- Test keyboard-only controls, visible focus, contrast, readable technical code, meaningful loading/error states, responsive overflow and reduced-motion behavior. Use accessibility tooling if available; automated scans alone are not a compliance certification.
- Verify Python tests and Ruff, production frontend build, Playwright integration and Windows launcher against the exact candidate SHA. Add tests for changed behavior. Prefer targeted local tests where available; use the existing public repository CI for appropriate final verification.
- For dependency changes, inspect changelogs, licenses, lockfiles, runtime/offline impact and relevant tests before adoption. Never execute arbitrary remote installers from skill references.
- For a classroom release, rehearse a prepared installation with internet disconnected; verify fonts, assets, launch, pause, reset, chapter navigation, recovery and demo fallback. Record actual platform and device limitations.
- Keep coherent commits and PRs, never force overwrite unrelated work, and update the handoff with tested SHA, pass/fail/pending, known limits, and next action. An earlier green run is not exact-head evidence.
