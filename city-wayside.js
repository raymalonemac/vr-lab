/* ---------------------------------------------------------------------------
   WAYSIDE THINGS (Dec 2026) — small finds for whoever walks the countryside:
   beehives at the edge of each orchard, a scarecrow in the hayfield, and a
   path of stepping stones winding down from the hilltop chapel, with a bench
   and a signpost on the way. A few merged shapes; nothing to load.
   --------------------------------------------------------------------------- */
import { PHONE, OLD } from './lean.js';
const P = Math.PI;
export function wayside(K) {
  const { THREE, group, low, C } = K, lite = low || PHONE || OLD, RY = C.RY, H = K.heightAt; if (!H) return {}; let s = 4242; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const parts = [], cols = [], add = (g, c, x, y, z, ry = 0) => { parts.push(g.rotateY(ry).translate(x, y, z)); cols.push(c); };
  const dry = (x, z) => H(x, z) > .4;
  /* beehives: white boxes on little stands, in a row */
  for (const [cx, cz] of K.orchards || []) { const a = rnd() * P * 2, bx = cx + Math.cos(a) * 30, bz = cz + Math.sin(a) * 30; K.hivesAt ??= { x: bx, z: bz }; for (let i = 0; i < (lite ? 3 : 5); i++) { const x = bx - Math.sin(a) * i * 1.5, z = bz + Math.cos(a) * i * 1.5; if (!dry(x, z)) continue; const y = RY + H(x, z); add(new THREE.BoxGeometry(.6, .12, .6), '#6a5238', x, y + .3, z, -a); add(new THREE.BoxGeometry(.52, .34, .52), i % 2 ? '#f2eee2' : '#e8d98a', x, y + .53, z, -a); add(new THREE.BoxGeometry(.52, .3, .52), '#f2eee2', x, y + .86, z, -a); add(new THREE.BoxGeometry(.64, .07, .64), '#9a9a9a', x, y + 1.05, z, -a); for (const [ox, oz] of [[-.24, -.24], [.24, -.24], [-.24, .24], [.24, .24]]) add(new THREE.BoxGeometry(.06, .3, .06), '#6a5238', x + ox, y + .15, z + oz); } }
  /* the scarecrow: a cross of poles, a sack head, a straw hat, an old coat */
  if (K.hayAt) { const x = K.hayAt.x + 6, z = K.hayAt.z - 5, y = RY + H(x, z), ry = .6; add(new THREE.CylinderGeometry(.05, .06, 2.3, 6), '#6a5238', x, y + 1.15, z); add(new THREE.CylinderGeometry(.04, .04, 1.7, 6).rotateZ(P / 2), '#6a5238', x, y + 1.6, z, ry); add(new THREE.BoxGeometry(.62, .8, .3), '#4a5a7a', x, y + 1.35, z, ry); add(new THREE.BoxGeometry(1.5, .22, .2), '#4a5a7a', x, y + 1.6, z, ry); add(new THREE.SphereGeometry(.2, 10, 8), '#d8c090', x, y + 2.02, z); add(new THREE.CylinderGeometry(.36, .36, .03, 12), '#c8a040', x, y + 2.16, z); add(new THREE.ConeGeometry(.2, .26, 10), '#c8a040', x, y + 2.3, z); }
  /* a low dry-stone wall round the hayfield, tumbled in places, with a gap for the gate */
  if (K.hayAt) { const F = K.hayAt, R = F.r + 6, n = lite ? 36 : 64; for (let i = 0; i < n; i++) { if (i < 2 || (i * 7) % 23 === 0) continue; const a = i / n * P * 2, x = F.x + Math.cos(a) * R, z = F.z + Math.sin(a) * R; if (!dry(x, z)) continue; const L = P * 2 * R / n + .15, hh = .55 + rnd() * .3; add(new THREE.BoxGeometry(L, hh, .5), i % 3 ? '#8e8a80' : '#7a766e', x, RY + H(x, z) + hh / 2 - .08, z, -a + P / 2); } }
  /* the chapel path: flat stones wandering downhill toward the town, a bench half way, a signpost at the foot */
  if (K.chapelAt) { const c = K.chapelAt, d0 = Math.hypot(c.x, c.z) || 1, ux = -c.x / d0, uz = -c.z / d0, N = lite ? 60 : 130; let x = c.x + ux * 9, z = c.z + uz * 9, last = null;
    for (let i = 0; i < N; i++) { const w = Math.sin(i * .21) * .9 + Math.sin(i * .07 + 1) * .6, dx = ux * Math.cos(w) - uz * Math.sin(w), dz = uz * Math.cos(w) + ux * Math.sin(w); x += dx * 1.25; z += dz * 1.25; if (!dry(x, z)) break; const y = RY + H(x, z), r = .34 + rnd() * .16; add(new THREE.CylinderGeometry(r * 1.25, r * 1.35, .16, 7).scale(1, 1, .75 + rnd() * .3), i % 3 ? '#a8a49a' : '#928e86', x + (rnd() - .5) * .25, y + .07, z + (rnd() - .5) * .25, rnd() * 3); last = [x, z, y, Math.atan2(dx, dz)];
      if (i === Math.floor(N * .45)) { const bx = x - dz * 1.6, bz = z + dx * 1.6, by = RY + H(bx, bz), ry = Math.atan2(dx, dz) + P / 2; add(new THREE.BoxGeometry(1.5, .06, .42), '#8a6a44', bx, by + .45, bz, ry); add(new THREE.BoxGeometry(1.5, .4, .05).rotateX(-.2), '#8a6a44', bx - Math.sin(ry) * .22, by + .75, bz - Math.cos(ry) * .22, ry); for (const e of [-.6, .6]) add(new THREE.BoxGeometry(.07, .45, .4), '#4a4a4e', bx + Math.cos(ry) * e, by + .22, bz - Math.sin(ry) * e, ry); } }
    if (last) { const [px, pz, py, ry] = last, sx = px + Math.cos(ry) * 1.2, sz = pz - Math.sin(ry) * 1.2; add(new THREE.CylinderGeometry(.05, .06, 2.1, 6), '#6a5238', sx, py + 1.05, sz); add(new THREE.BoxGeometry(.8, .18, .04), '#f2ece0', sx + Math.sin(ry) * -.3, py + 1.85, sz + Math.cos(ry) * -.3, ry + P / 2); add(new THREE.BoxGeometry(.7, .16, .04), '#e8d98a', sx, py + 1.55, sz, ry); K.trailFoot = { x: px, z: pz }; }
  }
  /* sheep grazing in the yard and the meadow by the old barn */
  if (K.barnAt && K.outland && K.outland.H) { const B = K.barnAt, OH = K.outland.H; for (let i = 0; i < (lite ? 6 : 16); i++) { const a = rnd() * P * 2, d = 9 + rnd() * 26, x = B.x + Math.cos(a) * d, z = B.z + Math.sin(a) * d, y = RY - 2.5 + OH(x, z), ry = rnd() * P * 2, c = Math.cos(ry), n = Math.sin(ry), dark = i % 5 === 0;
      add(new THREE.SphereGeometry(.34, 8, 6).scale(1.45, 1, 1), dark ? '#4a4038' : '#efeadf', x, y + .62, z, ry); add(new THREE.SphereGeometry(.15, 7, 5).scale(1.3, 1, .9), '#2a2622', x + c * .58, y + (i % 2 ? .42 : .74), z - n * .58, ry); for (const [lx, lz] of [[.28, .14], [.28, -.14], [-.28, .14], [-.28, -.14]]) add(new THREE.CylinderGeometry(.04, .035, .4, 4), '#2a2622', x + c * lx + n * lz, y + .2, z - n * lx + c * lz); } }
  if (!parts.length) return {};
  const pos = [], nor = [], col = []; parts.forEach((q, n) => { const g = q.toNonIndexed(), c = new THREE.Color(cols[n]); pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++) col.push(c.r, c.g, c.b); });
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const m = new THREE.Mesh(G, new THREE.MeshLambertMaterial({ vertexColors: true })); m.raycast = () => {}; group.add(m);
  return {};
}
