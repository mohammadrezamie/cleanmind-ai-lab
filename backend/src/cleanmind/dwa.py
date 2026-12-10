"""A local Dynamic Window Approach with stationary scan endpoints.

The model samples reachable velocities, simulates short unicycle trajectories,
rejects insufficient clearance including braking distance, and scores survivors.
It is an educational approximation, not a certified collision avoidance system.
"""

from __future__ import annotations

import math
from dataclasses import dataclass

from cleanmind.models import Pose, RangeReading
from cleanmind.motion import integrate


@dataclass(frozen=True, slots=True)
class Candidate:
    linear: float
    angular: float
    points: tuple[tuple[float, float], ...]
    clearance: float
    progress: float
    heading: float
    speed: float
    score: float | None
    required_clearance: float = 0.0
    rejection_reasons: tuple[str, ...] = ()


@dataclass(frozen=True, slots=True)
class Decision:
    candidates: tuple[Candidate, ...]
    selected: int | None


def scan_points(
    pose: Pose, readings: tuple[RangeReading, ...], max_range: float
) -> tuple[tuple[float, float], ...]:
    """Use obstacle hits and short no-hit wall returns; ignore max-range misses."""
    return tuple(
        (pose.x + reading.distance_m * math.cos(pose.heading + reading.angle),
         pose.y + reading.distance_m * math.sin(pose.heading + reading.angle))
        for reading in readings
        if reading.valid and math.isfinite(reading.angle)
        and 0 <= reading.distance_m <= max_range
        and (reading.hit or reading.distance_m < max_range - 1e-6)
    )


def dynamic_window(
    pose: Pose, goal: tuple[float, float], velocity: tuple[float, float],
    obstacles: tuple[tuple[float, float], ...], dt: float,
    radius: float, limits: tuple[float, float],
) -> Decision:
    """Select a safe reachable (v, w) using a finite horizon and fixed weights."""
    max_v, max_w = limits
    accel_v, accel_w = 0.5, 2.4
    v, w = velocity
    v_low, v_high = max(0.0, v - accel_v * dt), min(max_v, v + accel_v * dt)
    w_low, w_high = max(-max_w, w - accel_w * dt), min(max_w, w + accel_w * dt)
    speeds = [v_low + (v_high - v_low) * i / 4 for i in range(5)]
    turns = [w_low + (w_high - w_low) * i / 6 for i in range(7)]
    if w_low <= 0 <= w_high:
        turns.append(0.0)
    turns = sorted(set(turns))
    initial_distance = math.hypot(goal[0] - pose.x, goal[1] - pose.y)
    candidates: list[Candidate] = []
    selected = None
    best = -math.inf
    for linear in speeds:
        for angular in turns:
            state = pose
            points = [(pose.x, pose.y)]
            clearance = min(
                (math.hypot(pose.x - x, pose.y - y) for x, y in obstacles), default=4.0
            )
            # Rollout uses the exact same motion model as the simulator.
            for _ in range(8):
                state = integrate(state, linear, angular, 0.1)
                points.append((state.x, state.y))
                clearance = min(
                    clearance,
                    min((math.hypot(state.x - x, state.y - y) for x, y in obstacles),
                        default=4.0),
                )
            clearance -= radius
            distance = math.hypot(goal[0] - state.x, goal[1] - state.y)
            progress = (initial_distance - distance) / max(max_v * 0.8, 1e-9)
            bearing = math.atan2(goal[1] - state.y, goal[0] - state.x)
            heading = (1 + math.cos(bearing - state.heading)) / 2
            speed = linear / max_v
            # Reserve braking distance, inter-sample travel, and a small margin.
            reserve = linear ** 2 / (2 * accel_v) + linear * 0.1 + 0.03
            score = (
                2.0 * progress + 0.45 * heading + 0.2 * min(clearance, 1.0) + 0.1 * speed
                if clearance >= reserve else None
            )
            candidates.append(Candidate(
                linear, angular, tuple(points), clearance, progress, heading, speed, score,
                reserve, ("scan_clearance",) if score is None else (),
            ))
            if score is not None and score > best:
                best = score
                selected = len(candidates) - 1
    return Decision(tuple(candidates), selected)
