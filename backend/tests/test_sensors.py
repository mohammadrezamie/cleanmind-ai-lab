import random

import pytest

from cleanmind.models import Dock, Pose, RectObstacle, World
from cleanmind.sensors import RangeSensor, RangeSensorConfig


def test_sensor_detects_obstacle_in_front_beam() -> None:
    world = World(
        width=6.0,
        height=4.0,
        obstacles=(RectObstacle("box", 2.0, 1.0, 1.0, 1.0),),
        dock=Dock(0.5, 0.5),
    )
    sensor = RangeSensor(RangeSensorConfig(beam_count=8, max_range_m=5.0))
    readings = sensor.scan(Pose(1.0, 1.5, 0.0), world, random.Random(1))
    assert readings[0].hit
    assert readings[0].distance_m == pytest.approx(1.0)


def test_sensor_noise_is_repeatable_for_same_seed() -> None:
    world = World(6.0, 4.0, (), Dock(0.5, 0.5))
    sensor = RangeSensor(RangeSensorConfig(beam_count=8, noise_std_m=0.05))
    first = sensor.scan(Pose(1.0, 1.0, 0.0), world, random.Random(42))
    second = sensor.scan(Pose(1.0, 1.0, 0.0), world, random.Random(42))
    assert first == second


def test_sensor_config_rejects_invalid_values() -> None:
    with pytest.raises(ValueError):
        RangeSensorConfig(beam_count=2)
    with pytest.raises(ValueError):
        RangeSensorConfig(max_range_m=0.0)
    with pytest.raises(ValueError):
        RangeSensorConfig(noise_std_m=-0.1)
    with pytest.raises(ValueError):
        RangeSensorConfig(max_range_m=float("nan"))
