"""Curated deterministic scenarios for the first simulation milestone."""

from __future__ import annotations

from cleanmind.models import Dock, Pose, RectObstacle, RoomZone, World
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


def apartment_world() -> World:
    """A six-room apartment with separate bathroom and WC.

    A central hallway connects four dry rooms and two wet rooms.
    All furniture and partition footprints are physical rectangles in metres.
    """
    return World(
        width=10.0,
        height=8.0,
        obstacles=(
            RectObstacle("outside-floor", 0.0, 6.3, 1.6, 1.7, "Exterior void"),
            RectObstacle("outside-floor-right", 8.4, 5.8, 1.6, 2.2, "Exterior void"),
            RectObstacle("wall-partition-west-1", 4.0, 0.0, 0.14, 1.3, "Wall"),
            RectObstacle("wall-partition-west-2", 4.0, 2.4, 0.14, 2.3, "Wall"),
            RectObstacle("wall-partition-west-3", 4.0, 5.8, 0.14, 0.8, "Wall"),
            RectObstacle("wall-partition-west-4", 4.0, 7.6, 0.14, 0.4, "Wall"),
            RectObstacle("wall-partition-east-1", 5.85, 0.0, 0.14, 1.5, "Wall"),
            RectObstacle("wall-partition-east-2", 5.85, 2.6, 0.14, 2.1, "Wall"),
            RectObstacle("wall-partition-east-3", 5.85, 5.8, 0.14, 0.8, "Wall"),
            RectObstacle("wall-partition-east-4", 5.85, 7.6, 0.14, 0.4, "Wall"),
            RectObstacle("wall-partition-bath", 1.6, 6.3, 2.4, 0.12, "Bathroom wall"),
            RectObstacle("wall-partition-wc", 5.99, 6.3, 2.41, 0.12, "WC wall"),
            RectObstacle("wall-partition-living", 0.0, 3.75, 4.0, 0.14, "Wall"),
            RectObstacle("wall-partition-bedroom", 5.99, 3.75, 4.01, 0.14, "Wall"),
            RectObstacle("living-sofa", 1.9, 0.25, 1.8, 0.75, "Sofa"),
            RectObstacle("coffee-table", 1.6, 2.2, 1.0, 0.55, "Coffee table"),
            RectObstacle("tv-console", 0.3, 3.1, 1.5, 0.45, "TV and console"),
            RectObstacle("kitchen-counter", 0.15, 4.0, 0.65, 1.9, "Kitchen counter"),
            RectObstacle("dining-table", 1.45, 4.55, 1.15, 0.75, "Dining table"),
            RectObstacle("dining-chair-left", 0.95, 4.7, 0.42, 0.44, "Dining chair"),
            RectObstacle("dining-chair-upper", 1.8, 4.05, 0.45, 0.40, "Dining chair"),
            RectObstacle("bed-main", 7.6, 0.35, 1.65, 2.0, "Double bed"),
            RectObstacle("wardrobe-main", 9.35, 2.7, 0.55, 0.85, "Wardrobe"),
            RectObstacle("bed-guest", 7.05, 4.05, 1.1, 2.0, "Guest bed"),
            RectObstacle("wardrobe-guest", 8.75, 4.05, 0.8, 1.3, "Wardrobe"),
            RectObstacle("bath-shower", 1.75, 7.1, 0.85, 0.8, "Shower tray"),
            RectObstacle("bath-basin", 1.8, 6.45, 0.5, 0.45, "Wash basin"),
            RectObstacle("wc-toilet", 7.65, 7.0, 0.55, 0.65, "Toilet"),
            RectObstacle("wc-basin", 7.6, 6.45, 0.5, 0.4, "Wash basin"),
        ),
        dock=Dock(x=0.7, y=0.7, heading=0.0),
        zones=(
            RoomZone("living", 0.0, 0.0, 4.0, 3.75, "wood", 2.8, 1.65),
            RoomZone("kitchen", 0.0, 3.89, 4.0, 2.41, "stone", 3.05, 5.85),
            RoomZone("main-bedroom", 5.99, 0.0, 4.01, 3.75, "wood", 7.05, 3.25),
            RoomZone("guest-bedroom", 5.99, 3.89, 4.01, 1.91, "wood", 6.65, 5.45),
            RoomZone("bathroom", 1.6, 6.42, 2.4, 1.58, "tile", 3.30, 7.25),
            RoomZone("wc", 5.99, 6.42, 2.41, 1.58, "tile", 6.85, 7.25),
            RoomZone("hallway", 4.14, 0.0, 1.71, 8.0, "stone", 5.0, 4.0),
        ),
    )



