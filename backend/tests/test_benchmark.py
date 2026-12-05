from dataclasses import replace

import pytest

from cleanmind.benchmark import run_benchmark
from cleanmind.simulation import SimulationEngine, create_baseline_config


def test_paired_benchmark_replays_and_matches_independent_baseline() -> None:
    result = run_benchmark(seed=7, duration_s=2)
    assert result == run_benchmark(seed=7, duration_s=2)
    assert result["controllers"] == ["baseline", "integrated_mission"]
    assert [frame["time_s"] for frame in result["frames"]] == [0, 1, 2]
    first = result["frames"][0]["snapshots"]
    assert first[0]["robot"]["pose"] == first[1]["robot"]["pose"]
    assert first[0]["world"] == first[1]["world"]
    assert first[0]["sensors"] == first[1]["sensors"]
    assert first[0]["coverage"] == first[1]["coverage"]
    base = create_baseline_config()
    engine = SimulationEngine(replace(base, sensor=replace(base.sensor, beam_count=180)), 7)
    engine.apply_command("baseline")
    engine.start()
    for _ in range(20):
        expected = engine.step(0.1)
    actual = result["frames"][-1]["snapshots"][0]
    assert actual == {**expected, "sequence": 20}
    for frame in result["frames"]:
        assert all(state["simulation_time_s"] <= frame["time_s"] for state in frame["snapshots"])


def test_empty_energy_stops_without_fabricated_motion() -> None:
    result = run_benchmark(duration_s=2, initial_battery=0)
    first, last = result["frames"][0]["snapshots"], result["frames"][-1]["snapshots"]
    for before, after in zip(first, last, strict=True):
        assert before["robot"]["pose"] == after["robot"]["pose"]
        assert before["coverage"] == after["coverage"]
        assert after["metrics"]["distance_travelled_m"] == 0
        assert not after["running"]


@pytest.mark.parametrize("duration", [0, 31, 1.5, True])
def test_bounded_benchmark(duration) -> None:
    with pytest.raises(ValueError):
        run_benchmark(duration_s=duration)
