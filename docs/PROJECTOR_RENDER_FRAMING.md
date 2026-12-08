# Projector rendering and actual visual review

Review of actual PR #41 browser artifact 15934275365 (head 49dfbea8): opening, exploded view, sensor atlas, route tournament, A* source/math and live Iranian home screenshots were visually inspected. The 1280x720 live home render occupies too little of its allocated panel and is offset toward its upper left; the opening/exploded models also appear small. The dark palette, RTL content and LTR code are retained. The candidate fixes a plausible double-scaling cause: the guided deck is a 1920x1080 logical surface transformed to fit the physical viewport, while R3F Canvas normally measures transformed DOM bounds. Use offsetSize:true so canvas measurement is in logical CSS pixels. This is a hypothesis pending exact-head render evidence; do not claim causality before comparison. Tighten the assembled hero field of view while preserving the previous wider FOV for exploded states. Expand orbit distance range for larger homes. No change to robot algorithms, footprint or world physics. Added checks at 720p, 1440x900 and 1080p for full canvas dimensions, actual drawn meshes and slide fit. Actual before/after screenshots still required before acceptance. The apartment PR #42 remains independently tracked and needs reconciliation after squash merge; preserve its geometry and tests. Physical projector/laptop rehearsal remains open.


## Polygon-aware room framing candidate

The prior fit used all eight bounding-box corners including nonexistent exterior corners. For nonrectangular homes this can waste space. The new isolated FitRoomCamera uses actual floor outline vertices with a conservative 0.14 m horizontal wall margin and vertical envelope -0.18 to 1.55 m, and a 1.08 projection reserve. The orbit target, direction, FOV, user camera controls, sensor POV and Python physics are unchanged. Refit depends on a stable serialized outline and viewport, not simulation ticks. The apartment E2E checks the actual outline vertex count and projected envelope bounds from the fit camera. This is projection evidence, not proof of an improved screenshot; visual and CI verification remain pending.

## Visual review of technical evidence candidate (PR #62)

Actual successful PR-head browser artifact [15953783334](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/47571663687/artifacts/15953783334), head `646b93a6`, contains 61 PNG screenshots from browser and offline production runs. Inspected opening, exploded anatomy, paired A* math/source, apartment, focused apartment and virtual robot POV. The RTL text / left visual composition and source line label are present in the actual render. The apartment remains a stylized architectural model; the room occupies only part of the allocated canvas, and the final-lab algorithm dropdown visibly clips the leading part of its English label. A small scoped follow-up expands the algorithm selector, isolates LTR direction and stretches the room panel to the available grid height. The browser test checks text width against all option labels with native indicator allowance and panel height against its grid. This does not claim improved camera framing or furniture quality. Pending independent anatomy, lighting and sanitary geometry candidates were not represented in this artifact. Inspect their own evidence after CI. Physical offline classroom acceptance remains open.

### Map and fixed room orientation

The 2D room plan and inferred occupancy maps share Python's screen-space floor
axes: increasing x (column) is to the right; increasing y (row) is down. The
fixed 3D Top camera uses the same floor orientation. This keeps the robot,
routes, targets and explored cells on the matching side when the presenter
switches to the plan. Perspective orbit views remain freely rotatable; an
orbit is not an orientation reference. This display convention does not
change Python simulation coordinates, pose, collision sensing or planning.

## Guided final-lab telemetry

The full deck scales from a 1920 × 1080 layout; a logical 14 px sensor label appeared at roughly 7.5 rendered CSS pixels on a 1024 × 768 browser viewport. The dedicated console now uses larger labels and aligned values without widening the telemetry column or changing the room, sensor data, or camera controls. The focused browser gate measures fitted text and checks the full console and room canvas at 720p and XGA against a live Python step. A physical classroom projector and audience-distance rehearsal are still required.
