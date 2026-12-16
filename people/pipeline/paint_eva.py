"""The EVA spacesuit for the VR Lab's people: our own textures, painted by place on the body.

Like VRM Avatar Maker's paint_garments.py, but without Blender: the meshes are read straight from
people/assets (base.bin, items/*.bin), every texel learns which point of the body it lands on, and the
suit is painted as a function of that point (fabric weave, seams and stitching, joint bellows, the
waist and wrist rings, pockets, red identification bands, wear and grime, cavity shading).
No agency logos or insignia: a generic white EVA suit.

Writes (all ours, CC0):
  assets/textures/view/eva_suit.jpg    the suit (on the bodysuit mesh)
  assets/textures/view/eva_boots.jpg   the boots (on the knee-boot mesh)
  assets/textures/view/eva_gloves.png  gloves, in the body skin's UV space (alpha = where)

  python3 people/pipeline/paint_eva.py
"""
import gzip
import json
import os
import sys

import numpy as np
from PIL import Image, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
A = os.path.normpath(os.path.join(HERE, "..", "assets"))
KIND = {"f": np.float32, "I": np.uint32, "h": np.int16, "H": np.uint16}


def load_bin(path):
    return gzip.open(path + ".gz").read()


def view(buf, spec):
    off, count, kind = spec[:3]
    return np.frombuffer(buf, dtype=KIND[kind], count=count, offset=off)


def base():
    info = json.load(open(os.path.join(A, "base.json")))
    b = load_bin(os.path.join(A, "base.bin"))
    L = info["layout"]
    rig = json.load(open(os.path.join(A, "rig.json")))
    rest = view(b, L["positions"]).reshape(-1, 3).astype(np.float64)
    joints = {k: rest[np.array(v)].mean(0) for k, v in rig["cubes"].items()}
    return dict(rest=rest, source=view(b, L["source"]), uv=view(b, L["uv"]).reshape(-1, 2),
                indices=view(b, L["indices"]).reshape(-1, 3), joints=joints)


def item(name, rest):
    info = json.load(open(os.path.join(A, "items", name + ".json")))
    b = load_bin(os.path.join(A, "items", name + ".bin"))
    L = info["layout"]
    refs = view(b, L["refs"]).reshape(-1, 3)
    w = view(b, L["weights"]).reshape(-1, 3)
    o = view(b, L["offsets"]).reshape(-1, 3)
    sc = info["scale"]
    s = np.ones(3)
    for k, ax in enumerate("xyz"):
        if ax in sc:
            a, bb, d = sc[ax]
            s[k] = abs(rest[a, k] - rest[bb, k]) / d
    pos = (w[:, :, None] * rest[refs]).sum(1) + o * s
    return dict(info=info, pos=pos, source=view(b, L["source"]), uv=view(b, L["uv"]).reshape(-1, 2),
                indices=view(b, L["indices"]).reshape(-1, 3))


def normals(pos, tris):
    n = np.zeros_like(pos)
    fn = np.cross(pos[tris[:, 1]] - pos[tris[:, 0]], pos[tris[:, 2]] - pos[tris[:, 0]])
    for k in range(3):
        np.add.at(n, tris[:, k], fn)
    return n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-9)


def raster(uv, tris, attrs, size):
    """UV-space rasterizer: per texel, the attributes interpolated over its triangle (NaN = empty)."""
    out = np.full((size, size, attrs.shape[1]), np.nan, np.float32)
    P = uv[tris] * size  # (T,3,2), v up
    P[:, :, 1] = size - P[:, :, 1]
    A3 = attrs[tris]
    for t in range(len(tris)):
        p = P[t]
        x0, y0 = np.floor(p.min(0)).astype(int)
        x1, y1 = np.ceil(p.max(0)).astype(int)
        x0, y0 = max(x0 - 1, 0), max(y0 - 1, 0)
        x1, y1 = min(x1 + 1, size - 1), min(y1 + 1, size - 1)
        if x1 < x0 or y1 < y0:
            continue
        xs, ys = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5)
        (ax, ay), (bx, by), (cx, cy) = p
        d = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy)
        if abs(d) < 1e-12:
            continue
        l0 = ((by - cy) * (xs - cx) + (cx - bx) * (ys - cy)) / d
        l1 = ((cy - ay) * (xs - cx) + (ax - cx) * (ys - cy)) / d
        l2 = 1 - l0 - l1
        m = (l0 >= -0.02) & (l1 >= -0.02) & (l2 >= -0.02)
        if not m.any():
            continue
        v = l0[m, None] * A3[t, 0] + l1[m, None] * A3[t, 1] + l2[m, None] * A3[t, 2]
        out[(ys[m] - 0.5).astype(int), (xs[m] - 0.5).astype(int)] = v
    return out


