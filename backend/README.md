# Python Simulation Core and Local API

This package contains the headless simulation engine and its local FastAPI adapter. The engine can be tested independently from the API and browser.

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
uvicorn cleanmind.api:app --reload --host 127.0.0.1 --port 8000
~~~

## macOS / Linux

~~~bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
python -m pip install -e ".[dev]"
pytest
ruff check src tests
python -m cleanmind.demo --ticks 200 --seed 7
uvicorn cleanmind.api:app --reload --host 127.0.0.1 --port 8000
~~~

The local API is available at http://127.0.0.1:8000. Interactive API documentation is available at http://127.0.0.1:8000/docs.

The demo uses a fixed random seed by default. Repeating the same command should produce the same simulation trace and metrics.

## Current simulation scope

The current robot controller is a deliberately simple reactive baseline used to validate geometry, range sensing, motion, deterministic stepping, and metrics. It is not yet the final coverage planner or the advanced autonomy stack described in the project specification.
