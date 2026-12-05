---
name: cleanmind-immersive-3d
description: Build and verify immersive robot visualization, materials, lighting, cameras, overlays, pointer interaction, and low-GPU fallbacks.
---

# Immersive 3D

Use the bundled threejs-animation, threejs-performance, threejs-shaders and threejs-testing skills as needed. Check installed renderer and dependency versions before choosing APIs.

- Preserve one Python source of truth for pose, obstacle geometry, sensing, coverage and planning. Frontend interpolation may smooth presentation but must not generate autonomous decisions or fictitious measurements.
- Design an intelligible furnished room and recognizable robot. Use a consistent coordinate transform for 2D and 3D. Distinguish actual trajectories, planned routes, rejected predictions, unknown space and simulator guard interventions.
- Build the interactive core before adding particles, bloom or cinematic effects. Establish physically plausible lighting, material color spaces, controlled shadows and camera framing; keep meaningful overlays readable.
- Support orbit/zoom, top-down and explanatory camera views, keyboard/touch alternatives and reset. Picking must respect the actual canvas viewport, stable IDs and drag versus click semantics.
- Choose one coherent postprocessing pipeline and apply display conversion once. Budget draw calls, pixel ratio, shadows and render targets; use instancing or batching for large map overlays when measurement justifies it.
- Dispose scene-owned resources without destroying shared assets; handle context loss, resizing, backgrounding and reduced-motion preferences. Provide a usable 2D or text fallback if WebGL is unavailable.
- Capture deterministic screenshots and actual live movement at known simulation ticks; test interaction, repeated resets, navigation, fallback and paused states. Compare frame times on available hardware; software-rendered CI is not evidence of physical GPU performance.
