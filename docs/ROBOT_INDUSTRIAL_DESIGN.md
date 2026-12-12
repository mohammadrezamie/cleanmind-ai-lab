# Shared robot industrial design

The earlier live scene used a basic cylinder, while the conceptual exploded view was a different design. This candidate introduces a shared material palette and a normalized detailed live mesh with rounded lathe shell, dark bumper seam, optical window, LiDAR turret, status light and decorative drive/brush detail. The exploded view receives matching finishes and optical detailing. The live mesh is scaled by robot.radius_m and transformed exclusively by the actual Python snapshot pose. No frontend movement integration, synthetic trajectory, wheel/brush rotation or claimed commercial hardware. Status light uses real battery threshold/charging state; no extra sensor is simulated. The body is a stylized original procedural model, not an imported professional GLB or photorealistic commercial asset.

Retain the WebGL fallback and existing geometry; the browser test requires actual live mesh draw, actual single step and fit in the irregular home. Exact-head test and screenshot visual review pending. A licensed professional asset can replace the geometry later if it obeys scale, heading, collision bounds, local/offline use and source attribution. Do not equate this improvement with final visual acceptance.

## Anatomy detail follow-up

The conceptual exploded view adds a LiDAR optical band, casing vent detail and control surround, PCB mounting points and connector pins, battery terminals, bin filter pleats and wheel tread. All geometry is original procedural presentation detail; these are not independently simulated hardware, actual commercial components or proof of a physical design. Existing exploded offsets, live Python mesh, camera, animation timings, physics and source interfaces are unchanged. The inspection browser test now waits for an actual board connector draw at separation above 0.9 before capturing the exploded screenshot. Visual review and exact-head CI remain pending; do not infer photorealism or GPU performance.

## Assembled chassis continuity

Actual main artifact [15971459178](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/47612049721/artifacts/15971459178) (main `5f6f857`) shows exposed internal components between the lid and drive base in the assembled opening. The hollow procedural chassis wall joins the existing drive plate to the bumper at separation zero and moves with the drive layer during the exploded view. A small LiDAR pedestal stays with the lid. Both are conceptual presentation details. No changes to the live robot, collision radius, Python simulation, animation timing or camera. The existing inspection test captures assembled, exploded and reassembled renders and checks the actual chassis draw state. Render markers establish draw submission, not absence of occlusion or pixel-level geometric correctness; inspect the new screenshots before visual acceptance.


## Owner-directed mechanical and electronics anatomy redesign

Owner requested a clear, defensible exploded engineering model, not just shell decoration. This candidate replaces the solid drive plate with a plate containing the roller intake and both wheel openings. The roller includes helical brush strips. Two drive motors, gearbox housings, passive front caster, illustrative underside sensors and charging contacts accompany the existing wheels and side brush. The hollow translucent dust chamber includes an actual inlet cutout, matching intake outlet, example debris, filter wall and a separate blower with impeller detail. The solid model is not a production CAD design; dimensions and component locations are illustrative.

The controller layer now shows a representative MCU package and pins, power components and connectors, and the battery layer includes a small protection-board illustration. Five schematic harness routes link the board to the battery, drive motors and LiDAR using their exploded anchors. They are illustrative wiring, not a validated electrical circuit or a wiring specification. Amber dashed marks represent the conceptual particle route into the bin; cyan represents filtered air toward the blower and exhaust. No CFD, dust-particle physics, electrical simulation or additional sensor model is implied.

The six guided anatomy steps and slide numbering remain unchanged. The final drive step selects an underside camera angle; the two cleaning steps include a compact Persian route legend. The existing opening and inspection separation controls remain. The browser test requires draw-submission markers for the new subsystems, actual underside camera position, visible legend and screenshot capture. Exact-head tests and pixel-level review are still required; no physical GPU or final aesthetic claim. Python and the live vacuum are unchanged in this scoped redesign.

