# Compact classroom rehearsal

This is a technical rehearsal for the Persian-first compact deck. It is not a presenter script or a claim that classroom hardware has passed acceptance. Start with the [current qualification record](CLASSROOM_QUALIFICATION.md); historical candidate notes below are not current status.

## Start with the exact portable build

1. Download the Windows x64 review artifact before disconnecting. A GitHub Actions artifact requires sign-in and expires; it is not a stable release.
2. Extract the artifact and check the SHA-256 of the **inner** portable ZIP against the adjacent checksum.
3. Extract the entire inner ZIP to a writable folder. Keep the executable, `_internal`, and the diagnostic files together.
4. Disconnect the classroom laptop from the internet, start `CleanMind.exe`, and confirm the default browser opens the local deck. Use `DIAGNOSE.cmd` and the [startup guide](PORTABLE_LAUNCH_RELIABILITY.md) on failure.
5. Connect the projector at its actual input resolution. Confirm the whole deck fits comfortably and the live readings can be read from the back row. Repeat in 2D if the graphics hardware cannot run WebGL.

## Run without skipping reveals

- Advance with Page Down, using the visible slide number to catch missing or duplicated reveals. Confirm the ending does not advance.
- Run the matched A* and Dijkstra examples; they compare search effort under identical inputs, not superiority on every layout. Check the blocked-goal case reports no route. The separate controller battle has its own coverage measure.
- In the final lab, choose the Iranian home and A*. Step once and confirm that the Python session reports tick 1 and moves only when instructed. Confirm the telemetry panel does not cover the room.
- Verify all four reference pages open locally and read left to right. Rehearse speaking handoffs and time the full class run with the actual team. Classroom lighting, browser startup behavior, physical projector legibility and the 25–30 minute target require a human rehearsal.

## Record the physical run

