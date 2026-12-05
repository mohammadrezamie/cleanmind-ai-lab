# CleanMind AI Lab — Product Specification

## 1. Project identity

- **Product:** CleanMind AI Lab
- **Repository:** https://github.com/mohammadrezamie/cleanmind-ai-lab
- **Course:** Artificial Intelligence and Digital Transformation
- **Team size:** Three students
- **Presentation duration:** 25–30 minutes
- **Primary deliverable:** A polished, interactive, local web application combining a guided presentation with a live robotic-vacuum simulation.
- **Algorithm language:** Only the robot's control code and intelligence algorithms must be Python, including the actual implementations taught during the presentation. All other presentation and application layers are unrestricted in language, framework, or tooling; choose them for the best visual, educational, and operational quality. This is an explicit user requirement, clarified on 2026-12-05.

Instructor and team-member names have intentionally not been invented. Add them only after the team supplies the exact details.

## 2. Problem and purpose

A robotic vacuum cleaner must do more than move randomly. It needs to perceive its surroundings, estimate where it is, decide which areas remain uncleaned, plan safe movement, react to unexpected obstacles, manage its energy, and return to its dock.

This project turns those connected problems into an observable, executable learning experience. It should answer:

1. What information does the robot receive from its sensors?
2. How does it represent the room and distinguish known, free, occupied, and unknown space?
3. How does it estimate its own position?
4. How does it decide where to clean next?
5. How does it find a route and avoid obstacles while moving?
6. How does it decide when to return to the dock and how does it resume?
7. What changes when an algorithm, parameter, or sensor reading changes?

The academic value is the implementation and explanation of computational intelligence: search, planning, probabilistic state estimation, coverage planning, and autonomous decision-making. This is not an LLM/API integration project.

## 3. Product vision

The application should feel like a premium interactive technology exhibit rather than a conventional dashboard or static PowerPoint.

The experience combines four synchronized views:

- **Narrative view:** a guided sequence of presentation chapters.
- **Simulation view:** a live 3D room with a moving robot, furniture, dock, and obstacles.
- **Algorithm view:** actual Python source code, with relevant lines highlighted and explained.
- **Evidence view:** sensor readings, map state, decision trace, and measurable outcomes.

The user must be able to move between these views without losing the current simulation state.

## 4. Non-negotiable requirements

### 4.1 Real Python execution

- Autonomy algorithms must be implemented in Python.
- The Python implementation must control the simulated robot.
- The code viewer must display the actual implementation files, not separately typed illustrative pseudocode.
- Code explanations must be traceable to real source lines.
- JavaScript/TypeScript may implement rendering, presentation navigation, UI state, and transport, but must not silently replace Python decision logic.
- Do not use an LLM, hosted AI API, or remote agent as the robot's intelligence.

### 4.2 A genuinely interactive simulator

- The robot must move according to the active Python algorithm.
- The room must contain meaningful geometry: boundaries, furniture, obstacles, and a charging dock.
- Sensor observations must influence mapping or decisions.
- The audience must be able to start, pause, step, reset, and change a scenario.
- At least one user-controlled change must produce an observable difference in robot behaviour.
- The simulation must expose failure and recovery cases, not only perfect runs.

### 4.3 Presentation quality

- Full-screen 16:9 presentation mode.
- Clear typography and high contrast suitable for a classroom projector.
- Restrained, purposeful animation; no distracting motion.
- Smooth transitions between narrative chapters and live demonstrations.
- Keyboard navigation and visible progress.
- No crowded panels or unnecessary charts.
- Persian and English UI support, while preserving standard English technical terminology.
- Self-hosted fonts and assets; no live CDN dependency during the classroom demo.

### 4.4 Reliability

- Local-first execution after installation.
- No internet dependency during the presentation.
- Deterministic scenarios through fixed random seeds.
- Graceful handling of a disconnected frontend/backend.
- A reset action that restores a known initial state.
- A documented fallback path if the 3D view fails.

