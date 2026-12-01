from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
ROOT = Path(__file__).resolve().parent
class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)
    def end_headers(self):
        path = self.path.split("?", 1)[0]
        if path in ("/style.min.css", "/script.min.js"):
            self.send_header("Cache-Control", "public, max-age=3600, stale-while-revalidate=86400")
        else:
            self.send_header("Cache-Control", "no-cache")
        super().end_headers()
if __name__ == "__main__":
    print("Open http://localhost:8000. Press Ctrl+C to stop.")
    ThreadingHTTPServer(("127.0.0.1", 8000), Handler).serve_forever()
