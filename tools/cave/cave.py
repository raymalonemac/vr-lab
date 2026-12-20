"""The caverns under the mountain (caverne-vr.js), made once, here: python3 tools/cave/cave.py
   cave.c holds the shape; this file says where the rooms, the passages, the stone icicles and the lamps are, turns the shape into
   triangles, paints the rock, works out the light of every lamp on it, and writes cave/hi.bin.gz and cave/lo.bin.gz."""
import numpy as np, ctypes, json, gzip, os, subprocess, sys
from skimage.measure import marching_cubes
import fast_simplification as fs
H = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(H, '..', '..', 'cave'); SO = '/tmp/cave.so'
subprocess.check_call(['gcc', '-O3', '-march=native', '-ffast-math', '-fopenmp', '-shared', '-fPIC', '-o', SO, os.path.join(H, 'cave.c'), '-lm']); C = ctypes.CDLL(SO)
F = np.float32; ptr = lambda a: a.ctypes.data_as(ctypes.POINTER(ctypes.c_float)); R = np.random.default_rng(7); fl = ctypes.c_float
#        x     z    rx  rz  floor  height
ROOMS = dict(porche=(0, -2, 6, 8, 0, 5.2), colonnes=(0, -32, 15, 12, -3, 11), lac=(-38, -48, 21, 17, -6, 14), cristaux=(36, -36, 14, 12, -4, 9.5), cathedrale=(2, -80, 25, 20, -8, 23), arc=(44, -78, 15, 13, -7, 10.5), lucioles=(-44, -92, 15, 13, -7.5, 8), foret=(26, -112, 14, 11, -9, 11), puits=(-14, -120, 13, 12, -9, 17))
PATHS = [[(0, 0, 13), (0, 0, 4)], [(0, 0, -8), (3, -1, -14), (-1, -2.2, -20), (0, -3, -25)], [(-11, -3, -33), (-19, -4, -39), (-24, -5.6, -43)], [(11, -3, -31), (19, -3.4, -29), (26, -4, -34)], [(0, -3, -41), (4, -5, -49), (-1, -6.8, -57), (1, -8, -64)], [(-44, -6, -61), (-50, -6.6, -70), (-46, -7.4, -81)], [(-32, -7.5, -90), (-26, -7.8, -84), (-19, -8, -82)], [(39, -4, -45), (48, -5.2, -55), (45, -6.6, -67)], [(32, -7, -80), (27, -7.6, -78), (21, -8, -80)], [(44, -7, -88), (41, -8, -99), (33, -8.9, -108)], [(15, -9, -113), (6, -9, -118), (-4, -9, -118)], [(-24, -9, -115), (-34, -8.4, -108), (-41, -7.6, -101)], [(-7, -8, -97), (-12, -8.6, -104), (-13, -9, -111)]]
RAD = [2.3, 2.2, 2.0, 2.0, 2.4, 1.9, 1.9, 2.1, 2.1, 1.9, 2.0, 1.9, 2.2]
PONDS = [(-43, -50, 12.5, 9.5, 2.0), (15, -89, 7, 5, 1.5), (-49, -95, 6.5, 6, 1.1), (-17, -124, 5, 4, 1.1)]
PF = [-6, -8, -7.5, -9]
rooms = np.array(list(ROOMS.values()), F); tun = np.array([[*a, *b, r] for P, r in zip(PATHS, RAD) for a, b in zip(P, P[1:])], F); ponds = np.array(PONDS, F)
def setup(con): C.set(len(rooms), ptr(rooms), len(tun), ptr(tun), len(con), ptr(con), len(ponds), ptr(ponds))
B0 = np.array([-64, -13.5, -137], F); B1 = np.array([64, 17.5, 14], F)
def grid(s):
    n = np.ceil((B1 - B0) / s).astype(int); G = np.empty((n[2], n[1], n[0]), F); C.grid(ptr(G), int(n[0]), int(n[1]), int(n[2]), fl(B0[0]), fl(B0[1]), fl(B0[2]), fl(s)); return G
