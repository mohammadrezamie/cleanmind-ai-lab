# CleanMind AI Lab — 25–30 Minute Presentation Plan

## 1. Presentation objective

By the end, the audience should understand that an autonomous robotic vacuum is a connected decision-making system, not simply a motor that follows a random path. They should see real Python algorithms control a robot in a live simulation and understand the main idea behind each algorithm.

The application is the presentation. Do not switch to a separate IDE or a disconnected simulator during the talk.

## 2. Suggested timing

| Time | Chapter | What the audience sees |
| --- | --- | --- |
| 0:00–2:00 | Opening | Project identity, course, team, one-sentence challenge |
| 2:00–4:30 | The problem | A room, a dock, obstacles, and the tasks a robot must solve |
| 4:30–7:00 | Robot and sensors | 3D robot with selectable LiDAR/range, bumper, cliff, encoder, IMU, and battery callouts |
| 7:00–10:00 | Mapping and localization | Unknown room becomes a map; true pose and estimated pose are distinguished |
| 10:00–13:30 | Coverage planning | Random baseline versus systematic coverage; cleaned area accumulates |
| 13:30–17:30 | Global planning | A* explores the grid and produces a route to a target |
| 17:30–21:00 | Dynamic obstacle avoidance | DWA candidate trajectories appear; a moving obstacle forces a safe response |
| 21:00–23:30 | Battery and docking | Low battery triggers return, docking, charging, and resume |
| 23:30–27:00 | Live challenge | Change a scenario or parameter and compare the resulting metrics |
| 27:00–29:00 | Findings and limitations | What works, what is simplified, what would be needed on a physical robot |
| 29:00–30:00 | Close | Summary and questions |

Timing is a guide. Rehearse and shorten sections if the live demo takes longer.

## 3. Three-person delivery split

Use placeholders until the team confirms names.

- **Presenter 1 — Problem and platform:** opening, real-world context, robot anatomy, sensors, and the overall autonomy pipeline.
- **Presenter 2 — Intelligence and algorithms:** mapping/localization, coverage planning, A*, and the Python code explanations.
- **Presenter 3 — Live autonomy and evaluation:** DWA obstacle response, battery/docking, live challenge, metrics, limitations, and conclusion.

All three should understand the full project. The split is for pacing, not a reason to leave any member unable to answer questions.

## 4. Demo choreography

### Demo A — From unknown to observed
1. Reset the baseline room.
2. Show that the robot does not initially possess a perfect map.
3. Start sensor scanning.
4. Reveal range rays and occupancy-grid updates.
5. Select the relevant Python lines and explain how observations update cell beliefs.

### Demo B — Why coverage planning matters
1. Run the simple baseline under a fixed seed.
2. Record coverage and path length.
3. Reset to the exact same scenario and seed.
4. Run systematic coverage.
5. Compare coverage, path length, and repeated passes.

### Demo C — Global route versus local reaction
1. Set a target on the other side of furniture.
2. Run A* and reveal explored cells and the route.
3. Introduce a moving obstacle.
4. Show the local planner's candidate trajectories and selected safe action.
5. Explain why the global route and local controller are complementary.

### Demo D — Battery-aware autonomy
1. Start a mission with a deliberately reduced battery level.
2. Let the robot reach the return threshold.
3. Show the return-to-dock route and docking verification.
4. Charge, then resume remaining coverage.

### Demo E — Audience challenge
Allow one controlled change: move an obstacle, alter a sensor-noise level, or change a planning parameter. Ask the audience to predict the result, then run it and inspect the metrics.

## 5. Code explanation style

For each code segment, use this rhythm:

1. **Problem:** What must the robot decide?
2. **Inputs:** What information does the algorithm receive?
3. **Logic:** Explain a few meaningful code blocks or lines.
4. **Output:** What decision or data does it return?
5. **Effect:** Show the robot or map changing because of that output.
6. **Limitation:** Name one condition where the method may struggle.

Do not scroll through an entire file line by line. Highlight the important code path and let the simulation prove its effect.

## 6. Presentation controls

Minimum controls:

- Next / previous chapter.
- Keyboard arrows and Space/Enter where appropriate.
- Start, pause, single-step, reset.
- Scenario selection.
- Algorithm/strategy selection.
- Source explanation selection.
- Full-screen mode.
- A visible way to recover to the baseline scenario.

The presentation should preserve simulation state when moving between chapters unless the chapter explicitly resets it.

## 7. Rehearsal checklist

- [ ] Complete the presentation in 25–30 minutes.
- [ ] Each speaker can explain their section without reading paragraphs.
- [ ] The baseline scenario is deterministic.
- [ ] All live controls work with keyboard and mouse.
- [ ] Code highlights match the source being executed.
- [ ] The moving-obstacle demo is repeatable.
- [ ] Battery return and resume work.
- [ ] Metrics update from real simulation state.
- [ ] The demo works with internet disconnected.
- [ ] A short fallback recording or precomputed run is available if live execution fails.

## Presentation-first refinement

The owner approved the [14-slide storyboard and cinematic opening](PRESENTATION_EXPERIENCE.md). The opening is an exploded 3D vacuum that reassembles, not a static title slide. The storyboard is the refined timing guide; the rehearsal checklist above still applies.
