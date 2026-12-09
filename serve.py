import functools
import http.server
import threading
import webbrowser
from pathlib import Path

APP_DIR = Path(__file__).resolve().parent / "shanhe" / "dist"
PORT = 8188


class QuietHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".js": "application/javascript; charset=utf-8",
        ".mjs": "application/javascript; charset=utf-8",
        ".glb": "model/gltf-binary",
        ".webp": "image/webp",
        ".mp3": "audio/mpeg",
        ".css": "text/css; charset=utf-8",
        ".html": "text/html; charset=utf-8",
    }

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()


def main():
    handler = functools.partial(QuietHTTPRequestHandler, directory=str(APP_DIR))
    http.server.ThreadingHTTPServer.allow_reuse_address = True
    port = PORT
    for candidate in range(PORT, PORT + 20):
        try:
            httpd = http.server.ThreadingHTTPServer(("127.0.0.1", candidate), handler)
            port = candidate
            break
        except OSError:
            continue
    else:
        raise RuntimeError("No free local port found in 8188-8207")

    url = f"http://127.0.0.1:{port}/"
    print(f"山河游观展厅已启动：{url}")
    print("按 Ctrl+C 可关闭本地展厅服务。")
    threading.Timer(0.6, lambda: webbrowser.open(url)).start()
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n已关闭本地展厅服务。")
    finally:
        httpd.server_close()


if __name__ == "__main__":
    main()
