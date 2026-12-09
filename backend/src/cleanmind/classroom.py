"""Serve the built local presentation and Python API on a single loopback port."""

import argparse
import re
from html.parser import HTMLParser
from pathlib import Path

import uvicorn
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

from cleanmind.api import app as simulation_api

_RECOVERY = "Run preparation again. Extract the entire ZIP to a new folder if using the portable build."
_ASSET_REFERENCE = re.compile(r"/?assets/(?:[A-Za-z0-9._-]+/)*[A-Za-z0-9._-]+")
_CSS_COMMENT = re.compile(r"/\*.*?\*/", re.DOTALL)
_FONT_FACE = re.compile(r"@font-face\s*\{([^{}]*)\}", re.IGNORECASE)
_CSS_URL = re.compile(r"""url\(\s*(?:"([^"]*)"|'([^']*)'|([^\s)'"]+))\s*\)""", re.IGNORECASE)


class _EntryAssets(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.references: list[tuple[str, str]] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        fields = dict(attrs)
        if tag == "script" and (fields.get("type") or "").lower() == "module":
            self.references.append(("module entry", fields.get("src") or ""))
        if tag == "link":
            relation = (fields.get("rel") or "").lower().split()
            if "stylesheet" in relation or "modulepreload" in relation:
                kind = "stylesheet" if "stylesheet" in relation else "linked asset"
                self.references.append((kind, fields.get("href") or ""))


def _require_packaged_asset(dist: Path, kind: str, reference: str) -> Path:
    parts = reference.removeprefix("/").split("/")
    if not _ASSET_REFERENCE.fullmatch(reference) or any(p in {".", ".."} for p in parts):
        raise ValueError(f"The presentation {kind} is not a packaged local asset. {_RECOVERY}")
    asset = dist.joinpath(*parts)
    if not asset.is_file() or asset.stat().st_size == 0:
        raise ValueError(f"Presentation asset missing or empty: {reference}. {_RECOVERY}")
    return asset


def _require_stylesheet_fonts(dist: Path, stylesheet: Path) -> None:
    """Check font URL tokens in the built Vite stylesheet, not arbitrary CSS."""
    try:
        css = _CSS_COMMENT.sub("", stylesheet.read_text(encoding="utf-8"))
    except (OSError, UnicodeError) as error:
        raise ValueError(f"Cannot read the built presentation stylesheet. {_RECOVERY}") from error
    parent = stylesheet.relative_to(dist).parent.as_posix()
    for face in _FONT_FACE.finditer(css):
        for url in _CSS_URL.finditer(face.group(1)):
            reference = next(token for token in url.groups() if token is not None)
            if reference.lower().startswith("data:"):
                continue  # This is contained in the stylesheet itself.
            if not reference.startswith("/"):
                reference = f"/{parent}/{reference.removeprefix('./')}"
            _require_packaged_asset(dist, "stylesheet font", reference)


def _require_entry_assets(dist: Path) -> None:
    index = dist / "index.html"
    if not index.is_file() or not (dist / "assets").is_dir():
        raise ValueError(f"Missing built presentation: {dist}. {_RECOVERY}")

    parser = _EntryAssets()
    try:
        parser.feed(index.read_text(encoding="utf-8"))
        parser.close()
    except (OSError, UnicodeError) as error:
        raise ValueError(f"Cannot read the built presentation index. {_RECOVERY}") from error
    if not any(kind == "module entry" for kind, _ in parser.references):
        raise ValueError(f"Missing built presentation module entry. {_RECOVERY}")

    for kind, reference in parser.references:
        asset = _require_packaged_asset(dist, kind, reference)
        if kind == "stylesheet":
            _require_stylesheet_fonts(dist, asset)


def create_classroom_app(dist: Path) -> FastAPI:
    """Expose the API and a complete local presentation without a CDN."""
    dist = dist.resolve()
    _require_entry_assets(dist)
    app = FastAPI(
        title="CleanMind classroom",
        docs_url=None,
        redoc_url=None,
        openapi_url=None,
    )
    app.include_router(simulation_api.router, include_in_schema=False)
    app.mount("/", StaticFiles(directory=dist, html=True), name="presentation")
    return app


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dist", required=True, type=Path)
    parser.add_argument("--port", type=int, default=8000)
    args = parser.parse_args()
    uvicorn.run(create_classroom_app(args.dist), host="127.0.0.1", port=args.port)


if __name__ == "__main__":
    main()