## 5. Audience and experience

The audience is a university class and instructor. They should not need robotics experience to follow the story. Explanations should start from the problem, introduce the relevant concept, show the Python code, and then demonstrate the effect in the room.

The presenter should be able to explain each showcased algorithm without reading a wall of text. Use concise explanations, diagrams, small equations where useful, and live cause-and-effect demonstrations.

## 6. Main application areas

### A. Opening and project identity

- Project title and concise promise.
- Course title.
- Three team-member identity slots.
- Instructor identity slot, populated only after exact details are supplied.
- A clear transition into the problem.

### B. Why a robotic vacuum needs intelligence

Explain the difference between random motion and autonomous cleaning. Introduce the connected pipeline: sensing → mapping/localization → planning → motion control → coverage tracking → energy management.

### C. Robot and sensor anatomy

Show a 3D robot with selectable sensor callouts. Candidate simulated sensor models:

- 2D LiDAR or time-of-flight range sensing for distance measurements.
- Bumper/contact sensing for physical contact.
- Cliff/drop sensors for stairs and ledges.
- Wheel encoders for wheel-motion estimates.
- IMU for angular motion and acceleration cues.
- Battery telemetry for energy management.
- Camera-based perception may be discussed as an industry capability, but it is not required in the first simulation milestone.

Distinguish a sensor's measured value from the robot's inferred understanding. Sensor models should include configurable noise or uncertainty where appropriate.

### D. Live 3D mission

A small, readable room is enough. Prioritize a clear robot, a few pieces of furniture, a dock, one or two dynamic obstacles, and visible cleaned/uncleaned regions. Do not inflate the scene with decorative complexity.

### E. Algorithm laboratory

For each selected algorithm, provide:

1. The real-world problem it addresses.
2. A plain-language explanation.
3. The actual Python source.
4. Synchronized line-by-line or block-by-block commentary.
5. The inputs and outputs.
6. A live demonstration of its effect.
7. At least one meaningful parameter or scenario variation.
8. Known limitations and computational trade-offs.

### F. Scenario and comparison laboratory

Provide a small set of curated scenarios, not a huge map catalogue:

- **Baseline room:** static furniture and a clear dock.
- **Blocked route:** an obstacle makes the shortest route unavailable.
- **Moving obstacle:** a person or object crosses the robot's path.
- **Low battery:** the robot must return to the dock and resume remaining work.
- **Sensor uncertainty:** noisy or missing readings affect the robot's estimate.

A comparison mode should allow a fair, repeatable comparison between a simple baseline and the proposed intelligent strategy.

### G. Results and conclusion

Show actual run metrics and explain what they mean. Avoid claiming that a simulation proves real-world product performance.

## 7. Algorithm scope

The initial educational scope is deliberately focused.

**Primary algorithms**
1. Occupancy-grid mapping from simulated range observations.
2. Coverage path planning using a systematic sweep strategy, with obstacle-aware recovery.
3. A* global path planning on a grid/cost map.
4. Dynamic Window Approach (DWA), or an equally well-justified local planner, for reactive collision avoidance.

**Advanced algorithm**
5. Monte Carlo Localization (particle filter), if it can be implemented and explained reliably within the project schedule.

**Supporting decision logic**
6. A finite-state mission manager for cleaning, obstacle recovery, returning to dock, charging, and resuming.

The mission manager is orchestration logic, not a substitute for the core planning algorithms. Narrow the scope if required to protect quality and presentation time. Do not add algorithms merely to increase the count.

## 8. Live metrics

At minimum, track:

- Cleaning coverage percentage.
- Remaining uncleaned area.
- Collision/contact count.
- Path length.
- Elapsed simulated time.
- Energy consumed and remaining battery.
- Docking success and recharge/resume events.

Where meaningful, also track repeated coverage/overlap and planning time. Define every metric precisely and calculate it from simulator state rather than hardcoding display values.

