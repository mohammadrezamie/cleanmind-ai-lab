"""Educational energy model and battery-aware mission decisions."""

import math

LOW_BATTERY = 20.0
CHARGE_TARGET = 80.0
CHARGE_RATE = 10.0  # percentage points per simulated second (accelerated demo)
RETURN_MARGIN = 2.0


def energy_cost(dt: float, linear: float, angular: float) -> float:
    """Requested energy in percentage points, not measured electrical power."""
    return dt * (0.012 + abs(linear) * 0.025 + abs(angular) * 0.004)


def estimate_return_energy(
    steps: int, resolution: float, max_linear: float, max_angular: float
) -> float:
    """Estimate stop-turn-drive return energy with a half-turn per waypoint.

    Includes an extra cell for centering and a fixed reserve. This is a
    simplified estimate, not a guarantee under replanning or obstacles.
    """
    segments = steps + 1
    distance = segments * resolution
    rotation = segments * math.pi
    return (
        energy_cost(distance / max_linear, max_linear, 0)
        + energy_cost(rotation / max_angular, 0, max_angular)
        + RETURN_MARGIN
    )


def charging_increment(battery: float, dt: float) -> float:
    """Return the charge credited this tick in percentage points."""
    return min(CHARGE_TARGET - battery, CHARGE_RATE * dt)


def battery_decision(battery: float, return_estimate: float | None) -> str:
    """Decide when to clean, return, or stop if the known route is unaffordable."""
    if battery <= 0:
        return "battery_empty"
    if battery > LOW_BATTERY:
        return "cleaning"
    if return_estimate is None:
        return "dock_unreachable"
    if battery < return_estimate:
        return "insufficient_reserve"
    return "returning"