def call(fn, P, w=1): P = np.ascontiguousarray(P, F); o = np.empty((len(P), w) if w > 1 else len(P), F); fn(len(P), ptr(P), ptr(o)); return o
# the ways people take: from room to room, through their middles; kept clear of stone
WAY = [[(0, 8), (0, -8)]] + [[(p[0], p[2]) for p in P] for P in PATHS[1:]]
mid = {k: (v[0], v[1]) for k, v in ROOMS.items()}; mid['lac'] = (-27, -42)
for a, b in [((0, -25), (0, -41)), ((-11, -33), (11, -31)), ((-24, -43), (-30, -38)), ((-30, -38), (-44, -38)), ((-44, -38), (-56, -46)), ((-56, -46), (-54, -56)), ((-54, -56), (-44, -62)), ((-30, -40), (-27, -55)), ((-27, -55), (-36, -62)), ((-36, -62), (-44, -62)), ((26, -34), (39, -45)), ((1, -64), (-19, -82)), ((1, -64), (21, -80)), ((-19, -82), (-7, -97)), ((21, -80), (2, -78)), ((-7, -97), (2, -78)), ((45, -67), (32, -80)), ((45, -67), (44, -88)), ((-46, -81), (-32, -90)), ((-32, -90), (-41, -101)), ((33, -108), (15, -113)), ((-4, -118), (-24, -115)), ((-13, -111), (-4, -118))]: WAY.append([a, b])
def way(x, z):
    d = np.full(np.shape(x), 1e9)
    for P in WAY:
        for (ax, az), (bx, bz) in zip(P, P[1:]): dx, dz = bx - ax, bz - az; u = np.clip(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1); d = np.minimum(d, np.hypot(x - ax - dx * u, z - az - dz * u))
    return d
pond = lambda x, z, k=1.15: min(np.hypot((x - p[0]) / p[2], (z - p[1]) / p[3]) for p in PONDS) < k
# ---- first the bare halls, to know where the vault is; then the stone that drips and grows ----
setup(np.zeros((0, 6), F)); S0 = .5; G0 = grid(S0)
def roof(x, z):
    i, k = int((x - B0[0]) / S0), int((z - B0[2]) / S0); g = call(C.grounds, [[x, z]])[0]; j = int((g + 1.3 - B0[1]) / S0); col = G0[k, :, i]
    if col[j] <= 0: return g, None
    while j < len(col) - 1 and col[j] > 0: j += 1
    return g, B0[1] + (j - col[j] / (col[j - 1] - col[j])) * S0 if j < len(col) - 1 else None
big, small = [], []
DENS = dict(porche=(0, 2), colonnes=(16, 40), lac=(9, 70), cristaux=(6, 40), cathedrale=(17, 60), arc=(7, 50), lucioles=(4, 26), foret=(46, 60), puits=(7, 26))
for k, (x, z, rx, rz, f, h) in ROOMS.items():
    nb, ns = DENS[k]; got = 0; tries = 0
    while got < nb and tries < 900:
        tries += 1; a = R.random() * 6.283; q = np.sqrt(R.random()) * .9; X, Z = x + np.cos(a) * rx * q, z + np.sin(a) * rz * q
        r = R.uniform(.45, .95) * (1.6 if k == 'cathedrale' else .8 if k == 'foret' else 1)
        if way(X, Z) < r + 1.3 or any(np.hypot(X - c[0], Z - c[2]) < r + c[3] + .5 for c in big): continue
        g, c = roof(X, Z)
        if c is None or c - g < 2.6: continue
        wet = pond(X, Z); H0 = c - g; m = R.random()
        if k == 'puits' and np.hypot(X + 14, Z + 120) < 6: continue
        if not wet and m < (.5 if k in ('colonnes', 'cathedrale') else .22): L = H0 * .62; big += [[X, g, Z, r * 1.15, L, 1], [X, c, Z, r * 1.25, L, -1]]
        elif not wet and m < .75: L = min(H0 * R.uniform(.25, .6), 2.2 + r * 5); big += [[X, g, Z, r, L, 1]]; l2 = min(H0 - L - .5, H0 * R.uniform(.2, .45)); big += [[X + .1, c, Z, r * .6, l2, -1]] if l2 > .6 else []
        else: big += [[X, c, Z, r * .8, min(H0 * R.uniform(.25, .6), H0 - 2.2 if not wet else H0 * .7, 7), -1]]
        got += 1