def dilate(img, mask, steps=8):
    """Grow painted texels into empty ones so seams never show the background."""
    img = img.copy()
    m = mask.copy()
    for _ in range(steps):
        acc = np.zeros_like(img); cnt = np.zeros(m.shape, np.float32)
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            mm = np.roll(m, (dy, dx), (0, 1)); ii = np.roll(img, (dy, dx), (0, 1))
            acc += ii * mm[..., None]; cnt += mm
        new = (~m) & (cnt > 0)
        img[new] = acc[new] / cnt[new][:, None]
        m = m | new
    return img


# ---- noise --------------------------------------------------------------------------------------
rng = np.random.default_rng(7)
_perm = rng.permutation(4096)


def vnoise(p, freq):
    """Smooth value noise of a 3D point field (…,3), periodicity huge; cheap and deterministic."""
    q = p * freq
    i = np.floor(q).astype(np.int64); f = q - i
    f = f * f * (3 - 2 * f)

    def h(ix, iy, iz):
        return (_perm[(ix * 73856093 ^ iy * 19349663 ^ iz * 83492791) & 4095] / 4095.0)
    out = 0
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                w = (f[..., 0] if dx else 1 - f[..., 0]) * (f[..., 1] if dy else 1 - f[..., 1]) * (f[..., 2] if dz else 1 - f[..., 2])
                out = out + w * h(i[..., 0] + dx, i[..., 1] + dy, i[..., 2] + dz)
    return out


def fbm(p, freq, octaves=4):
    s, a, tot = 0, 1.0, 0
    for _ in range(octaves):
        s = s + a * vnoise(p, freq); tot += a; a *= 0.5; freq *= 2.03
    return s / tot


def seg_param(p, a, b):
    """For points p: t along segment a->b (0..1 unclamped) and distance to the line."""
    ab = b - a; L2 = (ab ** 2).sum()
    t = ((p - a) @ ab) / L2
    proj = a + t[..., None] * ab
    return t, np.linalg.norm(p - proj, axis=-1), np.sqrt(L2)


