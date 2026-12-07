# Owner classroom review — 2026-12-06

Scope: feedback from the owner's actual Windows portable preview (commercial-learning candidate 2c0d483, based on the 21-topic deck). This is the controlling presentation revision brief. The older 30-topic/42-page inventories and timing tables are private planning aids, not projected material. Owner review is direct qualitative evidence, not an independent hardware benchmark. Keep the approved opening credits and the Python-only intelligence contract.

## P0 — Audience-facing presentation

- [x] Remove presenter labels, speaker allocation, minutes per presenter/topic, proposed duration and production/planning language from the projected agenda and slide-navigation dialog. Timing and speaker allocation remain internal.
- [x] Replace competing chapter/step counts with one continuous visible slide number. The overview lists entries in actual presentation order with numbered slide ranges, no role grouping or minutes; direct navigation is predictable. Next/Previous advance/reverse the visible pages. Keep RTL navigation (Next left, Previous right). Recheck map/camera handedness separately; the owner's impression of reversed directions is a reported observation, not a confirmed geometric bug.
- [x] Remove all external links from audience-facing content slides. Bibliography should display clean citation titles/authors, not browsing controls. URLs and full references remain in repository documentation and the explicit inspection experience. Do not lose attribution or invent facts. No outbound network requests in offline presentation.
- [x] End with a dedicated minimal thank-you page after references. Preserve the final lab before references.
- [x] Redesign repeated algorithm sequence into one concise overview of what each method does (one slide, distinct purpose and visual), with demonstrations and compact authentic Python excerpts only where they help. Avoid repeating nearly identical 3D scenes, dense equations and multiple mandatory theoretical reveals. Detailed material belongs in inspection/appendix, not the normal lecture. Keep full scientific content available and the actual Python execution intact. Aim for a realistic 25–30-minute rehearsal, not hours of exposition.

## P1 — Educational storytelling and demonstrations

- [ ] Preserve the successful interactive exploded robot anatomy; improve its visual design further. Add a dedicated visual explanation of the simulation itself (robot, room, obstacles, sensors/rays, map, trail, dock, metrics and controls), with the meaning of each element clear before the technical experiments.
- [ ] Perception: use a clean, beautiful static explanatory 3D/diagram if a moving simulation adds no value. Explain exactly what each sensor observes and what the visualization represents. Do not confuse virtual POV with a simulated RGB sensor.
- [ ] Python code: the owner found sensor code at tick 0 and later mapping code insufficiently explained. Provide a clear step-by-step teaching sequence with concise explanations of relevant lines or coherent line blocks (including conditionals, loops and outputs); actual source, accurate line anchors, visible highlight and plain-language explanation. Distinguish educational highlighting from a live debugger. Preserve the complete authentic code and full math in inspect, while the projected path shows only the most useful excerpt and short explanation; oral explanation is preferred to wall-of-text slides.
- [ ] Occupancy mapping: actual motion was observed after Next; preserve it, make the transition obvious, and make the changing inferred map and sensor data legible. Check whether visual map orientation or left/right relation disagrees with physical Python coordinates; reproduce before changing coordinate transforms.
- [ ] Reactive navigation, coverage, A* and DWA must be visibly different in purpose, input, decision and outcome. Explain DWA plainly (choosing safe achievable speed and turn), not just an unexplained acronym. Keep the same underlying experiments accessible to the final lab.
- [ ] Battery return must start meaningfully away from the dock (interior starting pose with safe, reachable return path, low charge); show travel, arrival, charging and resume if the implemented model supports it. Verify measured motion and actual state transitions; never move the robot decoratively or teleport it.
- [ ] Integrated autonomous mission: investigate reported failure to finish; distinguish blocked/exhausted/complete/ongoing states, show the reason and actual measured progress. Verify a bounded demonstration and make the end state evident. No false claim of complete cleaning.
- [ ] Preserve the route-planning competition (owner liked it). Investigate reported A* behavior/lag and overly distant camera framing; compare actual Python path and search result, performance trace, and visible zoom. Do not declare A* broken until reproduced. Improve responsiveness, camera and animations without fabricating outcomes.

## P1 — Final lab and visual quality

- [ ] Preserve the final interactive laboratory (owner's favorite), with selectable real controllers and environments, camera orbit/zoom, telemetry and genuine Python state. Improve it as the flagship demonstration.
- [ ] Add adjustable simulation playback speed (slower/faster, e.g. 0.5x/1x/2x, explicit 1x default). Distinguish wall-clock playback cadence from physical robot velocity and simulation dt; Python remains authoritative and identical fixed-step outcomes must hold. Test pause/single-step/reset, metrics, and identical tick-based trajectories across playback rates. No unsafe unbounded update loop.
- [ ] Put simulation-specific fullscreen control next to the simulation itself, not confusingly in the global header. Provide a clear exit/close action (owner suggested an X) and preserve current session/camera on entering and exiting. Keep general presentation fullscreen separate. Clarify control meaning during layout review; avoid extra redundant buttons.
- [ ] Elevate environment/model geometry, lighting, materials and animation throughout, while maintaining camera legibility, GPU performance, and correct scientific data. User explicitly liked current anatomy, competitions and final 3D lab; do not remove their functionality or regress them.

## Release gate

- [ ] No on-screen rehearsal metadata or external links; one slide-number system; actual thank-you end.
- [ ] Shorter cohesive default narrative, one visual algorithm overview; measured 25–30 minute rehearsal including the three speakers (internal record only).
- [ ] Source explanation verified against real code; camera, mapping coordinates, battery scenario, mission completion and route performance tested and visually reviewed.
- [ ] All exact-head applicable CI, production offline test, physical Windows/projector rehearsal and owner approval.

This brief records the full feedback and remains open until specific implementation and evidence are linked. The first PR addresses presentation chrome/navigation/closing only; the scientific, animation and lab changes are separate follow-ups. No stable release claim.

## Verified implementation checkpoint

- #88 merged `171b685` after all five checks: audience metadata, continuous numbering, link-free projected content and closing. The separate map-coordinate review remains open.
- #89 merged `dc35c3d` after all five exact-head push workflows on `5402e55`; actual artifact 16008036965 includes the reviewed seven-method overview at 1280×720. The compact path has 45 physical pages before the guide addition; rehearsal and further compression remain necessary. Detailed lessons are accessible via local study/inspect.
- #105 candidate adds the simulation visual guide; do not check off its acceptance until CI and screenshot review complete. Remaining P1 technical and visual gates are unchanged.
