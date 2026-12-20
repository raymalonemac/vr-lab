"""The rock at the mouth of the caverns (city-cavern.js): python3 tools/cave/gate.py -> cave/gate.bin.gz"""
import numpy as np, gzip, json, os
from scipy.ndimage import gaussian_filter, map_coordinates
from skimage.measure import marching_cubes
import fast_simplification as fs
R = np.random.default_rng(3); S = .2; ox, oy, oz = -16, -4, -13; n = (160, 85, 100); x, y, z = np.meshgrid(*[o + np.arange(k) * S for o, k in zip((ox, oy, oz), n)], indexing='ij')
def ns(s): g = gaussian_filter(R.normal(size=n), [k / S for k in (s if isinstance(s, tuple) else (s, s, s))]); return g / g.std()
w = 1.1 * ns(2.2); ridge = np.abs(ns((1.0, 2.2, 1.0))); bed = gaussian_filter(R.normal(size=n[1]), 1.6); bed /= bed.std()
def ell(c, r): return (1 - np.sqrt(((x - c[0] + w * .5) / r[0]) ** 2 + ((y - c[1]) / r[1]) ** 2 + ((z - c[2] + w * .6) / r[2]) ** 2)) * min(r)
m = np.maximum.reduce([ell((0, .5, -6), (11, 9.2, 6.6)), ell((-7, 0, -4.5), (6, 5.6, 5)), ell((7.5, -.3, -4.2), (5.5, 4.6, 4.6)), ell((4, 3, -8), (7, 8.6, 5))]); m = m + .35 * ns(.8) * .6 - .55 * np.clip(.7 - ridge, 0, 1) + .22 * bed[None, :, None] + .10 * ns(.3)
hole = 2.25 - np.sqrt((x + .25 * ns(1.2)) ** 2 + ((y - 1.25) * .84) ** 2) - np.clip(-z - 5.5, 0, 9) ** 2; f = np.minimum(m, -hole)
v, t, _, _ = marching_cubes(f, 0, spacing=(S,) * 3); v, t = fs.simplify(v.astype(np.float32), t.astype(np.int32), target_count=15000, agg=7)
g = np.stack(np.gradient(gaussian_filter(f, .8)), 0); c = v.T / S; N = -np.stack([map_coordinates(k, c, order=1) for k in g], 1); N /= np.linalg.norm(N, axis=1)[:, None] + 1e-9
ao = np.ones(len(v)); sol = gaussian_filter((f > 0).astype(float), 3.5); ao = np.clip(1.45 - 1.5 * map_coordinates(sol, (v + N * .55).T / S, order=1), .18, 1); bb = np.interp(v[:, 1] / S, np.arange(n[1]), bed)
v = v + [ox, oy, oz]; q = v[t]; 
if (np.einsum('ij,ij->i', np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]), N[t].mean(1)) < 0).mean() > .5: t = t[:, ::-1]
k = v[t].mean(1)[:, 1] > -2.6; t = t[k]; u, i = np.unique(t, return_inverse=True); t = i.reshape(-1, 3); v, N, ao, bb = v[u], N[u], ao[u], bb[u]
h = json.dumps(dict(v=len(v), i=t.size)).encode(); h += b' ' * (-(len(h) + 4) % 4); raw = np.uint32(len(h)).tobytes() + h
for a in (np.round(v * 500).astype(np.int16), np.c_[np.round(N * 127), np.clip(np.round(bb * 40), -127, 127)].astype(np.int8), np.round(ao * 255).astype(np.uint8), t.astype(np.uint16)): b = a.tobytes(); raw += b + b'\0' * (-len(b) % 4)
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'cave', 'gate.bin.gz'); open(p, 'wb').write(gzip.compress(raw, 9, mtime=0)); print(len(v), t.size // 3, os.path.getsize(p) // 1024, 'KB')
