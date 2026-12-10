# Presentation experience — owner-approved direction

Date: 2026-12-05. The owner approved the presentation-first concept and explicitly requested a three-dimensional opening with an animated exploded vacuum assembly, then reassembly. The application itself is the slide deck: a guided 25–30 minute presentation for three speakers, not a dashboard with decorative slides.

## Opening choreography

Start with an assembled conceptual robot. Hold briefly (0.7 seconds), separate parts quickly but coherently (0.95 seconds), hold the exploded view (1.65 seconds), then reassemble (1.5 seconds). The opening is a visual illustration, not Python robot motion or a real commercial teardown. Replay, manual explode/assemble, separation slider, camera orbit and component selection support explanation. Respect reduced motion, allow immediate skip, and provide a textual/2D fallback. Use local procedural assets initially; improve the model after actual visual review.

## Storyboard target (14 slides, 28 minutes)

| Chapter | Min | Audience experience |
| --- | ---: | --- |
| 01 Opening | 1 | Exploded-view reveal, reassembly, course and project identity |
| 02 Real-world evolution | 2 | Sourced historical and product comparison, three or four representative designs |
| 03 Anatomy | 2 | Interactive 3D component selection; distinguish modeled versus industry sensors |
| 04 Perception | 2 | Range sensing and noise; true environment versus observations |
| 05 Occupancy | 3 | Live unknown/free/occupied map and Python update explanation |
| 06 Localization | 1 | Concept and uncertainty; explicitly state known-pose assumption unless estimation is implemented |
| 07 Baseline | 2 | Reactive robot, actual measured path and coverage |
| 08 Coverage | 2 | Systematic target selection, reachable region and swept memory |
| 09 A* | 3 | Stepwise search, cost/heuristic, actual route and source |
| 10 DWA | 3 | Candidate trajectories, scores, rejected options and actual command |
| 11 Battery | 2 | Return, dock, charge, resume when implemented and verified |
| 12 Integrated mission | 2 | Demonstrate a complete mission with an obstacle and low battery |
| 13 Comparison | 2 | Identical initial conditions, seed, time budget and honest measured metrics |
| 14 Conclusion | 1 | Findings, limitations, credits, questions |

Presentation slides must have one dominant visual, readable technical content, keyboard navigation, chapter index, fullscreen, and a consistent projector-first layout. Use progressive disclosure for algorithm details, with source-linked block/line explanations, optional deeper inspector, and a live lab reachable without leaving the application. Later preserve simulation sessions across chapters, or explicitly reset for controlled experiments. Add presenter notes/timer without exposing private notes on the projected screen. No need for dozens of maps. Use 3D for meaningful explanations and real simulation, not arbitrary 3D text.

## Research and design references

