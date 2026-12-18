import http.server,os
class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(s,p):
        q=p.split('?')[0]
        if q.startswith('/__bake/'): return '/tmp/bake/'+q[8:]
        if q.startswith('/__mo/'): return '/tmp/mo/node_modules/meshoptimizer/'+q[6:]
        return '/home/claude/vr-lab'+q
    def log_message(s,*a): pass
http.server.ThreadingHTTPServer(('',8790),H).serve_forever()
