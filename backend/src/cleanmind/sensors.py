"""Deterministic, optionally noisy range-sensor model."""

from __future__ import annotations

import math
import random
from dataclasses import dataclass

from cleanmind.geometry import raycast_distance
from cleanmind.models import Pose, RangeReading, World


@dataclass(frozen=True, slots=True)
class RangeSensorConfig:
    """Configuration for a planar multi-beam range sensor."""

    beam_count: int = 24
    max_range_m: float = 4.0
    noise_std_m: float = 0.0

    def __post_init__(self) -> None:
        if self.beam_count < 4:
            raise ValueError("beam_count must be at least 4")
        if not math.isfinite(self.max_range_m) or self.max_range_m <= 0.0:
            raise ValueError("max_range_m must be finite and positive")
        if not math.isfinite(self.noise_std_m) or self.noise_std_m < 0.0:
            raise ValueError("noise_std_m must be finite and non-negative")


class RangeSensor:
    """A 360-degree range sensor using ray casting against world geometry."""

    def __init__(self, config: RangeSensorConfig | None = None) -> None:
        self.config = config or RangeSensorConfig()

    def scan(self, pose: Pose, world: World, rng: random.Random) -> tuple[RangeReading, ...]:
        """Return one reading per evenly spaced beam.

        Noise is sampled from the session's seeded random generator so replay remains
        deterministic for a fixed seed and call sequence.
        """

        readings: list[RangeReading] = []
        for beam_index in range(self.config.beam_count):
            relative_angle = 2.0 * math.pi * beam_index / self.config.beam_count
            world_angle = pose.heading + relative_angle
            distance, hit = raycast_distance(
                pose.x,
                pose.y,
                world_angle,
                self.config.max_range_m,
                world,
            )
            if self.config.noise_std_m:
                distance += rng.gauss(0.0, self.config.noise_std_m)
            distance = min(self.config.max_range_m, max(0.0, distance))
            readings.append(
                RangeReading(
                    angle=relative_angle,
                    distance_m=distance,
                    hit=hit,
                    valid=True,
                )
            )
        return tuple(readings)
