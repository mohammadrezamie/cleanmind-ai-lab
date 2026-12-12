# Classroom release runbook

This is a manual procedure, not an automated publishing workflow or a release authorization for an unqualified build. Use only after every area in [CLASSROOM_QUALITY_RELEASE_GATE.md](CLASSROOM_QUALITY_RELEASE_GATE.md) has independently exceeded 90 with complete evidence, no blockers and owner acceptance. Record the signed-off assessment in issue #30. No private narration or classroom images are public assets.

## Prepare the exact candidate

1. Confirm main's exact source commit and successful applicable post-merge workflows. Record the commit SHA, workflow run IDs and owner acceptance evidence. If main moved, explicitly select the qualified commit; do not silently release latest main.
2. Download its Windows portable artifact from the successful native workflow, not an earlier PR or an unverified build. Check the outer GitHub digest, unpack the outer ZIP, verify the supplied inner ZIP checksum and CRC, and independently compare BUILD-PROVENANCE.json and recorded bundle hashes to extracted bytes. Confirm the source commit/tree, architecture and signature status.
3. On the target Windows laptop, extract the complete inner archive and keep _internal beside CleanMind.exe. Disconnect network, cold-launch, verify the offline deck, actual Python simulation and fallback. Complete the receiving-device and motion rehearsal. Keep a second verified package locally.
4. Prepare the inner portable ZIP, its matching checksum file and the exact build provenance JSON as durable assets; include the reviewed English release notes. Do not upload the outer Actions ZIP as the end-user portable file. Make a separate source link to the exact commit.

## Publish from GitHub Releases

Use the repository's authorized GitHub Releases interface. Inspect existing tags and releases first; select a new nonconflicting version consistent with the project's versioning. Create a draft release and set the target to the exact qualified merged commit, not a moving branch. If a tag already exists, confirm it resolves to the same commit; never overwrite another release. Attach the three verified files. Include source revision, core features, educational model limits, offline installation/recovery, signature status and evidence link. Do not mark as Stable or latest while any acceptance item is open.

Before publishing, independently inspect tag target, asset names, checksum, release notes and approval record. After publishing, open the public release page, download its portable ZIP and checksum, verify the downloaded bytes, confirm the source archive resolves to the same revision, and record the permanent links in README and issue #30. If any verification fails, stop and disclose the issue; do not substitute a different build under the same tag. Keep the qualified fallback available.

The connected GitHub tools currently do not expose release creation or asset upload. This runbook is a supported manual route, not a claim that publication can be performed through the current connector. No credentials or external upload services are required.
