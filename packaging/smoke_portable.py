"""Smoke test a relocated bundle, including exact source and WebSocket telemetry."""
import json
import os
import subprocess
import sys
import tempfile
import time
import urllib.request
from pathlib import Path

from cleanmind.api import algorithm_source
from websockets.sync.client import connect

base = "http://127.0.0.1:8013"


def request(path, payload=None):
    data = None if payload is None else json.dumps(payload).encode()
    req = urllib.request.Request(base + path, data=data, headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=5) as response:
        return response.read()


def main():
    archive = Path(sys.argv[1]).resolve()
    import shutil
    with tempfile.TemporaryDirectory(prefix="CleanMind relocated ") as directory:
        shutil.unpack_archive(archive, directory)
        exe = Path(directory) / "CleanMind" / "CleanMind.exe"
        env = dict(os.environ)
        env["PATH"] = str(Path(os.environ["SystemRoot"]) / "System32")
        env.pop("PYTHONPATH", None)
        env.pop("PYTHONHOME", None)
        env["PIP_NO_INDEX"] = "1"
        env["npm_config_offline"] = "true"
        process = subprocess.Popen(
            [str(exe), "--no-browser", "--port", "8013"],
            cwd=directory, env=env,
        )
        try:
            for _ in range(60):
                if process.poll() is not None:
                    raise RuntimeError(f"Portable process exited: {process.returncode}")
                try:
                    if json.loads(request("/api/health"))["status"] == "ok":
                        break
                except (OSError, ValueError):
                    time.sleep(0.5)
            else:
                raise RuntimeError("Portable health check timed out")
            assert b"/assets/" in request("/")
            for name in ("baseline-reactive-avoidance", "occupancy-grid", "astar",
                         "systematic-coverage", "dwa", "battery-mission",
                         "integrated-mission", "range-sensor", "dijkstra"):
                actual = json.loads(request(f"/api/algorithms/{name}/source"))
                assert actual == algorithm_source(name), name
            comparison = json.loads(request("/api/route-comparison", {"scenario": "open"}))
            assert all(r["cost"] == 24 for r in comparison["results"])
            blocked = json.loads(request("/api/route-comparison", {"scenario": "blocked"}))
            assert all(r["status"] == "no_path" for r in blocked["results"])
            session = json.loads(request("/api/sessions", {"seed": 7, "beam_count": 180}))
            path = "/api/sessions/" + session["session_id"]
            planned = json.loads(request(path + "/commands", {"command": "navigate", "target": [10, 5]}))
            assert planned["navigation"]["status"] == "found"
            with connect("ws://127.0.0.1:8013" + path + "/stream", open_timeout=10) as ws:
                assert json.loads(ws.recv(timeout=10))["tick"] == 0
                state = json.loads(request(path + "/commands", {"command": "single_step"}))
                assert state["tick"] == 1
                for _ in range(20):
                    if json.loads(ws.recv(timeout=5))["tick"] == 1:
                        break
                else:
                    raise RuntimeError("No stepped WebSocket snapshot")
            print("Relocated portable ZIP: exact sources, HTTP and WebSocket passed.")
        finally:
            process.terminate()
            process.wait(timeout=20)


if __name__ == "__main__":
    main()
