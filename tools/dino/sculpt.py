"""Sculpts one dinosaur: clay (field.c) -> skin, three levels of detail, bones and weights,
teeth, tongue, eyes, and a painted sheet with its relief.   python3 sculpt.py rex [out folder]"""
import numpy as np, ctypes, json, sys, os, math, time
from skimage.measure import marching_cubes
import pyfqmr, xatlas, cv2
HERE = os.path.dirname(os.path.abspath(__file__))
SO = '/tmp/field.so'
if not os.path.exists(SO): os.system(f'gcc -O3 -march=native -ffast-math -fopenmp -shared -fPIC -o {SO} {HERE}/field.c -lm')
L = ctypes.CDLL(SO)
class Prim(ctypes.Structure): _fields_ = [('type', ctypes.c_int), ('op', ctypes.c_int), ('n', ctypes.c_int), ('off', ctypes.c_int), ('k', ctypes.c_float), ('lo', ctypes.c_float * 3), ('hi', ctypes.c_float * 3)]
fp = lambda a: a.ctypes.data_as(ctypes.c_void_p)
f32 = lambda a: np.ascontiguousarray(a, np.float32)
nrm = lambda v: v / np.maximum(1e-9, np.linalg.norm(v, axis=-1, keepdims=True))
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def spline(P, n=48):
    P = np.array(P, float); m = len(P) - 1
    d = np.r_[0, np.cumsum(np.maximum(1e-4, np.linalg.norm(np.diff(P[:, :2], axis=0), axis=1) ** .5))]; s = np.linspace(0, d[-1], n); out = np.zeros((n, P.shape[1]))
    # monotone-ish cubic (PCHIP): no overshoot in the girths
    from scipy.interpolate import PchipInterpolator, CubicSpline
    for c in range(P.shape[1]): out[:, c] = (CubicSpline(d, P[:, c]) if c < 2 and m > 1 else PchipInterpolator(d, P[:, c]))(s)
    return out
def noise(V, o=4): V = f32(V); r = np.zeros(len(V), np.float32); L.fbm(fp(V), len(V), o, fp(r)); return r
def cells(V, j=.9): V = f32(V); r = np.zeros((len(V), 3), np.float32); L.cells(fp(V), len(V), ctypes.c_float(j), fp(r)); return r
rot2 = lambda p, c, a: np.stack([c[0] + (p[..., 0] - c[0]) * math.cos(a) - (p[..., 1] - c[1]) * math.sin(a), c[1] + (p[..., 0] - c[0]) * math.sin(a) + (p[..., 1] - c[1]) * math.cos(a)] + [p[..., i] for i in range(2, p.shape[-1])], -1)

class Clay:
    def __init__(s): s.p = []; s.dat = []; s.n = 0; s.grp = []
    def _add(s, g, t, op, arr, n, k, lo, hi, m=.12):
        e = k + m; a = f32(arr).ravel(); P = Prim(t, op, n, s.n, k, (ctypes.c_float * 3)(*[x - e for x in lo]), (ctypes.c_float * 3)(*[x + e for x in hi])); s.p.append(P); s.dat.append(a); s.n += len(a); s.grp.append(g)
    def loft(s, g, st, k=.1, op=0, n=48, jaw=None):
        """stations: x y z up down side roundness"""
        q = spline(st, n) if len(st) > 2 else np.array([np.array(st[0]) * (1 - t) + np.array(st[1]) * t for t in np.linspace(0, 1, 8)])
        if jaw: q = rot2(q, jaw[0], jaw[1])
        t = np.gradient(q[:, :2], axis=0); q = np.c_[q, nrm(t)]; q[:, 3:6] = np.maximum(q[:, 3:6], .004); R = q[:, 3:6].max(1)
        s._add(g, 0, op, q, len(q), k, [(q[:, i] - R).min() for i in range(3)], [(q[:, i] + R).max() for i in range(3)])
    def cone(s, g, a, b, ra, rb, k=.05, op=0):
        s._add(g, 1, op, [*a, ra, *b, rb], 1, k, [min(a[i], b[i]) - max(ra, rb) for i in range(3)], [max(a[i], b[i]) + max(ra, rb) for i in range(3)])
    def ell(s, g, c, r, k=.1, op=0, rz=0, ry=0, rx=0):
        cz, sz, cy, sy, cx, sx = [f(v) for v in (rz, ry, rx) for f in (math.cos, math.sin)]
        M = np.array([[cz, sz, 0], [-sz, cz, 0], [0, 0, 1]]) @ np.array([[cy, 0, -sy], [0, 1, 0], [sy, 0, cy]]) @ np.array([[1, 0, 0], [0, cx, sx], [0, -sx, cx]]); R = max(r)
        s._add(g, 2, op, [*c, *r, *M.ravel()], 1, k, [c[i] - R for i in range(3)], [c[i] + R for i in range(3)])
    def pack(s, groups=None, noop=False):
        idx = [i for i in range(len(s.p)) if groups is None or s.grp[i] in groups]; A = (Prim * max(1, len(idx)))(*[s.p[i] for i in idx])
        if noop:
            for a in A: a.op = 0
        return A, len(idx), f32(np.concatenate(s.dat))
    def at(s, V, groups=None, noop=False): A, n, d = s.pack(groups, noop); V = f32(V); o = np.zeros(len(V), np.float32); L.points(A, n, fp(d), fp(V), len(V), fp(o)); return o