def iranian_apartment_world() -> World:
    """Independent 12 by 9 metre furnished synthetic family apartment.

    Preserve the original L-shaped living/dining benchmark and apartment
    unchanged. The central corridor links six rooms with 1.2 m openings.
    """
    return World(
        width=12.0,
        height=9.0,
        obstacles=(
            RectObstacle("outside-floor", 0.0, 7.0, 1.5, 2.0, "Exterior void"),
            RectObstacle("outside-floor-right", 10.5, 7.0, 1.5, 2.0, "Exterior void"),
            RectObstacle("wall-partition-west-1", 5.0, 0.0, 0.14, 1.45, "Wall"),
            RectObstacle("wall-partition-west-2", 5.0, 2.65, 0.14, 2.35, "Wall"),
            RectObstacle("wall-partition-west-3", 5.0, 6.2, 0.14, 1.2, "Wall"),
            RectObstacle("wall-partition-west-4", 5.0, 8.6, 0.14, 0.4, "Wall"),
            RectObstacle("wall-partition-east-1", 6.85, 0.0, 0.14, 1.45, "Wall"),
            RectObstacle("wall-partition-east-2", 6.85, 2.65, 0.14, 2.35, "Wall"),
            RectObstacle("wall-partition-east-3", 6.85, 6.2, 0.14, 1.2, "Wall"),
            RectObstacle("wall-partition-east-4", 6.85, 8.6, 0.14, 0.4, "Wall"),
            RectObstacle("wall-partition-living", 0.0, 4.0, 5.0, 0.14, "Wall"),
            RectObstacle("wall-partition-bedroom", 6.99, 4.0, 5.01, 0.14, "Wall"),
            RectObstacle("wall-partition-bath", 1.5, 7.0, 3.5, 0.14, "Wall"),
            RectObstacle("wall-partition-wc", 6.99, 7.0, 3.51, 0.14, "Wall"),
            RectObstacle("living-sofa", 2.3, 0.25, 2.4, 0.85, "Sofa"),
            RectObstacle("coffee-table", 2.5, 2.35, 1.2, 0.65, "Coffee table"),
            RectObstacle("tv-console", 2.2, 3.45, 2.0, 0.48, "TV and console"),
            RectObstacle("accent-chair", 0.35, 2.65, 0.8, 0.8, "Armchair"),
            RectObstacle("kitchen-counter", 0.15, 4.35, 0.65, 2.3, "Kitchen counter"),
            RectObstacle("dining-table", 2.1, 5.0, 1.4, 0.9, "Dining table"),
            RectObstacle("dining-chair-left", 1.55, 5.2, 0.45, 0.5, "Dining chair"),
            RectObstacle("dining-chair-upper", 2.55, 4.45, 0.45, 0.45, "Dining chair"),
            RectObstacle("dining-chair-lower", 2.55, 6.0, 0.45, 0.45, "Dining chair"),
            RectObstacle("bed-main", 9.1, 0.35, 1.65, 2.1, "Double bed"),
            RectObstacle("wardrobe-main", 11.35, 2.7, 0.55, 0.95, "Wardrobe"),
            RectObstacle("bed-guest", 9.0, 4.35, 1.2, 2.1, "Guest bed"),
            RectObstacle("wardrobe-guest", 11.0, 4.4, 0.8, 1.4, "Wardrobe"),
            RectObstacle("bath-shower", 1.7, 8.0, 0.95, 0.8, "Shower tray"),
            RectObstacle("bath-basin", 1.7, 7.25, 0.55, 0.45, "Wash basin"),
            RectObstacle("wc-toilet", 9.55, 8.0, 0.55, 0.65, "Toilet"),
            RectObstacle("wc-basin", 9.55, 7.25, 0.55, 0.4, "Wash basin"),
        ),
        dock=Dock(x=0.7, y=0.7, heading=0.0),
        zones=(
            RoomZone("living", 0.0, 0.0, 5.0, 4.0, "wood", 1.9, 1.7),
            RoomZone("kitchen", 0.0, 4.14, 5.0, 2.86, "stone", 4.25, 5.55),
            RoomZone("main-bedroom", 6.99, 0.0, 5.01, 4.0, "wood", 7.9, 2.5),
            RoomZone("guest-bedroom", 6.99, 4.14, 5.01, 2.86, "wood", 7.9, 5.5),
            RoomZone("bathroom", 1.5, 7.14, 3.5, 1.86, "tile", 4.1, 8.1),
            RoomZone("wc", 6.99, 7.14, 3.51, 1.86, "tile", 7.7, 8.1),
            RoomZone("hallway", 5.14, 0.0, 1.71, 9.0, "stone", 5.995, 4.5),
        ),
    )
