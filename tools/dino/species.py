"""The animals. Numbers are metres, x forward, y up, z to the animal's right; only the right half is sculpted."""
import numpy as np, math
from sculpt import *
A = np.array
def V3(a, z): return [a[0], a[1], z]

# ------------------------------------------------------------------ the paint and the grain, shared
def coat(d, S):
    back, flank, belly, mark, skinm = [hexc(S[k]) for k in ('back', 'flank', 'belly', 'mark', 'mouth')]; pal = d.pal = dict(back=back, flank=flank, belly=belly, mark=mark)
    st = spline(d.trunk, 120)
    def rel(v): i = np.clip(np.searchsorted(st[:, 0], v[:, 0]), 1, len(st) - 1); return np.clip((v[:, 1] - st[i, 1]) / np.where(v[:, 1] > st[i, 1], st[i, 2], st[i, 3]), -1.4, 1.4)
    d.rel = rel; g = S['grain']
    def paint(d, v, n, ao, mouth):
        up = rel(v) * .6 + n[:, 1] * .5; w = noise(v * S.get('wfreq', .9)) - .5; w2 = noise(v * S.get('wfreq', .9) * 3.1 + 9, 4) - .5; lg = sm(-.8, -1.25, rel(v)) * sm(.1, .3, np.abs(v[:, 2]) / S.get('size', 1)); up = up * (1 - lg) + (-.12 + n[:, 1] * .15 + (np.abs(n[:, 2]) - .5) * .2) * lg; t = up + w * .7 + w2 * .3
        c = belly + (flank - belly) * sm(-.75, -.1, t)[:, None]; c = c + (back - c) * sm(.05, .85, t)[:, None]; m = S['marks'](d, v, n, up, w, w2); c = c + (mark - c) * np.clip(m, 0, 1)[:, None]
        if S.get('extra'): c = S['extra'](d, v, n, c, up, w, w2)
        k = cells(v / g); kb = cells(v / (g * 4.2) + 3.3); c = c * (1 + (k[:, 2:3] - .5) * .34) * (1 + (kb[:, 2:3] - .5) * .07); c *= 1 + (noise(v * 1.7 + 4, 5)[:, None] - .5) * .5
        c = c * (.66 + .34 * sm(0, .3, k[:, 1]))[:, None]; c = c + (c.mean(1, keepdims=True) * A([1.12, 1.0, .84]) - c) * (.35 * sm(.45, .7, noise(v * .8 + 31)))[:, None]
        foot = sm(S.get('dust', .5), 0, v[:, 1]); c = c + (hexc('#6b5a43') * (.7 + .5 * k[:, 2:3]) - c) * (foot * .55)[:, None]
        if d.eye: e = np.linalg.norm(v - A(d.eye['p']), axis=1) / d.eye['r']; c = c * (1 - .3 * sm(2.2, 1.1, e))[:, None]
        if d.jaw:
            deep = sm(d.throat[0], d.throat[1], v[:, 0]); mm = skinm * (.45 + 1.0 * noise(v * 16 / S.get('size', 1), 5)[:, None] ** 1.3) * A([1, .95, .95]) + A([.05, .0, .012]) * (noise(v * 70 / S.get('size', 1), 3)[:, None] > .56); ridge = .85 + .3 * np.abs(np.sin(v[:, 0] * d.palate)); mm = mm * ridge[:, None] * (1 - .88 * deep[:, None]); lipd = sm(d.lip * 2.6, d.lip * .9, d.c.at(v, ['mouth'], True)) * (1 - mouth); c = c * (1 - .6 * lipd)[:, None]; mm = mm * (.45 + .55 * sm(0, -d.lip * 2.5, d.c.at(v, ['mouth'], True) - d.lip))[:, None] if False else mm; c = c + (mm - c) * mouth[:, None]
        return dict(col=np.clip(c, .004, 1), mouth=mouth, rough=.9 + .1 * k[:, 2])
    def relief(d, v, n, r):
        k = cells(v / g); h = sm(0, .34, k[:, 1]) * (.55 + .7 * k[:, 2]) * g * S.get('bump', .2); kb = cells(v / (g * S.get('big', 4.5)) + 7.7); h += np.where(kb[:, 2] > S.get('rare', .78), sm(.5, .12, kb[:, 0]), 0) * g * S.get('bigh', .55)
        for f, a, wd in S['folds']: q = np.abs(noise(v * A(f), 3) - .5); h -= sm(wd, 0, q) * a * S['where'](d, v)
        h -= sm(.035, 0, np.abs(noise(v * A([5., 5., 5.]) / S.get('size', 1), 4) - .5)) * g * .35
        if d.jaw: m = r['mouth']; h = h * (1 - m) + m * (np.abs(np.sin(v[:, 0] * d.palate)) * .004 * S.get('size', 1) + noise(v * 60 / S.get('size', 1), 3) * .004 * S.get('size', 1))
        return h
    d.paint, d.relief = paint, relief
def stripes(freq, lo=.15, hi=.75, sharp=.18, gap=.2):
    def f(d, v, n, up, w, w2): s = np.sin(v[:, 0] * freq + w * 5 + w2 * 3 + np.sin(v[:, 1] * 1.3) * .6); return sm(gap, gap + sharp, s) * sm(lo - .35, hi, up + w * .5) * .85 * sm(.32, .5, noise(v * 1.1 + 50))
    return f
def blots(f0, th=.56, lo=-.3): return lambda d, v, n, up, w, w2: sm(th, th + .07, noise(v * f0 + 11, 5)) * sm(lo, lo + .5, up) * .75

# ------------------------------------------------------------------ the head: a skull and a jaw sculpted open, carved out, with lips
def head(d, up, low, hinge, opened, palate, trough, throat, k=.06, lip=.02):
    """up / low: [x, top, bottom, half width, roundness]; low is given closed and then swung open round the hinge"""
    c = d.c; d.jaw = (hinge, -opened); d.lip = lip; toc = lambda P, b: [[x, bo + (t - bo) * b, 0, (t - bo) * (1 - b), (t - bo) * b, w, e] for x, t, bo, w, e in P]
    c.loft('body', toc(up, .4), k); c.loft('jaw', toc(low, .62), k * .8, jaw=d.jaw)
    d.upline = A([[p[0], p[2], p[3]] for p in up]); d.lowline = A([[p[0], p[1], p[3]] for p in low])
    d.cuts = [(palate, None), (trough, d.jaw), (throat, None)]
def carve(d, k=.02):
    for st, j in d.cuts:
        if st: d.c.loft('mouth', [[x, y, 0, r, r2, w, 2.2] for x, y, r, r2, w in st], k, op=1, jaw=j)
def eye(d, p, r, iris, pupil, ax, brow=1.):
    c = d.c; d.eye = dict(p=p, r=r); ax = nrm(A(ax, float)); P = A(p, float)
    c.ell('body', P - ax * r * .55, [r * 2.1, r * 1.75, r * 1.15], r * 1.1); c.ell('body', P + [r * .1, r * 1.45, -r * .1], [r * 2.0, r * .62 * brow, r * 1.0], r * .9, rz=.12)
    c.ell('body', P + [0, -r * 1.25, -r * .25], [r * 1.6, r * .42, r * .8], r * .6); c.ell('socket', P + ax * r * .12, [r * 1.16, r * .98, r * 1.2], r * .35, op=1)
    d.bone('eyeR', 'head', p, side=1); d.bone('lidR', 'head', p, side=1)
    V, N, F, U = sphere(p, r, 26, 18, ax); extra(d, (V, N, F), 'eyeR', hexc(iris), rough=.08, eye=pupil, uv=np.clip(U * .5 + .5, 0, 1), lods=(0, 1)); pal = d.pal['flank'] * .42
    # the upper lid: half a shell, drawn back under the brow; it swings down over the eye
    V, N, F = shell(P, r * 1.07, ax, 0, 1); extra(d, (V, N, F), 'lidR', pal, rough=.8, lods=(0,)); V, N, F = shell(P, r * 1.06, ax, 0, -1, .46); extra(d, (V, N, F), 'head', pal, rough=.8, lods=(0,))
    d.meta['eye'] = dict(p=list(map(float, p)), ax=ax.tolist(), r=r)
def shell(c, r, ax, a0, s, cover=1., nu=18, nv=9):
    """a lid: a slice of a ball between two meridians whose hinge runs along the head"""
    h = nrm(np.cross([0, 1, 0], ax)); u = np.cross(ax, h); V = []; F = []
    for i in range(nv + 1):
        th = (math.radians(48) + i / nv * math.radians(112)) if s > 0 else math.radians(-90 + 44 * cover * 2 * (i / nv) - 50 * (1 - i / nv))
        for j in range(nu + 1): ph = -math.pi / 2 + math.pi * j / nu; dr = h * math.sin(ph) + (ax * math.cos(th) + u * math.sin(th)) * math.cos(ph); V.append(c + dr * r * (1 + .05 * (i == 0 if s > 0 else i == nv)))
    for i in range(nv):
        for j in range(nu): q = i * (nu + 1) + j; F += [[q, q + 1, q + nu + 1], [q + 1, q + nu + 2, q + nu + 1]]
    V = A(V); N = nrm(V - c); F = A(F); fn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); fl = (fn * N[F[:, 0]]).sum(1) < 0; F[fl] = F[fl][:, ::-1]; return V, N, F
def teeth(d, x0, x1, n, L, r, back=.35, inset=.75, low=True, seed=3, upper=True, peak=.55, flat=.62, front=4):
    """a row above and a row below, uneven as they grow, pointing a little back"""
    R = np.random.RandomState(seed); ivory, root = hexc('#e6dcc0'), hexc('#8d6a42')
    for which, line in (('u', d.upline), ('l', d.lowline)):
        if (which == 'u' and not upper) or (which == 'l' and not low): continue
        for i in range(n):
            t = (i + (.5 if which == 'l' else 0)) / n; x = x0 + (x1 - x0) * t + R.uniform(-.15, .15) * (x1 - x0) / n; y = np.interp(x, line[:, 0], line[:, 1]); w = np.interp(x, line[:, 0], line[:, 2]) * inset; l = L * (.55 + .6 * math.exp(-((t - peak) / .28) ** 2)) * R.uniform(.72, 1.12) * (.78 if which == 'l' else 1); s = -1 if which == 'u' else 1
            if t > .93: w *= 1 - (t - .93) * 5
            g = horn([x, y - s * l * .55, w * .96], [x + l * (.1 + R.uniform(-.06, .06)), y + s * l * .3, w * (1.04 + R.uniform(-.03, .03))], [x - l * back * R.uniform(.6, 1.3), y + s * l * .8, w * R.uniform(.95, 1.01)], r * (.6 + .5 * l / L), 7, 8, flat=flat); q = np.clip((s * (g[0][:, 1] - y) + l * .1) / (l * .5), 0, 1)[:, None]
            extra(d, g, 'head' if which == 'u' else 'jaw', root + (ivory - root) * q ** .7, rough=.26, wet=.35, jaw=which == 'l', lods=(0, 1) if i % 2 == 0 else (0,))
        if front:   # the ones right across the muzzle
            for i in range(front): y = np.interp(x1, line[:, 0], line[:, 1]); w = np.interp(x1, line[:, 0], line[:, 2]) * inset; a = (i + .5) / front * 1.25; l = L * .55 * R.uniform(.85, 1.1) * (.8 if which == 'l' else 1); s = -1 if which == 'u' else 1; x = x1 + (math.cos(a) - .55) * w * .55; z = math.sin(a) * w; g = horn([x, y - s * l * .5, z], [x + l * .1, y + s * l * .3, z], [x - l * .15, y + s * l * .85, z * .98], r * .72, 7, 8, flat=.7); q = np.clip((s * (g[0][:, 1] - y) + l * .1) / (l * .5), 0, 1)[:, None]; extra(d, g, 'head' if which == 'u' else 'jaw', root + (ivory - root) * q ** .7, rough=.26, wet=.35, jaw=which == 'l', lods=(0, 1))
