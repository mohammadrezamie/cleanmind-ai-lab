# CleanMind AI Lab — Algorithm Catalogue and Teaching Contract

## 1. Educational framing

The project demonstrates classical AI and autonomous-robotics methods. The intelligence is implemented directly in Python; no LLM or hosted AI API is involved.

The teaching sequence follows the robot's information and decision pipeline:

**Sense → Estimate → Map → Decide → Plan → Move → Measure → Recharge/Resume**

Do not present the algorithms as disconnected textbook definitions. Each explanation must connect a problem, code, runtime event, and visible robot behaviour.

## 2. Primary algorithm 1 — Occupancy-grid mapping

**Problem:** The robot needs a compact representation of which areas are known to be free, occupied, or still unknown.

**Proposed method:**
- Represent the room as a 2D grid.
- Convert range-sensor rays into free-space and obstacle evidence.
- Update cell belief using a probabilistic occupancy representation, preferably log-odds.
- Keep unknown cells distinct from free cells.

**Visible demonstration:**
- Start with an unknown map.
- Show sensor rays and newly observed cells.
- Place or reveal an obstacle and show the map update.
- Introduce noisy readings and explain uncertainty.

**Teaching points:**
- A sensor does not directly provide a perfect map.
- Mapping accumulates evidence.
- Resolution trades memory/computation against spatial detail.

**Tests:**
- A ray marks traversed cells as free and its endpoint as occupied when appropriate.
- Unknown cells remain unknown until observed.
- Repeated evidence updates belief consistently.
- Map bounds and invalid readings are handled safely.

## 3. Primary algorithm 2 — Coverage path planning

**Problem:** Reaching a destination is not the same as cleaning the whole floor. The robot must cover accessible floor area while limiting missed regions and repeated passes.

**Proposed method:**
- Use a systematic back-and-forth sweep (boustrophedon-style coverage) as the primary explainable baseline.
- Track cleaned cells separately from occupied and unknown cells.
- Split or replan around obstacles so the robot can cover reachable regions.
- Maintain a list or frontier of remaining cleanable regions.

**Visible demonstration:**
- Compare random/bounce movement with systematic coverage.
- Show cleaned area accumulating.
- Add a blocked region and show a route/coverage adjustment.
- Display coverage percentage and repeated-pass ratio.

**Teaching points:**
- Coverage planning optimizes area coverage, not only shortest path.
- Obstacles can divide a room into separate regions.
- A coverage map is different from an occupancy map.

**Tests:**
- A clear rectangular room is covered in a predictable sweep.
- Obstacles are not marked as cleaned floor.
- Reachable floor regions are eventually visited or reported unreachable.
- Reset clears coverage state.
- Repeated execution with the same seed is deterministic.

## 4. Primary algorithm 3 — A* global path planning

**Problem:** The robot needs a route to a selected target (for example, a dock or an uncleaned region) while avoiding blocked cells.

**Proposed method:**
- Search a grid or cost map.
- Use a documented heuristic consistent with the movement model.
- Inflate obstacles by the robot footprint or include clearance costs.
- Return a path that can be validated against collision geometry.

**Visible demonstration:**
- Show start and goal.
- Visualize explored nodes and the final path.
- Block the direct route and rerun planning.
- Change a cost/clearance parameter and show how the route changes.

**Teaching points:**
- A* combines accumulated path cost and an estimate of remaining cost.
- The heuristic and movement model affect optimality.
- A global route is not, by itself, a complete motion controller.

**Tests:**
- Finds a valid path when one exists.
- Reports no path when the goal is unreachable.
- Does not pass through blocked/inflated cells.
- Path cost is optimal for the documented graph and admissible heuristic.
- Handles start equals goal and invalid coordinates.

## 5. Primary algorithm 4 — Dynamic Window Approach (DWA)

**Problem:** A global route may become unsafe when a moving obstacle appears. The robot needs a local controller that selects safe short-term motion.

