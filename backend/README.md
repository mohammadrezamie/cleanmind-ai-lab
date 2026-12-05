# Python Simulation Core

This package contains the headless simulation engine. It has no web-server dependency and can be tested independently from the future frontend.

## Requirements

- Python 3.11 or newer

## Windows PowerShell

~~~powershell
cd backend
py -3.11 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -e ".[dev]"
pytest
ruff check src tests
python -m cleanmind.demo --ticks 200 --seed 7
~~~

## macOS / Linux

~~~bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
python -m pip install -e ".[dev]"
pytest
python -m cleanmind.demo --ticks 200 --seed 7
~~~

The demo uses a fixed random seed by default. Repeating the same command should produce the same simulation trace and metrics.

## Current scope

The current behaviour is a deliberately simple reactive baseline used to validate geometry, range sensing, motion, deterministic stepping, and metrics. It is not yet the final coverage planner or the advanced autonomy stack described in the project specification.
