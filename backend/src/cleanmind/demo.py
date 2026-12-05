"""Run a short deterministic headless simulation from the command line."""

from __future__ import annotations

import argparse
import json

from cleanmind.simulation import SimulationEngine


def main() -> None:
    parser = argparse.ArgumentParser(description="Run the CleanMind baseline simulation.")
    parser.add_argument("--ticks", type=int, default=200, help="Number of fixed simulation steps.")
    parser.add_argument("--seed", type=int, default=7, help="Deterministic random seed.")
    parser.add_argument("--dt", type=float, default=0.1, help="Duration of each simulation step.")
    args = parser.parse_args()

    if args.ticks < 1:
        parser.error("--ticks must be at least 1")

    engine = SimulationEngine(seed=args.seed)
    engine.start()
    snapshot = engine.snapshot()
    for _ in range(args.ticks):
        snapshot = engine.step(args.dt)
    engine.pause()

    report = {
        "ticks": snapshot["tick"],
        "seed": snapshot["seed"],
        "robot_pose": snapshot["robot"]["pose"],
        "metrics": snapshot["metrics"],
    }
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
