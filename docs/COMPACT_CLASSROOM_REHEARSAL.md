# Compact classroom rehearsal

This is a technical rehearsal for the Persian-first compact deck. It is not a presenter script or a claim that classroom hardware has passed acceptance.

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

## Automated coverage

From `frontend/`, build with `npm run build` and run the test below after installing the project's Python and browser test dependencies:

```sh
npx playwright test -c playwright.classroom.config.ts e2e-classroom/compact-offline-rehearsal.spec.ts
```

The test traverses all 46 reveals in order against a real loopback Python server. Reduced-motion sessions cover 1024×768 (forced 2D) and 1280×720 (WebGL). Normal-motion sessions cover 1920×1080, a 1440×900 letterboxed frame, and a 1280×660 browser viewport (forced 2D). The normal-motion test samples the actual CSS entrance at its beginning, midpoint, and end, ensuring it still fades without crossing into the navigation footer. All sessions check real comparison and no-route results, live simulation, twenty references, fit without scrolling, and the absence of page errors or external requests. This is not a native Windows launch or a physical rehearsal. For ongoing release requirements see [Classroom release acceptance](https://github.com/mohammadrezamie/cleanmind-ai-lab/issues/30).


## Projected comparison results

Following the previous actual screenshot review in #146, increase the comparison chart axis labels from 11 to 16 SVG units, reserve left margin for the percentage labels, and make the two traces more distinct without changing the linear 0–100 percent axis or any measured sample. In the compact results-only reveal, enlarge secondary metric labels and values, increase the chart height and use more of the available stage width. Preserve all eight metrics per controller, the existing percentage-point difference and the replay view. The complete compact rehearsal now also checks the actual plot labels, both traces, the measured 0.09 pp difference and effective screen-space label sizes at the two projector resolutions, retaining the existing 46-reveal no-overflow and offline assertions.

This isolated follow-up is based on integrated candidate 2c537fa. At inspection its Python, build, launcher, portable package and development browser stage passed, with production offline browser tests still running. No main merge or release until the complete exact-head gate passes. Actual new-head screenshots, physical classroom contrast and back-row legibility remain unverified; no local execution claimed.


## Reduced-motion comparisons

The guided replay reveals respect the operating system's reduced-motion preference. The route tournament shows the midpoint of the actual shared expansion sequence, and the controller battle shows the midpoint frame from the same measured Python experiment. Both states are labeled as still frames. The setup and final results use their original measurements and no comparison is recomputed because of the motion preference. Normal-motion guided replay and explicit replay controls in inspection mode are preserved.

Changing the system preference while the opening replay runs stops the replay in the assembled pose. If the presenter is already inspecting a stationary anatomy reveal or a manually separated model, that pose remains visible, including in the 2D fallback.

## Keep numeric verification out of browser tracing

The merged household interaction's combined browser check exceeded its 90-second limit in post-merge CI and on the next integration candidate. The same test now evaluates its synchronous leg, arm, room-clearance, heading and pet-pose samples with ordinary numeric assertions rather than a Playwright trace step for each sample. It still uses actual Python room geometry, the same sample loops and numeric tolerances, and the same DOM retry assertions, timed steps, two renderer screenshots and 90-second limit. This is a gate reliability repair; it changes no simulation, rendering, browser timeout or release requirement.
