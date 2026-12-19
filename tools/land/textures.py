"""Makes the country's textures in land/ from open-licensed photos (three.js examples: grass, water; ez-tree: dirt, bark, leaves; both MIT)
   and from drawn ones (rock, asphalt).   python3 tools/land/textures.py <folder of grass.jpg, dirt.jpg, water.jpg> <ez-tree assets folder>"""
import sys, numpy as np, cv2
src, ez = sys.argv[1:3]; rng = np.random.default_rng(7)
def noise(n, cells, seed, oct=5, gain=.5):
    r = np.random.default_rng(seed); out = np.zeros((n, n), np.float32); a = 1
    for o in range(oct):
        c = cells << o
        if c > n // 2: break
        g = r.random((c, c)).astype(np.float32); g = np.pad(g, 3, mode='wrap'); s = n // c; b = cv2.resize(g, None, fx=s, fy=s, interpolation=cv2.INTER_CUBIC)[3*s:3*s+n, 3*s:3*s+n]; out += a * (b - .5); a *= gain
    return out
def flat(i, keep=.35):   # a photo as brightness only, its big light and dark patches taken out, mean .5
    g = cv2.cvtColor(i, cv2.COLOR_BGR2GRAY).astype(np.float32); p = np.pad(g, 256, mode='wrap'); lo = cv2.GaussianBlur(p, (0, 0), 50)[256:-256, 256:-256]; h = g - lo * (1 - keep) - g.mean() * keep; return np.clip(.5 + h / h.std() * .16, 0, 1)
N = 1024
grass = flat(cv2.resize(cv2.imread(src + '/grass.jpg'), (N, N), interpolation=cv2.INTER_AREA)); dirt = flat(cv2.imread(src + '/dirt.jpg'))
# rock: slanted beds, broken by cracks, lit from above
y, x = np.mgrid[0:N, 0:N].astype(np.float32) / N; w = noise(N, 4, 1) * .09; beds = np.zeros((N, N), np.float32)
for k, a in ((9, .5), (23, .3), (61, .16)): s = (y + w + .5 * noise(N, 4, k) * .08) * k; f = s - np.floor(s); beds += a * np.minimum(f * 3.2, 1 - f)
pts = rng.random((70, 2)); d = np.full((2, N, N), 9., np.float32)
for px, py in pts:
    dx = np.abs(x + w * 1.3 - px); dx = np.minimum(dx, 1 - dx) * 1.0; dy = np.abs(y + w - py); dy = np.minimum(dy, 1 - dy) * 1.7; q = np.hypot(dx, dy); m = q < d[0]; d[1] = np.where(m, d[0], np.minimum(d[1], q)); d[0] = np.where(m, q, d[0])
crack = np.clip((d[1] - d[0]) * 34, 0, 1); h = beds * .7 + noise(N, 8, 5, 7, .62) * .55 + crack * .35
gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)); gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)); rock = h * .3 + gy * 2.6 + gx * 1.4; rock = cv2.GaussianBlur(rock, (0, 0), .7); rock = np.clip(.5 + (rock - rock.mean()) / rock.std() * .15, 0, 1) * (.55 + .45 * crack)
cv2.imwrite('land/detail.jpg', (np.dstack([rock, dirt, grass]) * 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 82, cv2.IMWRITE_JPEG_SAMPLING_FACTOR, cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444])
cv2.imwrite('land/water.jpg', cv2.resize(cv2.imread(src + '/water.jpg'), (512, 512), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_JPEG_QUALITY, 84])
# a road, 11 m wide and 22 m long: R the asphalt, G how much gravel shoulder, B the painted lines
W, L = 512, 1024; yy, xx = np.mgrid[0:L, 0:W].astype(np.float32); X = (xx / W - .5) * 11; ns = noise(1024, 8, 11)[:, :512]; fine = rng.normal(0, 1, (L, W)).astype(np.float32); fine = cv2.GaussianBlur(fine, (0, 0), .6)
asp = .40 + fine * .075 + ns * .10
for c in (-2.75, -1.05, 1.05, 2.75): asp -= .045 * np.exp(-((X - c + ns[:, :] * .3) / .34) ** 2)      # worn by wheels
for k in range(7):     # cracks filled with tar
    py = rng.integers(0, L); px = rng.uniform(60, 180) if k % 2 else rng.uniform(330, 450); p = [];
    for i in range(60): p.append((int(px), int(py))); px += rng.normal(0, 4) + (3 if k < 3 else 0); py += 6
    for q in (-L, 0, L): cv2.polylines(asp, [np.array([(a, b + q) for a, b in p], np.int32)], False, .2, 2, cv2.LINE_AA)
for _ in range(3): x0, y0, ww, hh = rng.integers(110, 300), rng.integers(40, 800), rng.integers(50, 110), rng.integers(60, 160); asp[y0:y0+hh, x0:x0+ww] *= .82; cv2.rectangle(asp, (int(x0), int(y0)), (int(x0+ww), int(y0+hh)), .2, 1, cv2.LINE_AA)     # patches
edge = 3.75 + ns * .42; shoulder = np.clip((np.abs(X) - edge) * 9, 0, 1); grav = np.clip(.5 + cv2.GaussianBlur(rng.normal(0, 1, (L, W)).astype(np.float32), (0, 0), 1.5) * .5, 0, 1)
asp = asp * (1 - shoulder) + (.45 + grav * .4) * shoulder
wear = np.clip(1.25 - np.abs(noise(1024, 32, 21, 4)[:, :512]) * 2.2 + fine * .25, .25, 1); ln = np.zeros((L, W), np.float32)
for c in (-3.35, 3.35): ln = np.maximum(ln, np.clip((.075 - np.abs(X - c)) * 60, 0, 1))
dash = ((yy / L * 22) % 11 < 4.4).astype(np.float32); ln = np.maximum(ln, np.clip((.07 - np.abs(X)) * 60, 0, 1) * dash)
cv2.imwrite('land/road.jpg', (np.clip(np.dstack([ln * wear, shoulder, asp]), 0, 1) * 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 84, cv2.IMWRITE_JPEG_SAMPLING_FACTOR, cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444])
# bark (colour) side by side: oak, birch, pine; each repeats up the trunk
cv2.imwrite('land/bark.jpg', np.hstack([cv2.resize(cv2.imread(f'{ez}/bark/{n}_color_1k.jpg'), (256, 512), interpolation=cv2.INTER_AREA) for n in ('oak', 'birch', 'pine')]), [cv2.IMWRITE_JPEG_QUALITY, 82])
# leaves, four twigs on one sheet: brightness where there is leaf, and the cut-out
T = []
for n in ('oak', 'ash', 'aspen', 'pine'):
    i = cv2.imread(f'{ez}/leaves/{n}_color.png', -1); i = i if i.shape[2] == 4 else np.dstack([i, np.full(i.shape[:2], 255, np.uint8)]); a = i[:, :, 3].astype(np.float32) / 255; c = i[:, :, :3].astype(np.float32) * a[:, :, None]; sz = 512
    c = cv2.resize(c, (sz, sz), interpolation=cv2.INTER_AREA); a = cv2.resize(a, (sz, sz), interpolation=cv2.INTER_AREA); c = c / np.maximum(a, .02)[:, :, None]; g = c @ np.array([.11, .59, .3], np.float32); m = g[a > .5].mean(); g = np.clip(g / m * 128, 0, 255); g = np.where(a < .05, 110, g); T.append(np.dstack([g, g, g, a * 255]))
cv2.imwrite('land/leaves.webp', np.vstack([np.hstack(T[:2]), np.hstack(T[2:])]).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 82])