def tongue(d, st, col='#70382f'):
    """st: [x, y, half width, thickness] closed; three bones so that it curls and flicks"""
    s = spline([[a, b, w, t] for a, b, w, t in st], 22); P = np.c_[s[:, :2], np.zeros(len(s))]; V, N, F = tube(P, s[:, 2], 16, 1.); m = len(s); r = np.r_[np.repeat(s[:, 3] / s[:, 2], 16), s[0, 3] / s[0, 2], s[-1, 3] / s[-1, 2]]; cy = np.r_[np.repeat(s[:, 1], 16), s[0, 1], s[-1, 1]]; V[:, 1] = cy + (V[:, 1] - cy) * r; V[:, 1] -= np.exp(-(V[:, 2] / (np.r_[np.repeat(s[:, 2], 16), .01, .01] * .22)) ** 2) * (V[:, 1] > cy) * np.r_[np.repeat(s[:, 3], 16), 0, 0] * .45; N = nrm(N / np.c_[np.ones(len(r)), r, np.ones(len(r))])
    x0, x1 = s[0, 0], s[-1, 0]; t = (V[:, 0] - x0) / (x1 - x0); js = [np.interp(x0 + (x1 - x0) * q, s[:, 0], s[:, 1]) for q in (0, .38, .7)]; pr = 'jaw'; W = {}
    for i, q in enumerate((0, .38, .7)): o = rot2(A([[x0 + (x1 - x0) * q, js[i], 0.]]), d.jaw[0], d.jaw[1])[0]; d.bone(f'tong{i}', pr, o); pr = f'tong{i}'
    a, b = sm(.28, .48, t), sm(.6, .8, t); W = {'tong0': 1 - a, 'tong1': a * (1 - b), 'tong2': b}; n1 = noise(V * 90 / d.S.get('size', 1), 3)[:, None]; extra(d, (V, N, F), None, hexc(col) * (.75 + .5 * n1) * (.55 + .5 * np.clip(t, 0, 1)[:, None]), rough=.3, wet=.9, mirror=False, jaw=True, weights=W)
def spittle(d, xs, w=.0035, seed=5):
    """strings between the jaws: each end holds to its own jaw, so they stretch by themselves as the mouth opens"""
    R = np.random.RandomState(seed)
    for x in xs:
        for sd in (1, -1):
            x2 = x + R.uniform(-.05, .05) * d.S.get('size', 1); zu = np.interp(x, d.upline[:, 0], d.upline[:, 2]) * R.uniform(.62, .74); zl = np.interp(x2, d.lowline[:, 0], d.lowline[:, 2]) * R.uniform(.62, .74); a = A([x, np.interp(x, d.upline[:, 0], d.upline[:, 1]) - .015, zu * sd]); b = rot2(A([[x2, np.interp(x2, d.lowline[:, 0], d.lowline[:, 1]) + .012, zl * sd]]), d.jaw[0], d.jaw[1])[0]; t = np.linspace(0, 1, 12)[:, None]; P = a + (b - a) * t; P[:, 0] -= np.sin(t[:, 0] * math.pi) * .012; th = w * R.uniform(.7, 1.5) * (1 - .78 * np.sin(t[:, 0] * math.pi) ** .6) * d.S.get('size', 1)
            g = tube(P, th, 5); tt = np.r_[np.repeat(t[:, 0], 5), 0, 1]; extra(d, g, None, [.85, .88, .9], rough=.05, wet=1, mirror=False, lods=('spit',), mat=1, weights={'head': 1 - tt, 'jaw': tt}, uv=np.c_[tt, np.full(len(tt), R.uniform())])
def claws(d, tips, bone, r, L, col='#2b241d', down=.5, lods=(0, 1)):
    for p, dr in tips: dr = nrm(A(dr, float)); p = A(p, float); g = horn(p - dr * r * .8, p + dr * L * .6 + [0, r * .5, 0], p + dr * L - [0, L * down, 0], r, 8, 9, flat=.75); t = np.clip(((g[0] - p) @ dr) / L, 0, 1)[:, None]; extra(d, g, bone, hexc(col) * (1 + 1.6 * t ** 2), rough=.45, lods=lods)

def spino(): return rex('spino', sail=True)
def build(name, out, quick=False): d = globals()[name](); make(d, out, tri=d.tri, sheet=d.sheet, quick=quick)

# ------------------------------------------------------------------ TYRANNOSAURUS
def rex(name='rex', sail=False):
    d = Dino(name); c = d.c; d.tri = (30000, 8000, 1600); d.sheet = 2048; d.bodyg = ['body']; d.jawsoft = .05; d.limbbias = {}; d.eps = .004; d.aosteps = (.04, .1, .22, .5)
    d.S = S = dict(back='#3a4433' if sail else '#4a3d27', flank='#6a7550' if sail else '#7a5f3a', belly='#c9bf98' if sail else '#b5a07a', mark='#8a2e18' if sail else '#17130c', mouth='#6b332c', grain=.024, bump=.2, big=4.6, rare=.8, bigh=.5, marks=stripes(2.3), size=1, dust=.9,
        folds=[((7, 1.6, 1.6), .016, .05), ((1.5, 7, 2), .012, .045)], where=lambda d, v: .22 + sm(1.3, .2, np.abs(v[:, 0] - 2.75)) + .8 * sm(.5, .1, np.abs(v[:, 1] - 1.05)) + .9 * sm(.5, .1, np.abs(v[:, 1] - 2.2)) * (v[:, 2] > .3) + .6 * sm(.5, .1, np.abs(v[:, 0] - 1.7)))
    d.trunk = [[-7.3, 3.02, .02, .02, .02], [-6.2, 3.12, .075, .085, .07], [-4.9, 3.26, .15, .18, .145], [-3.5, 3.42, .26, .33, .25], [-2.2, 3.55, .4, .52, .38], [-1.1, 3.6, .52, .74, .5], [0, 3.6, .6, .86, .57], [.8, 3.56, .58, 1.0, .66], [1.5, 3.58, .58, 1.02, .66], [2.1, 3.78, .6, .9, .58], [2.6, 4.12, .56, .74, .5], [3.0, 4.46, .52, .6, .46], [3.35, 4.7, .42, .46, .41], [3.62, 4.72, .2, .2, .22]]
    coat(d, S); d.meta = dict(kind='biped'); c.loft('body', [[x, y, 0, u, w, s, 2.1] for x, y, u, w, s in d.trunk], .1, n=90)
    # what moves under the skin: hips, the long tail muscle, ribs, shoulder, neck
    c.ell('body', [.05, 4.0, .3], [.75, .22, .16], .22); c.ell('body', [-1.35, 3.38, .3], [1.15, .4, .26], .3, rz=.03)
    for i in range(6): x = .55 + i * .27; c.cone('body', [x, 4.0, .42], [x + .12, 3.45, .68 - abs(i - 2.5) * .02], .05, .05, .16); c.cone('body', [x + .12, 3.45, .68 - abs(i - 2.5) * .02], [x + .02, 2.95, .56], .05, .035, .16)
    c.ell('body', [2.0, 3.5, .42], [.4, .5, .18], .2, rz=-.5); c.cone('body', [2.15, 3.95, .3], [3.1, 4.75, .24], .2, .16, .2); c.cone('body', [2.2, 3.5, .22], [3.15, 4.28, .2], .17, .13, .2)
    for i in range(26): x = -5.6 + i * .34; t = np.interp(x, [p[0] for p in d.trunk], [p[1] + p[2] for p in d.trunk]); c.ell('body', [x, t - .01, 0], [.13, .06, .05], .06)
    # the skull
    head(d, [[3.2, 5.04, 4.4, 0.418, 2.2], [3.45, 5.17, 4.42, 0.522, 2.4], [3.75, 5.18, 4.42, 0.487, 2.5], [4.0, 5.13, 4.4, 0.377, 2.6], [4.3, 5.07, 4.38, 0.313, 2.7], [4.65, 5.04, 4.39, 0.296, 2.7], [4.95, 4.97, 4.41, 0.261, 2.6], [5.15, 4.82, 4.44, 0.191, 2.3], [5.25, 4.64, 4.49, 0.093, 2.]],
        [[3.25, 4.46, 4.06, 0.383, 2.3], [3.6, 4.44, 3.97, 0.418, 2.4], [3.95, 4.42, 4.02, 0.331, 2.4], [4.35, 4.4, 4.09, 0.273, 2.4], [4.75, 4.42, 4.12, 0.244, 2.4], [5.02, 4.45, 4.18, 0.18, 2.2], [5.14, 4.46, 4.3, 0.081, 2.]], (3.42, 4.42), .5,
        palate=[[3.55, 4.44, .07, .07, .2], [3.9, 4.43, .14, .07, .2], [4.4, 4.41, .13, .06, .155], [4.85, 4.43, .1, .05, .12], [5.06, 4.47, .05, .03, .05]], trough=[[3.5, 4.44, .06, .1, .2], [3.9, 4.43, .06, .13, .175], [4.4, 4.41, .06, .11, .135], [4.85, 4.45, .06, .09, .1], [5.02, 4.47, .04, .05, .04]], throat=[[3.95, 4.34, .13, .13, .17], [3.6, 4.36, .16, .15, .19], [3.3, 4.38, .13, .13, .14], [2.95, 4.28, .06, .06, .07]])
    # cheeks: the corner of the mouth, stretched between the jaws
    c.ell('body', [3.62, 4.4, .34], [.2, .16, .075], .09); c.ell('jaw', [3.7, 4.22, .26], [.2, .14, .07], .09, rz=-.4)
    c.ell('body', [4.3, 4.97, .15], [.42, .07, .06], .09, rz=-.1); c.ell('body', [3.6, 4.72, .36], [.17, .22, .08], .1); c.ell('socket', [4.28, 4.84, .36], [.26, .12, .085], .12, op=1, rz=.2)
    for i in range(9): x = 4.12 + i * .105; c.ell('body', [x, 5.11 - (x - 4.1) * .12, .03 + .04 * (i % 2)], [.05, .035, .045], .035)
    c.ell('body', [3.96, 5.1, .31], [.2, .06, .07], .07, rz=-.22); c.ell('body', [3.8, 5.02, .42], [.1, .06, .06], .06, rz=.5); c.ell('socket', [5.08, 4.79, .19], [.045, .024, .06], .02, op=1, rz=.6)
    eye(d, [3.96, 4.885, .398], .07, '#d08a1e', .62, [.66, .06, 1.]); carve(d)
    if sail:   # SPINOSAURUS: a tall sail of long spines down the back, skin stretched between them, highest over the hips and shoulders
        for i in range(19):
            x = -2.9 + i * .3; t = np.interp(x, [p[0] for p in d.trunk], [p[1] + p[2] for p in d.trunk]); h = 2.3 * math.sin(math.pi * (i + .5) / 19) ** .8 * (1 - .15 * math.cos(i * 1.7))
            c.cone('body', [x, t - .05, 0], [x - .12, t + h, 0], .055, .02, .04)
            c.ell('body', [x - .05, t + h * .5, 0], [.2, h * .5, .022], .03)
    # hind leg
    H, K, N, M = A([0, 3.4, .5]), A([.82, 2.2, .66]), A([-.12, 1.12, .66]), A([.3, .22, .66])
    c.ell('leg', [.18, 2.98, .56], [.62, .86, .3], .25, rz=.42); c.loft('leg', [[.1, 3.3, .5, .55, .6, .3, 2.2], [.5, 2.75, .6, .44, .5, .28, 2.2], [.78, 2.25, .66, .27, .3, .21, 2.2], [.74, 2.05, .66, .24, .28, .18, 2.2]], .16)
    c.loft('leg', [[.8, 2.22, .66, .24, .2, .18, 2.1], [.52, 1.85, .66, .22, .27, .185, 2.1], [.16, 1.42, .66, .14, .17, .13, 2.1], [-.12, 1.12, .66, .13, .15, .12, 2.2]], .1); c.loft('leg', [[-.14, 1.14, .66, .12, .14, .12, 2.2], [.06, .7, .66, .1, .11, .12, 2.3], [.24, .3, .66, .13, .13, .15, 2.2], [.3, .17, .66, .13, .13, .17, 2.2]], .08)
    tips = []
    for a, l in ((-.36, .5), (0, .62), (.36, .5)): dr = A([math.cos(a), 0, math.sin(a)]); b = M + [0, -.06, 0]; m = b + dr * l * .55 + [0, -.0, 0]; e = b + dr * l + [0, -.05, 0]; m[1] = .15; e[1] = .1; c.cone('leg', b, m, .13, .105, .06); c.cone('leg', m, e, .105, .085, .04); c.ell('leg', b + dr * l * .32 - [0, .06, 0], [.12, .07, .1], .05); c.ell('leg', b + dr * l * .8 - [0, .08, 0], [.11, .06, .09], .05); tips.append((e + dr * .05, dr))
    c.cone('leg', [.1, .42, .56], [-.06, .28, .5], .055, .04, .05); tips2 = [([-.07, .26, .49], [-.5, -.5, -.3])]
    # the arm
    Sh, El, Wr = A([2.12, 3.18, .5]), A([1.86, 2.86, .58]), A([2.16, 2.7, .52]); c.cone('arm', Sh, El, .13, .085, .1); c.cone('arm', El, Wr, .085, .06, .05); f1, f2 = Wr + [.12, -.07, .05], Wr + [.12, -.07, -.06]; c.cone('arm', Wr, f1, .045, .032, .03); c.cone('arm', Wr, f2, .045, .032, .03)
    # bones
    d.spine = ['tail6', 'tail5', 'tail4', 'tail3', 'tail2', 'tail1', 'hips', 'chest', 'chest2', 'neck1', 'neck2', 'head']; tx = [-7.3, -6.0, -4.8, -3.6, -2.5, -1.5, -.6]; ty = [np.interp(x, [p[0] for p in d.trunk], [p[1] for p in d.trunk]) for x in tx]
    d.joints = [[x, y, 0] for x, y in zip(tx, ty)] + [[.5, 3.6, 0], [1.4, 3.6, 0], [2.1, 3.78, 0], [2.65, 4.12, 0], [3.2, 4.6, 0], [5.2, 4.6, 0]]
    d.bone('hips', None, [0, 3.5, 0]); pr = 'hips'
    for i in range(1, 7): j = d.joints[7 - i]; d.bone(f'tail{i}', pr, j, d.joints[6 - i]); pr = f'tail{i}'
    pr = 'hips'
    for n, j, e in zip(['chest', 'chest2', 'neck1', 'neck2', 'head'], d.joints[7:12], d.joints[8:13]): d.bone(n, pr, j, e); pr = n
    d.bone('jaw', 'head', [*d.jaw[0], 0], [4.9, 3.6, 0])
    for n, p, o, e in (('femR', 'hips', H, K), ('tibR', 'femR', K, N), ('metR', 'tibR', N, M), ('toeR', 'metR', M, M + [.7, -.12, 0]), ('humR', 'chest2', Sh, El), ('radR', 'humR', El, Wr), ('hanR', 'radR', Wr, Wr + [.14, -.08, 0])): d.bone(n, p, o, e, 1)
    d.limbs = [('leg', ['femR', 'tibR', 'metR', 'toeR'], .12), ('arm', ['humR', 'radR', 'hanR'], .06)]; d.limbbias = {'leg': -.35}
    d.throat = (3.75, 3.35); d.palate = 46
    # fix the eye's bones' place in the list: they were made before the head
    teeth(d, 3.98, 5.1, 15, .15, .034); tongue(d, [[3.5, 4.33, .1, .05], [3.9, 4.37, .13, .05], [4.35, 4.39, .12, .045], [4.7, 4.4, .09, .034], [4.9, 4.42, .045, .018]]); spittle(d, [4.05, 4.2, 4.42, 4.6, 4.78, 4.95])
    claws(d, tips, 'toeR', .062, .2); claws(d, tips2, 'metR', .035, .12); claws(d, [(f1, [.8, -.6, .2]), (f2, [.8, -.6, -.2])], 'hanR', .026, .11)
    d.head = dict(x=(3.35, 5.2), y=(3.45, 5.25), z=.47, fine=.0105, coarse=.03, c=[4.2, 4.45, .1], r=1.25, warp=2.6)
    d.meta.update(jawOpen=.5, snout=[5.15, 4.55, 0], mouth=[4.75, 4.3, 0], legs=[dict(b=['femR', 'tibR', 'metR', 'toeR'], hip=H.tolist(), knee=K.tolist(), ankle=N.tolist(), toe=M.tolist())], tail=6, neck=['chest2', 'neck1', 'neck2', 'head'], len=12.5, hip=3.5)
    return d

