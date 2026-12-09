# Guided battery return

The battery lesson requests a named start pose in the static baseline room at
(2.1, 1.9) m, approximately 1.84 m in a straight line from the dock. The Python
engine still obtains its route from the inferred occupancy grid and checks its
return reserve. Other lessons, the selectable rooms in the final lab, and
existing clients retain their original spawn. The preset cannot be combined
with an apartment or a moving cart.

Advance once to run the experiment. Keep the live view up through the dock
arrival, the accelerated charging interval and resumed cleaning. Advancing
again pauses the live experiment and opens the Python explanation. The display
reports Python measurements; it does not represent a physical connector or a
real charging duration.


## Station presentation model

The station has an original local enclosure, rear support, charging-contact illustrations, ventilation details and a status light. The 3D model and 2D plan use the actual Python dock position and heading, with the local +X axis aligned to the heading. The indicator changes only when the authoritative battery mission phase is charging; it returns to standby when cleaning resumes. The backend still uses its existing position tolerance, not heading or physical electrical contact, to start accelerated charging. The station is visual geometry and introduces no collision obstacle, contact detector, power electronics or real-time charge claims. The existing offline battery journey regression now also checks the actual rendered station location, heading, contact draws, plan-view transform and phase changes while retaining all existing travel, battery and distance assertions. New exact-head CI and screenshot/hardware inspection remain pending.


## Projected battery lesson camera

The actual integrated 2c537fa screenshot (browser run 48361313558, artifact 16314858000, guided-battery-charging-at-dock.png) shows the baseline room occupying a small portion of the lesson's 3D panel. Unlike the guide and final lab, the battery lesson used the generic fixed overview position. Enable the already established actual-room-outline camera fit only for the guided battery mission. The fit is calculated from the actual Python room dimensions, preserves presenter orbit, and is not driven by robot motion or battery phase. No change to world geometry, charging rules, measurements or other lesson cameras.

The existing actual-Python battery journey test now also checks the conservative projected room bounds (maximum normalized extent at least 0.80, neither axis above 0.98), at 1280x720 and 1024x768, and requires the fitted orbit position to remain unchanged while the Python robot reaches the dock. Retain all existing phase, distance, battery, 2D transform and offline assertions. Actual screenshot re-review and exact-head CI remain pending; this is a camera framing correction, not a physical projector acceptance claim.

Reviewed 18 selected actual integrated PNGs covering anatomy, cutaway, cleaning focus, powertrain, furnishings, floor plan, dock, live lab, route comparison, references, guide, code and opening. Room and bibliography improvements are visible. Close-up and battle-size limitations remain in the integrated baseline and are addressed by separate #144/#145/#147 follow-ups, which are not yet qualified. Guide already uses the fitted outline and is intentionally unchanged here. Main remains a qualified development baseline, not Stable.
