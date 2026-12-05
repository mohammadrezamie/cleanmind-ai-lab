import pytest

from cleanmind.route_benchmark import run_route_comparison


@pytest.mark.parametrize("scenario", ["furnished", "open", "blocked"])
def test_identical_graph_deterministic_search_comparison(scenario) -> None:
    result = run_route_comparison(scenario)
    assert result == run_route_comparison(scenario)
    assert result["movement"] == "cardinal"
    assert result["cost_unit"] == "grid_cells"
    assert result["start"] not in result["blocked"]
    assert result["goal"] not in result["blocked"]
    a, d = result["results"]
    assert (a["algorithm"], d["algorithm"]) == ("astar", "dijkstra")
    assert a["status"] == d["status"]
    assert a["cost"] == d["cost"]
    for entry in (a, d):
        assert entry["expanded_count"] == len(set(entry["explored"]))
        assert not set(entry["explored"]) & set(result["blocked"])
        assert entry["explored"][0] == result["start"]
        if scenario == "blocked":
            assert entry["status"] == "no_path"
            assert entry["cost"] is None
            assert not entry["path"]
        else:
            assert entry["status"] == "found"
            assert entry["path"][0] == result["start"]
            assert entry["path"][-1] == result["goal"]
            assert entry["cost"] == len(entry["path"]) - 1
            assert not set(entry["path"]) & set(result["blocked"])
            for (x, y), (nx, ny) in zip(entry["path"], entry["path"][1:]):
                assert abs(x - nx) + abs(y - ny) == 1


def test_open_grid_cost_is_manhattan_distance() -> None:
    result = run_route_comparison("open")
    assert result["results"][0]["cost"] == 24


def test_unknown_scenario_rejected() -> None:
    with pytest.raises(ValueError, match="Unknown route scenario"):
        run_route_comparison("unknown")
