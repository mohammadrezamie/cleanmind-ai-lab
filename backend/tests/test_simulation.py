import pytest

from cleanmind.models import Dock, Pose, RangeReading, RectObstacle, World
from cleanmind.scenarios import baseline_start_pose
from cleanmind.simulation import SimulationConfig, SimulationEngine, create_baseline_config


def run_trace(seed: int) -> list[dict]:
    engine = SimulationEngine(seed=seed)
    engine.start()
    return [engine.step(0.1) for _ in range(25)]


def test_same_seed_produces_identical_simulation_trace() -> None:
    assert run_trace(17) == run_trace(17)


def test_reset_replays_the_same_trace() -> None:
    engine = SimulationEngine(seed=23)
    engine.start()
    first_trace = [engine.step(0.1) for _ in range(12)]
    engine.reset()
    engine.start()
    second_trace = [engine.step(0.1) for _ in range(12)]
    assert first_trace == second_trace


def test_distance_metric_increases_when_robot_moves() -> None:
    engine = SimulationEngine(seed=5)
    engine.start()
    snapshot = engine.step(0.1)
    assert snapshot["metrics"]["distance_travelled_m"] > 0.0


def test_pause_prevents_time_and_pose_from_advancing() -> None:
    engine = SimulationEngine(seed=1)
    engine.start()
    engine.step(0.1)
    engine.pause()
    before = engine.snapshot()
    after = engine.step(0.1)
    assert after["tick"] == before["tick"]
    assert after["robot"]["pose"] == before["robot"]["pose"]


def test_single_step_advances_once_and_stops() -> None:
    engine = SimulationEngine(seed=1)
    snapshot = engine.apply_command("single_step", dt_s=0.1)
    assert snapshot["tick"] == 1
    assert snapshot["running"] is False


def test_invalid_timestep_is_rejected() -> None:
    engine = SimulationEngine()
    engine.start()
    with pytest.raises(ValueError):
        engine.step(0.0)
    with pytest.raises(ValueError):
        engine.step(0.3)


def test_baseline_scenario_has_sensors_and_metrics() -> None:
    engine = SimulationEngine(seed=7)
    snapshot = engine.snapshot()
    assert len(snapshot["sensors"]["range"]) == 24
    assert snapshot["metrics"]["coverage_percent"] > 0.0
    assert snapshot["coverage"]["cleanable_cell_count"] > 0


def test_robot_does_not_cross_an_obstacle() -> None:
    world = World(
        width=4.0,
        height=3.0,
        obstacles=(RectObstacle("wall", 2.0, 0.5, 0.4, 2.0),),
        dock=Dock(0.5, 0.5),
    )
    config = SimulationConfig(
        world=world,
        initial_pose=Pose(1.79, 1.5, 0.0),
        robot_radius_m=0.2,
    )
    class SensorBlindEngine(SimulationEngine):
        def _baseline_command(
            self,
            readings: tuple[RangeReading, ...],
        ) -> tuple[float, float, bool]:
            return 0.22, 0.0, False

    engine = SensorBlindEngine(config=config, seed=3)
    engine.start()
    snapshot = engine.step(0.1)
    assert snapshot["robot"]["pose"]["x"] <= 1.79
    assert snapshot["metrics"]["blocked_motion_events"] == 1


def test_engine_rejects_invalid_configuration() -> None:
    with pytest.raises(ValueError):
        SimulationConfig(
            world=create_baseline_config().world,
            initial_pose=baseline_start_pose(),
            robot_radius_m=0.0,
        )
    with pytest.raises(ValueError):
        SimulationConfig(
            world=create_baseline_config().world,
            initial_pose=Pose(float("nan"), 1.0, 0.0),
        )
