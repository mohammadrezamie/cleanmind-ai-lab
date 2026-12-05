"""Test the actual irregular home geometry, not only its rendered appearance."""

import math

import pytest

from cleanmind.geometry import pose_collides, raycast_distance
from cleanmind.scenarios import iranian_home_world
from cleanmind.simulation import SimulationEngine, create_baseline_config


def test_cutout_is_outside_and_doorway_is_open() -> None:
    world = iranian_home_world()
    assert len(world.floor_outline) == 6
    assert pose_collides(1.0, 5.0, 0.18, world)
    assert pose_collides(2.45, 4.4, 0.18, world)
    assert pose_collides(2.8, 3.75, 0.18, world)
    assert not pose_collides(3.85, 3.85, 0.18, world)
    assert not pose_collides(1.7, 3.0, 0.18, world)


def test_range_sensor_detects_exterior_notch_and_partition() -> None:
    world = iranian_home_world()
    distance, hit = raycast_distance(1.7, 3.0, math.pi / 2, 4.0, world)
    assert hit
    assert distance == pytest.approx(0.8)
    distance, hit = raycast_distance(2.8, 3.4, math.pi / 2, 4.0, world)
    assert hit
    assert distance == pytest.approx(0.4)


def test_exterior_void_is_not_in_cleaning_denominator() -> None:
    engine = SimulationEngine(create_baseline_config("iranian-home"), seed=7)
    resolution = engine.config.grid_resolution_m
    for x, y in engine._cleanable_cells:
        assert not ((x + 0.5) * resolution <= 2.4 and (y + 0.5) * resolution >= 3.8)
    assert engine.snapshot()["coverage"]["cleanable_cell_count"] == len(engine._cleanable_cells)
    assert engine.snapshot()["world"]["floor_outline"] == iranian_home_world().floor_outline
