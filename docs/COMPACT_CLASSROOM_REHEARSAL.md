# Offline application verification

Use the exact qualified Windows artifact or an extracted source build. Verify the ZIP and supplied checksum; preserve provenance and the previous qualified fallback. Extract the complete package, disconnect the network and launch the executable without development tools. See [portable instructions](../packaging/PORTABLE_README.txt).

## Product checks

- Navigate all numbered reveals, checking the actual first and last pages, internal steps, keyboard navigation, overview and optional study return.
- Verify authentic range measurements, occupancy map, actual source blocks, matched route and controller comparisons, and live lab start/pause/step/reset.
- Exercise 3D and 2D fallback, camera and fullscreen behavior, reduced motion, unavailable Python/response recovery and the actual source retry.
- Inspect actual rendered frames at 1024×768, 1280×720 and 1920×1080; check continuous motion and readability on the target display separately. No clipping, page-level scroll or unexpected network requests.
- Verify native startup, diagnostic behavior, packaged fonts/source, HTTP/WebSocket and port recovery. Record exact source SHA, artifact identity, observed results and unresolved limitations.

## Automated checks

The [offline browser suite](../frontend/e2e-classroom/) and [workflows](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions) test real application behavior and capture evidence. The last qualified baseline is documented in [verification](CLASSROOM_QUALIFICATION.md). Passing CI and stills do not establish continuous motion or physical-device acceptance; use the [release gate](CLASSROOM_QUALITY_RELEASE_GATE.md).
