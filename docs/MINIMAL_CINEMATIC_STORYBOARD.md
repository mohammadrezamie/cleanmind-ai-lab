# Minimal cinematic classroom storyboard — implementation blueprint

Owner request, 2026-12-05. Status: proposed engineering specification, not implemented. This replaces the earlier 16-page proposal and the earlier 14-page *target*, not the currently verified 14-chapter runtime. 42 lightweight projected pages plus page 43 (optional Q&A/live lab). Group them in eight narrative sections; page count is not a feature target. A page may use a few progressive reveals. Move excess technical detail to optional appendix. Preserve the 30-minute core route, proposed speaker split 7/11/12 minutes, and no new presenter controls. All times are design budgets, not measured durations; adjust after rehearsal. No spoken script yet.

## Composition and experience

- One message and one dominant visual per page. Split explanation, execution and code when they compete for space. Do not solve overflow by shrinking fonts or clipping scientific caveats.
- Arena pages: target 65–75% of usable width for large simulation and 25–35% for concise Persian narrative; on comparison pages use two equally sized arenas or a shared coordinate frame, with matched camera, scale and visual semantics. Full-width visual is acceptable when it teaches better. No unrelated dashboard panels.
- Code pages: left-dominant real Python snippet and syntax-highlighted line numbers; right-side single equation, variable definitions or short explanation. Full source accessible in inspect/lab. Preserve Python source exactness, direction:ltr and text-align:left, no fake execution highlight. No page-level scroll.
- Hero/media pages: real licensed photo/clip when relevant, otherwise clearly labeled conceptual render. Real operating footage is not an excuse to fake the model; asset provenance, local poster, codec, checksums and credits required. Auto-play short muted clip on entry, skip with Next, reduced motion uses static poster.
- Diagram pages: 1 concept, 1 readable diagram, staged labels; no decorative AI glow or moving unrelated shapes. Results pages: one readable chart and conclusion per reveal, with units and caveats, matched protocol.
- Fixed 1920x1080 logical canvas; actual 1280x720 and 1920x1080 testing plus 1440x900 letterbox. Text right and visual left in Persian-first composition; code/math/charts LTR. Keep Vazirmatn/Manrope/JetBrains Mono local. Prefer projector-readable text over arbitrary pixel budgets. Suggested 32–40 logical px explanatory text and 26–30 code px, then validate actual projection; secondary attribution may be smaller but legible. Meaningful accent colors, consistent semantic states, strong contrast; no flashing gradients.
- Routine transitions short and interruptible. Simulated physical motion follows Python snapshots and time; visual interpolation must not change decision semantics. No autoplay navigation to next page. Entering/exiting live pages starts/pauses the relevant session without leaking timers or losing required shared state. Next/Previous traverse reveals then pages, preserve deterministic revisit/reset contract and chapter overview.
- This is a local interactive web deck, not PPTX. Keep current runtime available until replacement is verified; do not turn unimplemented comparisons into fabricated placeholders.

## Page matrix (core: 1800 seconds)

### Opening and industry — presenter 1 (240 s)

| Page | Title | Seconds | Layout | Dominant visual and reveal | Scientific / verification gate |
|---:|---|---:|---|---|---|
| 01 | Opening | 35 | Hero | Assembled robot, project credits; one restrained reveal. | Conceptual geometry, correct credits, rendered final frame. |
| 02 | The real problem | 45 | Arena | One furnished room: robot, dirt/uncleaned floor, obstacles, dock; show competing tasks. | Use actual room geometry; no invented dirt sensing. |
| 03 | Historical evolution | 55 | Media | Timed timeline with real licensed photo/short muted clip; dated milestones. | History source and media manifest; correct model/date. |
| 04 | Commercial robots today | 55 | Media | A few contrasting real products, one capability at a time; photo or permitted short clip. | Manufacturer-specific source; generic model only if explicitly labeled. |
| 05 | How the robot works | 50 | Diagram | Sense → estimate/map → plan → control → clean → recharge; progressive signal flow. | Conceptual pipeline, distinguish perception, planning and actuation. |

