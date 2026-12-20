"""Behind the triceratops' frill the back comes down to a neck: the hump over the shoulders was as high as the frill stands, and came through it when the head went up.
Lowers and narrows what is above the shoulder joints, from the middle of the ribs forward. Run once after frill.py."""
import json, struct, sys, numpy as np
D = sys.argv[1]; b = bytearray(open(f'{D}/trike.bin', 'rb').read()); n = struct.unpack('<I', b[:4])[0]; h = json.loads(b[4:4 + n]); at = 4 + n; names = [x[0] for x in h['bones']]; HD = names.index('head'); lo, hi = map(np.array, h['box'])
sm = lambda a, c, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (c - a), 0, 1)); part = {names.index(k) for k in names if k[:3] in ('hum', 'rad', 'mcR', 'mcL', 'fin', 'fem', 'tib', 'met', 'toe', 'jaw', 'ton', 'eye', 'lid')}
def norm(p, F): N = np.zeros_like(p); fn = np.cross(p[F[:, 1]] - p[F[:, 0]], p[F[:, 2]] - p[F[:, 0]]); [np.add.at(N, F[:, i], fn) for i in range(3)]; return N / np.maximum(1e-9, np.linalg.norm(N, axis=1, keepdims=True))
for L in '012':
    o = h['lods'][L]; N = o['n']; G = lambda k, t: np.frombuffer(b, t, N * o[k][1], at + o[k][0]).reshape(N, -1); p = lo + (hi - lo) * G('position', '<u2')[:, :3] / 65535; bi, bw = G('bi', 'u1'), G('bw', 'u1') / 255.
    wh = (bw * (bi == HD)).sum(1); wl = (bw * np.isin(bi, list(part))).sum(1); F = np.frombuffer(b, '<u2' if o['index'][2] == 'uint16' else '<u4', o['index'][1], at + o['index'][0]).reshape(-1, 3)
    k = sm(.35, 1.75, p[:, 0]) * (1 - sm(0, .6, wh)) * (1 - sm(.3, .9, wl)); y0 = 1.75; up = np.maximum(0, p[:, 1] - y0); q = p.copy(); q[:, 1] = p[:, 1] - up * .44 * k; q[:, 2] = p[:, 2] * (1 - .26 * k * sm(1.5, 2.2, p[:, 1]))
    a, c = norm(p, F), norm(q, F); nn = G('normal', 'i1')[:, :3] / 127.; nn = nn + (c - a); nn /= np.maximum(1e-9, np.linalg.norm(nn, axis=1, keepdims=True)); Q = np.clip(np.round((q - lo) / (hi - lo) * 65535), 0, 65535).astype('<u2'); moved = np.abs(q - p).max(1) > 1e-4; print(L, 'moved', moved.sum(), 'most', round(float(np.abs(q - p).max()), 2))
    for i in np.nonzero(moved)[0]: s = at + o['position'][0] + i * 8; b[s:s + 6] = Q[i].tobytes(); s = at + o['normal'][0] + i * 4; b[s:s + 3] = np.round(nn[i] * 127).astype('i1').tobytes()
open(f'{D}/trike.bin', 'wb').write(b)