## 9. Real-world product research

Include a compact, evidence-based comparison of selected robotic vacuum product families. Research should cover:

- Navigation approach as described by the manufacturer or a reliable technical source.
- Publicly documented sensor types.
- Mapping and obstacle-recognition capabilities.
- Docking/charging capabilities.
- What is publicly known versus proprietary or undisclosed.

Do not infer a manufacturer's exact internal algorithm from marketing language. Clearly label statements as documented fact, reasonable inference, or unknown. Cite original manufacturer documentation first, then reputable technical reviews or research papers. The product comparison is educational context; it must not imply that CleanMind reproduces any commercial robot's proprietary implementation.

## 10. Visual and interaction direction

- Premium, modern, calm, high-contrast visual language.
- Dark graphite or deep navy foundation with a restrained accent palette.
- Use accent colours to encode state (for example: active route, cleaned region, obstacle warning, battery state), not as decoration.
- Persian font: a locally bundled, readable typeface such as Vazirmatn, subject to license verification.
- English font: a locally bundled typeface such as Inter or Geist, subject to license verification.
- Large, projector-readable code and labels.
- Use 3D depth where it improves understanding; do not make the interface a graphics demo at the expense of clarity.
- Respect reduced-motion preferences.
- Do not use external font/CDN dependencies in the final classroom build.

## 11. Proposed classroom narrative

1. Introduce the real problem.
2. Reveal the robot and its sensors.
3. Show what the robot initially knows and does not know.
4. Explain mapping and localization.
5. Explain how it chooses where to clean.
6. Explain global route planning and local obstacle avoidance.
7. Trigger a moving obstacle and show the reaction.
8. Trigger low battery and show docking/charging/resume.
9. Compare outcomes and discuss limitations.

The detailed timing and three-person split are in PRESENTATION_PLAN.md.

## 12. Out of scope for the first classroom release

- A production-grade physical robot controller.
- Real hardware integration.
- Cloud accounts, user registration, or multi-user collaboration.
- LLM-based chat or agent functionality.
- A full commercial robotic-vacuum product database.
- A huge procedurally generated world.
- Claims of safety certification or real-world navigation guarantees.

These may be future extensions, but they must not delay the classroom deliverable.

## 13. Definition of done

- [ ] The application launches locally using a documented, simple command.
- [ ] It works without internet access after dependencies/assets are installed.
- [ ] The guided presentation can be completed in 25–30 minutes.
- [ ] The 3D robot's decisions are driven by Python algorithms.
- [ ] The code viewer displays the same Python source that is executed.
- [ ] At least four primary algorithm demonstrations work end-to-end, or the scope is explicitly narrowed with a reason.
- [ ] Sensor observations affect simulation state and/or decisions.
- [ ] At least three scenario variations produce visibly different outcomes.
- [ ] Metrics are computed from real simulation state.
- [ ] The simulation can be reset and repeated deterministically.
- [ ] Python unit tests cover algorithm edge cases.
- [ ] Frontend and API integration tests cover the main presentation flow.
- [ ] No critical console errors, backend crashes, or dead controls remain.
- [ ] A fallback demo path is documented.
- [ ] The real-world product comparison is sourced and carefully qualified.
- [ ] README and agent handoff accurately describe what is implemented and what remains.

## 14. Decision rule

When trade-offs arise, prioritize:

1. Correct Python algorithm behaviour.
2. A stable end-to-end live demonstration.
3. Clear algorithm teaching and code traceability.
4. Presentation readability and visual quality.
5. Additional features.

A smaller, correct, polished experience is preferable to a large, unreliable one.

## 15. Owner-approved presentation direction

See [PRESENTATION_EXPERIENCE.md](PRESENTATION_EXPERIENCE.md) for the approved slide-first experience, 14-chapter storyboard and opening exploded-view animation. It refines the presentation requirements without changing the Python autonomy boundary or the final academic acceptance gates.
