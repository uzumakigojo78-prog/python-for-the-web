"""Serve the site on http://127.0.0.1:8765 for the browser checks (see CONTENT_FORMAT.md, Testing)."""
import functools
import http.server
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


http.server.ThreadingHTTPServer(("127.0.0.1", 8765), functools.partial(Quiet, directory=str(ROOT))).serve_forever()
