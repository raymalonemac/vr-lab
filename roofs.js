/* ---------------------------------------------------------------------------
   THE ROOFS, for the one who may set his drone down on any of them and walk
   about up there (Dec 24, 2026). Ray alone: everybody else keeps the drone and
   the walking they had, and none of this is made for them.

   In town every house has a flat roof, written down already as a rectangle
   [x0, x1, z0, z1, top] (city-vr.js, allRoofs; those round the avenue are the
   drone's solids too). Out in the country the buildings are modelled shape by
   shape (a barn's curb roof, a silo's dome, a chapel's spire), turned any way,
   on sloping land: nothing there is a rectangle. So, of each shape a country
   part makes (mesh-bag.js, into: only while the town builds one of the parts
   named in ROOFY, only for Ray), what looks up at the sky is kept, corner by
   corner; and when he comes near, it is laid on a grid of half-metre squares
   that each hold the highest point above them. A sloping roof is stood on
   along its slope.

   Something that moves or is put away (an aeroplane taxiing, a rocket leaving,
   a crane turning) is no roof meanwhile: its grid goes, and is laid again once
   it has stood still for a moment.

   const R = roofTops(K);
   R.at(x, z, r, yMax)   the top of the highest roof under the point, within r of it and no higher than yMax (0: none)
   R.tend(x, z, t)       once a picture, with where he is: who is near, who has moved, and a little of the laying down
   --------------------------------------------------------------------------- */
export const ROOFY = new Set(['farm', 'manor', 'truckstop', 'reststop', 'chapel', 'islands', 'works', 'base', 'craft', 'rink']);
const UPWARD = .3, MOST = 1350000;   /* a face counts when it looks up by that much; at most that many numbers are kept from one shape (five megabytes) */

export const tops = { on: false, kept: [],
  reset() { tops.on = false; tops.kept.length = 0; },
  /* a shape just made: its faces that look up, in its own measure (its numbers are still on the page: the chip has not had them yet) */
  keep(m) { try { const g = m.geometry, P = g && g.attributes.position, I = g && g.index; if (!P || P.isInterleavedBufferAttribute || !P.array || P.array.length < 9) return;
      const a = P.array, ix = I ? I.array : null, n = ix ? ix.length : a.length / 3; let out = new Float32Array(Math.min(MOST, Math.max(900, n))), k = 0, x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9;
      for (let i = 0; i + 2 < n; i += 3) { const A = (ix ? ix[i] : i) * 3, B = (ix ? ix[i + 1] : i + 1) * 3, C = (ix ? ix[i + 2] : i + 2) * 3, ax = a[A], ay = a[A + 1], az = a[A + 2], ux = a[B] - ax, uy = a[B + 1] - ay, uz = a[B + 2] - az, vx = a[C] - ax, vy = a[C + 1] - ay, vz = a[C + 2] - az, nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz);
        if (!(l > 1e-10) || ny / l < UPWARD) continue;
        if (k + 9 > out.length) { if (out.length >= MOST) break; const b = new Float32Array(Math.min(MOST, out.length * 2)); b.set(out); out = b; if (k + 9 > out.length) break; }
        for (let c = 0; c < 3; c++) { const q = c === 0 ? A : c === 1 ? B : C, x = a[q], y = a[q + 1], z = a[q + 2]; out[k++] = x; out[k++] = y; out[k++] = z; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; } }
      if (k) tops.kept.push({ m, tri: out.slice(0, k), lb: [x0, y0, z0, x1, y1, z1], mw: null, wb: null, s: 0, i: 0, since: 0, lost: 0, tiles: null }); } catch (e) { console.warn('roofs: a shape was not kept', e); } } };

