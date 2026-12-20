"""The triceratops' frill is bone of the skull: it goes with the head, stiff, and not with the neck it stands over.
Re-weights dino/trike.bin, and takes the frill's red off the shoulders under it. Run once after sculpt.py."""
import json, struct, sys, numpy as np, cv2
D = sys.argv[1]; b = bytearray(open(f'{D}/trike.bin', 'rb').read()); n = struct.unpack('<I', b[:4])[0]; h = json.loads(b[4:4 + n]); at = 4 + n; names = [x[0] for x in h['bones']]; HD = names.index('head'); JW = names.index('jaw'); lo, hi = map(np.array, h['box'])
sm = lambda a, c, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (c - a), 0, 1))
T = np.array([[0, 2.14, .98, 1.0, 1.16], [.9, 2.02, .92, .92, 1.06], [1.6, 1.96, .78, .78, .84], [2.2, 1.97, .58, .56, .6], [2.6, 1.98, .3, .34, .36]]); keep = None
for L in '012':
    o = h['lods'][L]; N = o['n']; G = lambda k, t: np.frombuffer(b, t, N * o[k][1], at + o[k][0]).reshape(N, -1); p = lo + (hi - lo) * G('position', '<u2')[:, :3] / 65535; bi, bw = G('bi', 'u1'), G('bw', 'u1')
    q = (p[:, :2] - [1.98, 2.82]) @ [np.cos(.42), np.sin(.42)]; yc, ht, wd = (np.interp(p[:, 0], T[:, 0], T[:, i]) for i in (1, 2, 4)); r = np.hypot((p[:, 1] - yc) / ht, p[:, 2] / wd)
    w = sm(1.0, 1.22, r) * sm(.42, .26, np.abs(q)) * (p[:, 1] > 1.9); has = np.array([[(bi[:, j] == k) * (bw[:, j] / 255.) for j in range(4)] for k in (HD, JW)]).sum(1); w = np.where(has[1] > .05, 0, w)
    for i in np.nonzero(w > .01)[0]:
        d = {}; [d.__setitem__(int(a), d.get(int(a), 0) + c / 255.) for a, c in zip(bi[i], bw[i]) if c]; d = {k: v * (1 - w[i]) for k, v in d.items()}; d[HD] = d.get(HD, 0) + w[i]; s = sorted(d.items(), key=lambda e: -e[1])[:4]; t = sum(v for _, v in s); v = [int(round(x / t * 255)) for _, x in s]; v[0] += 255 - sum(v)
        for j in range(4): k = at + o['bi'][0] + i * 4 + j; b[k] = s[j][0] if j < len(s) else 0; b[at + o['bw'][0] + i * 4 + j] = v[j] if j < len(s) else 0
    flat = (w < .25) & (p[:, 0] > .9) & (p[:, 0] < 2.5) & (p[:, 1] > 2.2); print(L, 'frill', (w > .5).sum(), 'under it', flat.sum())
    if L == '0': keep = (flat, w, G('uv', '<u2') / 65535., np.frombuffer(b, '<u2' if o['index'][2] == 'uint16' else '<u4', o['index'][1], at + o['index'][0]).reshape(-1, 3))
    else:
        for i in np.nonzero(flat)[0]: k = at + o['color'][0] + i * 4; c = np.array(b[k:k + 3], float); m = c.mean(); e = np.array([1.2, .98, .78]) * m; b[k:k + 3] = bytes(np.clip(np.where(c[0] > c[1] * 1.5, e, c), 0, 255).astype(int).tolist())
open(f'{D}/trike.bin', 'wb').write(b); flat, w, uv, F = keep
for s in ('', '-s'):
    im = cv2.imread(f'{D}/trike{s}.webp').astype(np.float32); H, W = im.shape[:2]; m = np.zeros((H, W), np.float32)
    for f in F[flat[F].all(1)]: cv2.fillPoly(m, [np.int32(np.round(np.c_[uv[f][:, 0], 1 - uv[f][:, 1]] * [W, H]))], 1.)
    m = cv2.GaussianBlur(cv2.dilate(m, np.ones((3, 3))), (0, 0), W / 700); red = np.clip((im[..., 2] / (im[..., 1] + 1) - 1.25) * 4, 0, 1) * m; g = im.mean(2, keepdims=True); im += (g * np.array([.78, .98, 1.2], np.float32) - im) * red[..., None]; print(s, 'repainted', int((red > .3).sum())); cv2.imwrite(f'{D}/trike{s}.webp', np.clip(im, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 88])