### Hardware and sensing — presenter 1 (180 s)

| Page | Title | Seconds | Layout | Dominant visual and reveal | Scientific / verification gate |
|---:|---|---:|---|---|---|
| 06 | Anatomy: exterior | 40 | Hero | Large rotating/resting view of body, wheels, brushes, sensors. | Conceptual model with reference-backed placement. |
| 07 | Anatomy: exploded | 45 | Hero | Exploded geometry, one highlighted part and short Persian label per Next. | Actual mesh/label visibility; no proprietary teardown claims. |
| 08 | Sensor observations | 50 | Arena | Real range rays in a large room; distinguish other physical sensors conceptually. | Python range readings; no simulated cliff/IMU claims unless implemented. |
| 09 | Sensor noise | 45 | Comparison | Matched true/noisy reading with same seed; highlight one beam and equation. | Real seeded sensor data and units; clear uncertainty. |

### Mapping and estimation — presenter 2 (240 s)

| Page | Title | Seconds | Layout | Dominant visual and reveal | Scientific / verification gate |
|---:|---|---:|---|---|---|
| 10 | Occupancy grid concept | 35 | Diagram | Three cell states and simple ray-to-grid animation. | Known/free/occupied terminology and map semantics. |
| 11 | Occupancy grid live | 70 | Arena | Map growth dominates; synchronize robot and inferred map. | Python observations and map state; ground truth separately labeled. |
| 12 | Mapping: math and source | 55 | Code | Log-odds rule and only the relevant real Python block. | Exact constants, units, actual source line numbers and illustrative example. |
| 13 | Localization versus SLAM | 45 | Diagram | Known/unknown pose/map relationship, progressive diagram. | Explicitly conceptual; engine has known pose. |
| 14 | Monte Carlo localization | 35 | Diagram | Particles, weighting/resampling concept; real experiment only if implemented. | Concept label mandatory; proposed MCL is optional engineering scope. |

### Navigation — presenter 2 (420 s)

| Page | Title | Seconds | Layout | Dominant visual and reveal | Scientific / verification gate |
|---:|---|---:|---|---|---|
| 15 | Reactive navigation concept | 25 | Diagram | One rule: observed obstacle → turn/stop. | Explain actual baseline logic, not random-only behavior. |
| 16 | Reactive navigation live | 50 | Arena | Large room and real response; show the limiting case. | Actual sensor and controller decisions. |
| 17 | A* concept | 35 | Diagram | Small graph and g/h/f; one step at a time. | Correct graph and heuristic assumptions. |
| 18 | A* live search | 60 | Arena | Explored cells, selected route, blocked-target case. | Actual Python search trace, no-path result; no decorative invented trace. |
| 19 | A* math and source | 55 | Code | Real priority queue and heuristic code, concise worked example. | Exact source and line anchors; complexity scoped to graph. |
| 20 | Dijkstra and alternatives | 35 | Diagram | Zero-heuristic intuition; brief D* Lite/Theta*/RRT distinction. | Source-backed concepts; actual comparison requires Python implementation. |
| 21 | DWA concept | 40 | Diagram | Velocity window, horizon, admissible trajectories. | Implementation-specific limits and score. |
| 22 | DWA live | 70 | Arena | Large candidate fan; unsafe candidates rejected, safe choice or stop. | Real sampled trajectories; static-scan assumption and guards distinct. |
| 23 | DWA math and source | 50 | Code | Scoring/constraints and selected Python block. | Actual constants, measured result, no universal-safety claim. |

### Cleaning modes — presenter 3 (165 s)