def axis(a, b, fine, f, c):
    """an uneven ruler: step f inside `fine`, c elsewhere, easing between"""
    x = [a]
    while x[-1] < b: d = max(fine[0] - x[-1], x[-1] - fine[1], 0); x.append(x[-1] + min(c, f + d * .12))
    return f32(x)

class Dino:
    """what a species file fills in"""
    def __init__(s, name): s.name = name; s.c = Clay(); s.bones = []; s.extra = []; s.jaw = None; s.head = None; s.eye = None; s.spit = []
    def bone(s, name, parent, p, e=None, side=0): s.bones.append(dict(n=name, p=parent, o=list(map(float, p)), e=list(map(float, e if e is not None else p)), side=side))

def tube(path, rad, sides=10, flat=1.0, caps=True, up=(0, 0, 1)):
    """a closed skin round a 3-D path (horns, teeth, claws, tongues, strings of spittle)"""
    P = np.array(path, float); n = len(P); R = np.broadcast_to(np.array(rad, float), (n,)); T = nrm(np.gradient(P, axis=0)); V = []; F = []; N = []
    u = np.array(up, float)
    for i in range(n):
        a = nrm(np.cross(u, T[i])); b = np.cross(T[i], a)
        for j in range(sides): q = j / sides * 2 * math.pi; V.append(P[i] + a * math.cos(q) * R[i] + b * math.sin(q) * R[i] * flat); N.append(nrm(a * math.cos(q) * flat + b * math.sin(q)))
    for i in range(n - 1):
        for j in range(sides): a = i * sides + j; b = i * sides + (j + 1) % sides; F += [[a, b, a + sides], [b, b + sides, a + sides]]
    if caps:
        for i, s in ((0, -1), (n - 1, 1)):
            c = len(V); V.append(P[i] + T[i] * s * R[i] * .3); N.append(T[i] * s)
            for j in range(sides): a = i * sides + j; b = i * sides + (j + 1) % sides; F.append([c, b, a] if s < 0 else [c, a, b])
    V = np.array(V); F = np.array(F); fn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]])
    flip = (fn * np.array(N)[F[:, 0]]).sum(1) < 0; F[flip] = F[flip][:, ::-1]
    return V, np.array(N), F
def horn(a, b, c, r0, n=9, sides=10, r1=0.004, p=.8, flat=1):
    """a curved point from a through b's pull to c"""
    t = np.linspace(0, 1, n)[:, None]; a, b, c = map(np.array, (a, b, c)); P = (1 - t) ** 2 * a + 2 * t * (1 - t) * b + t * t * c; return tube(P, r1 + (r0 - r1) * (1 - t[:, 0]) ** p, sides, flat)
