# CleanMind AI Lab Frontend

The frontend is a React + TypeScript presentation shell with a Three.js room renderer. It receives simulation state from the local Python API; it does not calculate robot decisions.

## One-command launch on Windows

From the repository root, run:

~~~powershell
.\scripts\start-dev.ps1
~~~

On the first launch, the script creates the Python environment and installs dependencies. That setup step requires internet access. Once dependencies are installed, the presentation itself runs locally and does not call a cloud AI service.

The launcher opens:
- Presentation: http://127.0.0.1:5173
- Python API documentation: http://127.0.0.1:8000/docs

Close the two service console windows to stop the local servers.

## Manual development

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
npm ci
npm run dev
~~~

Use the committed `package-lock.json` for fresh development, classroom preparation, CI, and portable packaging. If you change dependencies intentionally, review `package.json` and the lockfile together, then verify a clean `npm ci`. The lockfile fixes the npm dependency graph; Python dependencies and byte-for-byte Windows package reproducibility are separate. See the [npm clean install reference](https://docs.npmjs.com/cli/v11/commands/npm-ci/).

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
