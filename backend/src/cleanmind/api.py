"""Local HTTP and WebSocket adapter for the Python simulation engine."""

from __future__ import annotations

import inspect
import textwrap
from asyncio import create_task, gather, wait
from dataclasses import replace
from typing import Literal
from uuid import uuid4
from weakref import WeakKeyDictionary

from fastapi import FastAPI, HTTPException, Response, WebSocket, WebSocketDisconnect
from pydantic import BaseModel, Field, field_validator

from cleanmind import battery as battery_model
from cleanmind.benchmark import run_benchmark
from cleanmind.coverage import choose_coverage_target
from cleanmind.dwa import dynamic_window
from cleanmind.hybrid import supervise_waypoint
from cleanmind.mapping import OccupancyGrid
from cleanmind.models import Pose
from cleanmind.planning import astar, dijkstra
from cleanmind.route_benchmark import RouteScenario, run_route_comparison
from cleanmind.sensors import RangeSensor
from cleanmind.simulation import SimulationEngine, create_baseline_config

app = FastAPI(
    title="CleanMind AI Lab API",
    description="Local API for the Python-driven robotic vacuum simulation.",
    version="0.2.0",
)

SESSIONS: dict[str, SimulationEngine] = {}
SEQUENCES: dict[str, int] = {}
ACTIVE_STREAMS: set[str] = set()
SIMULATION_STEP_S = 0.1
PlaybackRate = Literal[0.5, 1, 2]
# Lifetimes follow the engine even when an idle-session policy reaps its ID.
PLAYBACK_RATES: WeakKeyDictionary[SimulationEngine, PlaybackRate] = WeakKeyDictionary()


class PlaybackRequest(BaseModel):
    rate: PlaybackRate

    @field_validator("rate", mode="before")
    @classmethod
    def require_numeric_rate(cls, value: object) -> object:
        if type(value) not in (int, float):
            raise ValueError("Playback rate must be a supported number")
        return value


def ordered_snapshot(session_id: str, snapshot: dict) -> dict:
    """Stamp each transport snapshot in generation order, including across reset."""
    sequence = SEQUENCES.get(session_id, 0) + 1
    SEQUENCES[session_id] = sequence
    return {**snapshot, "sequence": sequence}


class CreateSessionRequest(BaseModel):
    """Create a deterministic simulation session."""

    seed: int = 7
    beam_count: int = Field(default=24, ge=24, le=180)
    initial_battery_percent: float = Field(default=100.0, ge=0.0, le=100.0)
    moving_cart: bool = False
    room_layout: Literal["baseline", "iranian-home", "apartment", "iranian-apartment"] = "baseline"
    start_pose: Literal["battery-lesson"] | None = None


class BenchmarkRequest(BaseModel):
    seed: int = 7
    duration_s: int = Field(default=20, ge=1, le=30)
    moving_cart: bool = False
    initial_battery_percent: float = Field(default=100.0, ge=0.0, le=100.0)


@app.post("/api/benchmark")
def benchmark(request: BenchmarkRequest) -> dict:
    """Run a bounded, isolated comparison outside the live session event loop."""
    return run_benchmark(
        request.seed, request.duration_s, request.moving_cart,
        request.initial_battery_percent,
    )


class RouteComparisonRequest(BaseModel):
    scenario: RouteScenario = "furnished"


@app.post("/api/route-comparison")
def route_comparison(request: RouteComparisonRequest) -> dict:
    """Compare searches on the same bounded graph without allocating a session."""
    return run_route_comparison(request.scenario)


class PerceptionRequest(BaseModel):
    seed: int = 7
    beam_count: int = Field(default=180, ge=24, le=180)
    noise_std_m: float = Field(default=0.0, ge=0.0, le=0.1)
    steps: int = Field(default=0, ge=0, le=30)


@app.post("/api/perception")
def perception(request: PerceptionRequest) -> dict:
    """Replay a bounded seeded experiment without allocating a live session."""
    base = create_baseline_config()
    config = replace(base, sensor=replace(
        base.sensor, beam_count=request.beam_count, noise_std_m=request.noise_std_m,
    ))
    engine = SimulationEngine(config, seed=request.seed)
    snapshot = engine.snapshot()
    if request.steps:
        engine.start()
        for _ in range(request.steps):
            snapshot = engine.step(0.1)
        engine.pause()
        snapshot = engine.snapshot()
    return {
        "seed": request.seed, "beam_count": request.beam_count,
        "noise_std_m": request.noise_std_m, "max_range_m": config.sensor.max_range_m,
        "snapshot": {**snapshot, "sequence": request.steps},
    }


class CommandRequest(BaseModel):
    """A supported command sent to one simulation session."""

    command: Literal[
        "start", "resume", "pause", "reset", "single_step", "navigate", "navigate_auto", "baseline",
        "coverage", "dwa", "moving_room", "static_room", "battery_mission", "integrated_mission"
    ]
    target: tuple[int, int] | None = None
    seed: int | None = None
    dt_s: float = Field(default=0.1, gt=0.0, le=0.25)


