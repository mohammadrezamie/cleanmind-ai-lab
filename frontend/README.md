# CleanMind AI Lab Frontend

The frontend is a React + TypeScript presentation shell with a Three.js room renderer. It receives simulation state from the local Python API; it does not calculate robot decisions.

## Run locally

Terminal 1 — Python API:

~~~powershell
cd backend
py -3.11 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -e ".[dev]"
uvicorn cleanmind.api:app --reload --host 127.0.0.1 --port 8000
~~~

Terminal 2 — frontend:

~~~powershell
cd frontend
npm install
npm run dev
~~~

Open http://127.0.0.1:5173.

The Vite development server proxies /api and WebSocket traffic to the Python API on port 8000.
