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