big = np.array([b for b in big if b[4] > .4], F); setup(big); print('rooms', len(rooms), 'stones', len(big))
S = .27; G = grid(S); print('grid', G.shape)
V, T, _, _ = marching_cubes(G, 0, spacing=(S, S, S)); V = V[:, ::-1] + B0; T = T[:, ::-1]; print('raw', len(V), len(T))
# only what is joined to the way in
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
n = len(V); cc = connected_components(coo_matrix((np.ones(len(T) * 2, bool), (np.r_[T[:, 0], T[:, 1]], np.r_[T[:, 1], T[:, 2]])), shape=(n, n)), directed=False)[1]; main = np.bincount(cc).argmax(); T = T[cc[T[:, 0]] == main]
T = T[V[T].mean(1)[:, 2] < 8.2]; u, i = np.unique(T, return_inverse=True); V, T = V[u], i.reshape(-1, 3)
# ---- the floor, for feet: a height every half metre, and where there is room to stand ----
fs0 = .5; fx, fz = np.arange(-64, 64, fs0), np.arange(-137, 9, fs0); X, Z = np.meshgrid(fx, fz); g = call(C.grounds, np.c_[X.ravel(), Z.ravel()]); ok = np.ones(len(g), bool); hgt = g.copy()
for y, m in [(.55, .30), (1.1, .38), (1.7, .28)]: ok &= call(C.sample, np.c_[X.ravel(), g + y, Z.ravel()]) > m
for p, f in zip(PONDS, PF): ok &= ~((np.hypot((X.ravel() - p[0]) / p[2], (Z.ravel() - p[1]) / p[3]) < 1.3) & (g < f - .50))
ok &= Z.ravel() < 6.6; ok = ok.reshape(X.shape); from scipy.ndimage import label
lb, _ = label(ok); ok = lb == lb[int((0 + 137) / fs0), int(64 / fs0)]; hgt = np.where(ok, np.round(hgt.reshape(X.shape) * 100), -32768).astype(np.int16)
for k, v in ROOMS.items(): m = ok & (np.hypot((X - v[0]) / v[2], (Z - v[1]) / v[3]) < 1); print('  stand in', k, int(m.sum() * .25), 'm2')
# ---- lamps: [x, y, z, r, g, b, power, reach]; hung on posts along the way, and hidden lights that colour each hall ----
L, posts = [], []; gr = lambda x, z: float(call(C.grounds, [[x, z]])[0])
def near_ok(x, z): k, i = int(round((z + 137) / fs0)), int(round((x + 64) / fs0)); return 0 <= k < ok.shape[0] and 0 <= i < ok.shape[1] and ok[k, i]
WARM = (1, .62, .28)
def post(x, z, p=3.2, r=13):
    y = gr(x, z); posts.append([round(x, 2), round(y, 2), round(z, 2)]); L.append([x, y + 1.32, z, *WARM, p, r])
for P in PATHS[1:]:
    Q = np.array([(p[0], p[2]) for p in P], float); s = np.r_[0, np.cumsum(np.hypot(*np.diff(Q, axis=0).T))]
    for j, d in enumerate(np.arange(2.5, s[-1], 7.5)):
        x, z = np.interp(d, s, Q[:, 0]), np.interp(d, s, Q[:, 1]); x2, z2 = np.interp(d + .5, s, Q[:, 0]), np.interp(d + .5, s, Q[:, 1]); a = np.arctan2(z2 - z, x2 - x) + (1.5708 if j % 2 else -1.5708)
        for q in (1.5, 1.2, .95, .7):
            if near_ok(x + np.cos(a) * q, z + np.sin(a) * q): post(x + np.cos(a) * q, z + np.sin(a) * q); break
post(-2.6, -3); post(2.8, 2)
L += [[0, 2.3, 7.4, .75, .88, 1, 6, 17]]                                                     # the day, through the gate
def hid(room, cols, n, p, r, hy=.12, ring=.8, up=0):
    x, z, rx, rz, f, h = ROOMS[room]
    for i in range(n): a = i / n * 6.283 + .4; X0, Z0 = x + np.cos(a) * rx * ring, z + np.sin(a) * rz * ring; L.append([X0, gr(X0, Z0) + .5 + h * hy + up, Z0, *cols[i % len(cols)], p, r])
