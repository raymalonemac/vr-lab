/* ---------------------------------------------------------------------------
   THE OUTLAND (Dec 2026) — the country goes on past the edge of the map, all
   the way to the mountains at the end of the sky.

   Where there used to be one flat green ring, the land now rolls on: it starts
   at the height of the map's own edge and swells into hills, then foothills
   under the painted mountains. A quilt of meadows, hay and wheat fields and
   pasture, dark woods in drifts, ponds lying in the hollows, and real trees in
   the woods (one instanced mesh). One geometry, vertex colours, no texture:
   it costs a few hundred kilobytes, fewer trees on phones.
   --------------------------------------------------------------------------- */
import { noise, fbm } from './city-land.js';
import { PHONE, OLD } from './lean.js';
const ss = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

export function outland(K, W, { RY, snow, season, low }) {
  const { THREE, group } = K, lite = low || PHONE || OLD, R0 = 900, R1 = 4300, X0 = W.X0, X1 = W.X1, Z0 = W.Z0, Z1 = W.Z1;
  const outside = (x, z) => Math.hypot(Math.max(0, X0 - x, x - X1), Math.max(0, Z0 - z, z - Z1));
  const edgeH = (x, z) => { const cx = Math.max(X0 + 2, Math.min(X1 - 2, x)), cz = Math.max(Z0 + 2, Math.min(Z1 - 2, z)); return Math.max(0, W.raw(cx, cz)); };
  const pond = (x, z) => fbm(x / 520 + 17, z / 520 - 4, 3);
  const woods = (x, z) => fbm(x / 330 - 9, z / 330 + 21, 4) + .25 * noise(x / 90, z / 90);
  const H = (x, z) => { const d = outside(x, z); if (d <= 0) return -30; const r = Math.hypot(x, z), hills = 14 + 26 * fbm(x / 640, z / 640, 4) + 9 * fbm(x / 170, z / 170, 3) + 160 * ss(2900, 4200, r) * (.6 + .4 * fbm(x / 900, z / 900, 3));
    let h = edgeH(x, z) + (hills - edgeH(x, z)) * ss(0, 340, d); const p = pond(x, z); if (p < -.42 && d > 120) h = Math.min(h, Math.max(-1.2, -.6 + (p + .42) * 30)); return h; };
  /* the ring: denser near the map, looser far off */
  const NA = lite ? 160 : 288, rs = []; for (let r = R0; r < R1; ) { rs.push(r); r += lite ? 10 + r * .028 : 6 + r * .018; } rs.push(R1);
  const NR = rs.length, P = new Float32Array(NA * NR * 3), Cc = new Float32Array(NA * NR * 3), c = new THREE.Color(), G = { grass: new THREE.Color(season === 'automne' ? '#7d7140' : season === 'printemps' ? '#5f7d3a' : '#5a7438'), wood: new THREE.Color(season === 'automne' ? '#8a5a2a' : '#2e4a24'), hay: new THREE.Color('#b8a05a'), wheat: new THREE.Color('#c8b468'), pasture: new THREE.Color('#6e8a44'), plough: new THREE.Color('#6a5640'), water: new THREE.Color('#3a6a88'), rock: new THREE.Color('#8a8a84'), snow: new THREE.Color('#e8eef4'), edge: new THREE.Color(season === 'automne' ? '#6e6640' : season === 'printemps' ? '#5e7836' : '#5c6c34') };
  for (let j = 0; j < NR; j++) for (let i = 0; i < NA; i++) { const a = i / NA * Math.PI * 2, r = rs[j], x = Math.cos(a) * r, z = Math.sin(a) * r, h = H(x, z), k = (j * NA + i) * 3; P[k] = x; P[k + 1] = RY - 2.5 + Math.max(-1, h); P[k + 2] = z;
    if (snow) c.copy(G.snow); else { const fx = Math.floor((x + 3000) / 190 + .4 * noise(x / 300, z / 300)), fz = Math.floor((z + 3000) / 150 + .4 * noise(z / 300, x / 300)), q = Math.abs(Math.sin(fx * 12.9898 + fz * 78.233) * 43758.5) % 1;
      c.copy(G.grass).lerp(q < .18 ? G.hay : q < .3 ? G.wheat : q < .42 ? G.pasture : q < .48 ? G.plough : G.grass, .7 * (1 - ss(2600, 3400, r)));
      c.lerp(G.wood, ss(.12, .3, woods(x, z))); if (h > 70) c.lerp(G.rock, ss(70, 140, h) * .7); c.multiplyScalar(.9 + .2 * noise(x / 40, z / 40)); c.lerp(G.wheat, ss(1.6, .2, h) * .45); c.lerp(G.water, ss(.4, -.8, h)); const dd = outside(x, z); if (dd < 360) c.lerp(G.edge, 1 - ss(20, 360, dd)); }   /* by the map's edge it takes the map's own grass, so the join does not show */   /* a pale shore where it dips under the water */
    Cc[k] = c.r; Cc[k + 1] = c.g; Cc[k + 2] = c.b; }
  const I = []; for (let j = 0; j < NR - 1; j++) for (let i = 0; i < NA; i++) { const a = j * NA + i, b = j * NA + (i + 1) % NA, d = a + NA, e = b + NA; I.push(a, b, d, b, e, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(Cc, 3)); g.setIndex(I); g.computeVertexNormals();
  const land = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, color: '#e8e8e8' })); land.frustumCulled = false; land.raycast = () => {}; land.name = 'outland'; group.add(land);
  /* the ponds: one flat sheet of water under it all, seen only where the land dips */
  /* (the ponds are painted into the land's own colours, so their shores are soft, not cut in straight lines) */
  /* the woods: real trees, round heads on trunks, and dark spires of spruce */
  { const N = lite ? 900 : 3200, leafy = (() => { const t = new THREE.CylinderGeometry(.35, .5, 4, 5).translate(0, 2, 0), D = lite ? 0 : 1, c1 = new THREE.IcosahedronGeometry(3.2, D).scale(1, 1.1, 1).translate(0, 6.5, 0), c2 = new THREE.IcosahedronGeometry(2.4, D).translate(1.5, 8, .6), c3 = new THREE.IcosahedronGeometry(2.1, 0).scale(1, .85, 1).translate(-1.7, 5.6, -1); return lite ? [t, c1, c2] : [t, c1, c2, c3]; })(), spruce = (() => { const t = new THREE.CylinderGeometry(.3, .4, 2.5, 5).translate(0, 1.25, 0), c1 = new THREE.ConeGeometry(2.8, 6, 7).translate(0, 5, 0), c2 = new THREE.ConeGeometry(2, 4.5, 7).translate(0, 8.5, 0); return [t, c1, c2]; })();
    const paint = (parts, trunk, leaf, round) => { const gs = parts.map((p, n) => { const q = p.toNonIndexed(), cc = new Float32Array(q.attributes.position.count * 3), col = new THREE.Color(n ? leaf : trunk); q.computeBoundingBox(); const bb = q.boundingBox, cy = (bb.min.y + bb.max.y) / 2, cx = (bb.min.x + bb.max.x) / 2, cz = (bb.min.z + bb.max.z) / 2, P_ = q.attributes.position.array, N_ = q.attributes.normal.array; for (let i = 0; i < cc.length; i += 3) { let k = 1; if (n) { const ty = (P_[i + 1] - bb.min.y) / (bb.max.y - bb.min.y || 1); k = .62 + .62 * ty;   /* shaded underneath, sunlit on top; round crowns shade smoothly */ if (round) { const x = P_[i] - cx, y = P_[i + 1] - cy, z = P_[i + 2] - cz, l = Math.hypot(x, y, z) || 1; N_[i] = x / l; N_[i + 1] = y / l; N_[i + 2] = z / l; } } cc[i] = col.r * k; cc[i + 1] = col.g * k; cc[i + 2] = col.b * k; } q.setAttribute('color', new THREE.BufferAttribute(cc, 3)); q.deleteAttribute('uv'); return q; }); const all = new THREE.BufferGeometry(), pos = [], nor = [], col = []; for (const q of gs) { pos.push(...q.attributes.position.array); nor.push(...q.attributes.normal.array); col.push(...q.attributes.color.array); } all.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); all.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); all.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return all; };
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true }), lc = snow ? '#dfe8e4' : season === 'automne' ? '#c87a2a' : '#4a6a2e', sc = snow ? '#c8d8d0' : '#2a4428';
    const meshes = [new THREE.InstancedMesh(paint(leafy, '#5a4230', lc, 1), mat, N), new THREE.InstancedMesh(paint(spruce, '#4a3424', sc), mat, N)], n = [0, 0], M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), V = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), tint = new THREE.Color();
    let s = 4242; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let t = 0; t < N * 8 && n[0] + n[1] < N * 2 - 2; t++) { const a = rnd() * Math.PI * 2, r = R0 + Math.sqrt(rnd()) * (3700 - R0), x = Math.cos(a) * r, z = Math.sin(a) * r, d = outside(x, z); if (d < 60) continue; const w = woods(x, z); if (w < .16 + rnd() * .12) continue; const h = H(x, z); if (h < .3 || h > 150) continue;
      const k = (h > 60 || rnd() < .4) ? 1 : 0; if (n[k] >= N) continue; const sc0 = (.8 + rnd() * .7) * (1 + r / 3000); meshes[k].setMatrixAt(n[k], M4.compose(V.set(x, RY - 2.5 + h - .3, z), Q.setFromAxisAngle(Y, rnd() * 6.3), S.set(sc0, sc0 * (.85 + rnd() * .35), sc0))); meshes[k].setColorAt(n[k], tint.setScalar(.8 + rnd() * .35)); n[k]++; }
    meshes.forEach((m, k) => { m.count = n[k]; m.frustumCulled = false; m.raycast = () => {}; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; group.add(m); }); }
  /* the height of the land as it is drawn (the ring is coarse far out, so the drawn ground can lie metres off the true curve): things set down on it stand on what is seen */
  const HM = (x, z) => { const r = Math.hypot(x, z); if (r <= rs[0] || r >= R1 || outside(x, z) <= 0) return H(x, z); let j = 0, hi = NR - 1; while (hi - j > 1) { const m = (j + hi) >> 1; if (rs[m] <= r) j = m; else hi = m; } let af = Math.atan2(z, x) / (Math.PI * 2); if (af < 0) af += 1; af *= NA; const i = Math.floor(af) % NA, u = af - Math.floor(af), v = (r - rs[j]) / (rs[j + 1] - rs[j]), y = (jj, ii) => P[(jj * NA + ii % NA) * 3 + 1] - RY + 2.5, ha = y(j, i), hb = y(j, i + 1), hd = y(j + 1, i), he = y(j + 1, i + 1); return u + v <= 1 ? ha + u * (hb - ha) + v * (hd - ha) : he + (1 - u) * (hd - he) + (1 - v) * (hb - he); };
  return { land, H: HM, H0: H };
}
