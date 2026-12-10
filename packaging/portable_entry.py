"""Self-contained Windows classroom launcher with actionable startup diagnostics."""

from __future__ import annotations

import argparse
import logging
import os
import socket
import sys
import tempfile
import threading
import time
import webbrowser
from logging.handlers import RotatingFileHandler
from pathlib import Path
from typing import TextIO

LOG = logging.getLogger("cleanmind.launcher")


def configure_logging(override: Path | None) -> Path:
    """Keep the log outside the extracted bundle, including read-only folders."""
    root = Path(os.environ.get("LOCALAPPDATA") or Path.home()) / "CleanMind" / "Logs"

    def open_log(path: Path) -> RotatingFileHandler:
        path.parent.mkdir(parents=True, exist_ok=True)
        return RotatingFileHandler(path, maxBytes=1_000_000, backupCount=2, encoding="utf-8")

    path = (override if override is not None else root / "startup.log").resolve()
    fallback_reason = None
    try:
        handler = open_log(path)
    except OSError as exc:
        # Keep a caller's explicit path strict. A managed profile's default
        # directory, however, must not prevent an otherwise healthy launch.
        if override is not None:
            raise
        fallback_reason = exc
        path = (Path(tempfile.mkdtemp(prefix="CleanMind-")) / "startup.log").resolve()
        handler = open_log(path)
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s %(levelname)s %(name)s: %(message)s",
        handlers=[handler, logging.StreamHandler(sys.stderr)],
        force=True,
    )
    if fallback_reason is not None:
        LOG.warning("Default startup log unavailable (%s); using %s", fallback_reason, path)
    return path


def write_console(message: str, stream: TextIO | None) -> None:
    """A redirected or legacy console must not decide whether the app runs."""
    if stream is None:
        return
    try:
        # Keep the full path in the UTF-8 diagnostic file. An older Windows
        # code page can display escapes while preserving the usable local URL.
        if stream.encoding:
            message = message.encode(stream.encoding, "backslashreplace").decode(stream.encoding)
        print(message, file=stream, flush=True)
    except (OSError, ValueError):
        # A detached or closed console should not block the server or dialog.
        pass


def notify(message: str, *, error: bool = True) -> None:
    """Show an actionable native Windows message even when the console closes."""
    if sys.platform == "win32":
        try:
            import ctypes

            ctypes.windll.user32.MessageBoxW(None, message, "CleanMind AI Lab", 0x10 if error else 0x40)
            return
        except Exception:
            LOG.exception("Could not display Windows message")
    write_console(message, sys.stderr)


def bind_listener(port: int | None) -> socket.socket:
    """Prefer 8000; if unavailable choose an OS-assigned free loopback port.

    An explicitly supplied port never silently changes. Binding once and
    passing the open socket to Uvicorn avoids a free-port race.
    """
    candidates = (8000, 0) if port is None else (port,)
    for candidate in candidates:
        listener = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        try:
            # Prevent a second Windows process from reusing this endpoint.
            if sys.platform == "win32" and hasattr(socket, "SO_EXCLUSIVEADDRUSE"):
                listener.setsockopt(socket.SOL_SOCKET, socket.SO_EXCLUSIVEADDRUSE, 1)
            listener.bind(("127.0.0.1", candidate))
            return listener
        except OSError:
            listener.close()
            if candidate == candidates[-1]:
                raise
            LOG.warning("Default port 8000 unavailable; choosing a free local port")
    raise RuntimeError("No loopback listener available")


def open_browser(url: str) -> bool:
    """Prefer the Windows shell's URL association; try Python's browser fallback."""
    if sys.platform == "win32":
        try:
            os.startfile(url)
            return True
        except OSError:
            LOG.warning("Windows URL association failed; trying browser fallback", exc_info=True)
    try:
        return bool(webbrowser.open(url, new=2))
    except Exception:
        LOG.exception("Could not open default browser")
        return False


def serve(args: argparse.Namespace, log_path: Path) -> None:
    # Keep runtime imports inside the guarded startup path so import errors
    # are logged instead of closing the double-clicked console silently.
    import uvicorn
    from cleanmind.classroom import create_classroom_app

    root = Path(getattr(sys, "_MEIPASS", Path(__file__).resolve().parent))
    LOG.info("Bundle: %s", root)
    app = create_classroom_app(root / "presentation")
    with bind_listener(args.port) as listener:
        port = listener.getsockname()[1]
        url = f"http://127.0.0.1:{port}"
        server = uvicorn.Server(uvicorn.Config(
            app, host="127.0.0.1", port=port, loop="asyncio",
            http="h11", ws="websockets", log_config=None,
        ))
        LOG.info("Starting local presentation: %s", url)
        write_console(f"CleanMind AI Lab: {url}\nStartup log: {log_path}\nKeep this window open. Ctrl+C to stop.", sys.stdout)

        def open_when_ready() -> None:
            for _ in range(300):
                if server.started:
                    LOG.info("Local presentation ready at %s", url)
                    if not open_browser(url):
                        LOG.error("Automatic browser launch failed; manual URL: %s", url)
                        notify(
                            f"The presentation is running.\nOpen this address in your browser:\n{url}\n\n"
                            f"Diagnostic log:\n{log_path}", error=False,
                        )
                    return
                if server.should_exit:
                    return
                time.sleep(0.1)
            LOG.error("Server did not become ready in 30 seconds")
            server.should_exit = True

        if not args.no_browser:
            threading.Thread(target=open_when_ready, daemon=True).start()
        server.run(sockets=[listener])
        if not server.started:
            raise RuntimeError("The local presentation server did not start.")
        LOG.info("Local presentation stopped")


def main() -> int:
    parser = argparse.ArgumentParser(description="CleanMind AI Lab portable classroom")
    parser.add_argument("--port", type=int, default=None)
    parser.add_argument("--no-browser", action="store_true", help="Diagnostic/automation mode; no dialogs")
    parser.add_argument("--log-file", type=Path, default=None)
    args = parser.parse_args()
    log_path = None
    try:
        log_path = configure_logging(args.log_file)
        if args.port is not None and not 1024 <= args.port <= 65535:
            raise ValueError("Port must be between 1024 and 65535.")
        serve(args, log_path)
        return 0
    except KeyboardInterrupt:
        return 0
    except (Exception, SystemExit) as exc:
        LOG.exception("CleanMind startup failed")
        location = str(log_path) if log_path else "Log initialization failed; use DIAGNOSE.cmd."
        message = f"CleanMind could not start.\n\n{exc}\n\nDiagnostic log:\n{location}\n\nExtract the complete ZIP and keep _internal beside CleanMind.exe."
        write_console(message, sys.stderr)
        if not args.no_browser:
            notify(message)
        return 1


if __name__ == "__main__":
    sys.exit(main())