TEAL, BLUE, VIO, PINK, AMB, RED, GRN, GOLD, WHT = (.12, .85, .80), (.12, .38, 1), (.52, .20, 1), (1, .25, .62), (1, .50, .14), (1, .16, .08), (.22, 1, .38), (1, .78, .30), (.9, .95, 1)
hid('colonnes', [AMB, PINK, GOLD, VIO, AMB, TEAL], 6, 5, 17)
hid('lac', [BLUE, TEAL, VIO, TEAL, BLUE, PINK], 7, 6, 22); hid('lac', [BLUE], 2, 5, 18, .7, .35)
hid('cristaux', [VIO, PINK, VIO, BLUE], 6, 5.5, 16)
hid('cathedrale', [AMB, GOLD, RED, AMB, PINK, GOLD, AMB, VIO], 9, 8, 26); hid('cathedrale', [GOLD, AMB, BLUE], 3, 9, 26, .62, .45)
hid('arc', [RED, AMB, GOLD, GRN, TEAL, BLUE, VIO, PINK], 8, 5.5, 13, .25)
hid('lucioles', [(.05, .25, .6)], 4, 1.4, 15); hid('foret', [TEAL, GRN, AMB, TEAL, PINK], 7, 4.5, 15)
hid('puits', [(.5, .75, .35)], 3, 2.0, 14)
for p, f, c, w in zip(PONDS, PF, [(.10, .75, 1), (.2, .8, .9), (.1, .45, 1), (.35, 1, .75)], [6, 5, 2.6, 4]):
    for q in ([(-.45, 0), (.4, .2), (0, -.4)] if p[2] > 8 else [(0, 0)]): L.append([p[0] + q[0] * p[2], f - .45, p[1] + q[1] * p[3], *c, w, p[2] * 1.5])
