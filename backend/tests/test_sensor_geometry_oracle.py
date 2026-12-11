"""Independent edge-intersection contract for classroom range readings."""

import math
import random

import pytest

from cleanmind.models import Dock, Pose, RectObstacle, World
from cleanmind.sensors import RangeSensor, RangeSensorConfig


def rectangle_edges(x: float, y: float, w: float, h: float):
    corners = ((x, y), (x + w, y), (x + w, y + h), (x, y + h))
    return list(zip(corners, corners[1:] + corners[:1], strict=True))


def closest_edge(pose: Pose, angle: float, edges) -> float:
    # Solve ray/edge intersections using oriented cross products, independent
    # of the production slab method and room-boundary helpers.
    dx, dy = math.cos(angle), math.sin(angle)
    distances = []
    for (x1, y1), (x2, y2) in edges:
        ex, ey = x2 - x1, y2 - y1
        det = dx * ey - dy * ex
        if abs(det) < 1e-12:
            continue
        sx, sy = x1 - pose.x, y1 - pose.y
        t = (sx * ey - sy * ex) / det
        u = (sx * dy - sy * dx) / det
        if t >= 0.0 and -1e-12 <= u <= 1.0 + 1e-12:
            distances.append(t)
    return min(distances, default=math.inf)


@pytest.mark.parametrize("beam_count", [24, 36])
def test_full_angular_scans_match_independent_segment_geometry(beam_count: int) -> None:
    rooms = (
        (),
        (RectObstacle("near", 2.0, 0.5, 0.7, 1.1),),
        (RectObstacle("near", 2.0, 0.5, 0.7, 1.1),
         RectObstacle("far", 3.2, 0.3, 0.8, 2.5),
         RectObstacle("above", 0.2, 3.0, 1.8, 0.6)),
    )
    walls = rectangle_edges(0.0, 0.0, 6.0, 4.0)
    for obstacles in rooms:
        world = World(6.0, 4.0, obstacles, Dock(0.3, 0.2))
        furniture = [
            edge for o in obstacles for edge in rectangle_edges(o.x, o.y, o.width, o.height)
        ]
        for x, y in ((1.0, 1.0), (1.25, 2.2), (5.25, 2.3)):
            for heading in (0.0, 0.19, math.pi / 4, math.pi / 2, math.pi, 4.61, -1.1):
                pose = Pose(x, y, heading)
                for limit in (0.75, 1.65, 8.0):
                    sensor = RangeSensor(RangeSensorConfig(beam_count, limit))
                    readings = sensor.scan(pose, world, random.Random(7))
                    assert len(readings) == beam_count
                    for i, reading in enumerate(readings):
                        relative = math.tau * i / beam_count
                        wall = closest_edge(pose, heading + relative, walls)
                        obstacle = closest_edge(pose, heading + relative, furniture)
                        expected = min(limit, wall, obstacle)
                        assert reading.angle == pytest.approx(relative, abs=1e-12)
                        assert reading.distance_m == pytest.approx(expected, abs=1e-10)
                        assert reading.hit is (obstacle <= min(limit, wall))
                        assert reading.valid is True


class ScriptedNoise(random.Random):
    def __init__(self) -> None:
        super().__init__(7)
        self.samples = iter((6.0, -6.0, 0.125, -0.25))
        self.arguments = []

    def gauss(self, mu: float = 0.0, sigma: float = 1.0) -> float:
        self.arguments.append((mu, sigma))
        return next(self.samples)


def test_noise_clamps_distance_without_inventing_a_hit() -> None:
    world = World(6.0, 4.0, (RectObstacle("box", 2.0, 0.5, 1.0, 1.0),), Dock(0.3, 0.2))
    source = ScriptedNoise()
    scanner = RangeSensor(RangeSensorConfig(beam_count=4, max_range_m=2.0, noise_std_m=0.1))
    readings = scanner.scan(Pose(1.0, 1.0, 0.0), world, source)
    assert source.arguments == [(0.0, 0.1)] * 4
    assert [r.distance_m for r in readings] == pytest.approx([2.0, 0.0, 1.125, 0.75])
    assert [r.hit for r in readings] == [True, False, False, False]
    assert all(r.valid for r in readings)