# ------------------------------------------------------------------ shared by those on four legs
def legs4(d, g, side, J, R, names, toes, pad=1., nail='#b8ab90', k=.12):
    """hip / knee / ankle / ball of the foot, and girths there: fore-aft, across"""
    c = d.c; H, K, N, M = map(A, J); w = lambda p, r: [p[0], p[1], p[2], r[0], r[0] * 1.05, r[1], 2.2]; mid = lambda a, b, t: a + (b - a) * t
    c.loft(g, [w(H + [0, R[0][0] * .2, 0], R[0]), w(mid(H, K, .55), [R[0][0] * .5 + R[1][0] * .55, R[0][1] * .5 + R[1][1] * .5]), w(K, R[1])], k * 1.5); c.loft(g, [w(K, R[1]), w(mid(K, N, .35), [R[1][0] * .98, R[1][1]]), w(N, R[2])], k); c.loft(g, [w(N, R[2]), w(mid(N, M, .5), [(R[2][0] + R[3][0]) / 2, (R[2][1] + R[3][1]) / 2]), w(M, R[3])], k * .8)
    r = R[3][0] * pad; c.ell(g, [M[0] + r * .12, r * .42, M[2]], [r * 1.18, r * .5, r * 1.1], k * .6); c.ell(g, [K[0] + (.1 if side == 'h' else -.1) * r, K[1], K[2]], [R[1][0] * .9, R[1][0] * .8, R[1][1] * .85], k)
    for a in np.linspace(-.85, .85, toes): x, z = M[0] + r * .12 + math.cos(a) * r * .98, M[2] + math.sin(a) * r * .92; c.ell(g, [x, r * .28, z], [r * .34, r * .27, r * .26], k * .3, ry=-a); V, N_, F, U = sphere([x + math.cos(a) * r * .2, r * .22, z + math.sin(a) * r * .2], 1, 10, 7); ct = A([x + math.cos(a) * r * .2, r * .22, z + math.sin(a) * r * .2]); V = ct + (V - ct) * [r * .2, r * .19, r * .2]; extra(d, (V, N_, F), names[3], hexc(nail) * .8, rough=.6, lods=(0,))
    foot = M + [r * .9, -M[1] * .6, 0]; par = 'hips' if side == 'h' else d.shoulder
    for n, p, o, e in zip(names, [par] + names[:3], (H, K, N, M), (K, N, M, foot)): d.bone(n, p, o, e, 1)
    d.limbs.append((g, names, R[0][0] * .32)); d.meta.setdefault('legs', []).append(dict(b=names, hip=H.tolist(), knee=K.tolist(), ankle=N.tolist(), toe=M.tolist(), fore=side == 'f'))
def backbone(d, tail, fore, names, snout, hips):
    """tail: x of the joints from the tip to the hips; fore: joints [x, y] from the loins to the skull"""
    P = np.array(d.trunk); st = spline(P, 200); y = lambda x: float(st[np.abs(st[:, 0] - x).argmin(), 1]); n = len(tail) - 1; d.spine = [f'tail{i}' for i in range(n, 0, -1)] + ['hips'] + names; d.joints = [[x, y(x), 0] for x in tail] + [[x, yy, 0] for x, yy in fore] + [[*snout, 0]]; d.bone('hips', None, [*hips, 0]); pr = 'hips'
    for i in range(1, n + 1): d.bone(f'tail{i}', pr, d.joints[n + 1 - i], d.joints[n - i]); pr = f'tail{i}'
    pr = 'hips'
    for i, m in enumerate(names): d.bone(m, pr, d.joints[n + 1 + i], d.joints[n + 2 + i]); pr = m
    if d.jaw: d.bone('jaw', 'head', [*d.jaw[0], 0], [d.jaw[0][0] + 1, d.jaw[0][1] - .5, 0])
    d.meta.update(tail=n, neck=names[names.index(d.neck0):], snout=[*snout, 0], jawOpen=-d.jaw[1] if d.jaw else 0, hip=hips[1])
def start(name, tri, sheet, size, S, steps):
    d = Dino(name); d.tri, d.sheet, d.S = tri, sheet, S; d.bodyg = ['body']; d.jawsoft = .05 * size; d.limbbias = {}; d.eps = .004 * size; d.aosteps = steps; d.limbs = []; S['size'] = size; d.meta = {}; return d
knees = lambda xs, ys: (lambda d, v: .25 + sum(sm(.45 * d.S['size'], .05, np.abs(v[:, 0] - x)) for x in xs) * .8 + sum(sm(.3 * d.S['size'], .05, np.abs(v[:, 1] - y)) * (v[:, 2] > .25 * d.S['size']) for y in ys) * .9)
def skinbody(d, e=2.1, k=.1, n=90): d.c.loft('body', [[x, y, 0, u, w, s, e] for x, y, u, w, s in d.trunk], k, n=n)
def beak(x0, x1, col): K = hexc(col); return lambda d, v, n, c, up, w, w2: c + (K * (.7 + .6 * noise(v * [9, 30, 30], 4)[:, None]) - c) * (sm(x0, x1, v[:, 0] + w2 * .08))[:, None]

