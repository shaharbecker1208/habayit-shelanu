"""Local server with the same headers as vercel.json. python tests/serve.py 8792"""
import http.server, json, pathlib, sys, functools
R = pathlib.Path(__file__).parent.parent; H = json.loads((R / 'vercel.json').read_text('utf8'))['headers'][0]['headers']
class S(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        for h in H: self.send_header(h['key'], h['value'])
        self.send_header('Cache-Control', 'no-store'); super().end_headers()
http.server.ThreadingHTTPServer(('127.0.0.1', int(sys.argv[1])), functools.partial(S, directory=str(R / 'public'))).serve_forever()