def get_engine(session_id: str) -> SimulationEngine:
    """Return a session engine or raise a consistent API 404."""

    engine = SESSIONS.get(session_id)
    if engine is None:
        raise HTTPException(status_code=404, detail="Simulation session not found")
    return engine


@app.get("/api/health")
def health() -> dict[str, str]:
    """Report local API readiness."""

    return {"status": "ok", "service": "cleanmind-ai-lab", "version": "0.2.0"}


@app.get("/api/scenarios")
def scenarios() -> list[dict[str, str]]:
    """List scenarios currently available in the simulation."""

    return [
        {
            "id": "baseline-room",
            "title": "Baseline furnished room",
            "description": "A compact room with a sofa, table, chair, and charging dock.",
        },
        {
            "id": "moving-room",
            "title": "Moving cart challenge",
            "description": "The same room with a deterministic moving cart and explicit yield guard.",
        }
    ]


@app.get("/api/algorithms")
def algorithms() -> list[dict[str, str]]:
    """List implemented behaviours without overstating their maturity."""

    return [
        {
            "id": "integrated-mission",
            "title": "Integrated mission supervisor",
            "category": "Global/local coordination",
            "status": "implemented",
            "description": "Known-space waypoint tracking with bounded DWA recovery and battery control.",
        },
        {
            "id": "battery-mission",
            "title": "Battery-aware mission",
            "category": "Mission management",
            "status": "implemented",
            "description": "Threshold-based return, estimated reserve, simulated charge and resume.",
        },
        {
            "id": "dwa",
            "title": "Dynamic Window Approach",
            "category": "Local planning",
            "status": "implemented",
            "description": "Samples reachable velocity pairs and scores sensor-based rollouts.",
        },
        {
            "id": "systematic-coverage",
            "title": "Systematic coverage",
            "category": "Coverage planning",
            "status": "implemented",
            "description": "Serpentine scheduling of currently reachable inferred free cells.",
        },
        {
            "id": "astar",
            "title": "A* navigation",
            "category": "Global planning",
            "status": "implemented",
            "description": "Cardinal A* route with Python waypoint tracking and map-change replanning.",
        },
        {
            "id": "occupancy-grid",
            "title": "Occupancy-grid mapping",
            "category": "Mapping",
            "status": "implemented",
            "description": "Sensor-only log-odds mapping with known pose and room bounds.",
        },
        {
            "id": "baseline-reactive-avoidance",
            "title": "Reactive range-based baseline",
            "category": "Baseline behaviour",
            "status": "implemented",
            "description": (
                "A small forward-or-turn behaviour used to validate sensor-driven "
                "simulation. It is not the final coverage planner."
            ),
        }
    ]


@app.get("/api/algorithms/{algorithm_id}/source")
def algorithm_source(algorithm_id: str) -> dict[str, object]:
    """Return the exact Python method used by the active baseline controller."""

    sources = {
        "range-sensor": (
            RangeSensor.scan, "backend/src/cleanmind/sensors.py",
            "Casts evenly spaced rays and adds optional seeded measurement noise.",
        ),
        "integrated-mission": (
            supervise_waypoint, "backend/src/cleanmind/hybrid.py",
            "Supervises global waypoints using scan clearance and bounded DWA recovery.",
        ),
        "battery-mission": (
            battery_model, "backend/src/cleanmind/battery.py",
            "Shows consumption, return reserve, charging, and the decision to clean, return, or stop.",
        ),
        "dwa": (
            dynamic_window,
            "backend/src/cleanmind/dwa.py",
            "Samples acceleration-limited velocities, rejects unsafe rollouts, and scores them.",
        ),
        "systematic-coverage": (
            choose_coverage_target,
            "backend/src/cleanmind/coverage.py",
            "Flood-fill finds reachable cells; alternating rows select an unswept target.",
        ),
        "dijkstra": (
            dijkstra, "backend/src/cleanmind/planning.py",
            "Runs the identical grid search with a zero heuristic.",
        ),
        "astar": (
            astar,
            "backend/src/cleanmind/planning.py",
            "A* searches known free cells with footprint clearance. Unknown space is excluded.",
        ),
        "baseline-reactive-avoidance": (
            SimulationEngine._baseline_command,
            "backend/src/cleanmind/simulation.py",
            "Reads range-sensor sectors and selects a forward command or a turn.",
        ),
        "occupancy-grid": (
            OccupancyGrid.update_scan,
            "backend/src/cleanmind/mapping.py",
            (
                "Fuses free ray cells and occupied endpoints using bounded log odds. "
                "Known pose and rectangular map bounds are supplied; furniture geometry is not."
            ),
        ),
    }
    entry = sources.get(algorithm_id)
    if entry is None:
        raise HTTPException(status_code=404, detail="Algorithm source not found")
    method, path, explanation = entry
    source_lines, line_start = inspect.getsourcelines(method)
    # inspect uses zero for a whole module; viewer line numbers are one-based.
    line_start = max(1, line_start)
    return {
        "id": algorithm_id,
        "language": "python",
        "path": path,
        "line_start": line_start,
        "line_end": line_start + len(source_lines) - 1,
        "code": textwrap.dedent("".join(source_lines)),
        "explanation": explanation,
    }


