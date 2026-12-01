"""Local server for the TenZai SharpShooting site.

    python serve.py          -> http://localhost:8800/
    python serve.py 8765     -> another port

The 3D view is an ES module. On Windows, `python -m http.server` sends .js files as text/plain
(the type comes from the registry), and browsers refuse to run modules with that type. This server
always sends JavaScript and WebAssembly with the right types. GitHub Pages already does.
"""
import functools
import http.server
import os
import sys

TYPES = {'.js': 'text/javascript', '.mjs': 'text/javascript', '.wasm': 'application/wasm', '.json': 'application/json', '.glb': 'model/gltf-binary'}


class Handler(http.server.SimpleHTTPRequestHandler):
    def guess_type(self, path):
        ext = os.path.splitext(path)[1].lower()
        return TYPES.get(ext) or super().guess_type(path)


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8800
    root = os.path.dirname(os.path.abspath(__file__))
    server = http.server.ThreadingHTTPServer(('', port), functools.partial(Handler, directory=root))
    print(f'TenZai SharpShooting: http://localhost:{port}/  (Ctrl+C to stop)')
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == '__main__':
    main()