**Proposed method:**
- Sample feasible linear/angular velocity pairs within dynamic limits.
- Simulate short trajectories.
- Reject trajectories that collide or violate stopping-distance constraints.
- Score remaining candidates using goal/heading progress, obstacle clearance, and speed.
- Select the best safe command or stop if no safe trajectory exists.

**Visible demonstration:**
- Display candidate local trajectories.
- Move an obstacle across the robot's planned route.
- Show unsafe candidates being rejected and a safe command being selected.
- Show the robot slowing or stopping when no safe trajectory exists.

**Teaching points:**
- Global planning and local collision avoidance solve different problems.
- A local planner repeatedly replans from current sensor data.
- Safety/clearance should not be sacrificed merely to maximize speed.

**Tests:**
- Never selects a trajectory known to collide in the simulation horizon.
- Respects configured velocity and acceleration limits.
- Stops safely when no valid candidate exists.
- Responds to a moving obstacle.
- Produces deterministic choices for deterministic inputs.

## 6. Advanced algorithm — Monte Carlo Localization (MCL)

**Problem:** Wheel odometry drifts, so the robot's estimated position can diverge from its true position.

**Proposed method:**
- Maintain a set of pose particles.
- Propagate particles using a noisy motion/odometry model.
- Weight particles using simulated range observations and the current map.
- Normalize weights and resample when appropriate.
- Estimate pose and uncertainty from the particle set.

**Visible demonstration:**
- Show the true pose separately from the estimated pose.
- Introduce odometry drift.
- Show particles spreading and then concentrating after informative sensor observations.

**Teaching points:**
- Localization is an estimate, not direct knowledge.
- A particle filter represents multiple hypotheses.
- More particles can improve representation but increase computation.

**Tests:**
- Particle weights normalize correctly.
- Degenerate/invalid observation likelihoods are handled.
- Resampling preserves particle count.
- With informative observations, the estimate can recover from a controlled drift scenario.
- Fixed seeds yield repeatable results.

MCL is an advanced milestone. Do not compromise the four primary demonstrations to include it.

## 7. Supporting mission state machine

A small, explicit mission manager coordinates the algorithms:

- INITIALIZING
- EXPLORING
- CLEANING
- AVOIDING_OBSTACLE
- RETURNING_TO_DOCK
- DOCKING
- CHARGING
- RESUMING
- COMPLETED
- ERROR

The exact state set may change, but transitions must be explicit, observable, and tested.

**Battery demonstration:**
- Energy is consumed based on movement and/or operating load.
- A configurable threshold triggers a return-to-dock mission.
- A* plans a route to the dock.
- Docking is verified by position/tolerance, not by an arbitrary UI timer.
- Charging increases battery state.
- The robot resumes remaining coverage when its configured threshold is reached.

## 8. Sensor models

Implement only sensors useful to the selected algorithms:

| Sensor | Simulated role | Used by |
| --- | --- | --- |
| 2D LiDAR / range rays | Distance and obstacle observations | Mapping, localization, local planning |
| Wheel encoders | Relative wheel-motion estimate | Odometry, localization |
| IMU | Heading/angular-motion cue | Motion estimate |
| Bumper | Contact event | Collision response and safety |
| Cliff sensor | Detect floor boundary/drop zones | Safety layer |
| Battery telemetry | Remaining energy | Mission manager |

Sensor readings should have clear units, range limits, timestamps, and validity. Add noise only where it supports an educational point. The simulator must distinguish true world state from noisy sensor observations.

## 9. Algorithm comparison policy

A baseline should be simple and honestly described (for example, random/bounce movement or a basic sweep without dynamic replanning). Compare strategies under the same room, initial pose, sensor settings, and random seed.

Never compare algorithms using different scenario conditions and present the result as a fair benchmark.

## 10. Source-code explanation requirements

For every showcased algorithm:

