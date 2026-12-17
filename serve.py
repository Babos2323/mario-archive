"""Launch the site on this computer only. No packages required."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
import webbrowser

SITE = Path(__file__).resolve().parent
PUBLIC = {"/index.html", "/style.css", "/game.js", "/art.js", "/site.js",
          "/scenery.js", "/landscape.png", "/mario-transparent.png",
          "/title.svg", "/cap.svg"}
PUBLIC.update("/fonts/" + font.name for font in (SITE / "fonts").glob("*.woff2"))


class SiteHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(SITE), **kwargs)

    def send_head(self):
        path = urlsplit(self.path).path
        if path == "/":
            path = "/index.html"
        if path not in PUBLIC:
            self.send_error(404)
            return None
        self.path = path
        return super().send_head()


if __name__ == "__main__":
    try:
        server = ThreadingHTTPServer(("127.0.0.1", 8000), SiteHandler)
    except OSError:
        server = ThreadingHTTPServer(("127.0.0.1", 0), SiteHandler)
    with server:
        url = f"http://127.0.0.1:{server.server_port}/"
        print(f"Марио Архив   {url}   |   Ctrl+C для остановки")
        webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