- [Reveal.js](https://revealjs.com/): slide navigation, progressive fragments and matching-element transitions. Inspiration, not a dependency decision.
- [Reveal.js configuration](https://revealjs.com/config/): keyboard navigation and presentation configuration.
- [Quarto presenting slides](https://quarto.org/docs/presentations/revealjs/presenting.html): speaker view, timer, notes and overview.
- [Three.js animation system](https://threejs.org/manual/pages/animation-system.html): animation clips and mixer for imported models; procedural transforms are sufficient for the initial reveal.
- [React Three Fiber performance](https://r3f.docs.pmnd.rs/advanced/scaling-performance): on-demand rendering and performance scaling; avoid running inactive scenes.
- [React Three Fiber hooks](https://r3f.docs.pmnd.rs/next/api/hooks): render-loop and frame controls; verify against installed version before adoption.

These sources were reviewed for design patterns, not copied. Product research is a separate sourced milestone. Use existing React/Three.js for the first implementation without adding dependencies. No new runtime requirement outside the existing stack.

## Acceptance and priority

1. Opening loads by default and has a true 3D component scene; automatic reveal completes, manual states and orbit work, reduced-motion mode remains usable.
2. Build the first four views (opening, anatomy, pipeline, existing live lab) without regressions. Add real browser tests.
3. Continue the integrated Python mission and docking in parallel with chapter authoring. Never replace Python intelligence with animations.
4. Add remaining chapters, actual code-linked explanations, measured comparison, verified product research and local fonts.
5. Inspect rendered screenshots, rehearse on a projector and in disconnected mode, verify WebGL fallback and release only after the actual experience is ready.

Initial scope: four views, a procedural conceptual model, no final typography, no persistent lab session when navigating away, no final comparison or integrated mission yet. The initial lab is available directly at /?view=lab. Treat all additional items as planned, not implemented.

## Credits and language policy

The owner supplied the exact Persian presenter and instructor names; the canonical source is frontend/src/presentationCredits.ts. The opening displays them verbatim. Keep standard English algorithm and sensor names, Python identifiers and equations intact, with natural Persian explanations and explicit direction metadata. An in-app technical glossary distinguishes implemented capabilities from concepts, including known-pose mapping versus SLAM. The final deliverable remains a local interactive 3D web app, not PPTX or PDF.

Typography: locally served Fontsource variable Manrope (Latin) and Vazirmatn (Persian), OFL-1.1 font packages. Vite resolves them from installed dependencies; no font CDN at runtime. See https://fontsource.org/fonts/manrope/use and https://fontsource.org/fonts/vazirmatn/use. Initial installation still needs package access. Verify actual font loading, mixed scripts, layout on projectors and disconnected restart before release. Dependency lockfile and visual review remain open.

## Focused algorithm chapters (development)

The first five live algorithm slides now have their own presentation layout: one 3D scene, experiment controls, real Python telemetry, a map/source switch, and Persian explanations anchored to the actual Python source. Source highlighting is a teaching selection, not a runtime debugger. Sessions begin independently with seed 7 and are paused on exit; the full lab remains a separate appendix accessible at /?view=lab. This intermediate nine-view deck is not the final storyboard order or full 14-slide presentation. Remaining content includes product research, perception and localization explanation, integrated mission, battery/docking, measured comparison and closing. Visual/projector QA and offline packaging remain required.

## Mathematical foundations

Each live algorithm chapter includes a Mathematics tab: equations, variables and units, natural Persian explanation, a worked example explicitly labeled illustrative, live Python telemetry and navigation to a related source block. Preserve implementation-specific constants and limitations; do not present the heuristic DWA score as a universal formula. Keep examples separate from measured results. Formula panels are optional during the 28-minute talk, useful for technical questions. Current equation rendering uses local system math fonts and Unicode, not a full typesetting engine; inspect projection legibility.

## Battery mission lesson

A sixth live algorithm chapter demonstrates low energy (19% initial battery), return planning, charging and resume. Python decides at a 20% threshold and checks an approximate route energy reserve, including on changed return routes. The model uses percentage points rather than electrical power; accelerated charging at 10 percentage points per simulated second stops at 80%. The map and swept memory persist during return and charge. Explain energy cost, return estimate, decision and charging equation using four additional Mathematics panels. Known dock position and grid-cell arrival tolerance are explicit assumptions; no physical connector or heading alignment is simulated. The chapter does not establish optimal energy scheduling or integrated DWA avoidance.

## Integrated mission lesson (development)

The seventh live algorithm chapter combines known-space coverage, A* waypoints, battery return/charge/resume and a scan-based local supervisor. The moving-cart room begins at 19% battery. The UI shows mission phase, route, nominal tracking versus DWA recovery, recovery count, actual candidate trajectories, and separately counted simulator cart yields/robot guard events. Three Mathematics panels explain safe-cell membership, nominal braking clearance and constrained candidate selection. Nominal tracking is kinematic, DWA recovery bounded and stationary-scan based; no claim of continuous safety or guaranteed moving-room completion. Report measured outcomes, including stops, rather than animate a successful mission artificially.

## Algorithm Battle (development)

A paired Python experiment contrasts the reactive baseline and integrated mission in the same initial world, using the same sensor configuration, seed and fixed simulated time budget. Select static/moving-cart scenario, initial energy, and duration. Compute the results before playback, then compare actual sampled snapshots in two 3D rooms on a shared timeline, with an optional final-results jump. Coverage uses the same ground-truth denominator; the coverage difference is integrated minus reactive, in percentage points, not a percent-relative improvement. Stopped runs retain their final state, and elapsed active time is shown separately. Energy usage and charging are not electrical measurements. No artificial advantage is enforced; the difference may be positive, zero or negative. Cart yields are counted separately and may cause different obstacle histories. This is a bounded illustrative experiment, not statistical evidence across a population of houses. Browser replay and visual performance must be verified; no claim that dual-canvas GPU performance has been tested on the classroom laptop.

## Industry and perception chapters

Three new development views present sourced commercial examples, a real seeded Python range-sensor experiment, and conceptual mapping/localization/SLAM distinctions. See research/PRODUCT_RESEARCH.md. Perception is bounded replay at 0–30 steps, with 24/90/180 beams and selectable Gaussian noise standard deviation, not an optical camera simulator. Reset returns to step zero; changing settings replays from the initial pose. A selected actual beam is highlighted in 3D. The original sensor source is served by the API. Localization remains a conceptual slide and is not an implemented pose estimator. The first three views retain their intermediate order to avoid disrupting parallel keyboard work; final ordering and closing remain pending.

## Canonical presentation order

The 14 core chapters now follow the table above. The pipeline and full laboratory are explicitly optional appendix views (A1/A2). Next/Right/PageDown stop at Conclusion during the core presentation. The Overview provides direct chapter access and suggested speaker handoff (first four: 7 min; next five: 11 min; last five: 10 min, using supplied presenter order). This is planned timing, not a measured rehearsal or private presenter notes. The keyboard focus behavior from parallel PR #18 is preserved with updated regression coverage. Closing states real limitations rather than claiming universal controller superiority. Actual visual QA, presenter notes and offline rehearsal remain open.

## Studio visual pass (development)

Refine the procedural concept model with rounded shell geometry, component detailing and independent battery/bin separation. Furnished room visuals preserve Python obstacle footprints and actual sensor/coverage geometry. All cleaned cells render via instancing; 3D/top/2D camera controls preserve simulation state. WebGL fallback shows actual state rather than a static placeholder. Capture 1440x900 screenshots of exploded model and room in browser CI; inspect them rather than claim visual quality from green builds. GPU performance and projector acceptance are still open.

## Persian-first presentation layout (owner clarification)

The full deck uses RTL document/layout flow, including opening, slide order, cards and navigation. Previous sits on the right, Next on the left. ArrowLeft advances and ArrowRight goes back; PageDown/PageUp retain logical forward/back semantics. Numeric inputs/sliders, equations, source, scientific charts and map coordinates remain LTR. Standard English technical names are retained with Persian explanations. Visual acceptance requires actual screenshots and projected readability.

## Owner clarification — visual balance and code presentation

On projection-width slides, arrange Persian narrative and information on the right and the dominant visual/3D model or source viewer on the left. This is a composition rule, not a global coordinate mirror. In algorithm lessons, the right inspector retains Persian explanation and teaching steps; the left switches between actual 3D simulation and an IDE-inspired read-only Python source viewer without replacing the session. Perception follows the same model. The shared viewer tokenizes complete Python source locally with Prism 1.30.0, includes local JetBrains Mono Variable, actual module path and source line numbers, copy, text scaling, wrapping, and teaching highlight. Source is not editable and highlight is not execution tracing. No CDN or new runtime service. Confirm projected readability and exact-source tests before release.

## Owner clarification — guided 16:9 presentation (supersedes manual-first controls)

The classroom route defaults to a fixed logical 1920×1080 canvas, scaled uniformly to fit the physical display. Next/Previous advance/reverse internal steps before changing chapters; presenter keys follow the same RTL order. Opening choreography runs automatically; industry examples, robot components, sensor noise/source, localization concepts, algorithm execution, paired formula/source explanations, and benchmark replay/results advance through internal steps. Keep the chapter overview and fullscreen as secondary controls. The explicit `/?view=inspect` route and full lab retain specialist controls for questions and debugging. Avoid page-level scrolling, redundant prose and unnecessary projected buttons; keep essential scientific caveats and real measurements. Do not write the spoken slide-by-slide script before the software is complete: the owner wants to prepare it collaboratively afterwards. Validate the actual fit of every step at projector resolutions and inspect screenshots before release.

## Excellence roadmap

The next implementation is governed by [PRESENTATION_EXCELLENCE_ROADMAP.md](PRESENTATION_EXCELLENCE_ROADMAP.md) and issue #30. It specifies proposed scoring weights, each chapter's visual/teaching target, motion and performance targets, reference basis and release gates. Preserve the existing guided controls and 14-chapter narrative while improving quality; do not add decorative complexity.

## Proposed revised scope — history, real media and future AI

See [HISTORY_MEDIA_AND_FUTURE_AI.md](research/HISTORY_MEDIA_AND_FUTURE_AI.md) for the proposed 16 core chapters, 30-minute timing and licensed real media candidates. Retain the current 14-slide baseline until the revised storyboard is implemented and tested. New chapter requirements: dedicated historical timeline and a future AI/embodied robotics chapter distinguishing verified commercial features, research, and conceptual architecture.

## Latest owner clarification — lightweight expanded deck

[MINIMAL_CINEMATIC_STORYBOARD.md](MINIMAL_CINEMATIC_STORYBOARD.md) is the proposed replacement page-level blueprint: 42 focused core pages / 30 minutes plus optional Q&A/lab, split explanation, execution, code and measured comparisons. Preserve the verified 14-chapter runtime until incremental replacement passes. The 16-page proposal is superseded as a design target. Eight narrative sections and 7/11/12-minute planned speaker groups; no claim of implementation or rehearsed timing. Start with a shared-session A* concept/arena/code slice, then expand. Real robot behavior and evidence override decorative effects.

### Presenter remote after a live demonstration

In the guided deck, Page Down and Page Up keep advancing and retreating when a slide's action button has focus. Enter and Space still operate the focused button; arrow keys remain local to the control. Inputs, selectors, modals, and focused simulation mode retain their own keyboard behavior. The keyboard regression exercises a real local Python step, moving to References with Page Down, and returning with Page Up on an XGA-sized browser. This is not a physical remote or projector rehearsal.

## Cinematic reveal and explicit camera return

Every guided reveal now uses one of two equal opacity-only 220 ms entrances, alternating by visible page parity so internal reveal changes do not require a chapter or WebGL remount. The fixed stage bounds, focus, keyboard flow and scientific content remain unchanged; system reduced motion disables the entrance. The final lab and fitted overview provide camera return on selecting the already active 3D or Top view. Initial fit, resize and reduced-motion return remain immediate; a deliberate 3D return after manual orbit follows a short eased spherical arc around the room center, with cancellation on a new manual gesture. No Python commands or changes to the simulation clock are issued. The existing fit envelope is recomputed and recorded at settlement. Numerical arc tests, full-deck motion-style assertions and actual normal/reduced camera return regressions are added. This is unqualified until exact-head CI and actual playback review. No visual score or physical rehearsal claim.
