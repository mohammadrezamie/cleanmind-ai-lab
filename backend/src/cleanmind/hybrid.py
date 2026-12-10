"""Global waypoint tracking supervised by scan-based DWA recovery.

Nominal tracking is kinematic, not acceleration-limited. Recovery uses the
existing acceleration-limited dynamic window. Both are checked against sampled
scan points and the inferred free-space mask; neither is safety-certified.
"""

import math
from dataclasses import dataclass, replace

from cleanmind.dwa import Candidate, Decision, dynamic_window
from cleanmind.models import Pose
from cleanmind.motion import integrate


@dataclass(frozen=True, slots=True)
class SupervisorResult:
    command: tuple[float, float]
    mode: str
    decision: Decision | None


def supervise_waypoint(
    pose: Pose,
    waypoint: tuple[float, float],
    nominal: tuple[float, float],
    velocity: tuple[float, float],
    obstacles: tuple[tuple[float, float], ...],
    safe: set[tuple[int, int]],
    resolution: float,
    dt: float,
    radius: float,
    limits: tuple[float, float],
) -> SupervisorResult:
    """Track nominally when admissible, otherwise sample a local recovery.

    The known-space constraint is applied to every sampled rollout centre.
    The footprint margin is already included in the conservative safe mask.
    """
    def in_known_space(points: tuple[tuple[float, float], ...]) -> bool:
        return all(
            (math.floor(x / resolution), math.floor(y / resolution)) in safe
            for x, y in points
        )

    linear, angular = nominal
    distance = math.hypot(waypoint[0] - pose.x, waypoint[1] - pose.y)
    horizon = min(0.8, distance / linear) if linear > 0 else 0.8
    horizon = max(dt, horizon)
    points = tuple(
        (state.x, state.y)
        for i in range(9)
        for state in (integrate(pose, linear, angular, horizon * i / 8),)
    )
    clearance = min(
        (math.hypot(x - ox, y - oy) for x, y in points for ox, oy in obstacles),
        default=4.0,
    ) - radius
    reserve = linear ** 2 / (2 * 0.5) + linear * 0.1 + 0.03
    if clearance >= reserve and in_known_space(points):
        return SupervisorResult(nominal, "tracking", None)

    decision = dynamic_window(pose, waypoint, velocity, obstacles, dt, radius, limits)
    # Candidates stay within mapped safe cells and cannot advance past this
    # waypoint by more than its remaining straight-line distance.
    def explain_constraints(candidate: Candidate) -> Candidate:
        reasons = list(candidate.rejection_reasons)
        if not in_known_space(candidate.points):
            reasons.append("unknown_space")
        if candidate.linear * dt > distance + 1e-9:
            reasons.append("waypoint_overshoot")
        if candidate.linear <= 1e-8 and abs(candidate.angular) <= 1e-8:
            reasons.append("stationary_command")
        if reasons or candidate.score is None:
            return replace(candidate, score=None, rejection_reasons=tuple(reasons))
        return candidate

    candidates = tuple(explain_constraints(candidate) for candidate in decision.candidates)
    admissible = [i for i, candidate in enumerate(candidates) if candidate.score is not None]
    selected = max(admissible, key=lambda i: candidates[i].score or 0.0) if admissible else None
    decision = Decision(candidates, selected)
    if selected is None:
        return SupervisorResult((0.0, 0.0), "blocked", decision)
    candidate = candidates[selected]
    return SupervisorResult((candidate.linear, candidate.angular), "dwa_recovery", decision)
