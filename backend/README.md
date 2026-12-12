# Python simulation engine

The Python package owns the robot's actual world, sensors, mapping, planning, coverage, local control, energy-aware mission and measured experiments. FastAPI provides the local API and WebSocket snapshot stream. See [source index](../PYTHON_ALGORITHMS.md) and [scientific guide](../docs/SCIENTIFIC_STUDY_GUIDE.md).

## Requirements

Python 3.11 or newer.

### Windows PowerShell

```powershell
cd backend
py -3.11 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -e ".[dev]"
pytest
ruff check src tests
python -m cleanmind.demo --ticks 200 --seed 7
uvicorn cleanmind.api:app --reload --host 127.0.0.1 --port 8000
```

### macOS / Linux

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -e ".[dev]"
pytest
ruff check src tests
python -m cleanmind.demo --ticks 200 --seed 7
uvicorn cleanmind.api:app --reload --host 127.0.0.1 --port 8000
```

API documentation: http://127.0.0.1:8000/docs. Repeated seeded headless runs are reproducible under the same configuration. The model uses known simulator pose and simplified geometry/energy; it is not physical hardware or independently implemented SLAM.
