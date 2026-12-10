from dataclasses import replace

import pytest

from cleanmind.dynamic_world import moving_obstacle
from cleanmind.geometry import pose_collides
from cleanmind.models import Pose
from cleanmind.simulation import SimulationEngine, create_baseline_config


def test_cart_motion_reverses_deterministically() -> None:
    assert moving_obstacle(0).y == pytest.approx(0.25)
    assert moving_obstacle(4).y == pytest.approx(1.45)
    assert moving_obstacle(8).y == pytest.approx(2.65)
    assert moving_obstacle(12).y == pytest.approx(1.45)
    assert moving_obstacle(16) == moving_obstacle(0)


def test_scenario_switch_pause_and_reset() -> None:
    engine = SimulationEngine()
    initial = engine.apply_command("moving_room")
    assert initial["scenario"] == "moving-room"
    assert len(initial["world"]["obstacles"]) == 4
    assert engine.step() == initial
    engine.start()
    after = engine.step(0.1)
    assert after["world"]["obstacles"][-1]["y"] > initial["world"]["obstacles"][-1]["y"]
    assert after["dynamic_environment"]["cart_time_s"] == pytest.approx(0.1)
    assert after["coverage"]["cleanable_cell_count"] == initial["coverage"]["cleanable_cell_count"]
    assert engine.reset() == initial
    assert engine.apply_command("static_room")["scenario"] == "baseline-room"


def test_cart_yield_is_measured_not_hidden() -> None:
    class StationaryEngine(SimulationEngine):
        def _baseline_command(self, readings):
            return 0.0, 0.0, False

    config = replace(create_baseline_config(), initial_pose=Pose(2.375, 1.1, 0),
                     moving_cart=True)
    engine = StationaryEngine(config)
    engine.start()
    for _ in range(40):
        state = engine.step(0.1)
        assert not pose_collides(engine._pose.x, engine._pose.y,
                                 config.robot_radius_m, engine._current_world())
    assert state["dynamic_environment"]["cart_yields"] > 0
    assert state["dynamic_environment"]["robot_guard_events"] == 0


def test_dwa_in_moving_room_replays_and_reports_rejected_candidates() -> None:
    def replay():
        config = create_baseline_config()
        config = replace(config, moving_cart=True, sensor=replace(config.sensor, beam_count=180))
        engine = SimulationEngine(config)
        engine.apply_command("dwa", target=(13, 5))
        engine.start()
        rejected = 0
        for _ in range(100):
            state = engine.step(0.1)
            assert not pose_collides(engine._pose.x, engine._pose.y,
                                     config.robot_radius_m, engine._current_world())
            decision = state["local_planner"]["decision"]
            rejected += sum(c["score"] is None for c in decision["candidates"])
            if not state["running"]:
                break
        assert rejected > 0
        return state, rejected

    assert replay() == replay()



@pytest.mark.parametrize("layout,x,start,end", [
    ("baseline", 2.2, 0.25, 2.65),
    ("iranian-home", 1.85, 0.25, 3.35),
    ("apartment", 4.70, 1.60, 5.60),
])
def test_full_cart_route_is_physical_and_reversible(layout, x, start, end) -> None:
    from cleanmind.geometry import raycast_distance

    config = replace(create_baseline_config(layout), moving_cart=True)
    duration = (end - start) / 0.30
    for i in range(201):
        cart = moving_obstacle(2 * duration * i / 200, layout)
        assert cart.x == pytest.approx(x)
        assert start - 1e-9 <= cart.y <= end + 1e-9
        assert all(cart.right < o.left or cart.left > o.right
                   or cart.top < o.bottom or cart.bottom > o.top
                   for o in config.world.obstacles)
    assert moving_obstacle(duration, layout).y == pytest.approx(end)
    engine = SimulationEngine(config)
    initial = engine.snapshot()
    cart = moving_obstacle(0, layout)
    # From a point immediately left of the cart, the physical ray hits its face.
    distance, hit = raycast_distance(cart.x - 0.10, cart.y + 0.175, 0, 0.2,
                                    engine._current_world())
    assert hit and distance == pytest.approx(0.10)
    assert engine.step() == initial
    step = engine.apply_command("single_step")
    assert step["world"]["obstacles"][-1]["y"] == pytest.approx(start + 0.03)
    assert step["coverage"]["cleanable_cell_count"] == initial["coverage"]["cleanable_cell_count"]
    assert engine.reset() == initial


def test_blocked_curated_route_rejected() -> None:
    from cleanmind.models import RectObstacle

    base = create_baseline_config("apartment")
    blocked = replace(base.world, obstacles=base.world.obstacles + (
        RectObstacle("test-block", 4.8, 3.0, 0.2, 0.2),
    ))
    with pytest.raises(ValueError, match="route intersects static geometry"):
        replace(base, world=blocked, moving_cart=True)



def test_dynamic_dwa_waits_for_real_scan_clearance_and_resumes() -> None:
    base = create_baseline_config()
    config = replace(base, initial_pose=Pose(2.0, 0.425, 0), moving_cart=True,
                     sensor=replace(base.sensor, beam_count=180))
    engine = SimulationEngine(config)
    initial = engine.apply_command("dwa", target=(5, 2))
    assert initial["local_planner"]["decision"]["selected"] is None
    engine.start()
    first = engine.step(0.1)
    assert first["local_planner"]["status"] == "waiting_for_clearance"
    assert first["running"]
    assert first["robot"]["pose"] == initial["robot"]["pose"]
    assert first["dynamic_environment"]["wait_s"] == pytest.approx(0.1)
    for _ in range(29):
        state = engine.step(0.1)
        assert not pose_collides(engine._pose.x, engine._pose.y,
                                 config.robot_radius_m, engine._current_world())
        if state["dynamic_environment"]["wait_resumes"]:
            break
    assert state["dynamic_environment"]["wait_resumes"] == 1
    assert state["dynamic_environment"]["wait_timeouts"] == 0
    assert state["dynamic_environment"]["robot_guard_events"] == 0
    assert state["local_planner"]["status"] == "tracking"
    assert state["local_planner"]["decision"]["selected"] is not None
    assert engine.reset()["dynamic_environment"]["wait_s"] == 0


@pytest.mark.parametrize("moving", [False, True])
def test_dynamic_wait_is_bounded_and_static_mode_still_stops(moving) -> None:
    from cleanmind.dwa import Decision

    class BlockedEngine(SimulationEngine):
        def _evaluate_local(self, dt):
            return Decision((), None)

    engine = BlockedEngine(replace(create_baseline_config(), moving_cart=moving))
    initial = engine.apply_command("dwa", target=(10, 5))
    engine.start()
    for _ in range(40):
        state = engine.step(0.1)
        assert state["robot"]["pose"] == initial["robot"]["pose"]
        if not state["running"]:
            break
    assert not state["running"]
    assert state["local_planner"]["status"] == ("dynamic_wait_timeout" if moving else "blocked")
    assert state["dynamic_environment"]["wait_s"] == pytest.approx(3.0 if moving else 0)
    assert state["dynamic_environment"]["wait_timeouts"] == int(moving)
    assert state["dynamic_environment"]["wait_resumes"] == 0
    assert engine.step() == state
    engine.start()
    assert not engine.step()["running"]