- Use readable, typed Python where appropriate.
- Keep functions small enough to explain in class.
- Add English docstrings and comments.
- Include a short algorithm overview and complexity discussion in its lesson metadata.
- Link explanations to actual source lines or stable anchors.
- Show inputs, outputs, and one representative runtime trace.
- Test the implementation independently of the frontend.

Avoid hardcoded paths or outputs designed only to make the presentation look successful.

## Expanded owner algorithm scope

See [ALGORITHM_TEACHING_EXPANSION.md](algorithms/ALGORITHM_TEACHING_EXPANSION.md) for deep Python lessons, concise alternative methods, cleaning/return/docking/charge choreography, research and acceptance. Proposed Dijkstra comparison and MCL exercise are not implemented yet; SLAM remains conceptual. Avoid conflating physical docking with the existing position-tolerance simulator.

## Paired replay chart evidence

The measured coverage replay chart uses a shared zero-based domain chosen once from the complete paired Python result, with explicit percentage ticks, a dashed baseline/square marker and solid integrated/circle marker. It does not rescale during replay. The results panel adds signed energy-use (percentage points) and distance (metres) differences alongside the coverage difference, always integrated minus reactive. No aggregate ranking is inferred. Exact raw-series coordinate and metric parity are checked at the two classroom sizes; domain and sign edge cases are tested separately. The experiment and controller code are unchanged. This candidate still requires exact-head qualification.

## Matched replay visuals

Paired benchmark views use the same fitted camera convention and disable independent orbit/zoom while in comparison mode. The shared 3D/Top/2D controls are available in inspection and focused simulation; the default guided flow remains minimal. Cleaned-cell color matches each controller's chart series, and hollow rings mark only recorded robot centres at one-second sampling times. No interpolated position, trajectory distance or additional cleaning is inferred. Repeated stopped centres may overlap. The original sensor, plan, candidate and coverage layers remain actual Python state. The offline test verifies both fitted cameras, locked manual drag, shared view switches, exact recorded sample coordinates and cleaned-cell count. No new-head qualification or measured rendering performance yet.

If a comparison Canvas falls back or loses its WebGL context, both panels select the shared plan view and explicitly label the fallback. The presenter can retry the shared 3D view in focused or inspection mode without recomputing the benchmark. A forced-WebGL-unavailable regression checks the shared fallback and retained replay evidence.

## Paired replay recovery and coverage denominator

A benchmark request now has a bounded 45-second client deadline, an explicit guided retry on timeout, unavailability or incompatible replay evidence, and request ownership that discards abandoned responses. The retry repeats the exact requested conditions; there is no fabricated result or automatic rerun. Validate the paired replay envelope and primary rendering fields before displaying it. This validation is not full schema verification or a second simulation. Display the measured cleaned/cleanable cell counts alongside coverage, so the percentage denominator is visible. Offline tests exercise server error, mismatched data, real retry and equal request payloads. Timeout behavior is implemented but not yet exercised by a dedicated timer regression. No exact-head qualification yet.

### Classroom range-sensor validation

The rectangular teaching cases compare all 11,340 simulated beams with an
independent ray/line-segment intersection calculation. The grid of cases
varies pose, heading, beam count, maximum range and furniture. Room edges
and range limits stop a beam but are not reported as furniture hits. A separate
scripted-noise case checks both distance bounds without changing the geometric
hit flag. These are digital simulation checks, not sensor calibration or evidence
about a physical robot or an arbitrary room.

### Classroom occupancy-map validation

An independent oracle clips each finite beam against every half-open grid cell
and accumulates ordinary odds, rather than reusing the production grid walk or
log-odds accumulator. It checks all 96 cells at every step of 256 scans:
corner crossings, conflicting and duplicate beams, invalid and out-of-range
readings, saturation, revision after contrary evidence, and measured noisy scans
from three seeded trajectories. Each probability, class, count, and scan index
is checked. A return contributes at most one hit per cell per scan and wins over
free evidence from that scan. This validates known-pose mapping in the simulator,
not pose estimation, SLAM, or real robot performance.