export function roofTops(K) {
  const CELL = .5, TS = 32, NONE = -1e9, GAP = 2, NEAR = 260, FAR = 700, kept = tops.kept; let watched = -9, job = null;
  const gh = (x, z) => (K.heightAt ? K.heightAt(x, z) : 0), key = (tx, tz) => (tx + 32768) * 65536 + (tz + 32768);
  const inTown = m => { for (let q = m; q; q = q.parent) if (q === K.group) return true; return false; }, shown = m => { for (let q = m; q && q !== K.group; q = q.parent) if (!q.visible) return false; return true; };
  /* where what was kept of a shape stands in the world, as it is turned and placed now */
  const box = it => { const e = it.mw, b = it.lb; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, y1 = -1e9; for (let c = 0; c < 8; c++) { const x = c & 1 ? b[3] : b[0], y = c & 2 ? b[4] : b[1], z = c & 4 ? b[5] : b[2], wx = e[0] * x + e[4] * y + e[8] * z + e[12], wy = e[1] * x + e[5] * y + e[9] * z + e[13], wz = e[2] * x + e[6] * y + e[10] * z + e[14]; if (wx < x0) x0 = wx; if (wx > x1) x1 = wx; if (wz < z0) z0 = wz; if (wz > z1) z1 = wz; if (wy > y1) y1 = wy; } it.wb = [x0, x1, z0, z1, y1]; };
  const drop = it => { it.tiles = null; it.s = 0; it.i = 0; if (job === it) job = null; };
  /* some more of a shape's faces onto its grid: true once all of them are there */
  let lastK = -1, lastA = null;
  const put = (T, i, j, y) => { const tx = Math.floor(i / TS), tz = Math.floor(j / TS), k = key(tx, tz); let a = k === lastK ? lastA : T.get(k); if (!a) { a = new Float32Array(TS * TS).fill(NONE); T.set(k, a); } lastK = k; lastA = a; const q = (j - tz * TS) * TS + (i - tx * TS); if (y > a[q]) a[q] = y; };
  const lay = (it, n) => { const e = it.mw, a = it.tri, T = it.tiles, end = Math.min(a.length, it.i + n * 9); lastK = -1; lastA = null;
    for (let k = it.i; k < end; k += 9) {
      const x0 = (e[0] * a[k] + e[4] * a[k + 1] + e[8] * a[k + 2] + e[12]) / CELL, y0 = e[1] * a[k] + e[5] * a[k + 1] + e[9] * a[k + 2] + e[13], z0 = (e[2] * a[k] + e[6] * a[k + 1] + e[10] * a[k + 2] + e[14]) / CELL,
        x1 = (e[0] * a[k + 3] + e[4] * a[k + 4] + e[8] * a[k + 5] + e[12]) / CELL, y1 = e[1] * a[k + 3] + e[5] * a[k + 4] + e[9] * a[k + 5] + e[13], z1 = (e[2] * a[k + 3] + e[6] * a[k + 4] + e[10] * a[k + 5] + e[14]) / CELL,
        x2 = (e[0] * a[k + 6] + e[4] * a[k + 7] + e[8] * a[k + 8] + e[12]) / CELL, y2 = e[1] * a[k + 6] + e[5] * a[k + 7] + e[9] * a[k + 8] + e[13], z2 = (e[2] * a[k + 6] + e[6] * a[k + 7] + e[10] * a[k + 8] + e[14]) / CELL;
      const i0 = Math.floor(Math.min(x0, x1, x2)), i1 = Math.floor(Math.max(x0, x1, x2)), j0 = Math.floor(Math.min(z0, z1, z2)), j1 = Math.floor(Math.max(z0, z1, z2));
      if ((i1 - i0 + 1) * (j1 - j0 + 1) > 60000) continue;   /* a face wider than a hundred metres is a ground, not a roof */
      put(T, Math.floor(x0), Math.floor(z0), y0); put(T, Math.floor(x1), Math.floor(z1), y1); put(T, Math.floor(x2), Math.floor(z2), y2);   /* its corners, so that a face smaller than a square still counts */
      const d = (z1 - z2) * (x0 - x2) + (x2 - x1) * (z0 - z2); if (Math.abs(d) < 1e-9) continue;
      for (let j = j0; j <= j1; j++) { const pz = j + .5; for (let i = i0; i <= i1; i++) { const px = i + .5, w0 = ((z1 - z2) * (px - x2) + (x2 - x1) * (pz - z2)) / d, w1 = ((z2 - z0) * (px - x2) + (x0 - x2) * (pz - z2)) / d, w2 = 1 - w0 - w1; if (w0 < -.002 || w1 < -.002 || w2 < -.002) continue; put(T, i, j, w0 * y0 + w1 * y1 + w2 * y2); } } }
    it.i = end; return end >= a.length; };
  /* the square over (x, z) */
  const cell = (it, x, z) => { const i = Math.floor(x / CELL), j = Math.floor(z / CELL), tx = Math.floor(i / TS), tz = Math.floor(j / TS), a = it.tiles.get(key(tx, tz)); return a ? a[(j - tz * TS) * TS + (i - tx * TS)] : NONE; };
  /* between four squares when they agree, so that a slope is walked smoothly; else the square you are over */
  const smooth = (it, x, z) => { const h = cell(it, x, z); if (h === NONE) return NONE; const fx = x / CELL - .5, fz = z / CELL - .5, i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, X = (i + .5) * CELL, Z = (j + .5) * CELL, a = cell(it, X, Z), b = cell(it, X + CELL, Z), c = cell(it, X, Z + CELL), d = cell(it, X + CELL, Z + CELL);
    if (a === NONE || b === NONE || c === NONE || d === NONE || Math.max(a, b, c, d) - Math.min(a, b, c, d) > 1.2) return h; return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };

  function at(x, z, r = .3, yMax = 1e9) { let top = 0;
    for (const L of [K.allRoofs, K.moreRoofs]) if (L) for (const b of L) if (x > b[0] - r && x < b[1] + r && z > b[2] - r && z < b[3] + r && b[4] > top && b[4] <= yMax) top = b[4];
    for (const it of kept) { if (it.s !== 3) continue; const b = it.wb; if (x < b[0] - r || x > b[1] + r || z < b[2] - r || z > b[3] + r || b[4] <= top) continue;
      let h = r <= .45 ? smooth(it, x, z) : cell(it, x, z); if (h > yMax) h = NONE;
      if (r > .45) { const n = r > 6 ? 16 : 8; for (const q of r > 6 ? [1, .5] : [1]) for (let k = 0; k < n; k++) { const an = k / n * 6.2832, v = cell(it, x + Math.cos(an) * r * q, z + Math.sin(an) * r * q); if (v > h && v <= yMax) h = v; } }
      if (h > top && h - gh(x, z) >= GAP) top = h; }   /* lower than two metres over the land it is a bench or a fence, not a roof */
    return top; }

  function tend(x, z, t) {
    if (t - watched > .45 || t < watched) { watched = t;
      for (let n = kept.length - 1; n >= 0; n--) { const it = kept[n], m = it.m;
        if (!m.parent || !inTown(m)) { if (++it.lost > 12) { drop(it); kept.splice(n, 1); } continue; } it.lost = 0;   /* taken down, or never the town's: let go */
        m.updateWorldMatrix(true, false); const e = m.matrixWorld.elements;
        if (!it.mw) { it.mw = new Float32Array(e); box(it); it.since = t; continue; }
        let moved = false; for (let k = 0; k < 16; k++) if (Math.abs(e[k] - it.mw[k]) > 1e-4) { moved = true; break; }
        if (moved) { it.mw.set(e); box(it); it.since = t; drop(it); continue; }
        if (!shown(m)) { it.since = t; if (it.s) drop(it); continue; }
        const b = it.wb, dx = Math.max(b[0] - x, 0, x - b[1]), dz = Math.max(b[2] - z, 0, z - b[3]), d = Math.hypot(dx, dz);
        if (it.s === 0 && d < NEAR && t - it.since > .8) { it.s = 2; it.i = 0; it.tiles = new Map(); }
        else if (it.s === 3 && d > FAR) drop(it); } }
    /* a little of the laying down at each picture, the nearest shape first */
    const t0 = performance.now(); let guard = 0;
    while (performance.now() - t0 < 4 && guard++ < 400) { if (!job || job.s !== 2) { job = null; let best = 1e18; for (const it of kept) if (it.s === 2) { const b = it.wb, d = ((b[0] + b[1]) / 2 - x) ** 2 + ((b[2] + b[3]) / 2 - z) ** 2; if (d < best) { best = d; job = it; } } if (!job) break; } if (lay(job, 60)) { job.s = 3; job = null; } } }

  return { at, tend, get count() { return kept.length; }, get ready() { return kept.filter(q => q.s === 3).length; } };
}