Use the [README download and exact source pair](../README.md#run-the-application). Record the package SHA-256, Windows and browser versions, projector resolution, room-lighting conditions, total elapsed time, and whether WebGL or the labeled 2D fallback was used. Keep names, presenter narration, and any classroom images private.

| Checkpoint | Pass evidence to record |
| --- | --- |
| Cold launch | Network disconnected before launch; presentation, Persian fonts, and math load from loopback. |
| Robot anatomy | From the farthest occupied seat, identify the bin, underside intake, wheels, board, wiring, and battery. Use the cutaway and close-up, then return to the wide view. |
| Measured comparisons | Distinguish the A*/Dijkstra pathfinding result from the separate controller battle. Both views in the controller battle use one scale and playback clock; if using the supported 2D fallback, both switch together. |
| Live lab | Pause and step once; tick and telemetry follow the actual Python session. Verify failure/recovery behavior only in a separate disposable rehearsal, not during the audience run. |
| Navigation and timing | All 54 reveals, including four offline reference pages; remote/keyboard in both directions; no clipped stage; final 25–30 minutes with actual handoffs. |

For a failure, record the reveal number, symptom, renderer, and whether it is reproducible. Geometry checks and static frames do not establish back-row legibility or full motion quality.

## Automated coverage

From `frontend/`, build with `npm run build` and run the test below after installing the project's Python and browser test dependencies:

```sh
npx playwright test -c playwright.classroom.config.ts e2e-classroom/compact-offline-rehearsal.spec.ts
```

The test traverses all 54 reveals in order against a real loopback Python server. Reduced-motion sessions cover 1024×768 (forced 2D) and 1280×720 (WebGL). Normal-motion sessions cover 1920×1080, a 1440×900 letterboxed frame, and a 1280×660 browser viewport (forced 2D). The normal-motion test samples the actual CSS entrance at its beginning, midpoint, and end, ensuring it still fades without crossing into the navigation footer. All sessions check real comparison and no-route results, live simulation, twenty references, fit without scrolling, and the absence of page errors or external requests. This is not a native Windows launch or a physical rehearsal. For ongoing release requirements see [Classroom release acceptance](https://github.com/mohammadrezamie/cleanmind-ai-lab/issues/30).


## Projected comparison results

Following the previous actual screenshot review in #146, increase the comparison chart axis labels from 11 to 16 SVG units, reserve left margin for the percentage labels, and make the two traces more distinct without changing the linear 0–100 percent axis or any measured sample. In the compact results-only reveal, enlarge secondary metric labels and values, increase the chart height and use more of the available stage width. Preserve all eight metrics per controller, the existing percentage-point difference and the replay view. The complete compact rehearsal now also checks the actual plot labels, both traces, the measured 0.09 pp difference and effective screen-space label sizes at the two projector resolutions, retaining the existing 46-reveal no-overflow and offline assertions.

This isolated follow-up is based on integrated candidate 2c537fa. At inspection its Python, build, launcher, portable package and development browser stage passed, with production offline browser tests still running. No main merge or release until the complete exact-head gate passes. Actual new-head screenshots, physical classroom contrast and back-row legibility remain unverified; no local execution claimed.


## Reduced-motion comparisons

The guided replay reveals respect the operating system's reduced-motion preference. The route tournament shows the midpoint of the actual shared expansion sequence, and the controller battle shows the midpoint frame from the same measured Python experiment. Both states are labeled as still frames. The setup and final results use their original measurements and no comparison is recomputed because of the motion preference. Normal-motion guided replay and explicit replay controls in inspection mode are preserved.

Changing the system preference while the opening replay runs stops the replay in the assembled pose. If the presenter is already inspecting a stationary anatomy reveal or a manually separated model, that pose remains visible, including in the 2D fallback.


## Full-deck projection evidence batch

The existing five-viewport offline rehearsal now checks the actual previous/next enabled states, physical RTL button order and exact Persian page counter for each of the 46 reveals. It retains all previous scientific and fit assertions. At 1024×768 forced 2D and 1280×720 WebGL (both reduced motion), capture all 46 observed frames after the existing step-specific readiness and layout checks and font readiness, using stable numbered filenames. Each successful viewport writes a machine-readable manifest with its source commit (CI), viewport, motion mode, step titles, fit measurements, navigation positions, screenshot filenames, measured experiment evidence and network/error results. The existing browser artifact preserves the PNGs and manifests. The two capture runs have a larger time budget to account for image writing; no scientific assertion or other viewport time budget is relaxed.

This is a consolidated review-evidence upgrade, not a change to the robot, deck sequence or presenter material. Inspect every actual image and retain the independent moving-image and physical classroom review. A screenshot is only an observed frame, not proof that every scene completed rendering or every animation is visually correct. No new-head execution or score claim until the exact candidate qualifies.

## Paired replay qualification correction

Exact head ce03057 passed Python (180), frontend and both Windows categories, plus all 78 development and 67 offline browser tests; five full-deck viewport rehearsals failed the legacy fixed-100-percent chart-text assertion. The actual new measured domain was 10 percent. Update the five rehearsals to require the new exact ticks and legend, independently compare the plotted coordinates, cleaned/cleanable counts and signed differences with the real benchmark response, retain all existing stage fit and readability minima, and extend the same 12 px minimum to all nine SVG labels. Increase legend type to match the axis and label the coverage delta explicitly. This changes the intended chart contract, not the qualification threshold. Consolidate the held matched-replay/robot/readout/recovery batch into the same PR, without weakening the gate. No new-head execution or physical acceptance yet.

## Consolidated browser fit and paired-fallback repair

The 5b099b3 development run passed 74/78 tests; two battle fit failures measured 4 px overflow, the floor-axis test found a local-origin robot body instead of a world-space circle, and the study battle saw no canvases. Restore explicit world-coordinate physical footprint in the plan while retaining transformed decorative trim. Keep Canvas fallback content passive and invoke paired fallback only from the actual error boundary or context-loss handler; healthy canvas fallback children must not change the shared view. Recover vertical margins and padding without reducing projected font or scene height, and retain every previous fit assertion. Extend the paired test to assert healthy 3D retention, synthetic single-canvas context loss and unchanged measured replay. Offline full-deck tests were skipped by the failed development step; all repairs remain unqualified at inspection.

## Projector mode and renderer changes during the live lab

The offline browser suite also changes an already-open live lab between widescreen, 1024×768, a short laptop browser window, and 1366×768. It checks that the same paused Python session, manually chosen camera, readable focus exit and reveal survive. A separate simulated WebGL context-loss test requires the live 2D plan to show the same reported Python pose, accept exactly one subsequent step, and keep the original session. These checks do not qualify physical HDMI switching, real GPU recovery, or projector legibility.

## Room frames in sensor and mapping evidence

Visual review of the exported frames found that several captures showed the measured reading or map before the adjacent room scene had actually drawn. For the two sensor reveals, the paused simulation guide, and both occupancy-map reveals, require the relevant local measurement or map and then verify the visible renderer before taking the screenshot. In WebGL, the robot mesh must have reached its actual render hook; in 2D, the visible Python SVG must contain the floor and robot footprint. Record the observed renderer on each of the five reveal entries. Pending/loading states still belong in the dedicated recovery tests, not in this steady-state evidence. This change only affects test capture and does not change the live simulation.

## Industry example frames

The first four industry examples show the conceptual teaching model, not the commercial robot. At both full-capture projector resolutions, wait for the teaching model's first camera frame or its visible 2D component diagram. The first example uses the underside view; the next three use the overview. The final four examples instead require a visible three-stage conceptual learning pipeline. Record both groups in the machine-readable evidence so a blank pre-render frame or a missing diagram cannot satisfy the capture check. No commercial-product, runtime, or physical-rehearsal claim changes.

## Online presentation freeze and fallback (2026-12-11)

The qualified fallback is exact head 633ac97199f63771fd8daaf315fbf86b14957cbc, merged 477af8bdde5a30d8b0ed7b3be8b51f106040f3fe with identical tree. Five workflows passed; 199 Python, 78 development, 98 offline browser tests. [Windows portable artifact](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/48863978373/artifacts/16564616360) expires 2026-12-25 20:01 UTC. Download and unpack both ZIP layers; verify the inner archive hash, keep `_internal` adjacent to CleanMind.exe. Practice from the qualified local build; do not rely on internet or a hosted deployment to run the experiment. Share the browser window at 1280x720 or 1920x1080, verify readable text from the meeting's receiving device, and rehearse a switch from WebGL to the real 2D plan. Keep a second copy of the exact portable build and the numbered visual evidence locally. Test launch, one full deck run, one representative Python step in the final lab, and a return from detailed study. Do not run a long unscripted mission as a prerequisite to the next slide. Keep the qualification scope fixed. The preceding #191 build remains a fallback; the #192 successor has now passed all five PR workflows. Use the current qualification record for the exact download and remaining acceptance checks.

## Final classroom pacing target (unqualified candidate)

The 54-reveal candidate adds eight focused, authentic Python line explanations directly after the algorithm overview. Budget 26 minutes of speaking/demonstration plus up to four minutes contingency: opening/roadmap 1:30, history/industry 3:00, anatomy and sensor evolution 4:00, sensor/map/estimation and guide 4:00, overview and code walkthrough 4:00, both comparison chapters 4:00, future/conclusion 3:00, final lab/references/closing 2:30. This is a technical allocation, not measured rehearsal or private speaker script. Next/Previous advance/reverse the eight lines in order; no forced timer, no full-source dump. Keep optional detail in study. Stop at 30 minutes; rehearse exact handoffs separately.
