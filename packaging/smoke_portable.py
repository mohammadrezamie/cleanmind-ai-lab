"""Smoke test a relocated bundle, including exact source and WebSocket telemetry."""
import json
import os
import socket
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
    # Exercise the paths used on a Persian Windows desktop, not just ASCII CI paths.
    localized = "\u0627\u0631\u0627\u0626\u0647"
    with tempfile.TemporaryDirectory(prefix=f"CleanMind {localized} ") as directory:
        shutil.unpack_archive(archive, directory)
        exe = Path(directory) / "CleanMind" / "CleanMind.exe"
        env = dict(os.environ)
        env["PATH"] = str(Path(os.environ["SystemRoot"]) / "System32")
        env.pop("PYTHONPATH", None)
        env.pop("PYTHONHOME", None)
        local_profile = Path(directory) / f"Classroom profile {localized}"
        env["LOCALAPPDATA"] = str(local_profile)
        # Do not let a UTF-8 runner mask an older redirected console.
        env["PYTHONIOENCODING"] = "cp1252"
        env["PIP_NO_INDEX"] = "1"
        env["npm_config_offline"] = "true"
        assert (exe.parent / "DIAGNOSE.cmd").is_file()
        fiber_notices = exe.parent / "third-party-notices/npm/@react-three/fiber"
        assert any(
            path.is_file() and path.stat().st_size
            and path.name.lower().startswith(("license", "copying"))
            for path in fiber_notices.glob("*")
        ), "Missing React Three Fiber license in the relocated archive"
        log = Path(directory) / "explicit-startup.log"
        process = subprocess.Popen(
            [str(exe), "--no-browser", "--port", "8013", "--log-file", str(log)],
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
            assert log.is_file()
            log_text = log.read_text(encoding="utf-8")
            assert "http://127.0.0.1:8013" in log_text and localized in log_text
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
            home = json.loads(request("/api/sessions", {
                "seed": 7, "beam_count": 180, "room_layout": "iranian-home",
            }))
            assert home["snapshot"]["room_layout"] == "iranian-home"
            assert len(home["snapshot"]["world"]["floor_outline"]) == 6
            assert len(home["snapshot"]["world"]["obstacles"]) == 12
            home_step = json.loads(request(
                "/api/sessions/" + home["session_id"] + "/commands",
                {"command": "single_step"},
            ))
            assert home_step["tick"] == 1
            assert home_step["world"] == home["snapshot"]["world"]
            apartment = json.loads(request("/api/sessions", {
                "seed": 7, "beam_count": 180, "room_layout": "apartment",
            }))
            apartment_world = apartment["snapshot"]["world"]
            assert len(apartment_world["floor_outline"]) == 8
            assert len(apartment_world["obstacles"]) == 29
            assert len(apartment_world["zones"]) == 7
            assert {"bath-shower", "wc-toilet", "bath-basin", "wc-basin"} <= {
                item["id"] for item in apartment_world["obstacles"]
            }
            apartment_step = json.loads(request(
                "/api/sessions/" + apartment["session_id"] + "/commands",
                {"command": "single_step"},
            ))
            assert apartment_step["tick"] == 1
            assert apartment_step["world"] == apartment_world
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

        # Exercise the normal default-port selection, without assuming that
        # the hosted runner has an interactive default browser.
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as occupied:
            occupied.bind(("127.0.0.1", 0))
            occupied.listen(1)
            failure_log = Path(directory) / "occupied-port.log"
            failed = subprocess.run(
                [str(exe), "--no-browser", "--port", str(occupied.getsockname()[1]),
                 "--log-file", str(failure_log)], cwd=directory, env=env,
                capture_output=True, timeout=30, check=False,
            )
            assert failed.returncode != 0
            assert "CleanMind startup failed" in failure_log.read_text(encoding="utf-8")
            assert b"Diagnostic log:" in failed.stderr

        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as default_port:
            try:
                default_port.setsockopt(socket.SOL_SOCKET, socket.SO_EXCLUSIVEADDRUSE, 1)
                default_port.bind(("127.0.0.1", 8000))
                default_port.listen(1)
            except OSError:
                # Already unavailable: the launcher must still select a free port.
                pass
            auto_log = local_profile / "CleanMind" / "Logs" / "startup.log"
            auto = subprocess.Popen(
                [str(exe), "--no-browser"],
                cwd=directory, env=env,
            )
            try:
                for _ in range(60):
                    if auto.poll() is not None:
                        raise RuntimeError(f"Automatic port launcher exited: {auto.returncode}")
                    content = auto_log.read_text(encoding="utf-8") if auto_log.exists() else ""
                    urls = [line.split("Starting local presentation: ", 1)[1].strip()
                            for line in content.splitlines()
                            if "Starting local presentation: " in line]
                    url = urls[-1] if urls else None
                    if url:
                        assert url.startswith("http://127.0.0.1:")
                        assert int(url.rsplit(":", 1)[1]) != 8000
                        try:
                            with urllib.request.urlopen(url + "/api/health", timeout=2) as response:
                                if json.loads(response.read())["status"] == "ok":
                                    break
                        except (OSError, ValueError):
                            pass
                    time.sleep(0.5)
                else:
                    raise RuntimeError("Automatic fallback port health check timed out")
                assert "Default port 8000 unavailable" in content and localized in content
                assert not (exe.parent / "startup.log").exists()
                print("Default-port fallback, occupied-port diagnostics and the localized default log passed.")
            finally:
                auto.terminate()
                auto.wait(timeout=20)


if __name__ == "__main__":
    main()