| Page | Title | Seconds | Layout | Dominant visual and reveal | Scientific / verification gate |
|---:|---|---:|---|---|---|
| 24 | Coverage is not point navigation | 25 | Diagram | Path to one goal versus whole-floor coverage. | Cleaned footprint versus visited path distinction. |
| 25 | Systematic sweep live | 60 | Arena | Large room; coverage rows and residual cells. | Actual sweep and measured cleaned cells; obstacles and reachable scope. |
| 26 | Other coverage methods | 40 | Diagram | Spiral, edge/wall-following, STC, frontier exploration, grouped alternatives. | Brief documented concepts; frontier is exploration, not cleaning proof. |
| 27 | Spot, edge and zoned cleaning | 40 | Media | Real product capability examples and clear area overlays. | Sourced capabilities; overlays conceptual unless executed in Python. |

### Energy and mission — presenter 3 (225 s)

| Page | Title | Seconds | Layout | Dominant visual and reveal | Scientific / verification gate |
|---:|---|---:|---|---|---|
| 28 | Battery-aware decision | 40 | Code | Remaining energy versus route reserve, actual threshold/source. | Real coefficients and units; simplified model. |
| 29 | Return to dock live | 50 | Arena | Large return route and actual battery/phase; blocked return if applicable. | Real A* mission state and failure handling. |
| 30 | Physical docking | 40 | Media | Licensed real footage if available; alignment/contact sequence concept. | Physical alignment not implemented in current engine; no fictitious footage. |
| 31 | Charging and resume | 55 | Arena | Actual battery, charge transition and retained coverage. | Real Python charge/resume evidence; accelerated simulated time. |
| 32 | Mission state machine | 40 | Diagram | Highlight current state, transition reasons and one bounded recovery. | Actual states and events, avoid fabricated completed mission. |

### Controlled comparisons — presenter 3 (165 s)

| Page | Title | Seconds | Layout | Dominant visual and reveal | Scientific / verification gate |
|---:|---|---:|---|---|---|
| 33 | Experiment protocol | 25 | Diagram | Same room, seed, initial state, sensors and budget; define comparison metrics. | Protocol metadata from run; comparison axes and units. |
| 34 | Global planning comparison | 35 | Comparison | A* versus Dijkstra on identical graph; explored nodes and path cost. | New tested Python zero-heuristic/reference run required; no fake data. |
| 35 | Local control comparison | 35 | Comparison | Reactive versus DWA in matched task/environment and horizon. | New matched Python scenario required; stop and collisions reported. |
| 36 | Cleaning comparison | 35 | Comparison | Reactive/bounce baseline versus systematic sweep on identical floor. | Real measured coverage/length; edge/spot only if comparable implementation exists. |
| 37 | Measured results | 35 | Results | One dominant chart per step, outcome and limitation; no tiny dashboard. | Actual benchmark results with denominators, seeds, units and no selected winner. |

### Future and conclusion — presenter 3 (165 s)

| Page | Title | Seconds | Layout | Dominant visual and reveal | Scientific / verification gate |
|---:|---|---:|---|---|---|
| 38 | AI in products today | 35 | Media | Documented recognition, language commands and early manipulation examples. | Distinguish commercial announcement, capability and independent evidence. |
| 39 | Embodied AI | 35 | Diagram | LLM/VLM/VLA roles and difference from classical planning. | Research reference; no model falsely claimed in CleanMind. |
| 40 | Future hybrid architecture | 45 | Diagram | Natural-language instruction becomes validated task then classical control. | Conceptual task interpretation, independent constraints and safety. |
| 41 | Limits and privacy | 20 | Diagram | Three concise issues: privacy, uncertainty, safety/fallback. | No universal promise; physical and simulation limits. |
| 42 | Conclusion | 30 | Hero | One visual recap connecting Sense/Map/Plan/Act/Energy, thanks. | Three factual conclusions, canonical credits; end core route. |