def smooth(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


def band(x, c, half, soft=0.03):
    return smooth(c - half - soft, c - half + soft, x) * (1 - smooth(c + half - soft, c + half + soft, x))


def line(x, c, w):
    return np.exp(-((x - c) / w) ** 2)


def to_img(rgb, mask, path, dil=10, quality=90):
    rgb = np.clip(rgb, 0, 1)
    rgb = dilate(np.nan_to_num(rgb), mask, dil)
    im = Image.fromarray((rgb * 255 + 0.5).astype(np.uint8))
    if path.endswith(".jpg"):
        im.save(path, quality=quality)
    else:
        im.save(path)
    return im


# ---- the suit -----------------------------------------------------------------------------------
def paint_suit(B, size):
    it = item("ours_space_suit", B["rest"])  # the bodysuit mesh (MC-SkinSuit_2022)
    pos = it["pos"]; src = it["source"]; tris = it["indices"].astype(np.int64)
    rp = pos[src]  # render vertices
    n_src = normals(pos, src[tris].astype(np.int64))  # per source vertex
    attrs = np.concatenate([rp, n_src[src]], 1)
    M = raster(it["uv"], tris, attrs, size)
    mask = ~np.isnan(M[..., 0])
    p = np.nan_to_num(M[..., :3]); n = np.nan_to_num(M[..., 3:])
    J = B["joints"]
    x, y, z = p[..., 0], p[..., 1], p[..., 2]

    # fabric: ortho-fabric weave (tight crosshatch) + slow mottling
    weave = (np.sin((x + y * 0.3) * 260) * np.sin((y - z * 0.3) * 260)) * 0.5 + 0.5
    weave2 = np.sin((x * 0.7 + y + z * 0.4) * 520) * 0.5 + 0.5
    mott = fbm(p, 0.9, 4)
    fine = fbm(p, 9.0, 3)
    shade = 0.93 + 0.035 * weave + 0.015 * weave2 + 0.05 * (mott - 0.5) + 0.03 * (fine - 0.5)
    base_col = np.array([0.905, 0.900, 0.880])
    col = base_col[None, None, :] * shade[..., None]

    def darken(amount):
        nonlocal col
        col = col * (1 - np.clip(amount, 0, 0.9))[..., None]

    def paint(color, w):
        nonlocal col
        w = np.clip(w, 0, 1)[..., None]
        col = col * (1 - w) + np.array(color)[None, None, :] * w * (0.9 + 0.1 * shade[..., None])

    # limbs: param along each segment
    limbs = {}
    for s in "lr":
        limbs["uarm" + s] = seg_param(p, J[f"joint-{s}-shoulder"], J[f"joint-{s}-elbow"])
        limbs["farm" + s] = seg_param(p, J[f"joint-{s}-elbow"], J[f"joint-{s}-hand"])
        limbs["thigh" + s] = seg_param(p, J[f"joint-{s}-upper-leg"], J[f"joint-{s}-knee"])
        limbs["shin" + s] = seg_param(p, J[f"joint-{s}-knee"], J[f"joint-{s}-ankle"])
    side = lambda s: (x > 0) if s == "l" else (x < 0)
    pel = J["joint-pelvis"]; neck = J["joint-neck"]; sp3 = J["joint-spine-3"]
    arm_zone = lambda s: side(s) & (np.abs(x) > np.abs(J[f"joint-{s}-shoulder"][0]) * 0.72)
    leg_zone = lambda s: side(s) & (y < pel[1] - 0.15)

    # joint bellows (convolutes): ridged rings around elbows, knees, shoulders, hips
    def bellows(s, a, b, at, rng_len, period, depth, zone):
        t, d, L = seg_param(p, a, b)
        dist = (t - at) * L
        w = zone & (np.abs(dist) < rng_len)
        ring = np.sin(dist / period * 2 * np.pi)
        fall = np.cos(np.clip(dist / rng_len, -1, 1) * np.pi / 2) ** 0.6
        groove = np.clip(-ring, 0, 1) ** 2 * fall
        crest = np.clip(ring, 0, 1) ** 3 * fall
        nonlocal col
        col = col * (1 - (depth * groove * w))[..., None] + (0.05 * crest * w)[..., None]
        # a seam line at each end of the bellows
        for e in (-rng_len, rng_len):
            col = col * (1 - (0.35 * line(dist, e, 0.012) * zone))[..., None]

    for s in "lr":
        bellows(s, J[f"joint-{s}-elbow"], J[f"joint-{s}-hand"], 0.0, 0.42, 0.15, 0.32, arm_zone(s))
        bellows(s, J[f"joint-{s}-knee"], J[f"joint-{s}-ankle"], 0.0, 0.55, 0.19, 0.30, leg_zone(s))
        bellows(s, J[f"joint-{s}-shoulder"], J[f"joint-{s}-elbow"], 0.18, 0.45, 0.17, 0.26, arm_zone(s))
        bellows(s, J[f"joint-{s}-upper-leg"], J[f"joint-{s}-knee"], 0.05, 0.45, 0.2, 0.22, leg_zone(s))

    # hard upper torso: smoother, slightly warmer white, panel seams with double stitching
    torso = (~arm_zone("l")) & (~arm_zone("r")) & (y > pel[1] + 0.9)
    paint([0.93, 0.925, 0.905], torso * 0.55)
    for c in (-1.15, 1.15):  # side seams of the torso
        sx = line(x, c, 0.03) * torso
        darken(0.28 * sx)
        darken(0.18 * (line(x, c - 0.07, 0.008) + line(x, c + 0.07, 0.008)) * torso * (np.sin(y * 180) > 0))
    yoke = neck[1] - 0.75
    darken(0.3 * line(y, yoke, 0.025) * torso)
    darken(0.2 * line(y, yoke - 0.07, 0.007) * torso * (np.sin(x * 190) > 0))

    # waist bearing / body seal closure: a brushed-aluminium ring with a blue anodized lip
    wy = pel[1] + 0.85
    ring = band(y, wy, 0.16, 0.02)
    trunk = (~arm_zone("l")) & (~arm_zone("r"))
    alu = 0.62 + 0.12 * fbm(p * np.array([8, 0.3, 8]), 3, 2)
    w = ring * trunk
    col = col * (1 - w[..., None]) + np.stack([alu * 0.97, alu, alu * 1.04], -1) * w[..., None]
    lip = band(y, wy + 0.19, 0.035, 0.01) * trunk
    paint([0.18, 0.32, 0.62], lip)
    darken(0.45 * (line(y, wy - 0.17, 0.012) + line(y, wy + 0.23, 0.012)) * trunk)
    # bolts round the ring
    ang = np.arctan2(x, z)
    bolts = (line(np.sin(ang * 12), 0, 0.12) * line(y, wy, 0.04)) * trunk
    darken(0.35 * bolts)

    # wrist disconnects: aluminium rings, the left one red, the right one blue (as real suits pair them)
    for s, lipc in (("l", [0.7, 0.12, 0.1]), ("r", [0.15, 0.3, 0.65])):
        t, d, L = limbs["farm" + s]
        dist = (t - 1) * L
        az = arm_zone(s) & (d < 0.75) & (t > 0.2)
        r = band(dist, -0.18, 0.12, 0.015) * az
        a2 = 0.66 + 0.12 * fbm(p * np.array([1, 6, 1]), 4, 2)
        col = col * (1 - r[..., None]) + np.stack([a2, a2, a2 * 1.03], -1) * r[..., None]
        paint(lipc, band(dist, -0.33, 0.03, 0.008) * az)
        darken(0.4 * line(dist, -0.06, 0.01) * az)

    # red identification bands on the thighs and upper arms (commander-style stripes, no insignia)
    for s in "lr":
        t, d, L = limbs["thigh" + s]
        paint([0.72, 0.09, 0.08], band(t * L, 0.55 * L, 0.11, 0.015) * leg_zone(s) * (0.92 + 0.08 * fine))
        t, d, L = limbs["uarm" + s]
        paint([0.72, 0.09, 0.08], band(t * L, 0.62 * L, 0.07, 0.012) * arm_zone(s) * (0.92 + 0.08 * fine))

    # thigh tool pocket (right leg, outside), with stitched flap
    t, d, L = limbs["thighr"]
    out_r = (x < J["joint-r-upper-leg"][0] - 0.25) & leg_zone("r")
    pk = band(t, 0.35, 0.18, 0.02) * band(z, 0.0, 0.45, 0.05) * out_r
    paint([0.87, 0.865, 0.84], pk * 0.6)
    edge = pk * (1 - band(t, 0.35, 0.165, 0.004) * band(z, 0.0, 0.43, 0.01))
    darken(0.22 * edge)

    # cuff checklist strap on the left forearm (the booklet itself is 3D in eva.js)
    t, d, L = limbs["farml"]
    darken(0.25 * band(t, 0.55, 0.06, 0.01) * arm_zone("l"))

    # blank name tag and a plain round mission-style patch on the chest, no logos
    front = (z > 0.3) & torso
    tag = band(x, -0.55, 0.32, 0.01) * band(y, sp3[1] + 0.35, 0.09, 0.01) * front
    paint([0.78, 0.77, 0.74], tag)
    darken(0.25 * tag * (1 - band(x, -0.55, 0.29, 0.005) * band(y, sp3[1] + 0.35, 0.065, 0.005)))
    pr = np.hypot(x - 0.6, y - (sp3[1] + 0.3))
    patch = (pr < 0.26) * front
    paint([0.12, 0.16, 0.3], patch * (pr < 0.23))
    paint([0.75, 0.62, 0.3], patch * band(pr, 0.245, 0.012, 0.004))
    stars = patch * (fbm(p * 30, 1, 1) > 0.93) * (pr < 0.2)
    paint([0.95, 0.95, 0.9], stars)

    # cavity and wear: armpits, crotch, behind knees, inside elbows; dust on knees and shins
    cav = np.zeros_like(x)
    for s in "lr":
        sh = J[f"joint-{s}-shoulder"]
        cav += np.exp(-(((x - sh[0] * 0.85) / 0.35) ** 2 + ((y - sh[1] + 0.55) / 0.45) ** 2)) * 0.35
        kn = J[f"joint-{s}-knee"]
        cav += np.exp(-(((x - kn[0]) / 0.5) ** 2 + ((y - kn[1]) / 0.3) ** 2)) * (z < kn[2]) * 0.3
        t, d, L = limbs["shin" + s]
        dust = (0.2 + 0.8 * smooth(0.3, 1.0, t)) * leg_zone(s) * (0.4 + 0.6 * fbm(p, 2.5, 4)) * (t > 0)
        col = col * (1 - 0.13 * dust[..., None]) + np.array([0.5, 0.45, 0.38]) * 0.13 * dust[..., None]
    cav += np.exp(-((x / 0.35) ** 2 + ((y - pel[1] + 0.25) / 0.35) ** 2)) * 0.4
    darken(cav * 0.5)
    # gentle overall grime toward the hems and a top-down light falloff
    darken(0.06 * (1 - smooth(0, 9, y)))
    darken(0.08 * np.clip(-n[..., 1], 0, 1))
    return to_img(col, mask, os.path.join(A, "textures", "view", "eva_suit.jpg"))


# ---- boots --------------------------------------------------------------------------------------
def paint_boots(B, size):
    it = item("culturalibre_hero_boots_1", B["rest"])
    pos = it["pos"]; src = it["source"]; tris = it["indices"].astype(np.int64)
    n_src = normals(pos, src[tris].astype(np.int64))
    M = raster(it["uv"], tris, np.concatenate([pos[src], n_src[src]], 1), size)
    mask = ~np.isnan(M[..., 0])
    p = np.nan_to_num(M[..., :3]); n = np.nan_to_num(M[..., 3:])
    x, y, z = p[..., 0], p[..., 1], p[..., 2]
    J = B["joints"]
    floor = pos[:, 1].min()
    h = y - floor
    weave = (np.sin((x + y) * 240) * np.sin((y - z) * 240)) * 0.5 + 0.5
    mott = fbm(p, 1.3, 4)
    shade = 0.93 + 0.04 * weave + 0.06 * (mott - 0.5)
    col = np.array([0.9, 0.895, 0.875])[None, None] * shade[..., None]
    ank = J["joint-l-ankle"][1] - floor

    def paint(c, w):
        nonlocal col
        w = np.clip(w, 0, 1)[..., None]
        col = col * (1 - w) + np.array(c)[None, None] * w * (0.92 + 0.08 * shade[..., None])
    # thick lugged rubber sole, a grey rand above it, a toe cap
    sole = smooth(0.32, 0.27, h)
    tread = (np.sin(z * 60) > 0.2) * 0.25 + 0.75
    paint([0.2 * 1, 0.2, 0.21], sole * tread)
    paint([0.55, 0.56, 0.58], band(h, 0.38, 0.06, 0.015))
    toe = smooth(0.2, 0.6, z - J["joint-l-ankle"][2]) * smooth(1.0, 0.5, h)
    paint([0.62, 0.64, 0.68], toe * 0.85)
    # straps with buckles over the instep and the shin
    for c in (ank + 0.15, ank + 1.0):
        st = band(h, c, 0.09, 0.012)
        paint([0.42, 0.44, 0.48], st)
        b = st * (np.abs(np.arctan2(np.abs(x) - 0.85, z)) < 0.25)
        paint([0.75, 0.75, 0.78], b * 0.9)
    col *= (1 - 0.35 * np.clip(-n[..., 1], 0, 1) * (h > 0.4))[..., None]
    dust = smooth(1.6, 0.2, h) * (0.4 + 0.6 * fbm(p, 3, 3))
    col = col * (1 - 0.18 * dust[..., None]) + np.array([0.5, 0.46, 0.4]) * 0.18 * dust[..., None]
    return to_img(col, mask, os.path.join(A, "textures", "view", "eva_boots.jpg"))


# ---- gloves, in the skin's UV space -------------------------------------------------------------
def paint_gloves(B, size):
    rest = B["rest"]; src = B["source"]; tris = B["indices"].astype(np.int64)
    n_src = normals(rest, src[tris].astype(np.int64))
    M = raster(B["uv"], tris, np.concatenate([rest[src], n_src[src]], 1), size)
    mask = ~np.isnan(M[..., 0])
    p = np.nan_to_num(M[..., :3]); n = np.nan_to_num(M[..., 3:])
    J = B["joints"]
    x, y, z = p[..., 0], p[..., 1], p[..., 2]
    col = np.zeros(p.shape, np.float32); alpha = np.zeros(x.shape, np.float32)
    for s in "lr":
        t, d, L = seg_param(p, J[f"joint-{s}-elbow"], J[f"joint-{s}-hand"])
        dist = (t - 1) * L  # dm past the wrist
        side = (x > 0) if s == "l" else (x < 0)
        g = side & (dist > -0.42) & (d < 1.6) & (t > 0.3)
        weave = (np.sin((x + y) * 300) * np.sin((y - z) * 300)) * 0.5 + 0.5
        mott = fbm(p, 4, 3)
        c = np.array([0.88, 0.875, 0.86])[None, None] * (0.92 + 0.05 * weave + 0.06 * (mott - 0.5))[..., None]
        # gauntlet (white) to past the wrist, then the hand in light grey with a dark grip palm
        hand = smooth(0.1, 0.2, dist)
        palm_dir = np.array([0, -1, 0])  # A-pose: palms face down-ish
        palm = np.clip((n @ palm_dir) * 1.4, 0, 1) * hand
        c = c * (1 - hand[..., None] * 0.08)
        c = c * (1 - palm[..., None] * 0.6) + np.array([0.25, 0.25, 0.27]) * palm[..., None] * 0.6
        # rubber fingertip caps and a metal wrist ring
        tip = smooth(1.5, 1.62, dist)
        c = c * (1 - tip[..., None]) + np.array([0.32, 0.36, 0.42]) * tip[..., None]
        ring = band(dist, -0.02, 0.06, 0.012)
        c = c * (1 - ring[..., None]) + np.array([0.68, 0.69, 0.72]) * ring[..., None]
        c = c * (1 - (0.35 * line(dist, 0.05, 0.012))[..., None])
        col = np.where(g[..., None], c, col)
        alpha = np.maximum(alpha, g * smooth(-0.44, -0.4, dist))
    alpha = alpha * mask
    rgb = dilate(col, alpha > 0.5, 6)
    a = Image.fromarray((np.clip(alpha, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))
    im = Image.fromarray((np.clip(rgb, 0, 1) * 255).astype(np.uint8)).convert("RGBA")
    im.putalpha(a)
    im.save(os.path.join(A, "textures", "view", "eva_gloves.png"))
    return im


if __name__ == "__main__":
    B = base()
    which = sys.argv[1:] or ["suit", "boots", "gloves"]
    if "suit" in which: paint_suit(B, 2048); print("suit")
    if "boots" in which: paint_boots(B, 1024); print("boots")
    if "gloves" in which: paint_gloves(B, 1024); print("gloves")
