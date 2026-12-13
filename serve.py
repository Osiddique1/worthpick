"""Local preview server for WorthPick.
Run:  python serve.py   then open http://localhost:8000
Why not plain "python -m http.server"? On Windows it can send .js files as "text/plain",
and browsers then refuse to run the 3D intro (it stays on "Loading the shelf").
This script forces the correct file types."""
import http.server, socketserver, mimetypes

TYPES = {".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml",
         ".woff2": "font/woff2", ".webmanifest": "application/manifest+json", ".json": "application/json"}
for ext, t in TYPES.items():
    mimetypes.add_type(t, ext)

class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, **TYPES}

with socketserver.TCPServer(("127.0.0.1", 8000), Handler) as httpd:
    print("WorthPick preview: http://localhost:8000  (Ctrl+C to stop)")
    httpd.serve_forever()
