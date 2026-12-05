from cleanmind.coverage import choose_coverage_target, swept_at_pose
from cleanmind.models import Dock, Pose, World
from cleanmind.sensors import RangeSensorConfig
from cleanmind.simulation import SimulationConfig, SimulationEngine


def test_serpentine_order_and_disconnected_cells() -> None:
    safe = {(0, 0), (1, 0), (0, 1), (1, 1), (9, 9)}
    assert choose_coverage_target(safe, (0, 0), {(0, 0)}).goal == (1, 0)
    choice = choose_coverage_target(safe, (1, 0), {(0, 0), (1, 0)})
    assert choice.goal == (1, 1)
    assert choice.reachable == 4 and choice.remaining == 2
    assert choose_coverage_target(safe, (0, 0), safe).goal is None
    assert choose_coverage_target(safe, (8, 8), set()).reachable == 0


def test_sweep_uses_pose_and_grid_bounds() -> None:
    assert swept_at_pose(Pose(0.1, 0.1, 0), 0.21, 0.2, 2, 2) == {
        (0, 0), (1, 0), (0, 1)
    }


def run_small_mission() -> dict:
    config = SimulationConfig(
        world=World(1.4, 1.4, (), Dock(0.3, 0.3)),
        initial_pose=Pose(0.7, 0.7, 0),
        robot_radius_m=0.1,
        cleaning_radius_m=0.15,
        sensor=RangeSensorConfig(beam_count=180, max_range_m=3),
    )
    engine = SimulationEngine(config)
    initial = engine.apply_command("coverage")
    assert initial["navigation"]["status"] == "found"
    assert not initial["running"]
    engine.start()
    for _ in range(1200):
        final = engine.step(0.2)
        if not final["running"]:
            break
    assert final["navigation"]["status"] == "known_region_exhausted"
    assert final["coverage_mission"]["remaining_at_plan"] == 0
    assert final["coverage_mission"]["targets_selected"] > 1
    assert final["metrics"]["coverage_percent"] > initial["metrics"]["coverage_percent"]
    assert final["metrics"]["blocked_motion_events"] == 0
    # Exhausting known safe centres is not a claim of full room coverage.
    assert final["metrics"]["coverage_percent"] < 100
    assert engine.reset()["coverage_mission"]["enabled"] is False
    return final


def test_small_room_coverage_is_deterministic() -> None:
    assert run_small_mission() == run_small_mission()