for i in range(7): L.append([-14 + np.cos(i * 2.4) * 1.1, 7 - i * 1.1, -120 + np.sin(i * 2.4) * 1.1, 1, .93, .74, 5.5 if i > 2 else 1.6, 20])   # the well of daylight
L.append([15, 4, -92, .6, .85, 1, 7, 18])
L = np.array(L, F); print('lamps', len(L), 'posts', len(posts))
# ---- the small stone icicles, in clusters under every vault, and a few on the ground ----
seeds = []
for k, (x, z, rx, rz, f, h) in ROOMS.items():
    for _ in range(DENS[k][1]):
        a = R.random() * 6.283; q = np.sqrt(R.random()) * .97; X0, Z0 = x + np.cos(a) * rx * q, z + np.sin(a) * rz * q
        for _ in range(R.integers(2, 8)): seeds.append((X0 + R.normal() * .7, Z0 + R.normal() * .7, 1))
    for _ in range(DENS[k][1] // 2):
        a = R.random() * 6.283; q = np.sqrt(R.random()) * .95; X0, Z0 = x + np.cos(a) * rx * q, z + np.sin(a) * rz * q
        for _ in range(R.integers(2, 5)): seeds.append((X0 + R.normal() * .6, Z0 + R.normal() * .6, 0))
for P in PATHS[1:]:
    for a, b in zip(P, P[1:]):
        for _ in range(9): u = R.random(); seeds.append((a[0] + (b[0] - a[0]) * u + R.normal() * .7, a[2] + (b[2] - a[2]) * u + R.normal() * .7, 1))
def roof2(x, z):
    g = gr(x, z); ys = np.arange(g + .6, 17, .12); d = call(C.sample, np.c_[np.full(len(ys), x), ys, np.full(len(ys), z)]); 
    if d[0] <= 0: return g, None
    i = np.argmax(d <= 0); return g, (ys[i] if i else None)
icic = []
for x, z, up in seeds:
    g, c = roof2(x, z)
    if c is None: continue
    if up:
        l = min(R.gamma(2, .32) + .18, c - g - 2.25)
        if l > .12: icic.append((x, c + .12, z, .035 + l * .075 * R.uniform(.7, 1.3), l + .12, -1))
    elif way(x, z) > 1.15 and not pond(x, z): l = min(R.gamma(2, .16) + .12, (c - g) * .5); icic.append((x, g - .08, z, .06 + l * .16, l + .08, 1))
print('icicles', len(icic))
def spikes(L0, sides, rings):
    vs, ts = [], []; o = 0
    for x, y, z, r, l, d in L0:
        t = np.linspace(0, 1, rings); w = r * ((1 - t) ** (1.15 if d < 0 else .7) * .95 + .05 * (1 - t)) * (1 + .12 * np.sin(t * l * 9 + x * 7)); a = np.arange(sides) / sides * 6.28318 + x
        bx, bz = np.sin(x * 9) * .05 * l, np.cos(z * 9) * .05 * l
        p = np.stack([x + bx * t[:, None] ** 2 + np.cos(a) * w[:, None], np.repeat((y + d * l * t)[:, None], sides, 1), z + bz * t[:, None] ** 2 + np.sin(a) * w[:, None]], -1).reshape(-1, 3); nn = np.stack([np.repeat(np.cos(a)[None], rings, 0), np.full((rings, sides), d * .25), np.repeat(np.sin(a)[None], rings, 0)], -1).reshape(-1, 3)
        i, j = np.meshgrid(np.arange(rings - 1), np.arange(sides), indexing='ij'); q, q2 = (i * sides + j).ravel(), (i * sides + (j + 1) % sides).ravel(); f = np.r_[np.c_[q, q + sides, q2], np.c_[q2, q + sides, q2 + sides]]
        if d < 0: f = f[:, ::-1]
        vs.append(np.c_[p, nn / np.linalg.norm(nn, axis=1)[:, None]]); ts.append(f + o); o += len(p)
    return np.concatenate(vs), np.concatenate(ts)
# ---- paint ----
srgb = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])
PAL = dict(porche=['#8d8577', '#a59a86', '#6f675c'], colonnes=['#d9b78a', '#b9794a', '#efe0c2'], lac=['#b8c8c8', '#8ea6b0', '#e2ebe6'], cristaux=['#8f7fa6', '#6a5a86', '#c9b8d8'], cathedrale=['#d8995a', '#a8502e', '#f0d5a4'], arc=None, lucioles=['#5f6f7c', '#48545f', '#7d909a'], foret=['#b7c09a', '#8a9a72', '#e2dfc0'], puits=['#a59c84', '#7d7864', '#cfc6a6'])
BOW = np.array([srgb(h) for h in ['#c8322a', '#e8742a', '#f2c23a', '#7ab04a', '#2aa08a', '#2f7ac8', '#6a4ab8', '#c84a8a']])
def vn(P, s, k): p = P * s + k; i = np.floor(p).astype(np.int64); f = p - i; f = f * f * (3 - 2 * f); r = 0; 
def noise(P, s, k):
    p = np.asarray(P) * s + k; i = np.floor(p).astype(np.int64); f = p - i; f = f * f * (3 - 2 * f); r = np.zeros(len(p))
    for c in range(8):
        a = np.array([c & 1, c >> 1 & 1, c >> 2]); q = i + a; h = (q[:, 0] * 374761393 + q[:, 1] * 668265263 + q[:, 2] * 1274126177) & 0xffffffff; h = ((h ^ (h >> 13)) * 1103515245) & 0xffffffff; h = (h ^ (h >> 16)) & 0xffff; r += h / 65535 * np.prod(np.where(a, f, 1 - f), 1)
    return r
