"""A classroom backup must be reproducible from the real Python comparison."""
import json
from pathlib import Path

from cleanmind.route_benchmark import run_route_comparison


def test_recorded_comparisons_reproduce_current_python_results() -> None:
    recording_path = (
        Path(__file__).resolve().parents[2] / "frontend" / "src" / "routeComparisonRecording.json"
    )
    recording = json.loads(recording_path.read_text(encoding="utf-8"))
    comparisons = recording["comparisons"]
    assert set(comparisons) == {"furnished", "open", "blocked"}
    for scenario in ("furnished", "open", "blocked"):
        # Check ordered expansions and complete paths, not just the headline counts.
        response = json.loads(json.dumps(run_route_comparison(scenario)))
        assert comparisons[scenario] == response, scenario
