"""Limestone, as close to a photograph as numbers get: python3 tools/cave/rock.py -> cave/rock_a.jpg (colour) and cave/rock_n.png
   (relief: normal in r g, height in b). Tiles seamlessly. Beds and mottling, fractures at three sizes, pits, calcite specks, rust stains."""
import numpy as np, os
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree
from PIL import Image
N = 1024; R = np.random.default_rng(11); H = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(H, '..', '..', 'cave')
def fbm(oct=7, base=4, g=.55):
    out = np.zeros((N, N), np.float32); a = 1.
    for o in range(oct):
        f = base * 2 ** o; s = R.normal(size=(f, f)).astype(np.float32); u = np.kron(s, np.ones((N // f, N // f), np.float32)) if f <= N else s
        out += a * gaussian_filter(u, N / f * .5, mode='wrap'); a *= g
    return (out - out.mean()) / out.std()
WX = WY = 0
def cracks(n, w):
    P = R.random((n, 2)) * N; P = np.concatenate([P + [dx, dy] for dx in (-N, 0, N) for dy in (-N, 0, N)]); t = cKDTree(P)
    y, x = np.mgrid[0:N, 0:N].astype(np.float32); x = x + WX; y = y + WY; d, _ = t.query(np.c_[x.ravel() % N, y.ravel() % N], k=2); e = (d[:, 1] - d[:, 0]).reshape(N, N)
    return np.exp(-(e / w) ** 2)
big, mid, fine = fbm(6, 2), fbm(7, 8), fbm(5, 64)
WX, WY = fbm(5, 4) * 26 + fbm(4, 32) * 5, fbm(5, 4) * 26 + fbm(4, 32) * 5   # the cracks wander, as real ones do
y = np.mgrid[0:N, 0:N][0] / N
bed = np.sin((y * 9 + big * .25) * 2 * np.pi) * .5 + .5
c1, c2, c3 = cracks(7, 2.6), cracks(22, 1.3) * np.clip(fbm(3, 4) * .8 + .2, 0, 1), cracks(60, .8) * np.clip(fbm(3, 8) - .3, 0, 1)
pits = np.clip(-fbm(4, 128) - 1.4, 0, None)
bump = np.abs(fbm(6, 16)); h = .5 + .14 * big + .14 * mid + .07 * fine - .08 * bump + .06 * bed - .3 * c1 - .14 * c2 - .06 * c3 - .25 * pits
h = (h - h.min()) / (h.max() - h.min())
# colour: cream and grey limestone, ochre beds, rust where water ran, dark in the cracks, white specks of calcite
base = np.stack([.74 + .08 * big, .69 + .07 * big, .62 + .05 * big], -1)
ochre = np.array([.70, .54, .36]); grey = np.array([.58, .58, .57]); rust = np.array([.52, .33, .20])
col = base * (1 - .35 * bed[..., None]) + ochre * .35 * bed[..., None]
col = col * (1 - .3 * np.clip(mid[..., None] * .5, 0, 1)) + grey * .3 * np.clip(mid[..., None] * .5, 0, 1)
stain = np.clip(gaussian_filter(fbm(5, 4) + (1 - y) * 0, 3, mode='wrap') - .6, 0, 1)[..., None]; col = col * (1 - .5 * stain) + rust * .5 * stain
col *= (.62 + .5 * h)[..., None]; col *= (1 - .5 * (c1 * .9 + c2 * .5 + c3 * .3))[..., None]
spk = (R.random((N, N)) > .99965).astype(np.float32); spk = gaussian_filter(spk, .7, mode='wrap') * 6; col = col + np.clip(spk, 0, .25)[..., None]
col *= (1 + .07 * fine)[..., None]
Image.fromarray((np.clip(col, 0, 1) ** (1 / 1.0) * 255).astype(np.uint8)).save(os.path.join(OUT, 'rock_a.jpg'), quality=86)
gy, gx = np.gradient(gaussian_filter(h, .6, mode='wrap') * 14); n = np.stack([-gx, -gy, np.ones_like(h)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
Image.fromarray(np.stack([(n[..., 0] * .5 + .5) * 255, (n[..., 1] * .5 + .5) * 255, h * 255], -1).astype(np.uint8)).save(os.path.join(OUT, 'rock_n.jpg'), quality=92)
for f in ('rock_a.jpg', 'rock_n.jpg'): print(f, os.path.getsize(os.path.join(OUT, f)) // 1024, 'KB')
