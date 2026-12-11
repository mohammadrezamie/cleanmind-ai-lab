"""Validated simulation session configuration and scenario selection."""

from __future__ import annotations

import math
from dataclasses import dataclass, field
from typing import Literal

from cleanmind.dynamic_world import validate_cart_route
from cleanmind.geometry import pose_collides
from cleanmind.models import Pose, World
from cleanmind.scenarios import (
    apartment_world,
    baseline_sensor_config,
    baseline_start_pose,
    baseline_world,
    iranian_home_world,
    iranian_apartment_world,
)
from cleanmind.sensors import RangeSensorConfig


@dataclass(frozen=True, slots=True)
class SimulationConfig:
    """Immutable configuration for one simulation session."""

    world: World
    initial_pose: Pose
    robot_radius_m: float = 0.18
    cleaning_radius_m: float = 0.24
    grid_resolution_m: float = 0.20
    initial_battery_percent: float = 100.0
    max_linear_speed_mps: float = 0.25
    max_angular_speed_rps: float = 1.2
    sensor: RangeSensorConfig = field(default_factory=RangeSensorConfig)
    moving_cart: bool = False
    room_layout: Literal["baseline", "iranian-home", "apartment", "iranian-apartment"] = "baseline"

    def __post_init__(self) -> None:
        numeric_values = (
            self.robot_radius_m,
            self.cleaning_radius_m,
            self.grid_resolution_m,
            self.initial_battery_percent,
            self.max_linear_speed_mps,
            self.max_angular_speed_rps,
        )
        if not all(math.isfinite(value) for value in numeric_values):
            raise ValueError("simulation configuration values must be finite")
        if self.robot_radius_m <= 0.0:
            raise ValueError("robot_radius_m must be positive")
        if self.cleaning_radius_m <= 0.0:
            raise ValueError("cleaning_radius_m must be positive")
        if self.grid_resolution_m <= 0.0:
            raise ValueError("grid_resolution_m must be positive")
        if not 0.0 <= self.initial_battery_percent <= 100.0:
            raise ValueError("initial_battery_percent must be between 0 and 100")
        if self.max_linear_speed_mps <= 0.0 or self.max_angular_speed_rps <= 0.0:
            raise ValueError("robot speed limits must be positive")
        if pose_collides(
            self.initial_pose.x,
            self.initial_pose.y,
            self.robot_radius_m,
            self.world,
        ):
            raise ValueError("initial robot pose collides with the room or an obstacle")
        if self.moving_cart:
            validate_cart_route(self.world, self.room_layout, self.initial_pose, self.robot_radius_m)


def create_baseline_config(
    room_layout: Literal["baseline", "iranian-home", "apartment", "iranian-apartment"] = "baseline",
) -> SimulationConfig:
    """Create the initial furnished-room configuration."""

    return SimulationConfig(
        world={"baseline": baseline_world, "iranian-home": iranian_home_world,
               "apartment": apartment_world, "iranian-apartment": iranian_apartment_world}[room_layout](),
        room_layout=room_layout,
        initial_pose=baseline_start_pose(),
        sensor=baseline_sensor_config(),
    )
