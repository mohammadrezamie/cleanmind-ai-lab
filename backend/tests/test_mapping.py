import math

import pytest

from cleanmind.mapping import OccupancyGrid, ray_cells
from cleanmind.models import Pose, RangeReading
from cleanmind.simulation import SimulationEngine


def test_hit_updates_free_ray_and_occupied_endpoint() -> None:
    grid = OccupancyGrid(6, 3, 1)
    grid.update_scan(Pose(0.5, 1.5, 0), (RangeReading(0, 2.5, True),))
    assert [grid.state((x, 1)) for x in range(6)] == [
        "free", "free", "free", "occupied", "unknown", "unknown"
    ]
    assert grid.probability((5, 1)) == 0.5


def test_no_hit_does_not_invent_obstacle() -> None:
    grid = OccupancyGrid(4, 3, 1)
    grid.update_scan(Pose(0.5, 1.5, 0), (RangeReading(0, 3.5, False),))
    assert grid.snapshot()["counts"] == {"unknown": 8, "free": 4, "occupied": 0}


def test_negative_direction_exact_boundary_hit() -> None:
    grid = OccupancyGrid(4, 3, 1)
    grid.update_scan(Pose(3.5, 1.5, math.pi), (RangeReading(0, 1.5, True),))
    assert grid.state((1, 1)) == "occupied"
    assert grid.state((2, 1)) == "free"
    assert grid.state((3, 1)) == "free"


def test_invalid_observations_do_not_change_belief() -> None:
    grid = OccupancyGrid(4, 3, 1)
    grid.update_scan(Pose(1, 1, 0), (
        RangeReading(0, 1, True, False),
        RangeReading(float("nan"), 1, True),
        RangeReading(0, -1, True),
        RangeReading(0, float("inf"), True),
    ))
    assert grid.snapshot()["counts"]["unknown"] == 12


def test_duplicate_beams_only_contribute_once_per_scan() -> None:
    one = OccupancyGrid(4, 3, 1)
    many = OccupancyGrid(4, 3, 1)
    pose = Pose(0.5, 1.5, 0)
    reading = RangeReading(0, 2, True)
    one.update_scan(pose, (reading,))
    many.update_scan(pose, (reading,) * 30)
    assert one.snapshot() == many.snapshot()


def test_contradictory_evidence_can_revise_saturated_belief() -> None:
    grid = OccupancyGrid(5, 3, 1)
    pose = Pose(0.5, 1.5, 0)
    for _ in range(20):
        grid.update_scan(pose, (RangeReading(0, 2, True),))
    assert grid.probability((2, 1)) < 1
    for _ in range(20):
        grid.update_scan(pose, (RangeReading(0, 4, False),))
    assert grid.state((2, 1)) == "free"


def test_dda_diagonal_and_zero_length() -> None:
    assert list(ray_cells(0.5, 0.5, math.pi / 4, 2.0, 1)) == [(0, 0), (1, 1)]
    assert list(ray_cells(1, 1, 0, 0, 1)) == []
    assert list(ray_cells(2, 1.5, math.pi, 1, 1)) == [(1, 1)]


@pytest.mark.parametrize("resolution", [0, -1, float("nan")])
def test_invalid_resolution(resolution: float) -> None:
    with pytest.raises(ValueError):
        OccupancyGrid(4, 3, resolution)


def test_live_map_is_updated_only_on_simulation_steps_and_reset_replays() -> None:
    engine = SimulationEngine(seed=7)
    initial = engine.snapshot()["occupancy"]
    assert initial["counts"]["unknown"] > 0
    assert initial["counts"]["free"] > 0
    assert initial["scan_count"] == 1
    assert engine.step()["occupancy"] == initial
    engine.start()
    assert engine.step()["occupancy"]["scan_count"] == 2
    assert engine.reset()["occupancy"] == initial
