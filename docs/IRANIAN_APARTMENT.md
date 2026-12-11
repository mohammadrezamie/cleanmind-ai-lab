# Complete Iranian-inspired family apartment

The independent `iranian-apartment` scenario is a synthetic 12 × 9 m bounding rectangle with two exterior voids (102 m² enclosed floor before walls). It adds a living room, kitchen/dining room, two bedrooms, separate bathroom/WC and a central hallway. All physical walls/furnishing rectangles originate in Python. The original L-shaped `iranian-home`, canonical apartment and benchmark inputs are unchanged.

The optional physical cart runs on a dedicated validated central-hall route. Both choices are available in the final live lab, with shared Python-derived zones, camera fitting, 2D plan and traversable decorative rug. Household actors remain unavailable in this new layout until route and support geometry are separately validated; they remain available in the existing static furnished scenarios.

Source arithmetic on a 0.2 m grid with 0.18 m robot radius found paths from the initial cell to one independent point in every zone. It found 1,310 of 1,317 sampled free centres in the same four-connected component; this is a design diagnostic, not measured robot coverage or an inferred-map guarantee. Tests check physical access to each room, cutouts, openings, ray geometry, actual session motion and 2D/3D offline rendering. New head has not yet been executed. Physical visual review, full mission coverage, and actor motion are not claimed.

## Consolidated gate

The preceding #190 candidate 884583a passed the four non-browser workflows, 78 development and 87 offline browser tests. The sole failure was a negative-zero neutral turn yaw, corrected at the source without relaxing the assertion. This layout and correction are combined in the same qualification candidate. No exact-head success claimed.

## Living-home follow-up

Move the lower dining chair to the right of the table in the new independent layout only, allowing the existing authored kitchen route to reach the central corridor and living room. Minimum exact segment-to-rectangle clearance in a source calculation is 0.30 m; the corridor and living endpoints are unchanged by animation. Enable decorative residents and cat only for static complete Iranian apartment, reusing existing articulated motion, furniture-supported poses and snapshot clock. Moving-cart mode continues to exclude the decorative household. Add actual layout route checks, sampled root-to-cat separation, reduced-motion and actual offline draw-marker/2D checks. No full actor collision, physical behavior or visual acceptance claims. New head held separately until #190 resolves.

## Doorway and partition detailing

Derive flat floor transitions from adjacent numbered wall sections, without adding obstacles, raised thresholds or inferred doorways. Render matching thresholds in 3D and plan before coverage; interior partitions now have three material bands within the previous exact 0.9 m solid envelope. The architecture memo includes partition geometry. Offline tests check six threshold draw markers and actual plan bounds. This is a material/geometry enhancement, not photorealistic lighting or completed visual acceptance.

## Room-fitted day/evening light rig

For the larger family home only, derive independent horizontal and vertical shadow-camera extents by projecting the complete authored scene envelope onto the light axes. Use distinct daylight and evening positions, with warm key and cool fill balance; retain the single 1024² shadow map and existing bounded console accent. No new shadow maps or simulation changes. Independent Three.js orthographic projection tests cover all eight envelope corners; offline draw markers check the actual light state, shadow extents, unchanged map resolution and paused experiment while switching between day/evening. This is a geometric lighting improvement, not a measured frame-rate or visually judged quality claim.
