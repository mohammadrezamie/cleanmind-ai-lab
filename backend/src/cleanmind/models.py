"""Typed domain models for the headless simulation core."""

from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True, slots=True)
class Pose:
    """A planar robot pose in metres and radians."""

    x: float
    y: float
    heading: float


@dataclass(frozen=True, slots=True)
class RectObstacle:
    """An axis-aligned rectangular obstacle in world coordinates."""

    obstacle_id: str
    x: float
    y: float
    width: float
    height: float
    label: str = "Obstacle"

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


@dataclass(frozen=True, slots=True)
class World:
    """Static room geometry."""

    width: float
    height: float
    obstacles: tuple[RectObstacle, ...]
    dock: Dock


@dataclass(frozen=True, slots=True)
class RangeReading:
    """One range sensor beam reading."""

    angle: float
    distance_m: float
    hit: bool
    valid: bool = True