# ------------------------------------------------------------------ TRICERATOPS
def trike():
    S = dict(back='#4a3c2c', flank='#7d6a50', belly='#bba988', mark='#2c2118', mouth='#703a35', grain=.034, bump=.22, rare=.7, bigh=.75, dust=.8, marks=blots(1.1, .55), folds=[((6, 1.5, 1.5), .016, .05), ((1.4, 6, 2), .014, .05)], where=knees((2.0, 1.2), (.75, .4)))
    d = start('trike', (26000, 7000, 1500), 2048, .9, S, (.04, .1, .22, .45)); c = d.c
    d.trunk = [[-4.35, .95, .02, .02, .02], [-3.6, 1.2, .12, .14, .12], [-2.8, 1.6, .28, .34, .28], [-2.0, 1.98, .5, .62, .56], [-1.1, 2.2, .8, .9, .9], [0, 2.14, .98, 1.0, 1.16], [.9, 2.02, .92, .92, 1.06], [1.6, 1.96, .78, .78, .84], [2.2, 1.97, .58, .56, .6], [2.6, 1.98, .3, .34, .36]]
    def ext(d, v, n, c_, up, w, w2):
        fr = sm(2.5, 2.25, v[:, 0]) * sm(2.35, 2.75, v[:, 1]) * (v[:, 0] > 1.2); r = np.hypot(v[:, 1] - 2.75, v[:, 2]); ring = sm(.12, .5, np.sin(r * 16 + w2 * 5)) ; c_ = c_ + (hexc('#9a4a2a') * (.7 + .5 * ring[:, None]) - c_) * (fr * sm(.35, .7, r) * .75)[:, None]; return beak(3.78, 3.88, '#4a4034')(d, v, n, c_, up, w, w2)
    S['extra'] = ext; coat(d, S); skinbody(d); c.ell('body', [-1.1, 2.35, .5], [.6, .5, .3], .3); c.ell('body', [1.35, 1.95, .62], [.45, .62, .25], .3)
    for i in range(6): x = -.55 + i * .28; c.cone('body', [x, 2.5, .85], [x + .04, 1.75, 1.06], .05, .04, .18)
    head(d, [[2.25, 2.5, 1.62, .46, 2.2], [2.6, 2.52, 1.5, .5, 2.3], [2.95, 2.42, 1.44, .4, 2.3], [3.25, 2.14, 1.42, .27, 2.4], [3.55, 1.9, 1.36, .185, 2.3], [3.8, 1.72, 1.28, .115, 2.2], [4.0, 1.54, 1.18, .06, 2.1], [4.1, 1.42, 1.12, .035, 2.]], [[2.35, 1.6, 1.24, .32, 2.3], [2.8, 1.52, 1.14, .3, 2.4], [3.25, 1.45, 1.1, .21, 2.4], [3.6, 1.38, 1.08, .14, 2.3], [3.86, 1.3, 1.08, .075, 2.1], [3.95, 1.27, 1.14, .03, 2]], (2.55, 1.5), .36,
        palate=[[2.7, 1.52, .05, .05, .16], [3.1, 1.46, .11, .06, .17], [3.5, 1.4, .1, .06, .13], [3.82, 1.31, .07, .05, .06]], trough=[[2.7, 1.52, .05, .1, .17], [3.1, 1.48, .05, .1, .14], [3.5, 1.4, .05, .08, .08], [3.78, 1.33, .04, .05, .03]], throat=[[3.0, 1.42, .1, .1, .13], [2.6, 1.46, .11, .11, .12], [2.2, 1.5, .05, .05, .06]], lip=.018)
    c.ell('body', [2.72, 1.46, .36], [.18, .14, .06], .08); c.ell('body', [2.7, 1.72, .5], [.2, .13, .14], .1, rz=-.4)
    c.ell('body', [1.98, 2.82, 0], [.1, .86, 1.02], .16, rz=.42); c.ell('body', [1.95, 2.95, .42], [.1, .5, .35], .1, rz=.42)
    for i in range(10):
        a = -.42 + i * .22; y, z = math.cos(a) * .86, math.sin(a) * 1.02
        if z >= -.02: P0 = A([1.98 - math.sin(.42) * y, 2.82 + math.cos(.42) * y, z]); c.ell('body', P0, [.07, .11, .13], .06, rz=.42, rx=a)
    c.ell('body', [2.92, 2.46, .3], [.17, .15, .15], .12, rz=.7); c.ell('body', [3.5, 1.95, 0], [.13, .12, .1], .1); c.ell('socket', [3.7, 1.62, .15], [.08, .06, .06], .05, op=1, rz=-.4)
    eye(d, [2.98, 2.12, .41], .05, '#8a5a24', .95, [.3, .05, 1.]); carve(d)
    hc = lambda t: hexc('#6a5a44') + (hexc('#d9cdb0') - hexc('#6a5a44')) * t[:, None] ** .6
    for a_, b_, c_, r, m in (([2.86, 2.42, .29], [3.3, 2.75, .46], [3.95, 3.3, .5], .125, True), ([3.48, 1.94, 0], [3.58, 2.14, 0], [3.72, 2.35, 0], .1, False)): V, N, F = horn(a_, b_, c_, r, 18, 16, p=.75); t = np.linalg.norm(V - A(a_), axis=1); t = t / t.max(); V = V + N * (np.sin(t * 60) * .0035)[:, None]; extra(d, (V, N, F), 'head', hc(t) * (.8 + .4 * noise(V * [8, 8, 30], 4)[:, None]), rough=.62, lods=(0, 1, 2), mirror=m)
    d.neck0 = 'neck'; d.shoulder = 'chest2'; backbone(d, [-4.35, -3.6, -2.9, -2.2, -1.6], [[-.6, 2.15], [.6, 2.05], [1.5, 1.95], [2.1, 1.95]], ['chest', 'chest2', 'neck', 'head'], [4.1, 1.5], [-1.2, 2.0])
    legs4(d, 'legh', 'h', ([-1.25, 1.75, .62], [-.95, 1.05, .74], [-1.3, .42, .74], [-1.2, .2, .74]), ([.5, .3], [.27, .22], [.19, .18], [.22, .22]), ['femR', 'tibR', 'metR', 'toeR'], 4); legs4(d, 'legf', 'f', ([1.4, 1.55, .6], [1.2, .95, .78], [1.36, .38, .72], [1.42, .18, .72]), ([.38, .26], [.21, .2], [.155, .155], [.19, .2]), ['humR', 'radR', 'mcR', 'finR'], 4)
    d.throat = (2.85, 2.35); d.palate = 50; tongue(d, [[2.7, 1.42, .09, .05], [3.1, 1.43, .1, .05], [3.45, 1.38, .06, .035], [3.62, 1.35, .025, .014]], '#70403a'); spittle(d, [3.0, 3.2, 3.42]); d.head = dict(x=(2.4, 4.15), y=(1.0, 2.7), z=.5, fine=.0115, coarse=.03, c=[3.0, 1.9, .15], r=1.2, warp=2.0); d.meta.update(kind='quad', mouth=[3.8, 1.2, 0], len=8.4); return d

# ------------------------------------------------------------------ STEGOSAURUS
def stego():
    S = dict(back='#39382a', flank='#706a48', belly='#b5a983', mark='#1e1d14', mouth='#703a35', grain=.032, bump=.22, rare=.72, bigh=.7, dust=.7, marks=stripes(3.0, .1, .7), folds=[((6, 1.5, 1.5), .015, .05), ((1.4, 6, 2), .012, .05)], where=knees((2.0, 2.6), (.9, .4)), extra=beak(3.72, 3.8, '#3a342a'))
    d = start('stego', (24000, 6500, 1500), 2048, .8, S, (.04, .1, .22, .45)); c = d.c
    d.trunk = [[-4.4, 1.5, .02, .02, .02], [-3.6, 1.62, .11, .13, .11], [-2.7, 1.85, .24, .3, .24], [-1.8, 2.2, .44, .62, .46], [-.9, 2.42, .6, .95, .72], [0, 2.3, .64, 1.1, .86], [.9, 1.95, .58, .95, .8], [1.6, 1.58, .46, .68, .56], [2.2, 1.28, .3, .4, .33], [2.8, 1.08, .2, .24, .2], [3.2, 1.0, .13, .15, .13]]; coat(d, S); skinbody(d); c.ell('body', [-.95, 2.3, .5], [.5, .62, .26], .3); c.ell('body', [1.35, 1.5, .5], [.34, .46, .2], .25)
    for i in range(6): x = -.5 + i * .25; c.cone('body', [x, 2.5, .6], [x + .05, 1.75, .85], .045, .035, .16)
    head(d, [[3.0, 1.13, .9, .115, 2.2], [3.2, 1.16, .88, .135, 2.4], [3.4, 1.12, .87, .115, 2.5], [3.62, 1.05, .86, .085, 2.5], [3.8, .98, .85, .06, 2.3], [3.88, .92, .83, .03, 2]], [[3.05, .92, .77, .105, 2.3], [3.3, .9, .755, .1, 2.4], [3.6, .885, .77, .07, 2.4], [3.78, .87, .79, .045, 2.2], [3.84, .86, .81, .02, 2]], (3.1, .9), .34, palate=[[3.2, .9, .02, .02, .05], [3.4, .89, .04, .02, .06], [3.6, .88, .035, .02, .045], [3.79, .865, .02, .015, .02]], trough=[[3.2, .9, .02, .04, .055], [3.4, .9, .02, .045, .05], [3.6, .89, .02, .035, .035], [3.74, .88, .015, .02, .015]], throat=[[3.3, .875, .035, .035, .045], [3.15, .89, .04, .04, .04], [2.98, .92, .02, .02, .02]], k=.03, lip=.008)
    c.ell('body', [3.16, .89, .085], [.07, .05, .025], .03); c.ell('socket', [3.78, .95, .05], [.02, .012, .02], .01, op=1); eye(d, [3.34, 1.03, .115], .025, '#7a5a1c', .95, [.25, .05, 1.]); carve(d, .01)
    st = spline(d.trunk, 200); R = np.random.RandomState(4)
    for i, x in enumerate(np.linspace(-3.45, 2.95, 18)):   # the plates: two rows, out of step
        j = np.abs(st[:, 0] - x).argmin(); sd = 1 if i % 2 else -1; h = .16 + .82 * math.exp(-((x + .55) / 1.45) ** 2); y = st[j, 1] + st[j, 2]; n = 13; t = np.linspace(0, 1, n); prof = (np.sin(np.minimum(1, t * 1.25 + .24) * math.pi * .62) * (1 - t ** 3.2)) * h * .56 + .004; lean = .13; P = np.c_[np.full(n, x) - t * h * .16, y - .1 + t * h * 1.18, sd * (.08 + st[j, 4] * .08 + t * h * lean)]; V, N, F = tube(P, prof, 22, .1, up=(0, 0, 1)); tt = np.clip((V[:, 1] - y) / h, 0, 1); ve = np.abs(noise(V * [7, 3, 7], 4) - .5); col = hexc('#5a5230') + (hexc('#a8502a') - hexc('#5a5230')) * sm(.15, .9, tt)[:, None]; col = col * (.55 + .45 * sm(0, .06, ve))[:, None] * (.8 + .5 * noise(V * 14, 4)[:, None]) * (1 - .4 * sm(.86, 1, tt))[:, None]
        b = [('tail4', -9, -3.5), ('tail3', -3.5, -2.8), ('tail2', -2.8, -2.2), ('tail1', -2.2, -1.5), ('hips', -1.5, -.4), ('chest', -.4, .8), ('chest2', .8, 1.7), ('neck1', 1.7, 2.4), ('neck2', 2.4, 9)]; extra(d, (V, N, F), next(q[0] for q in b if q[1] <= x < q[2]), col, rough=.9, lods=(0, 1, 2) if h > .45 else (0, 1), mirror=False)
    for x, l in ((-3.75, .8), (-4.1, .7)): V, N, F = horn([x, 1.62, .03], [x - .06, 1.72, .35], [x - .32, 1.98, l], .065, 12, 10); t = np.clip(V[:, 2] / l, 0, 1); extra(d, (V, N, F), 'tail5', hexc('#6a5a44') + (hexc('#dccfb0') - hexc('#6a5a44')) * t[:, None] ** .6, rough=.6, lods=(0, 1, 2))
    d.neck0 = 'neck1'; d.shoulder = 'chest2'; backbone(d, [-4.4, -3.6, -2.95, -2.4, -1.9, -1.4], [[-.4, 2.35], [.7, 2.05], [1.5, 1.62], [2.2, 1.28], [2.95, 1.04]], ['chest', 'chest2', 'neck1', 'neck2', 'head'], [3.88, .88], [-.95, 2.2])
    legs4(d, 'legh', 'h', ([-.95, 2.0, .52], [-.66, 1.15, .62], [-.98, .42, .62], [-.88, .18, .62]), ([.46, .26], [.24, .18], [.155, .15], [.18, .18]), ['femR', 'tibR', 'metR', 'toeR'], 3); legs4(d, 'legf', 'f', ([1.4, 1.22, .48], [1.22, .74, .62], [1.36, .32, .58], [1.42, .15, .58]), ([.3, .2], [.175, .16], [.125, .125], [.155, .16]), ['humR', 'radR', 'mcR', 'finR'], 4)
    d.throat = (3.25, 3.05); d.palate = 120; tongue(d, [[3.2, .86, .03, .018], [3.4, .87, .035, .018], [3.58, .86, .022, .012], [3.68, .855, .01, .006]], '#70403a'); d.head = dict(x=(2.95, 3.95), y=(.6, 1.2), z=.2, fine=.0055, coarse=.026, c=[3.42, .95, .05], r=.6, warp=3.4); d.meta.update(kind='quad', mouth=[3.75, .8, 0], len=8.2); return d