def paint(P, N):
    wd = np.zeros(len(P)); col = np.zeros((len(P), 3)); y = P[:, 1] + 1.1 * noise(P, .13, 3) + .35 * noise(P, .6, 9); a = noise(np.c_[y * 0, y * 1.5, y * 0], 1, 5); b = noise(np.c_[y * 0, y * 4.2, y * 0], 1, 11); st = noise(P, .33, 21)
    for k, v in ROOMS.items():
        d = np.hypot((P[:, 0] - v[0]) / v[2], (P[:, 2] - v[1]) / v[3]); w = 1 / (.05 + d ** 5)
        if PAL[k] is None: t = (y * .85 + .10 * (P[:, 0] - 44) + .07 * (P[:, 2] + 78) + 40) % 8; i = t.astype(int); f = np.clip((t - i - .72) / .28, 0, 1)[:, None]; c = BOW[i] * (1 - f) + BOW[(i + 1) % 8] * f; c = c * (.82 + .36 * b[:, None])
        else: p = [srgb(h) for h in PAL[k]]; t = np.clip(a * 1.5 - .25, 0, 1)[:, None]; c = p[0] * (1 - t) + p[1] * t; t = np.clip(b * 2.4 - 1.5, 0, 1)[:, None]; c = c * (1 - t) + p[2] * t; c = c * (.8 + .4 * st[:, None])
        col += c * w[:, None]; wd += w
    col /= wd[:, None]; fr = np.clip(N[:, 1] * 1.6 - .5, 0, 1)[:, None] * .45; col = col * (1 - fr) + col.mean(1)[:, None] * np.array([1.02, .96, .88]) * .82 * fr   # dust on the floor
    d = np.hypot(P[:, 0] + 14, P[:, 2] + 120); m = np.clip(1.25 - d / 11, 0, 1) * np.clip(N[:, 1] * 1.4 + .25, 0, 1) * np.clip(noise(P, .8, 2) * 3 - .6, 0, 1); m = (m * (P[:, 1] < 0))[:, None]; col = col * (1 - m) + np.array([.28, .50, .12]) * (.7 + .6 * st[:, None]) * m
    return np.clip(col, .02, 1)
