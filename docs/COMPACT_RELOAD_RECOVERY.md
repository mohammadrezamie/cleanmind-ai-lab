# Recover a compact presentation after a browser reload

When the local server is available again, reload the **same compact-deck tab**. The browser restores its last committed compact slide and reveal on the same origin and port. The page URL stays clean. New tabs, fresh visits and detailed study still open normally; return-to-compact links and the existing opening button keep their original behavior. If the deck structure changed or the browser blocked storage, use the slide overview to return manually.

Only the slide position is retained in session storage. The live Python session, robot pose, clock, camera, recorded results and fullscreen are **not** restored. If the restored slide is the final lab, wait for a **new paused Python session**, then repeat the demonstration. This works without internet and without new dependencies. It does not recover a closed tab or a portable process that restarts on a different port.

Browser coverage exercises actual reload on forced 2D and the live WebGL deck, validates no session reuse or external traffic, and checks corrupted coordinates/bounds, different deck structure, storage denial, tab separation and the existing study-return controls. Guided application device and display verification remain separate.