Next: validate visual clarity of each exploded layer, verify occlusion and assembled geometry, improve the cross-section and component callouts where needed, then reconcile the live model with this anatomy. The optional living-home expansion (#128) remains lower priority.


## Close-up subsystem inspection

The prior anatomy head `3075cbf` passed the production frontend, Python, Windows launcher and the full 100-test browser gate (run 48300443071; 78 general and 22 guided application). Its portable package check was still queued at inspection. The previous visual-QA artifact is 16284906106; no screenshot pixels inspected in this session.

To reduce the visual ambiguity of the complete exploded stack, the dust-bin and drive teaching steps now offer an optional close-up toggle only when the stack is separated. It hides unrelated meshes, moves the camera to the selected subsystem and shows numbered markers with leader lines anchored to existing model coordinates. Persian labels identify the chamber, filter and blower, or main roller, drive wheel, caster and side brush. The schematic cleaning route is truncated to the visible subsystem, not drawn toward hidden parts. A second click restores the complete exploded assembly. Changing the selected part or reducing separation clears the close-up; manual orbit is supported. The fallback shows the corresponding simplified component labels. No new slide, live sensor or hardware simulation is introduced.

The extended browser test checks the actual focus mode, projected marker bounds, label counts, return to full assembly and unchanged slide number, and records the two close-up screenshots. This change requires fresh exact-head checks and visual inspection for occlusion, readability and frame cost; the previous green browser evidence does not establish those outcomes for the new head.


## Opt-in cleaning-mechanism teaching animation

The preceding exact head `e0d6091` passed all five workflows, including the close-up callout bounds and return-to-full-view regression. Qualified Windows review artifact: [16283574667](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/48302761972/artifacts/16283574667), and visual QA artifact: [16287130357](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/48302761907/artifacts/16287130357). Sign-in and expiry apply. No direct pixel review or physical device acceptance is claimed.

The new isolated bin and drive views add an explicitly requested play/pause button. The fan impeller, helical brush strips and side brush rotate around their actual model axes; small amber markers represent debris following the intake route and cyan markers represent filtered air starting downstream of the filter. Amber markers terminate inside the dust chamber. These are schematic animations with arbitrary visual timing, not calibrated motor speeds, airflow, particle quantities, CFD or Python measurements. The demo has no network or new dependency. It is paused by default even with reduced motion, preserves its pose when paused, and resets when changing/closing the focused view. The demand-render loop invalidates continuously only while the animation is playing. WebGL fallback does not offer a nonfunctional play action.

The offline XGA regression checks actual rotor-group angles and mesh positions, no automatic playback, explicit pause/resume, stable paused samples, reset on closing and no slide numbering change. It captures the two paused animation views. Fresh exact-head CI and rendered review are required. No local execution was performed; performance and occlusion still require actual visual/hardware validation.


## Assembled casing cutaway and intake alignment

The shell teaching step now offers a reversible assembled cutaway independent of the user's separation slider. It temporarily renders the existing parts at separation zero, retains a rear-left 90-degree section of both lathed casing meshes, outlines their radial cut edges, and hides the removed lid ornaments and LiDAR turret. The camera moves to an elevated view; orbit remains available. Closing the cutaway restores the previous separation, and changing the chapter step or slider clears the cutaway. The fallback explicitly displays the simplified component list. No new slide is introduced.

An open-ended curved translucent intake surface replaces the former short outlet collar. The bin inlet and duct outlet are centered at the same local coordinates at separation zero: (-0.25, 0.0075, 0.57). They separate with their respective rigid assemblies when exploded. This is a conceptual geometric connection, not a validated duct, manufacturing tolerance, airflow simulation or fully interference-checked CAD assembly.

New offline projector-size tests check actual rendered lathe sweep parameters, board and duct draw submission, coincident world positions of the mating gaskets, subsequent separation, reversible view, unchanged slide number and navigation. They capture screenshots at 1280x720 and 1024x768. The existing animation head `9a14ded` was preserved in #132 rather than advanced without its own completed checks. This candidate is stacked on that head, needs fresh build/browser/package checks and actual screenshot review, and does not change Python or physical robot behavior. No local execution or visual acceptance claimed.


## Controller, power and module harness refinement

The controller now has six distinct color-coded connector packages for battery power, left/right drive motors, LiDAR, suction fan and side brush. Representative driver and power-stage packages, surface-mounted components and illustrative traces accompany the existing MCU. The harness uses shared port and terminal coordinate definitions, with a colored lead and dark companion lead per module. Geometry follows separation; the cutaway omits the disconnected LiDAR harness. This is an explanatory model, not an electrical schematic, validated pinout, actual PCB layout or manufacturing wiring diagram. No voltage, current or motor-control claims are made.

The offline browser regression compares actual world coordinates of the rendered wire centerline endpoints with the six visible connector/terminal positions, checks the power-stage and driver draws, and captures a screenshot. Fresh CI and rendered inspection are required, particularly for wire occlusion and assembly clearances. No local execution or physical acceptance claimed. The candidate builds on the cutaway branch without modifying its in-flight checks or any Python logic.


## Battery cell package and drive modules

Replace the opaque battery block with an illustrative four-cell package, separate enclosure walls, removable lid, cell end caps, terminals and protection-board components. On the existing exploded battery step the lid lifts; on other steps it closes. The cell count and geometry are conceptual, with no claimed series/parallel configuration, capacity, chemistry or BMS circuit design. The existing battery and wire positions are preserved.

Both drive modules now include motor end caps, contact details, reduction housings, axle shafts, mounting screws and helical suspension springs. These are geometric illustrations only, not a validated gear train or suspension mechanism. No changes to the Python dynamics, battery model or sensor measurements. The offline browser test checks actual lid positions, four cell draw submissions, protection-board and bilateral gearbox/axle/spring markers, and saves screenshots. Pixel visibility, assembled clearances and target GPU performance remain unverified. No local execution was performed.

This branch stacks on electronics head `351320f` while its checks run independently. At inspection the animation head `9a14ded` had a successful browser run 48325149751 and successful frontend, Python, Windows launcher and portable workflows. Cutaway `309cb74` had successful frontend, Python and launcher checks; browser still running. Neither this change nor the intervening stacked changes have been accepted as a stable release.


## Shared live and exploded exterior

The previous live detail PR #129 (745f183) passed all five workflow categories. This integrated candidate starts from corrected anatomy head 9a02e65 and incorporates #129's live transform regression while replacing duplicated exterior detail with shared normalized RobotLidTrim and RobotLidar components. Both views now have a centered LiDAR, matching optical band, two panel rings, seven rear vent slots and the same forward control surround. The live group rotates the shared +Z-forward geometry into the existing +X-forward convention, scales by Python radius, and retains Python pose, battery and charging status. The live body also includes simplified roller, caster and two illustrative underside charging contacts. These are visual meshes, not new simulated sensors, contact physics or brush dynamics.

The extended offline regression visits the anatomy and live lab, compares the actual normalized control/vent positions from both rendered groups, checks additional underside draw submissions and retains the actual Python tick-zero/tick-one pose and radius checks and top-view capture. Shared detail is not full CAD identity; main shell, wheels and internal simplification still differ. Fresh combined CI and pixel-level review are required. No local execution, physical fit, photorealism, hardware performance or stable release is claimed.


## Exterior draw-submission budget

The shared lid vents and exploded wheel tread blocks previously used seven individual vent meshes and twelve separate meshes per wheel. They now use one seven-instance vent mesh and one twelve-instance tread mesh per wheel, preserving dimensions, material and local transforms. Instance matrices and bounding spheres are prepared on mount, not every animation frame. The actual center vent position is read from its instance matrix for the existing cross-renderer layout regression. The tests additionally require the rendered instance counts in both live/anatomy views and both exploded wheels.

For these elements, the structural submission count when all are visible changes from 31 meshes to three instanced batches (28 fewer individual submissions in the main render pass); for the live lid alone, seven become one. This is a source-level count, not measured FPS, whole-scene draw calls, GPU time or a performance guarantee. The exact visual appearance, frame timing and lifecycle need verification on a representative device; no local run or physical acceptance claimed. This candidate preserves the separate in-flight #140 checks, starting at its exact head 062f069. No Python changes, new dependency or material/lighting tuning in this isolated optimization.


## Industrial material and studio-lighting pass

Both renderers now use shared standard-material surface parameters for the satin polymer shell, textured bumper, rubber wheels, metallic trim and optical band. The shell's metalness/roughness pair is 0.08/0.36. The anatomy-only studio rig lowers the previous ambient and side fill, retains the rim light, and adds a restrained underside fill to help distinguish the wheels and cleaning mechanism. No external HDRI, additional shadow map, postprocessing pass, new dependency or change to room lighting is introduced. The live robot continues to use its room lighting.

The cross-renderer regression retains the actual Python pose, normalized trim layout and vent-instance checks, and reads the actual submitted shell material in both views. It saves an anatomy screenshot for review. These are illustrative surface settings, not measured commercial material samples. Actual visual contrast, occlusion, GPU cost and projector readability are not yet verified.

At inspection corrected anatomy head 9a02e65 passed frontend, Python, Windows launcher and browser (run 48357809780); no successful exact-head portable check was visible. Dock head a45503a passed four categories with browser still running. Shared exterior and instancing checks remained pending. This isolated finish candidate starts at dd93c9c, preserving those checks. Fresh combined CI and physical acceptance remain required.


## Actual visual review and close-up framing

Reviewed 14 actual anatomy/live robot PNG captures from successful browser run 48359151825 at shared exterior head 062f069 (artifact 16313145328; not the integrated head). This includes both projector sizes, cutaway, board, battery, bin, drive, animation and live top view. The complete stack communicates the broad assembly and the numbered bin/drive labels are present, but the bin close-up occupies too little of the left canvas, the decorative staging ring competes with the small model, and the drive underside is dark. PCB and cell details remain small in the full-stack view; they warrant dedicated close-up inspection after qualification. These are actual pixel-review findings, not new-head acceptance.

The scoped correction changes the inspection camera FOV from 32 to 24 degrees (bin), 37 to 32 degrees (drive) and 27 to 23 degrees (assembled cutaway). It hides the decorative ring in those three modes, preserves the existing exploded overview, and retains the camera orbit, separation, motion controls and simulation logic. Existing label-bounds and assembly-gap checks are preserved; the XGA animation regression also checks projected label bounds. Re-review actual new-head screenshots for readability and occlusion, including underside fill from the integrated material candidate. No local browser execution, measured frame-rate improvement, or physical projector acceptance. The integrated #143 head remains unchanged for its in-flight qualification.


## Dedicated electronics and energy inspection

Address the small PCB and battery details observed in the actual earlier screenshot review. Add reversible focused views to the existing board and battery steps without changing slide count. Board inspection isolates the existing PCB in its normal green finish, shows numbered anchors for the MCU, motor driver, power stage and connector bank, and hides inter-layer cables whose destination modules are not visible. The complete exploded view retains all six harnesses. Battery inspection isolates the four conceptual cells, protection board and terminals, moves the lifted cover 0.95 normalized units backward to expose the cell tops, and identifies four component groups. Closing the view restores the prior cover position and complete stack. The cleaning-animation control remains restricted to bin and drive modes. Both new modes retain orbit, Persian legend and text fallback.

Extend the existing projector-size anatomy regression to check actual focus mode and FOV, PCB draw markers, four cell draw markers, battery cover displacement and restoration, number/label bounds, absence of an inappropriate playback action and unchanged slide numbering. Capture both new focused views. Actual new-head screenshots, clearance/occlusion and browser qualification still required. No local execution, new electrical or battery physics, or manufacturing claims.

At inspection the integrated #143 exact head 2c537fa passed Python, frontend, Windows launcher and portable packaging. Browser qualification was still running. Windows artifact 16314285454 from run 48361386347 is a review-only candidate, not qualified Stable. This follow-up starts from framing head 6d2ea38 and leaves the integrated qualification unchanged.

## Live snapshot status trim

Add a restrained battery fraction arc and forward marker to the live normalized lid, with a matching 2D footprint readout. The battery arc uses the measured percentage, and status is mapped from the current mission phase/local status/running flag, not a second controller or simulated electrical state. Comparison mode uses the controller's existing accent for the outer lid ring and heading marker, while battery color remains independent. Preserve the existing lid, LIDAR, physical radius and pose. No new lights, shadows, or animation clock. Extend actual browser draw and 2D parity tests and status edge-case tests. Visual readability and exact-head execution remain unverified.
