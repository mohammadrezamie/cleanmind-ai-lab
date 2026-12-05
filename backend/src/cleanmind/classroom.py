"""Serve the built local presentation and Python API on a single loopback port."""

import argparse
from pathlib import Path

import uvicorn
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

from cleanmind.api import app as simulation_api


def create_classroom_app(dist: Path) -> FastAPI:
    """Expose the existing API before the static root; no dev server or CDN."""
    dist = dist.resolve()
    if not (dist / "index.html").is_file() or not (dist / "assets").is_dir():
        raise ValueError(f"Missing built presentation: {dist}. Run preparation first.")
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