def write(name, want, sides, rings, every, rays, CH):
    v, t = fs.simplify(V.astype(F), T.astype(np.int32), target_count=want, agg=8); n = call(C.normals, v, 3)
    # a face must look at the air: the way the skin was laid is checked against the field
    q = v[t]; fn = np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]); 
    if (np.einsum('ij,ij->i', fn, n[t].mean(1)) < 0).mean() > .5: t = t[:, ::-1]
    sv, st = spikes(icic[::every], sides, rings); P = np.r_[v, sv[:, :3]].astype(F); N = np.r_[n, sv[:, 3:]].astype(F); T2 = np.r_[t, st + len(v)]
    Li, A = np.empty((len(P), 3), F), np.empty(len(P), F); p2, n2 = np.ascontiguousarray(P), np.ascontiguousarray(N); C.light(len(P), ptr(p2), ptr(n2), len(L), ptr(np.ascontiguousarray(L)), ptr(Li), rays, ptr(A)); col = paint(P, N)
    key = np.floor((P[T2].mean(1)[:, [0, 2]] + 200) / CH).astype(int); key = key[:, 0] * 1000 + key[:, 1]; od = np.argsort(key, kind='stable'); T2, key = T2[od], key[od]; chunks, ps, ix, off, io = [], [], [], 0, 0
    for k in np.unique(key):
        tt = T2[key == k]; u, i = np.unique(tt, return_inverse=True); i = i.reshape(-1, 3)
        if len(u) > 65000: raise SystemExit('chunk too big')
        c = (P[u].min(0) + P[u].max(0)) / 2; chunks.append([off, len(u), io, i.size, *[round(float(x), 2) for x in c], round(float(np.linalg.norm(P[u] - c, axis=1).max()), 2)]); ps.append(u); ix.append(i.ravel()); off += len(u); io += i.size
    u = np.concatenate(ps); ix = np.concatenate(ix).astype(np.uint16); pos = np.round(P[u] * 200).astype(np.int16); nor = np.c_[np.round(N[u] * 127), np.round(A[u] * 127)].astype(np.int8); lit = np.c_[np.clip(np.sqrt(Li[u] / 4) * 255, 0, 255), np.zeros(len(u))].astype(np.uint8); alb = np.c_[col[u] * 255, np.zeros(len(u))].astype(np.uint8)
    meta = dict(v=len(u), i=len(ix), chunks=chunks, floor=dict(x=-64, z=-137, s=fs0, w=hgt.shape[1], h=hgt.shape[0]), posts=posts, rooms={k: list(map(float, v)) for k, v in ROOMS.items()}, ponds=[[*p, f - .22] for p, f in zip(PONDS, PF)], paths=ENDS, crystals=CRY, worms=WORM, gems=GEM)
    head = json.dumps(meta, separators=(',', ':')).encode(); head += b' ' * (-(len(head) + 4) % 4); raw = np.uint32(len(head)).tobytes() + head
    for a in (pos, nor, lit, alb, ix, hgt): b = a.tobytes(); raw += b + b'\0' * (-len(b) % 4)
    os.makedirs(OUT, exist_ok=True); z = gzip.compress(raw, 9, mtime=0); open(os.path.join(OUT, name + '.bin.gz'), 'wb').write(z); print(name, 'verts', len(u), 'tris', len(ix) // 3, 'chunks', len(chunks), 'KB', len(z) // 1024, 'light mean', Li.mean(0), 'max', np.percentile(Li, 99))
# ---- what is set into the rock: crystals, glow-worms, the gems to find ----
def hit(p, d, m=14):
    p = np.array(p, F); t = 0
    for _ in range(120):
        s = call(C.sample, [p + d * t])[0]
        if s < .02: return p + d * t
        t += max(.05, s * .8)
        if t > m: return None
CRY, WORM, GEM = [], [], []
def room_of(x, z): return min(ROOMS, key=lambda k: np.hypot((x - ROOMS[k][0]) / ROOMS[k][2], (z - ROOMS[k][1]) / ROOMS[k][3]))
ENDS = [[room_of(a[0], a[2]), room_of(b[0], b[2]), a[0], a[2], round(float(np.arctan2(P[1][0] - a[0], P[1][2] - a[2])), 3)] for P in PATHS[1:] for a, b, P in ((P[0], P[-1], P), (P[-1], P[0], P[::-1]))]   # where each passage starts, where it goes, and which way
def grow(room, n, size, low=0):
    x, z, rx, rz, f, h = ROOMS[room]; c = 0; tr = 0
    while c < n and tr < n * 20:
        tr += 1; a = R.random() * 6.283; e = R.uniform(-.5, .9); d = np.array([np.cos(a) * np.cos(e), np.sin(e), np.sin(a) * np.cos(e)], F); p = hit([x + R.normal() * rx * .25, f + h * .35, z + R.normal() * rz * .25], d)
        if p is None or (p[1] < f + 2.2 and way(p[0], p[2]) < 1.7): continue
        nn = call(C.normals, [p], 3)[0]; s = size * R.uniform(.6, 1.5); c += 1
        CRY.append([*[round(float(q), 2) for q in p], *[round(float(q), 2) for q in nn], round(s, 2), int(R.integers(0, 4)), room == 'cristaux' and 1 or 0])
grow('cristaux', 60, 1.0); grow('arc', 10, .5); grow('colonnes', 6, .5); grow('lac', 12, .55); grow('foret', 8, .5); grow('puits', 4, .5)
x, z, rx, rz, f, h = ROOMS['lucioles']
for _ in range(1500):
    a = R.random() * 6.283; e = R.uniform(.35, 1.5); p = hit([x + R.normal() * rx * .4, f + 2.2, z + R.normal() * rz * .4], np.array([np.cos(a) * np.cos(e), np.sin(e), np.sin(a) * np.cos(e)], F))
    if p is not None and p[1] > f + 2: WORM.append([round(float(q), 2) for q in p])
for k in ['colonnes', 'lac', 'lac', 'cristaux', 'cathedrale', 'cathedrale', 'arc', 'lucioles', 'foret', 'foret', 'puits', 'cathedrale']:
    x, z, rx, rz, f, h = ROOMS[k]
    while True:
        a = R.random() * 6.283; q = R.uniform(.45, .95); X0, Z0 = x + np.cos(a) * rx * q, z + np.sin(a) * rz * q
        if near_ok(X0, Z0) and way(X0, Z0) > 1.6 and all(np.hypot(X0 - g[0], Z0 - g[2]) > 7 for g in GEM): GEM.append([round(X0, 2), round(gr(X0, Z0), 2), round(Z0, 2)]); break
print('crystals', len(CRY), 'worms', len(WORM)); write('hi', 170000, 7, 4, 1, 28, 16); write('lo', 60000, 5, 3, 3, 28, 20)
