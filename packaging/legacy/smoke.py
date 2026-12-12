"""Exercise the relocated legacy archive and compare its real API to v1.0.1."""
import hashlib
import json
import os
import socket
import subprocess
import sys
import tempfile
import time
import urllib.request
import zipfile
from pathlib import Path

from websockets.sync.client import connect

ROOT = Path(__file__).resolve().parents[2]


def request(port, path, payload=None):
    data = None if payload is None else json.dumps(payload).encode()
    req = urllib.request.Request(f"http://127.0.0.1:{port}" + path, data=data,
                                 headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=15) as response:
        return response.read()


def obj(port, path, payload=None):
    return json.loads(request(port, path, payload))


def free_port():
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        return sock.getsockname()[1]


def start(command, path, port, log):
    env = dict(os.environ)
    env.pop("PYTHONHOME", None)
    env.pop("PYTHONPATH", None)
    env["PATH"] = str(Path(os.environ["SystemRoot"]) / "System32")
    args = command + ["--no-browser", "--port", str(port), "--log-file", str(log)]
    proc = subprocess.Popen(args, cwd=path, env=env)
    try:
        for _ in range(120):
            if proc.poll() is not None:
                raise RuntimeError(f"Launcher exited {proc.returncode}; log: {log.read_text(encoding='utf-8') if log.exists() else 'missing'}")
            try:
                if obj(port, "/api/health")["status"] == "ok":
                    return proc
            except (OSError, ValueError):
                time.sleep(0.5)
        raise RuntimeError("Launcher health check timed out")
    except BaseException:
        proc.terminate()
        proc.wait(timeout=20)
        raise


def main():
    archive = Path(sys.argv[1]).resolve()
    reference = ROOT / "legacy-input" / "modern" / "CleanMind"
    with tempfile.TemporaryDirectory(prefix="CleanMind relocated ") as directory:
        folder = Path(directory)
        with zipfile.ZipFile(archive) as z:
            assert z.testzip() is None
            z.extractall(folder)
        bundle = folder / "CleanMind"
        provenance = json.loads((bundle / "LEGACY-PROVENANCE.json").read_text())
        for base, field in [(bundle / "presentation", "presentationFiles"),
                            (bundle / "backend" / "src", "sourceFiles")]:
            actual = {p.relative_to(base).as_posix(): hashlib.sha256(p.read_bytes()).hexdigest()
                      for p in base.rglob("*") if p.is_file()}
            assert actual == provenance[field]
        a, b = free_port(), free_port()
        while a == b:
            b = free_port()
        processes = []
        try:
            processes.append(start([str(reference / "CleanMind.exe")], folder, a, folder / "reference.log"))
            processes.append(start([str(bundle / "runtime" / "python.exe"), str(bundle / "legacy_bootstrap.py")],
                                   folder, b, folder / "legacy.log"))
            assert request(a, "/") == request(b, "/")
            for name in ("baseline-reactive-avoidance", "occupancy-grid", "astar", "systematic-coverage",
                         "dwa", "battery-mission", "integrated-mission", "range-sensor", "dijkstra"):
                path = f"/api/algorithms/{name}/source"
                assert obj(a, path) == obj(b, path), name
            for port in (a, b):
                comparison = obj(port, "/api/route-comparison", {"scenario": "open"})
                assert all(r["cost"] == 24 for r in comparison["results"])
                blocked = obj(port, "/api/route-comparison", {"scenario": "blocked"})
                assert all(r["status"] == "no_path" for r in blocked["results"])
            for layout, outline, obstacles in [("iranian-home", 6, 12), ("apartment", 8, 29)]:
                sessions = [obj(port, "/api/sessions", {"seed": 7, "beam_count": 180, "room_layout": layout}) for port in (a, b)]
                assert sessions[0]["snapshot"]["world"] == sessions[1]["snapshot"]["world"]
                for port, session in zip((a, b), sessions):
                    state = session["snapshot"]
                    assert len(state["world"]["floor_outline"]) == outline
                    assert len(state["world"]["obstacles"]) == obstacles
                    path = "/api/sessions/" + session["session_id"]
                    with connect(f"ws://127.0.0.1:{port}" + path + "/stream", open_timeout=10) as ws:
                        assert json.loads(ws.recv(timeout=10))["tick"] == 0
                        step = obj(port, path + "/commands", {"command": "single_step"})
                        assert step["tick"] == 1
                        assert step["world"] == state["world"]
                        for _ in range(20):
                            if json.loads(ws.recv(timeout=5))["tick"] == 1:
                                break
                        else:
                            raise RuntimeError("Missing WebSocket step")
            print("PASS: relocated legacy runtime; identical HTML and source endpoints, both floor plans, route costs, real API and WebSocket.")
        finally:
            for proc in reversed(processes):
                if proc.poll() is None:
                    proc.terminate()
                proc.wait(timeout=20)


if __name__ == "__main__":
    main()
