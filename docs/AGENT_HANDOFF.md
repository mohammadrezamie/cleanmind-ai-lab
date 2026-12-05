# CleanMind AI Lab — Agent Handoff

Read [PROJECT_SPEC.md](PROJECT_SPEC.md), [ARCHITECTURE.md](ARCHITECTURE.md), [ALGORITHMS.md](ALGORITHMS.md), [PRESENTATION_PLAN.md](PRESENTATION_PLAN.md), and [ROADMAP.md](ROADMAP.md) before editing. These documents define the final 25–30 minute classroom deliverable and acceptance criteria.

## Checkpoint — 2026-12-05

- Phase 1 merged via PR #2.
- Phase 2 merged via [PR #5](https://github.com/mohammadrezamie/cleanmind-ai-lab/pull/5) at 6762e67bfa2d78c698fd9e1d8fc74ef4a8ab5491. All four checks on PR head aba46421fe0e4b2f7f7ba2ff54484914ac9dbd05 succeeded: [Python](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/47476473737), [frontend](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/47476473709), [browser](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/47476473730), [Windows launcher](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/47476473700).
- Phase 3 tracker: [issue #4](https://github.com/mohammadrezamie/cleanmind-ai-lab/issues/4).
- Phase 3A merged via PR #6 at cb5dd2814729f0346cff95e757285a37f67df64d; all four CI workflows passed on the PR head.
- Phase 3B merged via PR #7 at d557da6dac8b8297aee0dea1e04f6ece3017d9ae. All four checks on 9fdcb0b4 passed (Python 47483614102, browser 47483614103, frontend 47483614020, Windows 47483614044). A flaky pause assertion exposed transport ordering; API snapshots now carry monotonic sequence numbers, commands are serialized on the local event loop, and a single WebSocket drives each session.
- Phase 3C merged via PR #8 at ce6cb81bb135726c9bf7c218f3dd762125ec2e65. All four exact-head workflows on dfec250b passed: Python 47483853920, frontend 47483853884, browser 47483853911, Windows 47483853812 (51 Python tests).
- Phase 3D merged via PR #9 at 78b17d58d34988351d26b73f3460f9b8b38b9091. Exact-head Python 47484331709 (56 tests), frontend 47484331828, Windows 47484331727 and browser 47484331771 passed.
- Phase 3E merged via PR #10 at bce6b6b1ec08a4ebc0dc8a44bcf7d03702f8defe; all four exact-head workflows passed (61 Python tests).
- Skills curation merged via PR #11 at 3c8732a4a9365254952576b25d50b1c4369d0b00; all four workflows passed.
- Presentation opening merged via PR #12 at 0eab79c8fd728e740aa65f4b1c6afd85417f468a; all four workflows passed on 0798a85d (Python 47486385502, frontend 47486385537, browser 47486385509, Windows 47486385589).
- Active branch: feat/presentation-craft-and-credits. Adds exact owner-provided credits, local Manrope/Vazirmatn font packages, bilingual technical glossary and three complete licensed upstream skills. Initial credits/font commit 563dbab4 passed frontend build, Python and Windows smoke; exact-head browser and remaining CI pending. Owner approved presentation-first direction and animated exploded/reassembled 3D vacuum. Read docs/PRESENTATION_EXPERIENCE.md for storyboard, research references and scope. Read root AGENTS.md and docs/AGENT_SKILLS.md for task-specific routing. Six licensed upstream skills and five CleanMind-specific guides are added; no runtime changes.
- Previous implementation branch: feat/moving-obstacle-scenario. Core commit cbb20e4ca52cb02f4e5aeb80d4e5b88b489cd9c6 adds a deterministic cart crossing the room. The moving cart is sensed by the normal ray caster and displayed using Python state. Simulator-only cart yields and robot collision guards are counted separately. Static floor coverage denominator is preserved, and temporarily occupied floor is not marked cleaned. Verified and merged in PR #10.
- Phase 3C Python implementation: efd42adf4282a55b1fde51fe68086a7dc140d76c. Adds reachable-component flood-fill and serpentine scheduling of unswept centres, Python A* route execution, estimated swept footprint, automatic map-change replanning, UI and source endpoint. Merged and verified.
- Phase 3B implementation: 4d08858e6332cb85608f5c207ddd942d5bc1ab1d (Python control), 340a3084af6f9059cdb46d393605c0d4f1597f63 (browser, API tests). Python CI run 47483326289: 46 tests passed, Ruff, compile and smoke checks passed. Subsequent exact-head CI passed after transport ordering fix.
- Phase 3A implementation commits: 8baa50d8a4f66f00168fa848bdc4d95817a6bf3a (core), 2d861cd9f6319f31ba4f8a1c6e1f8d5f37ff4bb2 (API and browser).
- Windows development launch: run scripts/start-dev.ps1 from repo root. Initial setup requires internet; offline restart still needs verification.

## Phase 3A work

Added Python occupancy-grid mapping from range observations, DDA ray traversal, bounded per-scan log-odds updates, live inferred map telemetry, separate browser map and exact source selector. The mapper assumes known pose and rectangular map extents, not ground-truth furniture geometry. It is not SLAM.

Added standalone Python A* with cardinal and optional diagonal movement, octile/Manhattan heuristics, no diagonal corner cutting, explored/frontier traces, and randomized tests against a Dijkstra reference. Phase 3B connects A* to motion using a conservative footprint-clearance mask derived only from inferred free cells. Python executes stop-turn-drive waypoints. The browser allows selecting a target and visualizes the path and explored/frontier cells. Planning pauses the robot; Start executes the path. Unsafe or invalid routes stop instead of falling back to reactive movement. The browser uses 180 sensor beams for a sufficiently dense map; 3D displays a sampled subset.

Mapping, A* and systematic known-space coverage are merged. Phase 3D adds a separate DWA local-goal mode. It samples acceleration-constrained velocity pairs, rolls out the shared unicycle motion model, reserves stopping clearance from scan endpoints, and scores progress, heading, clearance and speed. The UI shows candidate predictions and actual selected velocity. Do not mark the entire autonomy phase complete until all integration gates pass.

## Next actions

1. Verify exact-head CI for feat/presentation-craft-and-credits, including credits, local font loading, glossary and existing lab tests. Visually review the conceptual model; improve fidelity and typography. Continue integrated Python global/local planner and battery-aware docking alongside presentation chapters.
2. Validate deterministic coverage on static layouts and design a fair baseline comparison. Add frontier exploration later if needed; current mode stops when reachable known safe centres are exhausted.
3. Verify moving-cart DWA behavior and distinguish simulator guard intervention from autonomous avoidance; integrate local avoidance with A*/coverage; then battery-aware docking and resume. Preserve the baseline for fair comparisons.
4. Add synchronized source annotations, bilingual presentation chapters, sourced real-world research and rehearsal/fallback packaging per the roadmap.

## Language boundary — explicit owner clarification

Only the robot's code and its intelligence algorithms are required to be Python. All other aspects of the presentation are deliberately technology-agnostic: use whatever languages, libraries, 3D engines, animation systems, design tools, or packaging methods best serve the classroom experience. React/TypeScript/Three.js are current choices, not mandatory constraints. Do not move robot intelligence into a rendering layer or show illustrative code in place of the real Python implementation. Preserve the 25–30 minute presentation, local reliability, excellent typography, and quality-over-quantity priorities.

## Known limitations and quality gates

Reactive baseline and map-constrained A* waypoint movement are implemented on the active branch. A* is cardinal-only in motion mode; diagonal graph search exists independently. Automatic map-change replanning and known-region coverage are merged. DWA is a standalone local demonstration, assumes static scan endpoints over the prediction horizon, and may stall at local minima. It is not integrated into A*/coverage and is not certified collision avoidance. Unknown-space exploration, moving-obstacle avoidance and battery-aware docking remain unimplemented. Coverage-target counts are planning-time estimates, not measured whole-room coverage. Phase 2 has a single room; the Windows launcher smoke test is not a disconnected-network rehearsal. Session lifetime still needs hardening; multiple driving WebSockets are rejected. The map uses simple point-ray measurements and known pose; the inferred grid is not a safety-certified representation. No final presentation release exists.

Keep every showcased intelligence algorithm in Python and display its actual executed source. No LLM or cloud dependency, fabricated metrics, or duplicated TypeScript decision logic. Repository documentation, issues and comments must be English; UI can be bilingual. Use coherent PRs, report exact test results, and update this checkpoint after every meaningful milestone. Preserve MIT license and cite external sources. No credentials in the repository.

## Focused chapter checkpoint (2026-12-05)

PR #13 initial exact-head browser CI failed because Escape did not dismiss the glossary while search input was focused. Fixed explicitly at 23b58e743b060f5377b24e03dd4578fb8298c5e7; confirm exact-head CI before merge. Branch feat/focused-algorithm-chapters is stacked on that fix. Commit c51888a7955d54be3ae72df2c44a43185cb67d36 adds five focused live lessons: reactive, occupancy, coverage, A* and DWA. Each creates its own seeded Python session, fetches actual source, prepares the chosen controller and displays 3D, live map and metrics with Persian explanation. Source notes are anchored to actual source text, not simulated execution tracing. Each lesson resets independently; leaving closes its stream and requests pause. Server session reclamation remains open. Browser tests cover all five lessons, actual code anchors, stepping, reset and A* invalid endpoint. Exact-head tests and actual visual review are pending. Once PR #13 merges, open/review the stacked lesson PR. Next: integrated Python global/local mission, docking, benchmark and sourced product slides; do not claim a finished 14-slide deck.

## Mathematics milestone

PR #14 merged at e5f8198596ef468ef7ea6e6fb7cc1f7d01efe130 after all four exact-head workflows passed. Branch feat/algorithm-math-explorer adds 16 formula panels across five implemented algorithms, Persian explanations, illustrative numeric examples, actual Python telemetry and links to related source notes. Equations were reviewed against mapping.py, planning.py, coverage.py, dwa.py, motion.py and simulation.py. Formula labels and examples are educational, not a second decision engine. Some equations refer to helper functions outside the displayed source; their file/function is named and source links show related blocks, not exact execution traces. Verify exact-head CI and visual legibility before merge. Next priorities remain integrated mission, docking, benchmark and product research.
