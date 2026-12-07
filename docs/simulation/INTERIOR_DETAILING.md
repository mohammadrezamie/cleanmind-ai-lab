# Interior detailing and classroom readability

Visual review of the merged workspace (#49, actual artifact 15947375927) confirms independent telemetry lane, clear plan and larger focused room. Furniture and flooring still resemble a basic architectural model, and the small side-by-side LiDAR scan wastes the dedicated console height.

This candidate reuses original procedural geometry/materials: metric-repeat wood and tile patterns, a flat traversable Iranian-style apartment rug shared between plan and 3D, more detailed bed pillows, quilt, sofa cushions, cabinet fronts, sink and cooktop. Furniture footprints remain the Python collision rectangles; the decorative rug does not change traction or coverage physics. No downloaded third-party assets and no photorealism claim. The default dock uses a larger scan and two-column numeric readouts, without new controls. Browser assertions cover actual apartment rug render and plan, console bounds across projector resolutions, and existing session integrity. Exact-head tests and after-image review pending.

## Sanitary fixture refinement

The bathroom and WC models now share a dedicated visual-only module. The shower has a framed glass screen, tray and drain; the basin has a visible bowl/drain and faucet; the WC has a shaped pedestal, cistern, flush button and seat. Dimensions derive from the existing Python obstacle rectangles. The collision footprint, world metadata, camera and robot behavior remain unchanged; the bowls are illustrative surfaces, not fluid simulation. The apartment E2E requires actual draw markers for all three fixture types before its screenshot. No downloaded assets. CI and visual review pending.
