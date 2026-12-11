from dataclasses import replace

import pytest

from cleanmind.battery import battery_decision, energy_cost, estimate_return_energy
from cleanmind.models import Dock, Pose, World
from cleanmind.sensors import RangeSensorConfig
from cleanmind.simulation import SimulationConfig, SimulationEngine, create_baseline_config


def test_energy_and_reserve() -> None:
    assert energy_cost(10, 0.2, 0) == pytest.approx(0.17)
    assert estimate_return_energy(5, 0.2, 0.25, 1.2) > 2
    assert battery_decision(21, None) == "cleaning"
    assert battery_decision(19, 3) == "returning"
    assert battery_decision(19, None) == "dock_unreachable"
    assert battery_decision(1, 3) == "insufficient_reserve"
    assert battery_decision(0, 3) == "battery_empty"


def test_return_charge_and_resume_preserves_coverage() -> None:
    config = create_baseline_config()
    config = replace(config, initial_battery_percent=19,
                     sensor=replace(config.sensor, beam_count=180))
    engine = SimulationEngine(config)
    initial = engine.apply_command("battery_mission")
    assert initial["battery_mission"]["phase"] == "returning"
    engine.start()
    seen = set()
    for _ in range(400):
        state = engine.step(0.2)
        phase = state["battery_mission"]["phase"]
        seen.add(phase)
        if phase in ("returning", "charging"):
            assert state["coverage"]["cleaned_cells"] == initial["coverage"]["cleaned_cells"]
        if state["battery_mission"]["charge_cycles"]:
            break
    assert {"returning", "charging", "cleaning"} <= seen
    assert state["battery_mission"]["charge_cycles"] == 1
    assert state["robot"]["battery_percent"] == pytest.approx(80)
    assert state["robot"]["pose"]["x"] == pytest.approx(0.7)
    assert state["robot"]["pose"]["y"] == pytest.approx(0.7)
    assert state["coverage"]["cleaned_cells"] == initial["coverage"]["cleaned_cells"]
    assert state["metrics"]["blocked_motion_events"] == 0
    assert state["running"]
    assert engine.reset()["battery_mission"]["phase"] == "idle"


def test_unknown_dock_and_empty_battery_fail_closed() -> None:
    config = SimulationConfig(
        world=World(8, 8, (), Dock(7, 7)),
        initial_pose=Pose(1.3, 1.1, 0), initial_battery_percent=19,
        sensor=RangeSensorConfig(beam_count=180, max_range_m=2),
    )
    engine = SimulationEngine(config)
    state = engine.apply_command("battery_mission")
    assert state["battery_mission"]["reason"] == "dock_unreachable"
    engine.start()
    assert engine.step()["robot"]["pose"] == state["robot"]["pose"]
    empty = SimulationEngine(replace(config, initial_battery_percent=0))
    empty.start()
    before = empty.snapshot()
    assert empty.step()["robot"]["pose"] == before["robot"]["pose"]
    assert not empty.snapshot()["running"]


def test_insufficient_return_reserve_never_starts_motion() -> None:
    config = create_baseline_config()
    config = replace(config, initial_battery_percent=1,
                     sensor=replace(config.sensor, beam_count=180))
    engine = SimulationEngine(config)
    state = engine.apply_command("battery_mission")
    assert state["battery_mission"]["reason"] == "insufficient_reserve"
    engine.start()
    after = engine.step(0.1)
    assert after["robot"]["pose"] == state["robot"]["pose"]
    assert not after["running"]


@pytest.mark.parametrize(("battery", "dt", "expected"), [(20.0, 0.1, 1.0), (79.8, 0.1, 0.2), (80.0, 0.1, 0.0)])
def test_charged_increment_matches_the_displayed_accelerated_model(battery, dt, expected) -> None:
    from cleanmind.battery import charging_increment

    assert charging_increment(battery, dt) == pytest.approx(expected)
