import io
import runpy
from pathlib import Path

PERSIAN_PATH = "\u0627\u0631\u0627\u0626\u0647"

write_console = runpy.run_path(
    str(Path(__file__).resolve().parents[2] / "packaging" / "portable_entry.py")
)["write_console"]


def test_redirected_legacy_console_keeps_the_recovery_url():
    data = io.BytesIO()
    stream = io.TextIOWrapper(data, encoding="cp1252", errors="strict")
    write_console(f"http://127.0.0.1:8013\nStartup log: {PERSIAN_PATH}", stream)
    assert data.getvalue().decode("cp1252") == (
        "http://127.0.0.1:8013\nStartup log: "
        "\\u0627\\u0631\\u0627\\u0626\\u0647\n"
    )


def test_unicode_and_unavailable_console():
    message = f"Startup log: {PERSIAN_PATH}"
    data = io.BytesIO()
    stream = io.TextIOWrapper(data, encoding="utf-8", errors="strict")
    write_console(message, stream)
    assert data.getvalue().decode("utf-8") == message + "\n"
    stream.close()
    write_console(message, stream)
    write_console(message, None)
