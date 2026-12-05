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

## Browser end-to-end test

Install Playwright's Chromium runtime once:

~~~bash
npx playwright install chromium
~~~

With the Python API dependencies installed, run:

~~~bash
npm run test:e2e
~~~

The Playwright configuration starts the local Python API and Vite server automatically. The browser test verifies the live connection, 3D canvas, actual Python source display, robot movement, pause, and deterministic reset.
