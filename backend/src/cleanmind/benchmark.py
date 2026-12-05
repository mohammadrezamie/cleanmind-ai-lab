"""Paired, deterministic controller comparison using independent Python engines."""

from dataclasses import replace
from typing import Any

from cleanmind.simulation import SimulationEngine, create_baseline_config

DT_S = 0.1
SAMPLE_TICKS = 10
CONTROLLERS = ("baseline", "integrated_mission")


def run_benchmark(
    seed: int = 7, duration_s: int = 20, moving_cart: bool = False,
    initial_battery: float = 100.0,
) -> dict[str, Any]:
    """Run both controllers for an equal time budget, sampling every second.

    Stop states are retained rather than restarting stopped controllers. The
    comparison clock is independent of each controller's elapsed active time.
    The same starting world is used, but the cart can yield differently in
    each run; those simulator interventions are measured separately.
    """
    if type(duration_s) is not int or not 1 <= duration_s <= 30:
        raise ValueError("duration must be an integer between 1 and 30 seconds")
    base = create_baseline_config()
    config = replace(
        base, sensor=replace(base.sensor, beam_count=180, noise_std_m=0.0),
        initial_battery_percent=initial_battery, moving_cart=moving_cart,
    )
    engines = [SimulationEngine(config, seed) for _ in CONTROLLERS]
    states = []
    for engine, controller in zip(engines, CONTROLLERS, strict=True):
        state = engine.apply_command(controller)
        if state["battery_mission"]["phase"] not in ("blocked", "complete"):
            engine.start()
            state = engine.snapshot()
        states.append(state)

    frames = [{"time_s": 0, "snapshots": [
        {**state, "sequence": 0} for state in states
    ]}]
    for tick in range(1, duration_s * SAMPLE_TICKS + 1):
        for i, engine in enumerate(engines):
            if states[i]["running"]:
                states[i] = engine.step(DT_S)
        if tick % SAMPLE_TICKS == 0:
            frames.append({
                "time_s": tick // SAMPLE_TICKS,
                "snapshots": [{**state, "sequence": tick} for state in states],
            })

    return {
        "seed": seed, "duration_s": duration_s, "dt_s": DT_S,
        "sample_interval_s": 1, "beam_count": 180, "noise_std_m": 0.0,
        "initial_battery_percent": initial_battery,
        "scenario": "moving-room" if moving_cart else "baseline-room",
        "controllers": list(CONTROLLERS), "frames": frames,
    }
