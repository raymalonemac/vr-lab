/* ---------------------------------------------------------------------------
   THE ISLANDS (Dec 2026) — four little islands in the lakes (city-park.js lists
   them, city-land.js raises them). On each: a log cabin with a red door and a
   stone chimney, a wooden dock from the shore that faces the mainland, a
   rowboat tied to it, a fire ring with two benches, a few boulders on the
   beach. One merged mesh per material for all four, drawn only when near.
   --------------------------------------------------------------------------- */
import { bag } from './mesh-bag.js';
import { PHONE } from './lean.js';
const P = Math.PI;

export function islands(K) {
  const { THREE, group, low, C, ticks, camera } = K, W = K.land, L = K.islands; if (!W || !L || !L.length) return {};
  const lite = low || PHONE, RY = C.RY, raw = (x, z) => W.raw(x, z);
  const std = o => new THREE.MeshStandardMaterial({ vertexColors: true, envMap: K.ENV, ...o });
  const mats = { plain: std({ roughness: .9, envMapIntensity: .15 }), wood: std({ roughness: .8, envMapIntensity: .2 }), metal: std({ roughness: .4, metalness: .6 }), glow: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }) };
  const roots = [];
  for (const [ix, iz, rx, rz] of L) {
    /* the dock looks at the nearest mainland: try sixteen ways out, keep the shortest crossing */
    let best = null; for (let k = 0; k < 16; k++) { const a = k / 16 * P * 2, dx = Math.cos(a), dz = Math.sin(a); let r = 4, shore = 0; while (r < 300) { const h = raw(ix + dx * r, iz + dz * r); if (!shore && h < -.05) shore = r; if (shore && h > .2) break; r += 2; } if (shore && (!best || r - shore < best.w)) best = { a, dx, dz, shore, w: r - shore }; }
    if (!best) continue; const root = new THREE.Group(), y0 = RY + Math.max(.5, raw(ix, iz)); root.position.set(ix, 0, iz); group.add(root); roots.push({ o: root, x: ix, z: iz });
    const b = bag(THREE, lite), Y = (x, z) => RY + Math.max(.4, raw(ix + x, iz + z));
    /* the cabin, set back from the dock, facing it */
    const ca = best.a + P, cx = Math.cos(ca) * 4, cz = Math.sin(ca) * 4, cy = Y(cx, cz) - .1, yaw = Math.atan2(best.dx, best.dz);
    b.at(cx, cy, cz, yaw, () => { const LOG = ['#7a5434', '#6e4a2e', '#845c3a'];
      for (let i = 0; i < 9; i++) { const yy = .18 + i * .3; for (const [w, x, z, ry] of [[6, 0, 2.3, 0], [6, 0, -2.3, 0], [4.9, 2.9, 0, P / 2], [4.9, -2.9, 0, P / 2]]) b.add('wood', b.cyl(.16, w + .5, 10), LOG[(i + (x ? 1 : 0)) % 3], x, yy, z, 0, ry, P / 2); }
      { const sh = new THREE.Shape(); sh.moveTo(-2.45, 0); sh.lineTo(2.45, 0); sh.lineTo(0, 1.6); sh.lineTo(-2.45, 0); for (const s of [-1, 1]) b.add('wood', new THREE.ExtrudeGeometry(sh, { depth: .2, bevelEnabled: false }).translate(0, 0, -.1).rotateY(P / 2), '#7a5434', s * 2.95, 2.85, 0); }
      for (const s of [-1, 1]) b.add('plain', b.box(7, .12, 2.95), '#3a3e3a', 0, 3.6, s * 1.27, s * .55, 0, 0);
      for (const s of [-1, 1]) b.add('wood', b.cyl(.12, 2.2, 3), '#6e4a2e', s * 2.9, 3.45, 0, 0, 0, P / 2);
      b.add('wood', b.box(1, 1.9, .08), '#a8282a', 0, 1.0, 2.42); b.add('metal', b.ball(.05, 10), '#c8a24a', .35, 1.0, 2.48);
      for (const x of [-1.8, 1.8]) { b.add('glow', b.box(.9, .7, .04), '#ffcf7a', x, 1.4, 2.42); b.add('wood', b.box(1.05, .1, .1), '#5a3a22', x, 1.78, 2.46); b.add('wood', b.box(1.05, .1, .1), '#5a3a22', x, 1.02, 2.46); }
      for (let i = 0; i < 6; i++) b.add('plain', b.rbox(.9 - i * .04, .5, .9 - i * .04, .12), ['#8a8478', '#7a746a', '#948d80'][i % 3], -2.6, .25 + i * .5, -1.6); b.add('plain', b.box(.6, .4, .6), '#5a5650', -2.6, 3.25, -1.6);
      b.add('wood', b.box(6, .12, 1.4), '#8a6a44', 0, .15, 3.1); });
    /* the dock: planks from the beach out over the water, posts, a rowboat beside it */
    const d0 = best.shore - 3, LEN = 11; b.at(best.dx * d0, RY + .02, best.dz * d0, yaw, () => {
      for (let i = 0; i < LEN / .26; i++) b.add('wood', b.box(1.8, .06, .22), ['#8f7455', '#9a7f5f', '#856a4c'][(i * 7) % 3], 0, .5, i * .26);
      for (let z = 0; z < LEN; z += 2.5) for (const e of [-.85, .85]) b.add('wood', b.cyl(.09, 2.2, 10), '#5d4732', e, -.3, z);
      b.at(1.9, .1, LEN - 3, 0, () => { b.add('wood', b.rbox(1.1, .35, 3.4, .35), '#e8e2d4', 0, .12, 0); b.add('wood', b.rbox(.95, .1, 3.1, .2), '#7a5434', 0, .26, 0); for (const z of [-.6, .6]) b.add('wood', b.box(.95, .06, .3), '#8a6a44', 0, .3, z); for (const s of [-1, 1]) b.add('wood', b.cyl(.025, 2.2, 6), '#c8a878', s * .45, .45, .2, P / 2 - .2, 0, s * .4); }); });
    /* a fire ring and its benches, a few boulders down by the water */
    const fx = Math.cos(ca + 1.2) * 7, fz = Math.sin(ca + 1.2) * 7, fy = Y(fx, fz); for (let i = 0; i < 9; i++) { const a = i / 9 * P * 2; b.add('plain', b.ball(.2, 8), '#7a746a', fx + Math.cos(a) * .7, fy + .1, fz + Math.sin(a) * .7, 0, 0, 0, [1, .7, 1]); } for (const s of [-1, 1]) b.add('wood', b.cyl(.2, 1.8, 10), '#6e4a2e', fx + s * 1.8, fy + .2, fz, P / 2, 0, 0);
    for (let i = 0; i < 6; i++) { const a = best.a + 1 + i * .9, r = best.shore - 1.5 - (i % 2), x = Math.cos(a) * r, z = Math.sin(a) * r; b.add('plain', b.ball(.5 + (i % 3) * .25, 10), ['#8a8478', '#6e6a62', '#9a948a'][i % 3], x, RY + .1, z, i, i * 2, 0, [1.3, .7, 1]); }
    b.into(root, mats, m => { m.raycast = () => {}; }); void y0;
  }
  /* Dec 2026: beaches on two lakes: a crescent of sand down to the water, parasols, towels, a lifeguard chair, a kayak pulled up */
  for (const [lx, lz, a0] of K.beaches || []) { const dx = Math.cos(a0), dz = Math.sin(a0); let r = 10; while (r < 400 && raw(lx + dx * r, lz + dz * r) < -.02) r += 1; const sx = lx + dx * r, sz = lz + dz * r, yaw = Math.atan2(-dx, -dz), root = new THREE.Group(); root.position.set(sx, RY, sz); root.rotation.y = yaw; group.add(root); roots.push({ o: root, x: sx, z: sz });
    const b = bag(THREE, lite), Yl = (x, z) => { const c = Math.cos(yaw), s = Math.sin(yaw); return Math.max(.05, raw(sx + x * c + z * s, sz - x * s + z * c)); };
    { const sh = new THREE.Shape(); for (let i = 0; i <= 40; i++) { const t = i / 40 * P, x = Math.cos(t) * 22, z = Math.sin(t) * 9 * (1 + .1 * Math.sin(t * 5)); i ? sh.lineTo(x, -z + 4) : sh.moveTo(x, -z + 4); } const g = new THREE.ShapeGeometry(sh, 3).rotateX(-P / 2), q = g.attributes.position; for (let i = 0; i < q.count; i++) q.setY(i, Yl(q.getX(i), q.getZ(i)) + .06); b.add('plain', g, '#c4ae80'); }
    const CP = ['#e8342a', '#f2c230', '#2a7ad8', '#ff7ad8', '#2aa87a'];
    for (let i = 0; i < 5; i++) { const x = -15 + i * 7.5, z = -3 - (i % 2) * 2.5, y = Yl(x, z); b.add('metal', b.cyl(.03, 2.2, 8), '#e8e8e8', x, y + 1.1, z); const cone = new THREE.ConeGeometry(1.4, .5, 12, 1, true); b.add('paint', cone, CP[i], x, y + 2.3, z); b.add('plain', b.box(.8, .03, 1.8), CP[(i + 2) % 5], x + .9, y + .05, z + .6, 0, .3 * i, 0); }
    { const x = 14, z = -6, y = Yl(x, z); for (const [px, pz] of [[-.4, -.4], [.4, -.4], [-.4, .4], [.4, .4]]) b.add('wood', b.cyl(.06, 2.4, 6), '#f4f4f0', x + px, y + 1.2, z + pz); b.add('wood', b.box(1, .08, 1), '#f4f4f0', x, y + 2.4, z); b.add('paint', b.box(.9, .6, .06), '#e8342a', x, y + 2.75, z - .45); }
    { const x = -6, z = 2, y = Yl(x, z); b.add('paint', b.rbox(.7, .3, 3.8, .3), '#f28a1a', x, y + .15, z, 0, .4, 0); }
    b.into(root, mats, m => { m.raycast = () => {}; }); }
  /* far off, they are just trees on an island: the cabin and dock wait till you are within 500 m */
  const cw = new THREE.Vector3(); ticks.push(() => { camera.getWorldPosition(cw); group.worldToLocal(cw); for (const r of roots) r.o.visible = Math.hypot(cw.x - r.x, cw.z - r.z) < 500; });
  return { count: roots.length };
}
