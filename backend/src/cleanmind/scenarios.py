"""Curated deterministic scenarios for the first simulation milestone."""

from __future__ import annotations

from cleanmind.models import Dock, Pose, RectObstacle, World
from cleanmind.sensors import RangeSensorConfig


def baseline_world() -> World:
    """Return a compact furnished room suitable for the first classroom demo."""

    return World(
        width=8.0,
        height=6.0,
        obstacles=(
            RectObstacle("sofa", 3.0, 1.0, 1.8, 0.9, "Sofa"),
            RectObstacle("table", 5.5, 3.2, 1.0, 1.2, "Coffee table"),
            RectObstacle("chair", 1.7, 4.2, 0.8, 0.8, "Chair"),
        ),
        dock=Dock(x=0.7, y=0.7, heading=0.0),
    )


def baseline_sensor_config() -> RangeSensorConfig:
    """Return the baseline 24-beam range sensor configuration."""

    return RangeSensorConfig(beam_count=24, max_range_m=4.0, noise_std_m=0.0)


def baseline_start_pose() -> Pose:
    """Return the initial pose for the baseline scenario."""

    return Pose(x=1.3, y=1.1, heading=0.0)