@app.post("/api/sessions", status_code=201)
async def create_session(request: CreateSessionRequest) -> dict[str, object]:
    """Create a fresh Python simulation session."""

    session_id = str(uuid4())
    if request.start_pose == "battery-lesson" and (request.room_layout != "baseline" or request.moving_cart):
        raise HTTPException(status_code=422, detail="Battery lesson start requires the static baseline room")
    config = create_baseline_config(request.room_layout)
    if request.start_pose == "battery-lesson":
        # The lesson uses a verified reachable interior pose, not a docked robot.
        config = replace(config, initial_pose=Pose(2.1, 1.9, 0.0))
    config = replace(
        config, sensor=replace(config.sensor, beam_count=request.beam_count),
        initial_battery_percent=request.initial_battery_percent, moving_cart=request.moving_cart,
    )
    engine = SimulationEngine(config=config, seed=request.seed)
    SESSIONS[session_id] = engine
    return {"session_id": session_id, "snapshot": ordered_snapshot(session_id, engine.snapshot())}


@app.delete("/api/sessions/{session_id}", status_code=204)
async def dispose_session(session_id: str) -> Response:
    """Idempotently release a client-owned simulation and its sequence state."""
    engine = SESSIONS.pop(session_id, None)
    if engine is not None:
        engine.pause()
    SEQUENCES.pop(session_id, None)
    # The streaming coroutine releases its own active marker in finally.
    return Response(status_code=204)


@app.get("/api/sessions/{session_id}")
async def session_snapshot(session_id: str) -> dict[str, object]:
    """Return the latest state of a simulation session."""

    return ordered_snapshot(session_id, get_engine(session_id).snapshot())


@app.post("/api/sessions/{session_id}/commands")
async def session_command(session_id: str, request: CommandRequest) -> dict[str, object]:
    """Apply a command directly to the Python simulation engine."""

    engine = get_engine(session_id)
    try:
        snapshot = engine.apply_command(
            request.command,
            seed=request.seed,
            dt_s=request.dt_s,
            target=request.target,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return ordered_snapshot(session_id, snapshot)


@app.get("/api/sessions/{session_id}/playback")
async def read_playback(session_id: str) -> dict[str, PlaybackRate]:
    engine = get_engine(session_id)
    return {"rate": PLAYBACK_RATES.get(engine, 1)}


@app.put("/api/sessions/{session_id}/playback")
async def change_playback(session_id: str, request: PlaybackRequest) -> dict[str, PlaybackRate]:
    engine = get_engine(session_id)
    PLAYBACK_RATES[engine] = request.rate
    return {"rate": request.rate}


@app.websocket("/api/sessions/{session_id}/stream")
async def session_stream(websocket: WebSocket, session_id: str) -> None:
    """Stream snapshots produced by the Python engine to the browser."""

    engine = SESSIONS.get(session_id)
    if engine is None:
        await websocket.close(code=4404)
        return

    if session_id in ACTIVE_STREAMS:
        await websocket.close(code=4409)
        return
    async def wait_for_disconnect() -> None:
        # This stream is read-only. Receive only to observe ASGI's explicit
        # disconnect event, even when the network adapter still accepts sends.
        while (await websocket.receive())["type"] != "websocket.disconnect":
            pass

    ACTIVE_STREAMS.add(session_id)
    disconnect = None
    try:
        await websocket.accept()
        disconnect = create_task(wait_for_disconnect())
        while SESSIONS.get(session_id) is engine:
            snapshot = engine.snapshot()
            if snapshot["running"]:
                snapshot = engine.step(SIMULATION_STEP_S)
            await websocket.send_json(ordered_snapshot(session_id, snapshot))
            # Only the wait changes. Avoid catch-up bursts or a different physics step.
            rate = PLAYBACK_RATES.get(engine, 1) if snapshot["running"] else 1
            done, _ = await wait((disconnect,), timeout=SIMULATION_STEP_S / rate)
            if done:
                return
        await websocket.close(code=1000)
    except WebSocketDisconnect:
        return
    finally:
        engine.pause()
        ACTIVE_STREAMS.discard(session_id)
        if disconnect is not None:
            disconnect.cancel()
            await gather(disconnect, return_exceptions=True)
