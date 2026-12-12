# Classroom quality and GitHub release gate

Owner decision, 2026-12-12: the immediate target is **above 90/100 in every individual quality area**, not an average and not an unsupported score. Publish the completed presentation as a GitHub Release only after the gate below. This supersedes the earlier immediate 98-point target; it does not relax scientific honesty, offline operation, or regression checks.

## Evidence-based assessment

For each area below, independently assess accuracy, completeness, clarity, consistency and observed operation (20 points each). Use the same anchored scale for each criterion: 20 = fully demonstrated against the criterion; 15 = demonstrated with a documented minor shortcoming; 10 = materially incomplete; 5 = major defect; 0 = demonstrated failure or absent required feature. Unknown or inaccessible evidence is **unassessed**, not zero, not a pass and not a guessed score. Record the criterion, exact source revision, observation/test or image, reviewer and remaining defect. Do not compute a total for an area with an unassessed criterion. Subjective clarity and motion need actual review; CI is evidence for behavior, not a visual rating. Each complete area must exceed 90 independently. Any blocking defect overrides the numerical result.

| Area | Evidence required to assess |
| --- | --- |
| Scientific accuracy | Trace each projected algorithm, relation, coefficient and claimed result to exact Python source, tests or cited research; clearly distinguish implemented, conceptual and commercial claims; no fabricated result or unsupported generalization. |
| Content balance and narrative | Review all 54 actual reveals in order against the canonical topic inventory; explicit problem, history, technical explanation, future, digital transformation, team contribution and conclusion; no unnecessary repetition or isolated unexplained term; timed run of 25–30 minutes. |
| Industry/history and sources | Check dates and manufacturer claims against cited evidence; accurate model identification or explicit conceptual labeling; useful distinct visual explanation; readable complete references and legally redistributed media only. |
| Mathematics and code teaching | Explain inputs, output and relation for each primary algorithm; units, limits and examples match actual code; LTR readable expressions, authentic code and coherent line/block explanation; full detail available in study. |
| Slide design and readability | Inspect actual rendered frames for all reveals at supported sizes including 1024x768 and 1280x720; no clipping or scrolling; appropriate hierarchy, contrast, RTL text and LTR code; check shared-screen receiver legibility. |
| Robot and home visual fidelity | Verify anatomy, furniture, room plan, useful camera framing, visual consistency and credible visual representation; review actual WebGL and fallback, not just CSS or test counts. |
| Motion and household life | Watch continuous normal-speed playback, robot, residents and pet across representative activity cycles; inspect supports, transitions, penetrations, camera movement, reduced motion and responsive controls. Static screenshots alone cannot qualify this area. |
| Real simulation and measurements | Exact Python tests, real sensor/code/telemetry, fair route and coverage comparisons, failure/return/recovery scenarios, meaningful bounded demo, no fake autonomy or safety claim. |
| Delivery and classroom operation | Exact candidate passes all applicable CI; verified Windows archive and native launch, target-machine offline cold start, screen-sharing rehearsal, recovery/fallback, reference/closing navigation and no secret or private presenter script. |

For a release decision record each area's five criterion values, supporting evidence and independent total, or mark unassessed. Do not silently downgrade an area or remove a requirement to make the gate pass. A documented limitation of the educational model is not a defect if the lesson and scope are accurate; missing evidence of a required feature is not acceptance.

## Blocking conditions

Any incorrect scientific claim, broken essential demo, clipped/unreadable content, falsely presented commercial or learned-model behavior, lost data/session, missing provenance, unlicensed media, unresolved regression, missing physical rehearsal, or unassessed required area blocks release irrespective of a numeric score. Keep the existing qualified main package available until a replacement is qualified. Consolidate changes before one applicable exact-head gate; do not run competing heavyweight qualification jobs.

## GitHub Release delivery

After the quality gate is satisfied, use the exact qualified merged commit, confirm the repository's existing tags/releases and select a nonconflicting version consistent with the project's versioning. Publish a GitHub Release with durable downloadable Windows x64 portable ZIP, matching SHA-256 checksum, build provenance, and concise English release notes (features, limitations, unsigned status if applicable, offline launch and recovery instructions, source revision). Provide the exact source archive link; preserve existing qualified fallbacks. Verify asset contents, tag target and public download links after publishing. Do not substitute an expiring Actions artifact for a Release asset. Keep the private three-presenter narration out of all public release assets and documentation.

Current connector exposes source/PR/workflow-artifact operations but no release creation or asset-upload action. Before publication, use an authorized release mechanism (GitHub's release UI or an explicitly reviewed workflow with minimum contents-write permission and an exact qualified commit guard); do not claim a release exists until verified. No release is authorized on an unqualified candidate merely because the owner requested eventual delivery.

Current state: #192 main is qualified by automated tests and independent archive inspection, not by all the above quality areas. #193 narrative candidate passed four workflows but two development browser assertions failed against intentionally revised text; offline stage was skipped. The repair and held technical-teaching follow-up are consolidated for fresh qualification. Actual continuous motion, physical Windows rehearsal and receiver-side visual acceptance are unassessed; no score is assigned here.
