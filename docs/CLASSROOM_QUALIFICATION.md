# Classroom qualification — #192

This record identifies an automatically qualified, unsigned Windows rehearsal build, not a Stable release. No classroom performance or subjective quality score is asserted.

## Exact identity and downloads

| Item | Evidence |
| --- | --- |
| PR head | [0196c6f](https://github.com/mohammadrezamie/cleanmind-ai-lab/commit/0196c6f90cd2d8db62245f54b8d5e36bd86ba43a) |
| CI checkout | `21ab6404df0737815d7c27c62b3545f286c98207` |
| Merged baseline | [d779880](https://github.com/mohammadrezamie/cleanmind-ai-lab/commit/d779880cc82f96d1aea81e0886299c8f20e9bc14); comparison against PR head shows zero changed files |
| Windows package | [16568891544](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/48873153872/artifacts/16568891544); expires 2026-12-25 20:53 UTC |
| Previous qualified fallback | [16564616360](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/48863978373/artifacts/16564616360); expires 2026-12-25 20:01 UTC |
| Real rendered evidence | [16570616397](https://github.com/mohammadrezamie/cleanmind-ai-lab/actions/runs/48873153606/artifacts/16570616397); expires 2026-12-18 21:14 UTC |
| Public source | [Exact merged source archive](https://github.com/mohammadrezamie/cleanmind-ai-lab/archive/d779880cc82f96d1aea81e0886299c8f20e9bc14.zip) |

Artifact downloads require GitHub sign-in. Download both packages and visual evidence while available; the source archive is not a standalone executable.

The outer Windows artifact SHA-256 is `46f76779d8f424c433db81b89550ed0c7dc719823301f1295001bd47065abbc2`. The inner portable ZIP SHA-256 is `51979ddd1d7d18125dda04ba804453f1d8aa988d36cc82810219136628bd32f5`. Do not interchange these checksums. The visual archive SHA-256 is `13a572b3804e7cb6af96cdb498e69a6f1d1971908fb64ef52d4e16fa051c5562`.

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
| Delivery | Unsigned package, automated native checks passed | Target-laptop cold launch, local fallback, actual screen sharing and elapsed-time check |

Keep the known-good package available. Do not equate any test count with a 98/100 visual score. No unrelated runtime changes during classroom freeze; technical rehearsal details are in [COMPACT_CLASSROOM_REHEARSAL.md](COMPACT_CLASSROOM_REHEARSAL.md).
