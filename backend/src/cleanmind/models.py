"""Typed domain models for the headless simulation core."""

from __future__ import annotations

import math
from dataclasses import dataclass


@dataclass(frozen=True, slots=True)
class Pose:
    """A planar robot pose in metres and radians."""

    x: float
    y: float
    heading: float

    def __post_init__(self) -> None:
        if not all(math.isfinite(value) for value in (self.x, self.y, self.heading)):
            raise ValueError("pose values must be finite")


@dataclass(frozen=True, slots=True)
class RectObstacle:
    """An axis-aligned rectangular obstacle in world coordinates."""

    obstacle_id: str
    x: float
    y: float
    width: float
    height: float
    label: str = "Obstacle"

    def __post_init__(self) -> None:
        values = (self.x, self.y, self.width, self.height)
        if not all(math.isfinite(value) for value in values):
            raise ValueError("obstacle geometry must be finite")
        if self.width <= 0.0 or self.height <= 0.0:
            raise ValueError("obstacle width and height must be positive")

    @property
    def left(self) -> float:
        return self.x

    @property
    def right(self) -> float:
        return self.x + self.width

    @property
    def bottom(self) -> float:
        return self.y

    @property
    def top(self) -> float:
        return self.y + self.height


@dataclass(frozen=True, slots=True)
class Dock:
    """Charging dock location and heading."""

    x: float
    y: float
    heading: float = 0.0

    def __post_init__(self) -> None:
        if not all(math.isfinite(value) for value in (self.x, self.y, self.heading)):
            raise ValueError("dock values must be finite")


@dataclass(frozen=True, slots=True)
class World:
    """Static room geometry."""

    width: float
    height: float
    obstacles: tuple[RectObstacle, ...]
    dock: Dock

    def __post_init__(self) -> None:
        if not math.isfinite(self.width) or not math.isfinite(self.height):
            raise ValueError("world dimensions must be finite")
        if self.width <= 0.0 or self.height <= 0.0:
            raise ValueError("world dimensions must be positive")
        for obstacle in self.obstacles:
            if obstacle.x < 0.0 or obstacle.y < 0.0:
                raise ValueError("obstacles must be inside the room")
            if obstacle.right > self.width or obstacle.top > self.height:
                raise ValueError("obstacles must be inside the room")
        if not (0.0 <= self.dock.x <= self.width and 0.0 <= self.dock.y <= self.height):
            raise ValueError("dock must be inside the room")
        # Validate the restricted exterior cutout at construction.
        _ = self.floor_outline

    @property
    def floor_outline(self) -> tuple[tuple[float, float], ...]:
        """Physical perimeter, excluding a single upper-left exterior cutout.

        The cutout remains a solid rectangle for collision and range sensing.
        This restricted orthogonal representation is not a general polygon solver.
        """
        cutout = next((o for o in self.obstacles if o.obstacle_id == "outside-floor"), None)
        if cutout is None:
            return ((0.0, 0.0), (self.width, 0.0),
                    (self.width, self.height), (0.0, self.height))
        if (cutout.left != 0.0 or not math.isclose(cutout.top, self.height)
                or not 0.0 < cutout.right < self.width or not 0.0 < cutout.bottom < self.height):
            raise ValueError("outside-floor must be a proper upper-left corner cutout")
        return ((0.0, 0.0), (self.width, 0.0), (self.width, self.height),
                (cutout.right, self.height), (cutout.right, cutout.bottom),
                (0.0, cutout.bottom))


@dataclass(frozen=True, slots=True)
class RangeReading:
    """One range sensor beam reading."""

    angle: float
    distance_m: float
    hit: bool
    valid: bool = True
