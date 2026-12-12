# Portable launch reliability gate

Owner reported a real failure on the previously supplied PR #31 portable build: extracting and double-clicking CleanMind.exe opens then immediately closes a terminal, with no presentation. Exact cause unknown without user error output. Existing relocated smoke tested --no-browser --port 8013 only; it did not cover ordinary double-click browser launch or a busy default port. Do not equate green CI with physical target acceptance.

P0 delivery changes: guard startup imports and server initialization; persist rotating UTF-8 logs outside the bundle in LOCALAPPDATA/CleanMind/Logs/startup.log; show native Windows error dialog for normal interactive startup failure; fall back automatically to a bound free loopback port when 8000 is unavailable (explicit port remains strict); attempt Windows URL association, then browser fallback; print actual URL and show manual recovery message if browser launch fails. DIAGNOSE.cmd preserves console error text even for bootloader failure and checks extracted layout. No disabling security, no remote server, no runtime dependency installation. No-browser mode is intentional automation/diagnostic mode, not the normal experience.

Relocated package checks retain exact sources and HTTP/WebSocket; add explicit occupied-port nonzero exit/log and default-port automatic fallback health with Python/Node absent from child PATH. Hosted CI cannot prove the desktop browser actually opens on the owner's laptop; physical double-click and offline verification remain mandatory, including path with spaces/non-ASCII, fresh Windows user, default browser, occupied 8000, and a visible recoverable failure. Do not publish a stable release before target-device confirmation. Bootloader-level errors may precede Python logging; diagnostic command remains required.

Technology policy: only robot intelligence/algorithm code must be Python, as owner reaffirmed. Current React/TypeScript/Three.js and local FastAPI remain functional foundations; prioritize maintainable current stable dependencies and genuine desktop startup UX, no speculative migration for novelty. Evaluate a native launcher/windowed shell separately after this recovery fix passes; it must preserve the real Python API/engine, offline assets and no-install distribution. This candidate still uses a visible console during successful sessions; no claim of a native GUI installer yet.

## Localized paths in Windows smoke

The native portable smoke uses an extraction folder with spaces and Persian characters, and isolates the same characters in its simulated local profile. The explicit test still validates exact Python source, HTTP/WebSocket and port-failure diagnostics. The fallback test now omits the log override and requires the normal startup log under the simulated local profile, outside the unpacked application. This is diagnostic-mode automation, not an interactive launch or physical guided application sign-off.

The localized smoke exposed a startup failure when a redirected Windows console used CP1252. Keep the loopback URL readable in that console, escape unsupported screen characters, and preserve the original Unicode path in the UTF-8 log. An unavailable console must not stop the local server. The Windows smoke deliberately selects CP1252 and checks the full path in the log so a UTF-8 runner cannot hide the failure.

## Fonts in a complete extraction

The guided application launcher checks the local font URLs in the built stylesheet before advertising a URL. An absent or empty packaged font, including the Persian Vazirmatn subset, now points to the exact missing file and a complete ZIP extraction. Inlined fonts require no separate file. This is a startup completeness check for the Vite output, not font binary validation or a guarantee of projector readability. The relocated Windows diagnostic smoke intentionally removes the actual Persian subset and restores it after the check.


## Default log directory unavailable

A complete bundle must not exit merely because the default profile log cannot be opened. The launcher writes the same UTF-8 diagnostic record to a fresh folder under the user's temporary directory, prints that actual path with the loopback URL, and never writes a recovery log into the extracted app or working folder. The normal profile log location and explicit `--log-file` behavior are unchanged. If an explicit log path cannot be opened, the launch still fails visibly instead of silently redirecting that request. Keep the actual fallback log before Windows clears temporary files.

The automated cases run against a complete app with the profile path deliberately occupied by a file. The native ZIP smoke also requires the hosted Windows package to serve its actual built presentation and record the recovery in the temporary log. Neither test launches the target laptop's interactive default browser or replaces an offline physical-device verification.

## Provenance of a review package

The portable folder includes `BUILD-PROVENANCE.json`: the Git commit and tree if known, tracked-file cleanliness, the build Python version, and SHA-256 digests of the frontend lockfile, Python dependency declaration, packaged entry point, bundled index, and existing Python build inventory. Source archives with no Git checkout report unknown source identity instead of borrowing the enclosing directory's Git commit. The native CI smoke verifies the record against the actual clean checkout and extracted files before running the application.

This is build evidence, not a signature, a full list of bundled dependencies, or a bit-for-bit reproducibility guarantee. Python runtime dependencies may still resolve to different compatible versions on the next build. Verify the official ZIP checksum independently; the app does not require the record in order to start.