### Optional after the core
Page 43: Q&A / full live laboratory. Existing inspect view, detailed code, full references, alternative algorithms atlas (VFH, Pure Pursuit, MPC/MPPI, Behavior Trees, EKF, graph SLAM, RL) and additional verified examples available by overview/appendix, not mandatory timing. No duplicate control bar. Preserve the prior two appendix views where useful.

## Comparison protocol and build order

1. **Foundation:** capture all existing guided steps, verify current source and screenshots; design data-driven page descriptors with stable page ID, chapter, layout type, duration, session/reveal policy and evidence requirements. Reuse existing Python APIs and UI components. Add unit checks for order, 42 core IDs, 1800-second budget and 420/660/720 speaker groups; optional page must not be reached by ordinary Next from Conclusion.
2. **First implementation slice:** split a currently dense A* lesson into concept, full arena and source/math pages sharing a real session; assert navigation, no overflow, actual state and source preservation. Establish arena/code templates and evidence screenshots before expanding to all chapters. Reuse same patterns for mapping, DWA and coverage. Keep the existing inspection view unchanged. No speculative mass rewrite.
3. **Real matched comparisons:** implement missing Python Dijkstra/zero-heuristic reference and matched local/coverage experiment fixtures. Global planning comparison uses same graph, obstacles, cost model, start/goal and report route cost and expanded nodes (elapsed wall time only if measured with controlled method). Local comparison uses same task, initial pose, world, seed and horizon; report goal/stop/collision/clearance/path length when measured. Cleaning uses equal initial battery/sensor settings/seed/accessible-area denominator/budget; report coverage, path length, overlap only if computed. Record scenario version, seed, time budget, controller parameters, and whether dynamic obstacle histories diverge. Show two simultaneous views or deterministic precomputed Python replay explicitly labeled; never call recorded replay live. Avoid running multiple costly live WebGL canvases unnecessarily. Keep session IDs and snapshots separate. Test identical protocol and actual outcomes; no forced winning algorithm.
4. **Scope and media:** implement historical and commercial sections and future chapter per research/HISTORY_MEDIA_AND_FUTURE_AI.md; obtain and verify actual licensed local assets (no invented footage). Expand cleaning, energy/docking and scientific explanations per algorithms/ALGORITHM_TEACHING_EXPANSION.md. Prioritize existing real algorithms, conceptual alternatives clearly labeled, no fictional autonomous behavior.
5. **Hardening:** all pages/reveals at projector sizes, normal and reduced motion, actual mesh/metric/code/media evidence, no page scroll or hidden required content; navigation rapid reversal, back-to-previous-page policy, backend restart, WebGL fallback, no external requests. Verify benchmark replay time/labels and both sides of comparison. Record before/after screenshots. Test packed Windows UI and rehearse target laptop offline, then owner review. Never declare 10/10 from test count alone.

## Sources and scope governance

Use existing official research and license register in research/HISTORY_MEDIA_AND_FUTURE_AI.md, research/PRODUCT_RESEARCH.md, algorithms/ALGORITHM_TEACHING_EXPANSION.md and PRESENTATION_EXCELLENCE_ROADMAP.md; verify new claims against primary sources and actual code before implementation. This blueprint controls page allocation and visual composition, not a claim that existing products use the named proprietary algorithms or that CleanMind already implements every technique. Proposed new experiments and media remain outstanding. Issue #30 is the acceptance tracker. Preserve other active PRs and existing tested baseline. No release without physical rehearsal and owner approval.

## Canonical owner-approved structure

[FINAL_PRESENTATION_STRUCTURE.md](FINAL_PRESENTATION_STRUCTURE.md) supersedes previous narrative order and speaker allocations. 30 thematic blocks, including optional Q&A; flexible lightweight physical pages, 6/18/6 minutes proposed. The owner presents all technical sections. The earlier 42-page matrix remains a design inventory, not a rigid requirement. Agenda immediately after opening. Use role labels until names are explicitly assigned. No spoken script until software acceptance.
