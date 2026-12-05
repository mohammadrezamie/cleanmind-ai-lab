"""Configuration remains independent of the runtime engine."""

from dataclasses import FrozenInstanceError, replace

import pytest

from cleanmind.simulation import SimulationConfig as LegacyConfig
from cleanmind.simulation import create_baseline_config as legacy_factory
from cleanmind.simulation_config import SimulationConfig, create_baseline_config


def test_legacy_imports_reference_the_same_configuration_objects() -> None:
    assert LegacyConfig is SimulationConfig
    assert legacy_factory is create_baseline_config


@pytest.mark.parametrize("layout", ["baseline", "iranian-home", "apartment"])
def test_scenario_factory_preserves_layout_and_initial_pose(layout) -> None:
    config = create_baseline_config(layout)
    assert config.room_layout == layout
    assert config.initial_battery_percent == 100.0
    assert config == create_baseline_config(layout)
    with pytest.raises(FrozenInstanceError):
        config.initial_battery_percent = 50.0


@pytest.mark.parametrize(
    "change",
    [
        {"robot_radius_m": 0.0},
        {"cleaning_radius_m": -1.0},
        {"grid_resolution_m": 0.0},
        {"initial_battery_percent": 101.0},
        {"max_linear_speed_mps": 0.0},
        {"max_angular_speed_rps": float("nan")},
    ],
)
def test_configuration_rejects_invalid_replacements(change) -> None:
    with pytest.raises(ValueError):
        replace(create_baseline_config(), **change)
