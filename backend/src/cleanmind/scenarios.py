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


def iranian_home_world() -> World:
    """An L-shaped synthetic living/dining home with an open partition.

    Every listed rectangle is a conservative robot-center physical obstacle
    before footprint clearance. The decorative flat rug is traversable.
    """
    return World(
        width=8.0,
        height=6.0,
        obstacles=(
            RectObstacle("outside-floor", 0.0, 3.8, 2.4, 2.2, "Exterior void"),
            RectObstacle("wall-partition-west", 2.4, 3.8, 0.8, 0.12, "Partition"),
            RectObstacle("wall-partition-east", 4.5, 3.8, 0.75, 0.12, "Partition"),
            RectObstacle("living-sofa", 2.8, 0.35, 2.55, 0.85, "Living room sofa"),
            RectObstacle("coffee-table", 3.0, 2.4, 1.25, 0.65, "Coffee table"),
            RectObstacle("tv-console", 3.15, 5.45, 1.9, 0.48, "TV and console"),
            RectObstacle("dining-table", 6.1, 2.75, 1.25, 1.35, "Dining table"),
            RectObstacle("dining-chair-left", 5.45, 3.15, 0.48, 0.50, "Dining chair"),
            RectObstacle("dining-chair-right", 7.48, 3.15, 0.46, 0.50, "Dining chair"),
            RectObstacle("dining-chair-upper", 6.48, 2.12, 0.48, 0.50, "Dining chair"),
            RectObstacle("dining-chair-lower", 6.48, 4.23, 0.48, 0.50, "Dining chair"),
            RectObstacle("accent-chair", 0.35, 2.65, 0.85, 0.80, "Armchair"),
        ),
        dock=Dock(x=0.7, y=0.7, heading=0.0),
    )