# ------------------------------------------------------------------ BRACHIOSAURUS
def brachio():
    S = dict(back='#4c5048', flank='#7c8070', belly='#bfb9a0', mark='#33362e', mouth='#703a35', grain=.06, bump=.2, rare=.72, bigh=.6, dust=1.2, wfreq=.45, marks=blots(.5, .56), folds=[((4, .9, .9), .03, .05), ((.8, 3.5, 1.2), .022, .045)], where=lambda d, v: .35 + sm(1.5, 2.6, v[:, 0] - v[:, 1] * 0) * .55 + .8 * sm(.9, .1, np.abs(v[:, 1] - 2.6)) * (v[:, 2] > .6))
    d = start('brachio', (30000, 8000, 1800), 2048, 1.6, S, (.06, .16, .4, .9)); c = d.c
    d.trunk = [[-10.8, 2.6, .03, .03, .03], [-9.2, 3.0, .12, .14, .12], [-7.2, 3.65, .3, .36, .3], [-5.2, 4.4, .62, .78, .62], [-3.2, 5.0, 1.2, 1.65, 1.35], [-1.2, 5.35, 1.55, 2.2, 1.85], [.8, 5.75, 1.62, 2.25, 1.95], [2.3, 6.3, 1.45, 1.85, 1.5], [3.4, 7.3, 1.0, 1.15, .9], [4.3, 8.7, .74, .8, .66], [5.1, 10.2, .58, .62, .52], [5.8, 11.6, .48, .5, .43], [6.4, 12.75, .4, .42, .36], [6.9, 13.45, .32, .34, .3], [7.2, 13.7, .22, .24, .22]]; coat(d, S); skinbody(d, n=130); c.ell('body', [-2.6, 5.1, .8], [.95, 1.25, .5], .5); c.ell('body', [2.5, 5.6, .85], [.8, 1.3, .45], .5)
    for i in range(6): x = -.9 + i * .52; c.cone('body', [x, 6.6, 1.1], [x + .05, 5.1, 1.62], .09, .07, .35)
    for s_ in (.34, -.34):
        P = [A([3.2 + i * .62, 7.0 + i * 1.12, .3]) for i in range(5)]
        for a, b in zip(P, P[1:]): c.cone('body', a + [s_ * .6, -s_ * .4, 0], b + [s_ * .45, -s_ * .3, -.04], .2, .17, .25)
    head(d, [[6.95, 14.0, 13.52, .24, 2.2], [7.15, 14.14, 13.48, .28, 2.3], [7.4, 14.2, 13.46, .26, 2.4], [7.65, 13.98, 13.44, .22, 2.5], [7.9, 13.82, 13.43, .2, 2.6], [8.12, 13.74, 13.43, .17, 2.5], [8.24, 13.62, 13.45, .09, 2.]], [[7.0, 13.54, 13.22, .22, 2.3], [7.35, 13.48, 13.2, .215, 2.4], [7.75, 13.45, 13.24, .175, 2.5], [8.02, 13.45, 13.27, .14, 2.4], [8.16, 13.46, 13.33, .07, 2]], (7.1, 13.48), .36, palate=[[7.25, 13.49, .05, .04, .12], [7.6, 13.45, .09, .05, .14], [7.95, 13.44, .07, .04, .11], [8.12, 13.46, .04, .03, .05]], trough=[[7.25, 13.49, .04, .08, .13], [7.6, 13.46, .04, .09, .115], [7.9, 13.45, .04, .07, .085], [8.06, 13.46, .03, .04, .04]], throat=[[7.5, 13.42, .08, .08, .1], [7.2, 13.46, .1, .1, .1], [6.95, 13.5, .04, .04, .05]], k=.06, lip=.014)
    c.ell('body', [7.22, 13.47, .2], [.14, .1, .05], .06); c.ell('body', [7.42, 14.2, 0], [.2, .15, .13], .14); c.ell('socket', [7.6, 14.1, .13], [.05, .03, .04], .03, op=1, rz=-.5); eye(d, [7.46, 13.83, .232], .044, '#5a3a1a', .95, [.25, -.05, 1.]); carve(d, .016)
    teeth(d, 7.72, 8.16, 9, .06, .019, back=.05, peak=.8, flat=.7, inset=.78); d.neck0 = 'neck1'; d.shoulder = 'chest2'; backbone(d, [-10.8, -9.4, -8.0, -6.6, -5.3, -4.1], [[-1.5, 5.3], [.9, 5.75], [2.4, 6.35], [3.3, 7.2], [4.05, 8.3], [4.75, 9.55], [5.4, 10.8], [6.1, 12.2], [6.85, 13.4]], ['chest', 'chest2', 'neck1', 'neck2', 'neck3', 'neck4', 'neck5', 'neck6', 'head'], [8.24, 13.55], [-2.6, 4.9])
    legs4(d, 'legh', 'h', ([-2.7, 4.5, 1.0], [-2.25, 2.55, 1.15], [-2.75, .85, 1.15], [-2.6, .36, 1.15]), ([.82, .48], [.48, .4], [.33, .32], [.4, .42]), ['femR', 'tibR', 'metR', 'toeR'], 4, k=.2); legs4(d, 'legf', 'f', ([2.5, 5.2, 1.0], [2.3, 2.9, 1.2], [2.55, 1.0, 1.15], [2.62, .36, 1.15]), ([.7, .42], [.4, .34], [.28, .28], [.35, .37]), ['humR', 'radR', 'mcR', 'finR'], 4, k=.2)
    d.throat = (7.35, 7.05); d.palate = 60; tongue(d, [[7.3, 13.4, .06, .035], [7.6, 13.41, .075, .035], [7.88, 13.4, .05, .025], [8.0, 13.4, .022, .012]], '#8a5a66'); spittle(d, [7.65, 7.85]); d.head = dict(x=(6.95, 8.3), y=(12.9, 14.4), z=.35, fine=.011, coarse=.062, c=[7.6, 13.7, .1], r=1.0, warp=3.6); d.meta.update(kind='quad', mouth=[8.05, 13.3, 0], len=19); return d

# ------------------------------------------------------------------ PARASAUROLOPHUS
def para():
    S = dict(back='#5f3219', flank='#a06a38', belly='#dcc190', mark='#2f190b', mouth='#703a35', grain=.026, bump=.18, rare=.78, bigh=.5, dust=.7, marks=stripes(2.9, .05, .7, gap=.25), folds=[((7, 1.5, 1.5), .013, .05), ((1.4, 7, 2), .01, .05)], where=knees((2.4, 1.4), (1.0, .5)))
    def ext(d, v, n, c_, up, w, w2): cr = sm(3.75, 3.4, v[:, 0]) * sm(4.1, 4.3, v[:, 1]); c_ = c_ + (hexc('#b02c18') * (.6 + .7 * noise(v * 6, 4)[:, None]) - c_) * (cr * .8)[:, None]; return beak(4.42, 4.55, '#4a3c2c')(d, v, n, c_, up, w, w2)
    S['extra'] = ext; d = start('para', (26000, 7000, 1500), 2048, .8, S, (.04, .1, .22, .45)); c = d.c
    d.trunk = [[-5.2, 2.0, .02, .02, .02], [-4.2, 2.12, .13, .15, .08], [-3.0, 2.3, .28, .33, .17], [-1.9, 2.5, .45, .6, .34], [-.8, 2.66, .56, .86, .55], [.2, 2.64, .58, .95, .66], [1.1, 2.5, .52, .84, .6], [1.8, 2.5, .4, .58, .42], [2.4, 2.78, .3, .38, .28], [2.85, 3.2, .25, .28, .22], [3.2, 3.55, .22, .23, .19], [3.45, 3.66, .13, .14, .13]]; coat(d, S); skinbody(d); c.ell('body', [-.7, 2.6, .42], [.55, .6, .24], .28); c.ell('body', [1.35, 2.3, .4], [.32, .48, .18], .22)
    for i in range(6): x = -.35 + i * .23; c.cone('body', [x, 2.95, .45], [x + .04, 2.2, .63], .04, .03, .15)
    head(d, [[3.1, 3.9, 3.42, .17, 2.2], [3.35, 4.0, 3.4, .2, 2.3], [3.65, 3.98, 3.38, .18, 2.4], [3.95, 3.83, 3.36, .135, 2.5], [4.25, 3.68, 3.33, .125, 2.6], [4.5, 3.56, 3.29, .165, 2.7], [4.68, 3.44, 3.25, .16, 2.4], [4.76, 3.34, 3.23, .08, 2]], [[3.15, 3.44, 3.18, .15, 2.3], [3.5, 3.39, 3.14, .15, 2.4], [3.9, 3.36, 3.16, .11, 2.4], [4.25, 3.33, 3.18, .1, 2.5], [4.5, 3.29, 3.17, .13, 2.6], [4.64, 3.26, 3.17, .11, 2.2], [4.7, 3.25, 3.2, .05, 2]], (3.28, 3.4), .36, palate=[[3.4, 3.4, .03, .03, .08], [3.75, 3.375, .06, .035, .08], [4.2, 3.34, .05, .03, .07], [4.6, 3.27, .035, .025, .1]], trough=[[3.4, 3.41, .03, .06, .09], [3.8, 3.38, .03, .065, .065], [4.2, 3.34, .03, .05, .055], [4.55, 3.28, .03, .035, .07]], throat=[[3.65, 3.34, .05, .05, .07], [3.35, 3.4, .06, .06, .07], [3.1, 3.4, .03, .03, .03]], k=.045, lip=.011)
    c.ell('body', [3.38, 3.38, .13], [.11, .08, .035], .05); c.loft('body', [[4.0, 3.72, 0, .1, .1, .07, 2], [3.6, 4.06, 0, .12, .13, .085, 2.1], [3.1, 4.4, 0, .13, .13, .07, 2.1], [2.5, 4.62, 0, .115, .115, .055, 2.1], [2.1, 4.64, 0, .07, .07, .035, 2]], .07); c.ell('socket', [4.5, 3.49, .11], [.07, .025, .035], .02, op=1, rz=-.4); eye(d, [3.66, 3.76, .158], .04, '#9a6a20', .95, [.28, .05, 1.]); carve(d, .013)
    d.neck0 = 'neck1'; d.shoulder = 'chest2'; backbone(d, [-5.2, -4.4, -3.6, -2.8, -2.0, -1.3], [[-.3, 2.65], [.8, 2.55], [1.65, 2.5], [2.3, 2.75], [2.85, 3.2], [3.2, 3.6]], ['chest', 'chest2', 'neck1', 'neck2', 'neck3', 'head'], [4.76, 3.35], [-.7, 2.5])
    legs4(d, 'legh', 'h', ([-.68, 2.4, .42], [-.18, 1.5, .52], [-.82, .72, .52], [-.55, .2, .52]), ([.52, .25], [.22, .155], [.12, .105], [.16, .16]), ['femR', 'tibR', 'metR', 'toeR'], 3); legs4(d, 'legf', 'f', ([1.4, 2.0, .42], [1.12, 1.42, .52], [1.36, .58, .48], [1.44, .16, .48]), ([.26, .16], [.125, .11], [.075, .075], [.1, .1]), ['humR', 'radR', 'mcR', 'finR'], 3, pad=.95)
    d.throat = (3.5, 3.2); d.palate = 70; tongue(d, [[3.4, 3.33, .045, .026], [3.8, 3.33, .055, .026], [4.2, 3.3, .045, .02], [4.4, 3.27, .02, .01]], '#70403a'); spittle(d, [3.9, 4.2]); d.head = dict(x=(3.0, 4.8), y=(2.75, 4.2), z=.25, fine=.008, coarse=.028, c=[3.85, 3.6, .05], r=1.0, warp=2.4); d.meta.update(kind='quad', mouth=[4.6, 3.15, 0], len=10); return d

