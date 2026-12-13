# Development build qualification — #192

This historical record identifies an automatically qualified, unsigned Windows development build, not the current stable release. For current downloads and verification use [v1.0.1](https://github.com/mohammadrezamie/cleanmind-ai-lab/releases/tag/v1.0.1). No target-device performance or subjective quality score is asserted.

## Exact identity and downloads

| Item | Evidence |
| --- | --- |
| PR head | [0196c6f](https://github.com/mohammadrezamie/cleanmind-ai-lab/commit/0196c6f90cd2d8db62245f54b8d5e36bd86ba43a) |
| CI checkout | `21ab6404df0737815d7c27c62b3545f286c98207` |
| Merged baseline | [d779880](https://github.com/mohammadrezamie/cleanmind-ai-lab/commit/d779880cc82f96d1aea81e0886299c8f20e9bc14); comparison against PR head shows zero changed files |
| Main Windows package (historical) | [16570112053](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/48877367480/artifacts/16570112053); expires 2026-12-25 21:17 UTC |
| Qualified PR Windows package | [16568891544](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/48873153872/artifacts/16568891544); expires 2026-12-25 20:53 UTC |
| Previous qualified fallback | [16564616360](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/48863978373/artifacts/16564616360); expires 2026-12-25 20:01 UTC |
| Real rendered evidence | [16570616397](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/48873153606/artifacts/16570616397); expires 2026-12-18 21:14 UTC |
| Public source | [Exact merged source archive](https://github.com/mohammadrezamie/cleanmind-ai-lab/archive/d779880cc82f96d1aea81e0886299c8f20e9bc14.zip) |

Artifact downloads require GitHub sign-in. These historical artifacts may expire; the source archive is not a standalone executable.

For the PR package, the outer Windows artifact SHA-256 is `46f76779d8f424c433db81b89550ed0c7dc719823301f1295001bd47065abbc2`. The inner portable ZIP SHA-256 is `51979ddd1d7d18125dda04ba804453f1d8aa988d36cc82810219136628bd32f5`. Do not interchange these checksums. The visual archive SHA-256 is `13a572b3804e7cb6af96cdb498e69a6f1d1971908fb64ef52d4e16fa051c5562`.

## Main requalification and exact main artifact

All five post-merge workflows passed on `d779880cc82f96d1aea81e0886299c8f20e9bc14`; the browser log confirms that checkout, 78 development and 98 offline tests. [Main browser run](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/48877367497), [main native package run](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/48877367480). A separate [main visual artifact](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/48877367497/artifacts/16570109621) expires 2026-12-18 21:36 UTC; the prior contact-sheet review refers to the PR visual artifact, not this new one.

The independently downloaded preferred main package has outer SHA-256 `70550ba9d401cf8d6c03ec9766795641d7472ffde185eec01ad776bf509bf500` and inner ZIP SHA-256 `d542930c18c83700b20caaefeeac3d3b383ebc3538515502d6a8034b1cb0ba0d`, matching the GitHub outer digest and the included inner checksum respectively. All 431 archive entries pass CRC; all three recorded bundle hashes match; provenance identifies clean source commit `d779880cc82f96d1aea81e0886299c8f20e9bc14`, tree `ae9ae1e983596035c0d6f419af2f851654fdc566`. The executable is unsigned AMD64. The main and PR archives have the same 352 file paths, with 348 byte-identical files; BUILD-PROVENANCE.json, CleanMind.exe, base_library.zip and the websockets RECORD differ. This is independent byte inspection, not proof of bit-for-bit reproducible builds or a second local Windows execution.

## Independent and automated evidence

- Five PR workflows passed: 199 Python tests (one warning), Ruff/compile/smoke, frontend, Windows launcher and portable, 78 development browser and 98 offline browser tests.
- Hosted relocated Windows launch, exact sources, HTTP/WebSocket and damaged frontend checks passed. Independent extracted archive inspection matched both archive hashes, the inner CRC and three bundle file hashes in build provenance, and confirmed an AMD64 unsigned executable. This was not a second native Windows launch.
- Five viewport manifests contain 230 consecutive reveal records (46 per configuration). All recorded zero page errors, external HTTP egress, stage overflow and page scrolling. Two configurations capture all 46 numbered frames: 1280x720 WebGL and 1024x768 forced 2D.
- Independent contact-sheet review covered all 92 numbered images, plus the full-size Mapping reveal. The complete visual artifact contains 250 PNGs and five manifests. This does not measure continuous motion, FPS or receiving-device readability.

Evidence: [browser workflow](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/48873153606), [native portable workflow](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/48873153872), [independent audit](https://github.com/mohammadrezamie/cleanmind-ai-lab/issues/30#issuecomment-7635314545).

## Remaining acceptance

| Area | Observed status | Required acceptance evidence |
| --- | --- | --- |
| Projected composition | RTL narrative/LTR formulas and no recorded overflow | Actual receiver-side readability at shared-window resolution |
| Scientific content | Known-pose mapping distinguished from conceptual localization and SLAM; genuine Python source and measured experiments | Owner review of teaching clarity |
| Commercial examples | Generic educational models, not distinct commercial product images | Licensed and accurately attributed product-specific imagery if a later visual redesign is approved |
| History and future | Some sparse slides in static review | Improve informational hierarchy in a separate qualified visual candidate if needed |
| Telemetry and references | No fit failure, but dense labels may be small on a receiver | Readability check on a second device |
| Household | Geometry and procedural animation regressions passed; static frames reviewed | Continuous human/pet motion and collision plausibility review; no claim of physical dynamics |
| Delivery | Unsigned package, automated native checks passed | Target-laptop cold launch, local fallback, actual screen sharing |

Keep the known-good package available. Do not equate any test count with a 98/100 visual score. Avoid unrelated changes during release qualification; offline verification details are in [COMPACT_CLASSROOM_REHEARSAL.md](COMPACT_CLASSROOM_REHEARSAL.md).
