# Version-matched bundled notices

The Windows rehearsal ZIP from source `eadcfe1` contains React Three Fiber 9.8.2,
as identified by the renderer name and version in its shipped JavaScript.
The installed npm distribution does not include a license file, so a collector
that only copies installed notices leaves this dependency uncredited.

The bundled fallback is the upstream
[React Three Fiber 9.8.2 license](https://github.com/pmndrs/react-three-fiber/blob/d74622ea8ed717f7212d7e19d65ff3e325508389/LICENSE).
Its SHA-256 with upstream line endings is
`9c35b5de7b7493a707fffe4eb23bd2f7f449153c1911f7c6eefb4e591fd5349a`.
The portable build retains the installed copy if supplied. Otherwise it copies
the vetted text for the exact integrated version. An upgrade without an
installed license requires a new reviewed fallback.

This is scoped provenance for one runtime dependency, not a complete license
audit or a reproducible-build claim for the other dependencies.
