/* ---------------------------------------------------------------------------
   THE OUTLAND (Dec 2026) — the country goes on past the edge of the map, all
   the way to the mountains at the end of the sky.

   It used to be a ring of plain colours with toy trees, lying loose behind the
   edge. It is now the same land as the map's own: rows of points that start on
   the very edge and march outward, wearing the same photographed ground, the
   same lakes, grass and trees (city-land.js dresses it, city-park.js plants it),
   and solid underfoot (K.heightAt answers out here too).
     y(x, z)   the height of the drawn ground over the street, below 0 in water
     H(x, z)   the same, counted from 2.52 m lower, as the things placed out here do
   --------------------------------------------------------------------------- */
import { fbm } from './city-land.js';
import { PHONE, OLD, FLAT, chipOnly } from './lean.js';
const ss = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

export function outland(K, W, { RY, low }) {
  const { THREE, group } = K, { X0, X1, Z0, Z1, SX, SZ, cell } = W, lite = low || PHONE || OLD, HP = Math.PI / 2, FAR = 2700;
  const outside = (x, z) => Math.hypot(Math.max(0, X0 - x, x - X1), Math.max(0, Z0 - z, z - Z1));
  const edgeH = (x, z) => W.raw(Math.max(X0 + .01, Math.min(X1 - .01, x)), Math.max(Z0 + .01, Math.min(Z1 - .01, z)));
  const lakeAt = (x, z, d) => ss(-.24, -.5, fbm(x / 520 + 17, z / 520 - 4, 3)) * ss(70, 300, d + 150 * fbm(x / 210 + 5, z / 210 + 11, 3) * ss(40, 160, d)),
    /* sand only where there is water to wash it: round the lakes and along the coast */
    shore = (x, z, h) => { if (h > 2.6) return 0; const d = outside(x, z); return d > 2150 ? 1 - ss(.9, 2.4, h) : d < 60 ? 0 : (1 - ss(.5, 1.7, h)) * ss(.03, .16, lakeAt(x, z, d)); };
  const curve = (x, z, d) => { const r = Math.hypot(x, z), hills = 13 + 26 * fbm(x / 640, z / 640, 4) + 9 * fbm(x / 170, z / 170, 3) + 2.2 * fbm(x / 46, z / 46, 2) + 160 * ss(2900, 4200, r) * (.6 + .4 * fbm(x / 900, z / 900, 3)), e = edgeH(x, z); let h = e + (Math.max(2.6 + 1.2 * fbm(x / 90, z / 90, 2), hills) - e) * ss(0, 300, d); h = W.approach(x, z, h);   /* the way in to the runway goes on past the edge */
    const lake = lakeAt(x, z, d); h += (-5 - h) * lake; return h + (-6 - h) * ss(2200, 2620, d); };
  /* the points: columns that leave the edge square on (and fan out round the corners), rows closer together near the map */
  const step = cell * (FLAT ? 6 : low ? 4 : lite ? 2 : 2), nx = Math.round(SX / step), nz = Math.round(SZ / step), NC = FLAT ? 8 : low ? 12 : lite ? 24 : 36, NA = (nx + nz + NC * 2) * 2, col = [];
  for (let s = 0; s < 4; s++) { const n = s % 2 ? nz : nx, a = (s - 1) * HP, c = [[X0, Z0], [X1, Z0], [X1, Z1], [X0, Z1]], p = c[s], q = c[(s + 1) % 4], dx = Math.round(Math.cos(a)), dz = Math.round(Math.sin(a)); for (let i = 0; i < n; i++) col.push([p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n, dx, dz]); for (let i = 0; i < NC; i++) { const b = a + i / NC * HP; col.push([q[0], q[1], Math.cos(b), Math.sin(b)]); } }
  const ds = [-3, 0], g0 = step * .9, k0 = FLAT ? .16 : low ? .1 : lite ? .062 : .04; for (let d = 0; d < FAR;) { d += g0 + d * k0; ds.push(d); }
  const NR = ds.length, N = NA * NR, P = new Float32Array(N * 3), L = new Float32Array(N * 2);
  for (let j = 0; j < NR; j++) for (let i = 0; i < NA; i++) { const [bx, bz, dx, dz] = col[i], d = ds[j], x = bx + dx * d, z = bz + dz * d, k = j * NA + i, h = d <= 0 ? edgeH(bx, bz) - (d < 0 ? .5 : 0) : curve(x, z, d); P[k * 3] = x; P[k * 3 + 1] = h; P[k * 3 + 2] = z; L[k * 2] = W.forest(x, z); L[k * 2 + 1] = shore(x, z, h); }
  const I = new Uint32Array(NA * (NR - 1) * 6); for (let j = 0, q = 0; j < NR - 1; j++) for (let i = 0; i < NA; i++) { const a = j * NA + i, b = j * NA + (i + 1) % NA, d = a + NA, e = b + NA; I[q++] = a; I[q++] = b; I[q++] = d; I[q++] = b; I[q++] = e; I[q++] = d; }
  /* the height as drawn, triangle for triangle: feet, trunks and stones stand on what is seen */
  const y = (x, z) => { let i, u, d; const wx = x < X0 ? -1 : x > X1 ? 1 : 0, wz = z < Z0 ? -1 : z > Z1 ? 1 : 0; if (!wx && !wz) return W.raw(x, z);
    const side = (s, f, n, D) => { const at = s % 2 ? (s === 1 ? nx + NC : 2 * nx + nz + 3 * NC) : (s === 0 ? 0 : nx + nz + 2 * NC); f = Math.max(0, Math.min(n - 1e-6, f * n)); i = at + Math.floor(f); u = f - Math.floor(f); d = D; }, corner = (s, cx, cz) => { const at = [nx, nx + NC + nz, 2 * nx + nz + 2 * NC, 2 * nx + 2 * nz + 3 * NC][s]; let a = Math.atan2(z - cz, x - cx) - (s - 1) * HP; while (a < -1e-6) a += 4 * HP; const f = Math.max(0, Math.min(NC - 1e-6, a / HP * NC)); i = at + Math.floor(f); u = f - Math.floor(f); d = Math.hypot(x - cx, z - cz); };
    if (!wx) wz < 0 ? side(0, (x - X0) / SX, nx, Z0 - z) : side(2, (X1 - x) / SX, nx, z - Z1); else if (!wz) wx > 0 ? side(1, (z - Z0) / SZ, nz, x - X1) : side(3, (Z1 - z) / SZ, nz, X0 - x); else wz < 0 ? (wx > 0 ? corner(0, X1, Z0) : corner(3, X0, Z0)) : (wx > 0 ? corner(1, X1, Z1) : corner(2, X0, Z1));
    let j = 1, hi = NR - 1; if (d >= ds[hi]) return curve(x, z, d); while (hi - j > 1) { const m = (j + hi) >> 1; if (ds[m] <= d) j = m; else hi = m; } const v = (d - ds[j]) / (ds[j + 1] - ds[j]), at = (jj, ii) => P[(jj * NA + ii % NA) * 3 + 1], ha = at(j, i), hb = at(j, i + 1), hd = at(j + 1, i), he = at(j + 1, i + 1); return u + v <= 1 ? ha + u * (hb - ha) + v * (hd - ha) : he + (1 - u) * (hd - he) + (1 - v) * (hb - he); };
  const V = P.slice(); for (let i = 1; i < V.length; i += 3) V[i] += RY + .02; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(V, 3)); g.setAttribute('aLand', new THREE.BufferAttribute(L, 2)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.computeVertexNormals();
  { const n = g.attributes.normal; for (let i = 0; i < NA; i++) { const e = (2 * NA + i) * 3; for (const j of [0, 1]) { const o = (j * NA + i) * 3; n.array[o] = n.array[e]; n.array[o + 1] = n.array[e + 1]; n.array[o + 2] = n.array[e + 2]; } } }
  const land = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: '#5c6c34' })); land.frustumCulled = false; land.raycast = () => {}; land.name = 'outland'; chipOnly(land); group.add(land);
  /* the lakes out here: only the triangles that dip under the level of the water */
  const wet = [], dep = [], ix = [], id = new Map(), vert = k => { let n = id.get(k); if (n === undefined) { n = id.size; id.set(k, n); wet.push(P[k * 3], RY + .02, P[k * 3 + 2]); dep.push(-P[k * 3 + 1]); } return n; }; for (let q = NA * 6; q < I.length; q += 3) if (Math.min(P[I[q] * 3 + 1], P[I[q + 1] * 3 + 1], P[I[q + 2] * 3 + 1]) < 0) ix.push(vert(I[q]), vert(I[q + 1]), vert(I[q + 2]));
  const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(wet, 3)); wg.setAttribute('aDep', new THREE.Float32BufferAttribute(dep, 1)); wg.setIndex(ix);
  W.beyond(y);
  return { land, water: wg, end: ds[NR - 1], shore, y, outside, H: (x, z) => outside(x, z) > 0 ? y(x, z) + 2.52 : -30 };
}