def sphere(c, r, nu=22, nv=14, axis_=(0, 0, 1), v0=0, v1=math.pi):
    a = nrm(np.array(axis_, float)); x = nrm(np.cross([0, 1, 0], a)); y = np.cross(a, x); V = []; N = []; U = []; F = []
    for i in range(nv + 1):
        th = v0 + (v1 - v0) * i / nv
        for j in range(nu + 1): ph = j / nu * 2 * math.pi; d = a * math.cos(th) + (x * math.cos(ph) + y * math.sin(ph)) * math.sin(th); V.append(np.array(c) + d * r); N.append(d); k = th / math.pi * 2; U.append([k * math.cos(ph), k * math.sin(ph)])
    for i in range(nv):
        for j in range(nu): q = i * (nu + 1) + j; F += [[q, q + nu + 1, q + 1], [q + 1, q + nu + 1, q + nu + 2]]
    return np.array(V), np.array(N), np.array(F), np.array(U)

def make(d, out, tri=(26000, 7000, 1500), sheet=2048, quick=False):
    done = []; left = list(d.bones)  # parents first
    while left: b = next(b for b in left if b['p'] is None or any(q['n'] == b['p'] for q in done)); done.append(b); left.remove(b)
    d.bones[:] = done; t0 = time.time(); c = d.c; h = d.head  # head: box x0 x1 y0 y1 z1, fine step, coarse step, warp
    lo = np.min([list(p.lo) for p in c.p if p.op != 1], 0); hi = np.max([list(p.hi) for p in c.p if p.op != 1], 0); f, co = h['fine'] * (1.8 if quick else 1), h['coarse'] * (1.5 if quick else 1)
    X, Y, Z = axis(lo[0], hi[0], h['x'], f, co), axis(lo[1], hi[1], h['y'], f, co), axis(0, hi[2], (0, h['z']), f, co)
    G = np.zeros((len(X), len(Y), len(Z)), np.float32); A, n, dat = c.pack(); L.grid(A, n, fp(dat), fp(X), len(X), fp(Y), len(Y), fp(Z), len(Z), fp(G)); print(d.name, 'clay', G.shape, round(time.time() - t0, 1), flush=True)
    V, F, _, _ = marching_cubes(G, 0.); V = np.stack([np.interp(V[:, i], np.arange(len(a)), a) for i, a in enumerate((X, Y, Z))], 1)
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    k, lab = connected_components(coo_matrix((np.ones(len(F) * 2), (np.r_[F[:, 0], F[:, 1]], np.r_[F[:, 1], F[:, 2]])), (len(V), len(V)))); best = np.bincount(lab).argmax(); F = F[lab[F[:, 0]] == best]
    def sdf(P): P = f32(P); r = np.zeros(len(P), np.float32); L.sample(fp(G), fp(X), len(X), fp(Y), len(Y), fp(Z), len(Z), fp(P), len(P), fp(r)); return r
    def grad(P, e=None):
        e = h['fine'] * 1.1 if e is None else e; return nrm(np.stack([sdf(P + np.eye(3)[i] * e) - sdf(P - np.eye(3)[i] * e) for i in range(3)], 1))
    # the head is kept finer than the rest: it is blown up before thinning out
    hc = np.array(h['c']); w = h['warp']; RR = h['r']
    def warp(P, w=w): q = P - hc; l = np.linalg.norm(q, axis=1, keepdims=True); k = np.where(l < RR, l * w, RR * w + (l - RR)); return hc + q / np.maximum(l, 1e-9) * k
    def unwarp(P): q = P - hc; l = np.linalg.norm(q, axis=1, keepdims=True); k = np.where(l < RR * w, l / w, RR + l - RR * w); return hc + q / np.maximum(l, 1e-9) * k
    LOD = []
    used = np.unique(F); mp = np.full(len(V), -1); mp[used] = np.arange(len(used)); V = V[used]; F = mp[F]; cur = (warp(V), F)
    for t in tri:
        S = pyfqmr.Simplify(); S.setMesh(cur[0], cur[1]); S.simplify_mesh(target_count=t // 2, aggressiveness=4, preserve_border=True, verbose=False, max_iterations=160); v, fc, _ = S.getMesh()
        cur = (v.copy(), fc.copy()); v = unwarp(v); v[v[:, 2] < 2e-3 * (1 if h['fine'] > .004 else .4), 2] = 0; fn = np.cross(v[fc[:, 1]] - v[fc[:, 0]], v[fc[:, 2]] - v[fc[:, 0]]); fc = fc[np.linalg.norm(fn, axis=1) > 1e-10]; fn = np.cross(v[fc[:, 1]] - v[fc[:, 0]], v[fc[:, 2]] - v[fc[:, 0]])
        if (nrm(fn) * grad(v[fc].mean(1))).sum(1).mean() < 0: fc = fc[:, ::-1]
        LOD.append((v, fc)); print('  level', len(fc) * 2, round(time.time() - t0, 1), flush=True)
    d.sdf, d.grad = sdf, grad
    res = dict(name=d.name, bones=d.bones, meta=d.meta); parts = []
    for li, (v, fc) in enumerate(LOD):
        nv = grad(v, h['fine'] * (1.2 if li == 0 else 3)); nv[v[:, 2] == 0, 2] = 0; nv = nrm(nv)
        if li == 0:
            at = xatlas.Atlas(); at.add_mesh(f32(warp(v, 2.2) if w > 1 else v), np.ascontiguousarray(fc, np.uint32), f32(nv)); co_ = xatlas.ChartOptions(); co_.max_iterations = 2; co_.normal_deviation_weight = 1.6; co_.max_cost = 3.; po = xatlas.PackOptions(); po.resolution = sheet; po.padding = 6; po.bilinear = True; at.generate(co_, po); vm, fi, uv = at[0]
            v, nv, fc = v[vm], nv[vm], fi.astype(int); print('  sheet', at.chart_count, 'pieces', round(at.utilization, 2), at.atlas_count, at.width, at.height, flush=True)
            uv = uv * 1.0; bake(d, v, nv, fc, uv, sheet // (2 if quick else 1), out); print('  painted', round(time.time() - t0, 1), flush=True)
        else: uv = np.zeros((len(v), 2))
        W = weigh(d, v, fc); info = look(d, v, nv); col = np.ones((len(v), 3)) if li == 0 else info['col'] * info['ao'][:, None] ** .5
        parts.append(dict(v=v, n=nv, f=fc, uv=uv, w=W, col=col, rough=info['rough'], tex=np.full(len(v), 1. if li == 0 else 0.), wet=info['wet'], eye=np.zeros(len(v)), lod=li, mirror=True))
    for e in d.extra:
        W = np.zeros((len(e['v']), len(d.bones)))
        for b, w in e['wt'].items(): W[:, [q['n'] for q in d.bones].index(b)] += w
        e['w'] = W; parts.append(e)
    pack(d, parts, out); print(d.name, 'done', round(time.time() - t0, 1), flush=True)

def seglen(P, a, b): a, b = np.array(a), np.array(b); ab = b - a; l = (ab * ab).sum() + 1e-12; t = np.clip(((P - a) @ ab) / l, 0, 1); return np.linalg.norm(P - a - t[:, None] * ab, axis=1), t
def weigh(d, v, fc):
    """which bones carry each point; smoothed over the skin so that joints fold softly"""
    B = [b for b in d.bones if b['side'] >= 0 and not b['n'].startswith(('eye', 'lid', 'tong'))]; nb = len(d.bones); ix = {b['n']: i for i, b in enumerate(d.bones)}; W = np.zeros((len(v), nb))
    spine = d.spine; J = np.array(d.joints)          # tail tip .. snout: the joints along the back, one more than there are bones
    best = np.full(len(v), 1e9); par = np.zeros(len(v))
    for i in range(len(spine)): q = v.copy(); q[:, 2] = 0; ds, t = seglen(q, J[i], J[i + 1]); m = ds < best; best[m] = ds[m]; par[m] = i + t[m]
    for i, n in enumerate(spine):  # each bone rules the middle of its stretch, and shares at the joints
        k = np.clip(1 - np.abs(par - (i + .5)) / 1.0, 0, 1); k[(i == 0) & (par < .5)] = 1; k[(i == len(spine) - 1) & (par > i + .5)] = 1; W[:, ix[n]] += k
    W /= W.sum(1, keepdims=True); body = c_at(d, v, d.bodyg)
    if d.jaw: jw = sm(-1, 1, (body - c_at(d, v, ['jaw'])) / d.jawsoft); jw *= sm(d.jaw[0][0] - d.jawsoft * 6, d.jaw[0][0] + d.jawsoft * 2, v[:, 0]); W *= (1 - jw)[:, None]; W[:, ix['jaw']] += jw
    for g, chain, soft in d.limbs:
        own = c_at(d, v, [g]); lw = sm(-1, 1, (body - own) / soft + d.limbbias.get(g, 0)) * (own < soft * 1.5); D = []
        for n in chain: b = d.bones[ix[n]]; D.append(seglen(v, b['o'], b['e'])[0])
        D = np.array(D).T; s = D.min(1, keepdims=True); k = np.exp(-((D - s) / (soft * .55)) ** 2) / (D + .02) ** 2; k /= k.sum(1, keepdims=True); W *= (1 - lw)[:, None]
        for j, n in enumerate(chain): W[:, ix[n]] += lw * k[:, j]
    e = np.r_[fc[:, [0, 1]], fc[:, [1, 2]], fc[:, [2, 0]]]; key = np.round(v * 20000).astype(np.int64); _, inv = np.unique(key, axis=0, return_inverse=True); inv = inv.ravel(); m = inv.max() + 1
    S = np.zeros((m, nb)); cn = np.bincount(inv, minlength=m)[:, None]; np.add.at(S, inv, W); S /= cn; a, b = inv[e[:, 0]], inv[e[:, 1]]; a, b = np.r_[a, b], np.r_[b, a]; from scipy.sparse import coo_matrix
    P = np.zeros((m, 3)); P[inv] = v; ln = 1 / (np.linalg.norm(P[a] - P[b], axis=1) + 1e-3); M = coo_matrix((ln, (a, b)), (m, m)).tocsr(); M = M.multiply(1 / np.maximum(1e-9, M.sum(1))).tocsr()
    for _ in range(6): S = S * .5 + (M @ S) * .5
    return S[inv]
c_at = lambda d, v, g: d.c.at(v, g, True)

def look(d, v, nv):
    """colour, hollows, wetness, roughness at any points of the skin"""
    o = np.zeros(len(v)); tot = 0
    for s in d.aosteps: o += np.clip((s - d.sdf(v + nv * s)) / s, 0, 1); tot += 1
    ao = np.clip(1 - .85 * (o / tot) ** 1.15, .12, 1); mouth = np.zeros(len(v))
    if d.jaw: m = d.c.at(v, ['mouth'], True); mouth = sm(d.lip, d.lip * .25, m)
    r = d.paint(d, v, nv, ao, mouth); r['ao'] = ao; r['wet'] = mouth
    r['rough'] = np.clip(r.get('rough', .93) * (1 - mouth) + .38 * mouth, 0, 1) * np.ones(len(v)); return r

def bake(d, v, nv, fc, uv, S, out):
    """the sheet: colour (hollows in it) and relief, worked out texel by texel from the clay itself"""
    tri = np.zeros(S * S, np.int32); bar = np.zeros((S * S, 2), np.float32); u = f32(uv); F = np.ascontiguousarray(fc, np.int32); L.raster(fp(u), fp(F), len(F), S, fp(tri), fp(bar)); on = np.where(tri >= 0)[0]; t = F[tri[on]]; b = bar[on]; b = np.c_[1 - b.sum(1), b]
    col = np.zeros((S * S, 3), np.float32); nm = np.zeros((S * S, 3), np.float32); nm[:] = [.5, .5, 1]
    e1, e2 = v[F[:, 1]] - v[F[:, 0]], v[F[:, 2]] - v[F[:, 0]]; a1, a2 = uv[F[:, 1]] - uv[F[:, 0]], uv[F[:, 2]] - uv[F[:, 0]]; dt = a1[:, 0] * a2[:, 1] - a2[:, 0] * a1[:, 1]; dt = np.where(np.abs(dt) < 1e-12, 1e-12, dt)[:, None]; Tg, Bt = (e1 * a2[:, 1:2] - e2 * a1[:, 1:2]) / dt, (e2 * a1[:, 0:1] - e1 * a2[:, 0:1]) / dt
    for s in range(0, len(on), 400000):
        sl = slice(s, s + 400000); q = on[sl]; tt = t[sl]; bb = b[sl][:, :, None]; P = (v[tt] * bb).sum(1); N = nrm((nv[tt] * bb).sum(1)); P = P - N * d.sdf(P)[:, None].clip(-.03, .03); r = look(d, P, N); col[q] = np.clip(r['col'] * (.25 + .75 * r['ao'][:, None]) * r.get('shade', np.ones(len(P)))[:, None], 0, 1)
        Nh = d.grad(P, d.head['fine'] * 1.3); e = d.eps; T = nrm(np.cross(Nh, np.where(np.abs(Nh[:, 1:2]) < .9, [[0, 1., 0]], [[1., 0, 0]]))); B = np.cross(Nh, T); h0 = d.relief(d, P, N, r); hx = d.relief(d, P + T * e, N, r); hy = d.relief(d, P + B * e, N, r); Nd = nrm(Nh - T * ((hx - h0) / e)[:, None] - B * ((hy - h0) / e)[:, None])
        tg, bt = Tg[tri[q]], Bt[tri[q]]; tg = nrm(tg - N * (tg * N).sum(1, keepdims=True)); bt = nrm(bt - N * (bt * N).sum(1, keepdims=True)); x, y, z = (Nd * tg).sum(1), (Nd * bt).sum(1), (Nd * N).sum(1); nm[q] = np.stack([x, y, np.maximum(z, .25)], 1) / np.sqrt(x * x + y * y + np.maximum(z, .25) ** 2)[:, None] * .5 + .5
    m = (tri >= 0).reshape(S, S); col = col.reshape(S, S, 3); nm = nm.reshape(S, S, 3)
    from scipy.ndimage import distance_transform_edt; i = distance_transform_edt(~m, return_distances=False, return_indices=True); far = cv2.distanceTransform((~m).astype(np.uint8), cv2.DIST_L2, 3) > 24; col = col[i[0], i[1]]; nm = nm[i[0], i[1]]; col[far] = col[m].mean(0); nm[far] = [.5, .5, 1]
    srgb = np.where(col <= .0031308, col * 12.92, 1.055 * np.power(np.maximum(col, 1e-6), 1 / 2.4) - .055)
    for z in (S, S // 2):  # the sheet starts at the bottom (uv), pictures at the top
        a = cv2.resize(srgb, (z, z), interpolation=cv2.INTER_AREA)[::-1]; b_ = cv2.resize(nm, (z, z), interpolation=cv2.INTER_AREA)[::-1]; sfx = '' if z == S else '-s'
        cv2.imwrite(f'{out}/{d.name}{sfx}.webp', (a[:, :, ::-1] * 255 + .5).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 84]); cv2.imwrite(f'{out}/{d.name}-n{sfx}.webp', (b_[:, :, ::-1] * 255 + .5).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 66])

def pack(d, parts, out):
    ix = {b['n']: i for i, b in enumerate(d.bones)}; other = [ix.get(b['n'][:-1] + 'L', i) if b['side'] == 1 else i for i, b in enumerate(d.bones)]
    # the other side's bones
    flip = {}
    for i, b in list(enumerate(d.bones)):
        if b['side'] == 1: m = dict(b); m['n'] = b['n'][:-1] + 'L'; m['side'] = -1; m['o'] = [b['o'][0], b['o'][1], -b['o'][2]]; m['e'] = [b['e'][0], b['e'][1], -b['e'][2]]; m['p'] = b['p'][:-1] + 'L' if b['p'] and b['p'] in ix and d.bones[ix[b['p']]]['side'] == 1 else b['p']; flip[i] = len(d.bones); d.bones.append(m)
    lists = {}
    for e in parts:
        nb = e['w'].shape[1]; w4 = np.argsort(-e['w'], 1)[:, :4]; ww = np.take_along_axis(e['w'], w4, 1); ww = np.round(ww / np.maximum(1e-9, ww.sum(1, keepdims=True)) * 255); ww[:, 0] += 255 - ww.sum(1); key = e['lod'] if e.get('mat', 0) == 0 else 'spit'
        P = [(e['v'], e['n'], e['f'], w4)]
        if e['mirror']: P.append((e['v'] * [1, 1, -1], e['n'] * [1, 1, -1], e['f'][:, ::-1], np.vectorize(lambda i: flip.get(i, i))(w4)))
        for lod in ([key] if e.get('lods') is None else e['lods']):
            for v, n, f, wi in P: lists.setdefault(lod, []).append((v, n, f, wi, ww, e))
    V = np.concatenate([x[0] for l in lists.values() for x in l]); lo, hi = V.min(0), V.max(0); blob = b''; head = dict(d_json(d), box=[lo.tolist(), hi.tolist()], lods={})
    for key, l in sorted(lists.items(), key=lambda q: str(q[0])):
        a = {}; off = 0; I = []
        for v, n, f, wi, ww, e in l:
            k = len(v); cc = np.clip(np.sqrt(np.clip(e['col'], 0, 1)), 0, 1)      # square root: kept fine in the darks
            for nme, arr in (('position', np.round((v - lo) / (hi - lo) * 65535).astype(np.uint16)), ('normal', np.round(np.clip(n, -1, 1) * 127).astype(np.int8)), ('uv', np.round(np.clip(e['uv'], 0, 1) * 65535).astype(np.uint16)), ('bi', wi.astype(np.uint8)), ('bw', np.clip(ww, 0, 255).astype(np.uint8)), ('color', np.round(cc * 255).astype(np.uint8)), ('kind', np.round(np.clip(np.stack([np.broadcast_to(e['rough'], k), np.broadcast_to(e['tex'], k), np.broadcast_to(e['eye'], k), np.broadcast_to(e['wet'], k)], 1), 0, 1) * 255).astype(np.uint8))): a.setdefault(nme, []).append(arr)
            I.append(f + off); off += k
        o = dict(n=off); I = np.concatenate(I).ravel(); I = I.astype(np.uint16 if off < 65536 else np.uint32)
        for nme, arr in [(k, np.concatenate(v)) for k, v in a.items()] + [('index', I)]:
            # padded to four bytes a point, as the graphics chip likes
            if arr.ndim == 2 and arr.shape[1] * arr.itemsize % 4: arr = np.c_[arr, np.zeros((len(arr), 1), arr.dtype)]
            b = arr.tobytes(); b += b'\0' * (-len(b) % 4); o[nme] = [len(blob), len(arr) if arr.ndim == 1 else arr.shape[1], arr.dtype.name]; blob += b
        head['lods'][str(key)] = o; print('   ', key, off, 'points', len(I) // 3, 'faces')
    j = json.dumps(head, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); open(f'{out}/{d.name}.bin', 'wb').write(len(j).to_bytes(4, 'little') + j + blob); print('   file', (len(j) + len(blob)) // 1024, 'KB')
def d_json(d): return dict(name=d.name, bones=[[b['n'], b['p'], [round(x, 4) for x in b['o']], b['side']] for b in d.bones], meta=d.meta)

def extra(d, g, bone, col, rough=.5, wet=0., tex=0., eye=0., lods=(0,), mirror=True, mat=0, jaw=False, weights=None, uv=None):
    """a separate hard piece: teeth, claws, horns... hung on one bone (or several: weights = {bone: array})"""
    v, n, f = g[:3]; v = np.array(v, float); n = np.array(n, float)
    if jaw: v = rot2(v, d.jaw[0], d.jaw[1]); n = rot2(n, (0, 0), d.jaw[1])
    c = np.array(col, float); c = np.broadcast_to(c, (len(v), 3)).copy(); d.extra.append(dict(v=v, n=n, f=f, uv=np.zeros((len(v), 2)) if uv is None else uv, w=None, wt=weights or {bone: 1.}, col=c, rough=rough, tex=tex, wet=wet, eye=eye, lod=0, lods=list(lods), mirror=mirror, mat=mat))
def hexc(h): h = h.lstrip('#'); c = np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]); return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)

if __name__ == '__main__':
    sys.path.insert(0, HERE); import species; out = sys.argv[2] if len(sys.argv) > 2 else '/tmp/dino'; os.makedirs(out, exist_ok=True)
    for n in sys.argv[1].split(','): species.build(n, out, 'quick' in sys.argv)