# ------------------------------------------------------------------ ANKYLOSAURUS
def ankylo():
    S = dict(back='#463f30', flank='#75694e', belly='#b0a07c', mark='#2a251b', mouth='#703a35', grain=.036, bump=.26, rare=.6, bigh=.9, dust=.5, marks=blots(1.6, .55), folds=[((6, 1.6, 1.6), .014, .05), ((1.5, 6, 2), .012, .05)], where=knees((1.9, 2.3), (.45, .2)), extra=beak(3.18, 3.26, '#3a3226'))
    d = start('ankylo', (26000, 7000, 1500), 2048, .75, S, (.03, .08, .18, .4)); c = d.c
    d.trunk = [[-3.7, .82, .08, .08, .1], [-3.0, .86, .11, .12, .15], [-2.3, .96, .2, .22, .3], [-1.6, 1.12, .36, .42, .68], [-.8, 1.24, .46, .58, 1.06], [.2, 1.28, .5, .64, 1.22], [1.1, 1.22, .44, .55, 1.02], [1.75, 1.12, .34, .4, .62], [2.15, 1.07, .25, .28, .38], [2.45, 1.05, .16, .18, .25]]; coat(d, S); skinbody(d, 2.4); c.ell('body', [-3.85, .82, .2], [.34, .19, .28], .12); c.ell('body', [-4.0, .82, 0], [.26, .17, .2], .1)
    st = spline(d.trunk, 200); R = np.random.RandomState(2)
    for x in np.arange(-2.9, 2.05, .27):   # the armour: rows of knobs, the outer ones blades
        j = np.abs(st[:, 0] - x).argmin(); w, u, y0 = st[j, 4], st[j, 2], st[j, 1]
        for q in np.arange(0, 1.0, .27 / max(.3, w)): a = q * math.pi / 2 * 1.02; z, y = w * math.sin(a) ** .9, y0 + u * max(0, math.cos(a)) ** .9; s_ = (.062 + .035 * (int(round(q * 7)) % 2)) * min(1, .5 + w) * R.uniform(.8, 1.15); c.ell('body', [x + R.uniform(-.03, .03), y + .01, z], [s_ * 1.35, s_ * .95, s_ * .95], .035, rx=a)
    for x in np.arange(-2.1, 2.1, .36): j = np.abs(st[:, 0] - x).argmin(); w = st[j, 4]; l = .1 + .2 * min(1, w); V, N, F = horn([x, st[j, 1] - .02, w * .93], [x - .03, st[j, 1] + .05, w + l * .6], [x - .12, st[j, 1] + .08, w + l], .085 * min(1, .5 + w), 8, 10, flat=.6); t = np.clip((V[:, 2] - w) / l, 0, 1); b = [('tail2', -9, -2.0), ('tail1', -2.0, -1.5), ('hips', -1.5, -.4), ('chest', -.4, .8), ('chest2', .8, 1.6), ('neck', 1.6, 9)]; extra(d, (V, N, F), next(m[0] for m in b if m[1] <= x < m[2]), hexc('#5c5038') + (hexc('#cfc09a') - hexc('#5c5038')) * t[:, None], rough=.75, lods=(0, 1, 2))
    head(d, [[2.2, 1.34, 1.0, .34, 2.4], [2.45, 1.4, .98, .42, 2.6], [2.7, 1.37, .965, .38, 2.6], [2.95, 1.28, .95, .29, 2.6], [3.15, 1.18, .94, .22, 2.5], [3.27, 1.08, .93, .13, 2.1]], [[2.25, 1.02, .82, .28, 2.4], [2.6, .985, .8, .29, 2.5], [2.9, .965, .81, .22, 2.5], [3.12, .95, .83, .15, 2.3], [3.22, .94, .87, .07, 2]], (2.35, 1.0), .34, palate=[[2.45, 1.0, .03, .03, .16], [2.7, .975, .05, .03, .18], [2.95, .96, .045, .03, .14], [3.16, .95, .03, .02, .08]], trough=[[2.45, 1.0, .03, .05, .17], [2.7, .98, .03, .06, .15], [2.95, .965, .03, .05, .11], [3.1, .955, .02, .03, .06]], throat=[[2.65, .95, .045, .045, .1], [2.4, .99, .05, .05, .09], [2.2, 1.02, .02, .02, .04]], k=.05, lip=.01)
    c.ell('body', [2.42, .98, .28], [.1, .07, .04], .045)
    for p, r in (([2.35, 1.36, .38], .09), ([2.3, 1.12, .4], .085)): V, N, F = horn(p, A(p) + [-.08, .04, .12], A(p) + [-.24, .06, .2], r, 9, 12); t = np.clip(np.linalg.norm(V - A(p), axis=1) / .3, 0, 1); extra(d, (V, N, F), 'head', hexc('#5c5038') + (hexc('#c9ba95') - hexc('#5c5038')) * t[:, None], rough=.75, lods=(0, 1, 2))
    for i in range(16): x = 2.35 + (i % 5) * .17; c.ell('body', [x, np.interp(x, [2.2, 2.7, 3.2], [1.37, 1.36, 1.14]) - (i // 5) * .02, .05 + (i // 5) * .12 * (1.2 - (i % 5) * .1)], [.075, .035, .055], .03)
    c.ell('socket', [3.17, 1.07, .14], [.03, .022, .03], .015, op=1); eye(d, [2.78, 1.17, .335], .028, '#8a5a24', .95, [.45, .05, 1.]); carve(d, .013)
    d.neck0 = 'neck'; d.shoulder = 'chest2'; backbone(d, [-4.2, -3.4, -2.8, -2.2, -1.6], [[-.5, 1.25], [.6, 1.25], [1.5, 1.15], [2.15, 1.08]], ['chest', 'chest2', 'neck', 'head'], [3.27, 1.0], [-1.0, 1.2])
    legs4(d, 'legh', 'h', ([-1.05, 1.02, .68], [-.86, .64, .8], [-1.06, .28, .8], [-1.0, .14, .8]), ([.3, .24], [.18, .17], [.13, .13], [.155, .16]), ['femR', 'tibR', 'metR', 'toeR'], 4, k=.08); legs4(d, 'legf', 'f', ([1.2, .95, .66], [1.08, .58, .8], [1.2, .26, .76], [1.25, .13, .76]), ([.25, .2], [.155, .15], [.115, .115], [.14, .145]), ['humR', 'radR', 'mcR', 'finR'], 4, k=.08)
    d.throat = (2.6, 2.25); d.palate = 90; tongue(d, [[2.5, .94, .07, .024], [2.75, .935, .08, .024], [2.98, .93, .05, .018], [3.07, .925, .02, .01]], '#70403a'); d.head = dict(x=(2.2, 3.3), y=(.6, 1.5), z=.5, fine=.0078, coarse=.023, c=[2.75, 1.1, .1], r=.75, warp=2.2); d.meta.update(kind='quad', mouth=[3.12, .87, 0], len=7.2); return d

# ------------------------------------------------------------------ RAPTOR
def raptor():
    S = dict(back='#2c2118', flank='#8a5a2a', belly='#d8c294', mark='#120d08', mouth='#6b332c', grain=.014, bump=.18, rare=.8, bigh=.45, dust=.4, wfreq=1.8, marks=stripes(6.5, .0, .7, gap=.1), folds=[((14, 3, 3), .007, .05), ((3, 14, 4), .005, .045)], where=knees((1.2, .9), (1.1, .55)))
    d = start('raptor', (26000, 6500, 1400), 2048, .45, S, (.02, .05, .11, .24)); c = d.c
    d.trunk = [[-3.2, 1.86, .012, .012, .012], [-2.5, 1.84, .035, .04, .035], [-1.6, 1.8, .075, .09, .07], [-.8, 1.77, .14, .18, .13], [-.15, 1.75, .2, .3, .2], [.35, 1.73, .2, .34, .23], [.75, 1.82, .21, .32, .22], [1.02, 2.0, .185, .25, .18], [1.25, 2.26, .155, .19, .145], [1.42, 2.5, .13, .15, .125], [1.58, 2.66, .085, .09, .09]]; coat(d, S); skinbody(d); c.ell('body', [-.1, 1.86, .1], [.3, .08, .07], .08); c.ell('body', [.72, 1.72, .14], [.16, .2, .07], .08)
    for i in range(6): x = .1 + i * .1; c.cone('body', [x, 1.85, .16], [x + .03, 1.58, .215], .017, .013, .05)
    head(d, [[1.48, 2.78, 2.6, .085, 2.2], [1.6, 2.83, 2.58, .11, 2.4], [1.74, 2.83, 2.575, .1, 2.5], [1.9, 2.785, 2.57, .075, 2.5], [2.08, 2.75, 2.572, .062, 2.5], [2.22, 2.71, 2.58, .05, 2.3], [2.3, 2.65, 2.6, .022, 2]], [[1.5, 2.61, 2.5, .08, 2.3], [1.66, 2.6, 2.475, .088, 2.4], [1.86, 2.585, 2.49, .066, 2.4], [2.06, 2.585, 2.505, .052, 2.4], [2.2, 2.59, 2.52, .036, 2.2], [2.26, 2.595, 2.55, .015, 2]], (1.56, 2.585), .52, palate=[[1.62, 2.59, .018, .018, .045], [1.8, 2.582, .035, .018, .052], [2.02, 2.58, .03, .016, .04], [2.22, 2.592, .018, .012, .02]], trough=[[1.62, 2.6, .018, .03, .052], [1.8, 2.59, .018, .036, .045], [2.02, 2.588, .018, .028, .034], [2.17, 2.595, .014, .018, .016]], throat=[[1.78, 2.565, .032, .032, .042], [1.62, 2.575, .038, .038, .044], [1.45, 2.56, .015, .015, .018]], k=.018, lip=.0055)
    c.ell('body', [1.64, 2.58, .075], [.05, .045, .02], .024); c.ell('body', [1.83, 2.793, .072], [.085, .013, .016], .03, rz=-.2); c.ell('socket', [2.2, 2.675, .04], [.014, .008, .016], .006, op=1); eye(d, [1.755, 2.755, .083], .021, '#d8a81c', .3, [.4, .08, 1.]); carve(d, .006)
    H, K, N, M = A([0, 1.7, .16]), A([.34, 1.26, .2]), A([-.1, .66, .2]), A([.14, .11, .2]); c.ell('leg', [.1, 1.52, .18], [.26, .34, .1], .09, rz=.5); c.loft('leg', [[.04, 1.68, .17, .2, .22, .1, 2.2], [.2, 1.46, .19, .16, .18, .095, 2.2], [.33, 1.27, .2, .11, .12, .085, 2.2]], .06); c.loft('leg', [[.34, 1.27, .2, .105, .09, .08, 2.1], [.2, 1.06, .2, .09, .11, .08, 2.1], [.04, .84, .2, .058, .068, .056, 2.1], [-.1, .66, .2, .052, .058, .048, 2.2]], .04); c.loft('leg', [[-.1, .67, .2, .05, .058, .047, 2.2], [.02, .4, .2, .038, .043, .046, 2.3], [.12, .16, .2, .045, .048, .052, 2.2], [.14, .08, .2, .042, .042, .052, 2.2]], .025); tips = []
    for a, l in ((.1, .24), (.48, .2)): dr = A([math.cos(a), 0, math.sin(a)]); b = M - [0, .05, 0]; m = b + dr * l * .5; e = b + dr * l; m[1] = .05; e[1] = .032; c.cone('leg', b, m, .04, .032, .02); c.cone('leg', m, e, .032, .025, .014); c.ell('leg', b + dr * l * .7 - [0, .035, 0], [.035, .02, .028], .015); tips.append((e + dr * .015, dr))
    q0, q1 = A([.17, .1, .165]), A([.27, .17, .15]); c.cone('leg', q0, q1, .034, .026, .02); Sh, El, Wr = A([.82, 1.66, .17]), A([.68, 1.42, .23]), A([.94, 1.34, .22]); c.cone('arm', Sh, El, .055, .036, .04); c.cone('arm', El, Wr, .036, .024, .02); F_ = []
    for a in (-.35, 0, .35): e = Wr + [.13, -.06, a * .16]; c.cone('arm', Wr, e, .017, .012, .012); F_.append((e, [.8, -.6, a * .4]))
    d.spine = ['tail6', 'tail5', 'tail4', 'tail3', 'tail2', 'tail1', 'hips', 'chest', 'chest2', 'neck1', 'neck2', 'head']; tx = [-3.2, -2.65, -2.1, -1.6, -1.1, -.65, -.28]; st = spline(d.trunk, 200); ty = [float(st[np.abs(st[:, 0] - x).argmin(), 1]) for x in tx]; d.joints = [[x, y, 0] for x, y in zip(tx, ty)] + [[.15, 1.76, 0], [.5, 1.78, 0], [.85, 1.9, 0], [1.14, 2.16, 0], [1.42, 2.52, 0], [2.3, 2.62, 0]]; d.bone('hips', None, [0, 1.73, 0]); pr = 'hips'
    for i in range(1, 7): d.bone(f'tail{i}', pr, d.joints[7 - i], d.joints[6 - i]); pr = f'tail{i}'
    pr = 'hips'
    for n, j, e in zip(['chest', 'chest2', 'neck1', 'neck2', 'head'], d.joints[7:12], d.joints[8:13]): d.bone(n, pr, j, e); pr = n
    d.bone('jaw', 'head', [*d.jaw[0], 0], [2.2, 2.2, 0])
    for n, p, o, e in (('femR', 'hips', H, K), ('tibR', 'femR', K, N), ('metR', 'tibR', N, M), ('toeR', 'metR', M, M + [.26, -.07, 0]), ('humR', 'chest2', Sh, El), ('radR', 'humR', El, Wr), ('hanR', 'radR', Wr, Wr + [.14, -.06, 0])): d.bone(n, p, o, e, 1)
    d.limbs = [('leg', ['femR', 'tibR', 'metR', 'toeR'], .045), ('arm', ['humR', 'radR', 'hanR'], .022)]; d.limbbias = {'leg': -.3}; d.throat = (1.7, 1.5); d.palate = 130; teeth(d, 1.8, 2.26, 13, .036, .0078); tongue(d, [[1.62, 2.555, .026, .013], [1.8, 2.565, .034, .013], [1.98, 2.57, .027, .011], [2.12, 2.575, .01, .005]]); spittle(d, [1.85, 1.95, 2.08]); claws(d, tips, 'toeR', .017, .07); claws(d, [(q1, [.6, .75, 0])], 'toeR', .026, .15, down=.75); claws(d, F_, 'hanR', .0095, .05, down=.6)
    # a crest of bristles, as some have: nape and tail tip
    R = np.random.RandomState(8)
    for i in range(96): t = R.uniform(0, 1); j = np.abs(st[:, 0] - (.75 + t * .83)).argmin(); z = R.uniform(-.034, .034); p = A([st[j, 0] - .02, st[j, 1] + st[j, 2] - .014 - abs(z) * .4, z]); l = (.07 + .08 * math.sin(t * math.pi)) * R.uniform(.6, 1.25); extra(d, horn(p, p + [-l * .5, l * .45, z], p + [-l * 1.15, l * R.uniform(.25, .7), z * 2.2 + R.uniform(-.02, .02)], .0055, 5, 4), 'neck1' if t < .35 else 'neck2' if t < .75 else 'head', (hexc('#17100a') if R.rand() < .75 else hexc('#7a3a18')) * R.uniform(.7, 1.6), rough=.95, lods=(0, 1) if i % 3 == 0 else (0,), mirror=False)
    d.head = dict(x=(1.45, 2.35), y=(2.1, 2.9), z=.14, fine=.0038, coarse=.0125, c=[1.9, 2.6, .03], r=.55, warp=2.6); d.meta.update(kind='biped', jawOpen=.52, snout=[2.3, 2.62, 0], mouth=[2.15, 2.5, 0], legs=[dict(b=['femR', 'tibR', 'metR', 'toeR'], hip=H.tolist(), knee=K.tolist(), ankle=N.tolist(), toe=M.tolist())], tail=6, neck=['chest2', 'neck1', 'neck2', 'head'], len=5.6, hip=1.73); return d

# ------------------------------------------------------------------ PTERANODON
def ptero():
    S = dict(back='#4c453a', flank='#857a66', belly='#d0c6ac', mark='#2c261e', mouth='#703a35', grain=.02, bump=.1, rare=.9, bigh=.3, dust=-9, marks=blots(3, .56), folds=[((9, 3, 3), .004, .05)], where=lambda d, v: .4)
    def ext(d, v, n, c_, up, w, w2): k = sm(1.12, 1.25, v[:, 0]); c_ = c_ + (hexc('#b08a52') - c_) * (k * .8)[:, None]; q = sm(.75, .5, v[:, 0]) * sm(.3, .42, v[:, 1]); return c_ + (hexc('#b04a24') - c_) * q[:, None]
    S['extra'] = ext; d = start('ptero', (9000, 3000, 900), 1024, .3, S, (.02, .05, .1, .2)); c = d.c
    d.trunk = [[-1.0, 0, .02, .02, .02], [-.6, .01, .09, .1, .09], [-.15, .02, .17, .2, .17], [.25, .03, .17, .22, .18], [.5, .08, .1, .11, .1], [.7, .18, .08, .085, .08], [.85, .26, .07, .07, .07]]; coat(d, S); skinbody(d)
    head(d, [[.8, .38, .2, .06, 2.1], [.98, .4, .18, .075, 2.2], [1.2, .33, .165, .05, 2.2], [1.6, .25, .15, .028, 2.1], [2.0, .19, .14, .014, 2], [2.2, .165, .14, .006, 2]], [[.82, .2, .12, .05, 2.2], [1.1, .175, .1, .045, 2.2], [1.6, .15, .1, .022, 2.1], [2.0, .14, .11, .011, 2], [2.1, .138, .12, .005, 2]], (.9, .18), .26, palate=[[.98, .18, .01, .01, .03], [1.3, .165, .02, .01, .025], [1.6, .15, .012, .01, .012]], trough=[[.98, .18, .01, .025, .03], [1.3, .165, .01, .025, .022], [1.6, .15, .01, .015, .01]], throat=[[1.05, .17, .02, .02, .025], [.9, .19, .02, .02, .025], [.8, .2, .01, .01, .01]], k=.02, lip=.005)
    c.loft('body', [[1.05, .34, 0, .07, .07, .03, 2], [.75, .5, 0, .09, .09, .022, 2], [.4, .68, 0, .07, .07, .016, 2], [.12, .78, 0, .02, .02, .01, 2]], .03); eye(d, [1.02, .31, .068], .02, '#d8a81c', .9, [.2, 0, 1.]); carve(d, .006); c.cone('body', [-.45, -.06, .08], [-.85, -.14, .13], .035, .02, .03); c.cone('body', [-.85, -.14, .13], [-1.15, -.15, .14], .02, .01, .01)
    c.cone('body', [.3, .04, .12], [.3, .05, .34], .06, .045, .05)
    d.neck0 = 'neck'; d.shoulder = 'chest'; backbone(d, [-1.0, -.5], [[0, .02], [.45, .06], [.82, .25]], ['chest', 'neck', 'head'], [2.2, .16], [-.2, .0]); pts = [A([.3, .04, .2]), A([.55, .06, 1.2]), A([.82, .06, 2.3]), A([-.1, .04, 3.8])]
    d.bone('win1R', 'chest', pts[0], pts[1], 1); d.bone('win2R', 'win1R', pts[1], pts[2], 1); d.bone('win3R', 'win2R', pts[2], pts[3], 1)
    for i, (a, b, r) in enumerate(zip(pts, pts[1:], (.05, .035, .022))): V, N, F = tube([a + (b - a) * t for t in np.linspace(0, 1, 5)], np.linspace(r, r * .7, 5), 8); extra(d, (V, N, F), f'win{i + 1}R', hexc('#4c453a'), rough=.9, lods=(0, 1, 2))
    nu, nv = 22, 7; fr = np.linspace(0, 3, nu); lead = A([np.array([np.interp(q, range(4), [p[k] for p in pts]) for k in range(3)]) for q in fr]); trail = A([[np.interp(q, [0, 1, 2, 3], [-.72, -.55, -.62, -.1]) + .09 * math.sin(q * 5), 0, l[2] * (.98 if q > .05 else .5)] for q, l in zip(fr, lead)]); V = A([lead[i] + (trail[i] - lead[i]) * (j / nv) + [0, .05 * math.sin(j / nv * math.pi), 0] for i in range(nu) for j in range(nv + 1)]); F = []
    for i in range(nu - 1):
        for j in range(nv): q = i * (nv + 1) + j; F += [[q, q + 1, q + nv + 1], [q + 1, q + nv + 2, q + nv + 1]]
    t = np.repeat(fr, nv + 1); W = {'win1R': np.clip(1.5 - t, 0, 1) * np.clip(t * 2.2, 0, 1), 'chest': 1 - np.clip(t * 2.2, 0, 1), 'win2R': np.clip(1 - np.abs(t - 1.5), 0, 1) * 1., 'win3R': np.clip(t - 1.5, 0, 1)}; sw = sum(W.values()); W = {k_: v_ / sw for k_, v_ in W.items()}; ve = np.abs(noise(V * [3, 1, 12], 4) - .5); col = hexc('#b08a62') * (.6 + .4 * sm(0, .05, ve))[:, None] * (.75 + .5 * noise(V * 5, 4)[:, None]); F = A(F); up = np.tile([0, 1., 0], (len(V), 1))
    for s_, ff in ((1, F[:, ::-1]), (-1, F)): extra(d, (V + [0, .004 * s_, 0], up * s_, ff), None, col * (1 if s_ > 0 else 1.15), rough=.95, weights=W, lods=(0, 1, 2))
    d.throat = (1.0, .8); d.palate = 100; d.head = dict(x=(.75, 2.2), y=(-.3, .5), z=.1, fine=.0065, coarse=.014, c=[1.3, .25, .02], r=.8, warp=1.6); d.meta.update(kind='flyer', mouth=[1.7, .1, 0], len=3.2, legs=[]); return d

# ------------------------------------------------------------------ THE SKELETON in the museum: the brachiosaur's own bones, on the same joints, so that the living one can grow back over them
def brachio_os():
    d = brachio(); d.name = 'os'; keep = {'#e6dcc0'}; n_teeth = [e for e in d.extra if e['eye'] is not None and np.ndim(e['eye']) == 0 and e['eye'] == 0 and abs(e['rough'] - .26) < 1e-6]; d.extra = n_teeth; d.eye = None; d.c = c = Clay(); d.tri = (46000, 6000, 1500); d.sheet = 1024; d.jawsoft = .03; d.aosteps = (.05, .12, .25)
    S = dict(back='#b59c6c', flank='#cbb58a', belly='#d8c59c', mark='#7d6238', mouth='#8a7044', grain=.05, bump=.05, rare=.97, bigh=.1, dust=-9, size=1.6, marks=blots(1.6, .58, -9), folds=[((3, 3, 3), .012, .03), ((9, 2, 2), .006, .04)], where=lambda d, v: .8); d.S = S; coat(d, S); d.lip = .003
    st = spline(d.trunk, 400); at = lambda x: st[np.abs(st[:, 0] - x).argmin()]
    # the column: high in the back, in the middle of neck and tail
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(st[:, :2], axis=0), axis=1))]; col = lambda q: (lambda a: (a[0] - (a[0] > 3.2) * 0, a[1] + a[2] * float(np.interp(a[0], [-9, -3.5, -1, 2.4, 3.6, 5], [0, .35, .62, .55, .2, .05])), a))(A([np.interp(q, s, st[:, k]) for k in range(5)])); L_ = s[-1]; Q = np.arange(.25, L_ - .05, .2); P = [col(q) for q in Q]
    for (x0, y0, a0), (x1, y1, a1) in zip(P, P[1:]): r = lambda a: max(.028, min(.17, a[2] * .22)); c.cone('body', [x0, y0, 0], [x1, y1, 0], r(a0) * .8, r(a1) * .8, .03)
    q = .5; i = 0
    while q < L_ - .25:
        x, y, a = col(q); x2, y2, _ = col(q + .05); t = math.atan2(y2 - y, x2 - x); r = max(.035, min(.2, a[2] * .27)); step = max(.22, min(.46, r * 2.5)); nx, ny = -math.sin(t), math.cos(t); trunk = -3.4 < x < 3.1
        for e in (-.36, .36): c.ell('body', [x + math.cos(t) * step * e, y + math.sin(t) * step * e, 0], [r * .34, r * 1.22, r * 1.22], .04, rz=t)
        h = r * (2.6 if trunk else 1.5 if x < 3.4 else .85); lean = -.35 if x < 0 else .1; tip = [x + nx * h + lean * h * .5, y + ny * h, 0]; bend = [x + nx * h * .55 + lean * h * .12, y + ny * h * .55, 0]; c.cone('body', [x, y, 0], bend, r * .5, r * .3, .05); c.cone('body', bend, tip, r * .3, r * .22, .04); c.ell('body', tip, [r * .55, r * .26, r * .2], .04, rz=t + lean * .6)   # Dec 2026: the spine on each vertebra curves back and ends in a flat blade
        c.cone('body', [x - math.cos(t) * step * .38, y - math.sin(t) * step * .38, 0], [x, y, 0], r * 1.05, r * .72, .05); c.cone('body', [x, y, 0], [x + math.cos(t) * step * .38, y + math.sin(t) * step * .38, 0], r * .72, r * 1.05, .05)   # and its body is a spool, waisted in the middle
        c.cone('body', [x, y, 0], [x - .05, y + r * .5, r * (2.6 if trunk else 1.9)], r * .36, r * .22, .05)
        if x < -3.6 and i % 1 == 0: c.cone('body', [x, y, 0], [x - r * .8, y - ny * r * 2.6, 0], r * .3, r * .18, .04)
        if x > 3.3: c.cone('body', [x, y, r * .6], [x - math.cos(t) * step * 1.5, y - math.sin(t) * step * 1.5 - r * .9, r * 1.15], r * .2, r * .09, .03)
        q += step; i += 1
    # ribs (Dec 2026): fourteen real ribs, longest in the middle; each one grows from a knobbed head on the spine in one smooth sweep, curving out and down and leaning back, thick and flat near the spine, thin at the tip
    nr = 14
    for k, x in enumerate(np.linspace(-1.75, 2.85, nr)):
        a = at(x); x0, y0 = x, a[1] + a[2] * float(np.interp(x, [-1, 2.4], [.62, .55])); R = a[4] * .92; mid = math.sin(math.pi * (k + .6) / (nr + .2)) ** .6; u, w = a[2] * (.75 + .25 * mid), a[3] * (.88 if 0 < k < nr - 1 else .6) * (.7 + .3 * mid); pts = []; m = 18; wob = .02 * math.sin(k * 2.3)
        for j in range(m + 1): t = j / m; th = t * 2.75; pts.append(A([x0 - .04 - .38 * t ** 1.6 + wob * math.sin(t * 6), a[1] + (math.cos(th * .98) * (u * .66 if th < 1.57 else w * .94)), (R * math.sin(th) ** .8 + .1 * (j == 0)) * (1 - .04 * t)]))
        rad = lambda t: .1 * (1 - t) ** .55 * (1 + .25 * math.exp(-t * 14)) + .022
        for j in range(m): c.cone('body', pts[j], pts[j + 1], rad(j / m), rad((j + 1) / m), .045)
        c.ell('body', pts[0] + [.02, .05, -.02], [.1, .08, .09], .04); c.ell('body', pts[1] + [0, .06, 0], [.075, .06, .07], .04)
    c.loft('body', [[1.1, 3.75, .22, .07, .07, .3, 2], [1.9, 4.2, .25, .09, .09, .36, 2], [2.75, 4.85, .2, .08, .08, .28, 2]], .05)                       # breastbone
    # hips, shoulder blades
    c.ell('body', [-2.55, 5.5, .62], [.95, .42, .09], .12, rz=.1); c.cone('body', [-2.7, 5.3, .2], [-2.7, 5.3, .8], .16, .14, .1); c.cone('body', [-2.2, 5.1, .66], [-1.5, 3.9, .34], .16, .1, .1); c.cone('body', [-2.95, 5.1, .66], [-3.75, 4.0, .3], .13, .085, .1); c.ell('body', [-1.48, 3.88, .3], [.2, .12, .2], .08); c.cone('body', [-2.66, 5.15, .68], [-2.7, 4.75, .95], .2, .2, .1)
    c.ell('body', [1.95, 6.35, 1.5], [.26, 1.05, .06], .06, rz=.5, rx=-.16); c.cone('body', [2.3, 5.6, 1.42], [2.5, 5.3, 1.12], .2, .22, .1); c.ell('body', [2.75, 5.05, .72], [.3, .34, .08], .08, ry=.5); c.cone('body', [2.5, 5.2, 1.0], [2.72, 4.95, .4], .12, .09, .08); c.cone('body', [1.6, 7.0, 1.3], [1.5, 6.6, 1.2], .06, .07, .06)
    # legs: long bones with their knuckles, toes
    for g, (H, K, N, M), r, hd in (('legh', ([-2.7, 4.62, 1.0], [-2.25, 2.55, 1.15], [-2.75, .85, 1.15], [-2.6, .36, 1.15]), .17, 1), ('legf', ([2.5, 5.22, 1.05], [2.3, 2.9, 1.2], [2.55, 1.0, 1.15], [2.62, .36, 1.15]), .145, 0)):
        H, K, N, M = map(A, (H, K, N, M)); mix = lambda a, b, t: a + (b - a) * t
        def long(a, b, r0, rm, r1, bow, k=.06, n=8):   # Dec 2026: a real long bone: wide at both ends, waisted in the shaft, gently bowed
            a, b = A(a, float), A(b, float); P_ = [a + (b - a) * (i / n) + A([bow * math.sin(math.pi * i / n), 0, 0]) for i in range(n + 1)]; rr = lambda t: rm + (r0 - rm) * max(0, 1 - t / .3) ** 2 + (r1 - rm) * max(0, (t - .7) / .3) ** 2
            for i in range(n): c.cone(g, P_[i], P_[i + 1], rr(i / n), rr((i + 1) / n), k)
        long(H, mix(H, K, .97), r * 1.25, r * .72, r * 1.1, .07 if hd else -.05); c.ell(g, mix(H, K, .12) + [-.12, .05, 0], [r * .7, r * .55, r * .6], .06); c.ell(g, H, [r * 1.6, r * 1.3, r * 1.6], .08); c.ell(g, mix(H, K, .96) + [.06, 0, .1], [r * 1.25, r * .95, r * .8], .06); c.ell(g, mix(H, K, .96) + [.06, 0, -.1], [r * 1.25, r * .95, r * .8], .06)
        for o, q in ((-.1, 1.), (.12, .62)): a, b = mix(K, N, .07) + [0, 0, o], mix(K, N, .95) + [0, 0, o * .9]; long(a, b, r * 1.0 * q, r * .55 * q, r * .9 * q, -.04 * q, .05, 7)
        c.ell(g, mix(K, N, .06), [r * 1.35, r * .62, r * 1.5], .06); c.ell(g, N, [r * 1.25, r * .75, r * 1.45], .06)
        for a in np.linspace(-.95, .95, 5): b = N + [math.cos(a) * .12, -.12, math.sin(a) * .2]; e = A([M[0] + math.cos(a) * .24, .2, M[2] + math.sin(a) * .3]); c.cone(g, b, e, .062, .058, .03); f = e + [math.cos(a) * .17, -.1, math.sin(a) * .15]; c.ell(g, e, [.075, .07, .07], .03); c.cone(g, e, f, .06, .05, .03); c.cone(g, f, f + [math.cos(a) * .12, -.02, math.sin(a) * .1], .05, .02, .02)
    # the skull: the living head's own outline, thinned, with its windows
    up = [[6.98, 13.86, 13.56, .15, 2.2], [7.15, 14.0, 13.52, .2, 2.3], [7.4, 14.16, 13.5, .2, 2.3], [7.65, 13.94, 13.48, .18, 2.4], [7.9, 13.78, 13.45, .175, 2.5], [8.12, 13.7, 13.45, .15, 2.4], [8.22, 13.6, 13.46, .08, 2.]]; low = [[7.02, 13.6, 13.42, .17, 2.2], [7.35, 13.47, 13.3, .18, 2.3], [7.75, 13.44, 13.3, .155, 2.4], [8.02, 13.44, 13.31, .125, 2.3], [8.14, 13.45, 13.35, .06, 2]]
    toc = lambda P_, b: [[x, bo + (t - bo) * b, 0, (t - bo) * (1 - b), (t - bo) * b, w, e] for x, t, bo, w, e in P_]; c.loft('body', toc(up, .4), .03); c.loft('jaw', toc(low, .6), .03, jaw=d.jaw); c.cone('body', [6.6, 13.1, 0], [7.05, 13.72, 0], .09, .1, .05); c.ell('body', [7.1, 13.5, .17], [.07, .12, .05], .05)
    for p, r_, z in (([7.45, 13.8, .2], [.115, .12, .2], .25), ([7.18, 13.82, .2], [.07, .12, .16], .1), ([7.52, 14.04, .1], [.13, .075, .14], -.5), ([7.72, 13.68, .18], [.085, .08, .12], -.3), ([7.95, 13.62, .16], [.045, .04, .09], -.2)): c.ell('socket', p, r_, .03, op=1, rz=z)
    c.ell('jawcut', rot2(A([[7.3, 13.39, .18]]), d.jaw[0], d.jaw[1])[0], [.1, .035, .1], .02, op=1); carve(d, .016)
    d.head = dict(x=(6.95, 8.3), y=(12.9, 14.3), z=.35, fine=.011, coarse=.036, c=[7.6, 13.7, .1], r=1.0, warp=2.2); return d
