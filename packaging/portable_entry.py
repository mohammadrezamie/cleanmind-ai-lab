"""Windows portable classroom entry point; all data is relative to the bundle."""
import argparse
import socket
import sys
import threading
import time
import webbrowser
from pathlib import Path

import uvicorn

from cleanmind.classroom import create_classroom_app


def main() -> None:
    parser = argparse.ArgumentParser(description="CleanMind AI Lab portable classroom")
    parser.add_argument("--port", type=int, default=8000)
    parser.add_argument("--no-browser", action="store_true")
    args = parser.parse_args()
    if not 1024 <= args.port <= 65535:
        parser.error("port must be between 1024 and 65535")
    root = Path(getattr(sys, "_MEIPASS", Path(__file__).resolve().parent))
    app = create_classroom_app(root / "presentation")
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as listener:
        try:
            listener.bind(("127.0.0.1", args.port))
        except OSError as exc:
            parser.error(f"Cannot bind local port {args.port}: {exc}")
        server = uvicorn.Server(uvicorn.Config(
            app, host="127.0.0.1", port=args.port,
            loop="asyncio", http="h11", ws="websockets",
        ))
        url = f"http://127.0.0.1:{args.port}"
        print(f"CleanMind AI Lab: {url} (Ctrl+C to stop)", flush=True)

        def open_when_ready() -> None:
            for _ in range(300):
                if server.started:
                    webbrowser.open(url)
                    return
                if server.should_exit:
                    return
                time.sleep(0.1)

        if not args.no_browser:
            threading.Thread(target=open_when_ready, daemon=True).start()
        server.run(sockets=[listener])


if __name__ == "__main__":
    main()
