/* ---------------------------------------------------------------------------
   MORE GREEN IN THE GREAT PARK (Dec 24, 2026): shrubs and leafy plants between
   the gardeners' beds (city-garden.js): round bushes, bushes in flower,
   tall arching grasses, broad-leaved clumps, low ground cover, and young
   conifers. Under snow the flowers and soft leaves are gone and the bushes
   and conifers wear white.

   Mindful of memory: six shapes in all, made once, each drawn as copies; no
   picture; nothing is kept for the park as a whole. Each square of the park
   always gives the same plants (they come from its own number, never from the
   town's run of numbers), and only the squares round you are drawn, by the
   same six batches. Fewer, and nearer, on a phone or a Quest 2; a handful on
   the old iPads.
   Never on a path, the ring, the stage, a road, a drive, water, the rink, the
   basketball stand, nor against a tree.
   --------------------------------------------------------------------------- */
import { petals } from './flower-geo.js';
import { snowy } from './season.js';
import { PHONE, OLD, MID, FLAT } from './lean.js';
const P = Math.PI;
export function parkShrubs(K) {
  const { THREE, group, camera, ticks, low, C } = K, A = K.parkAt, W = K.land; if (!A || !K.heightAt) return {};
  const RY = C.RY, G = K.heightAt, snow = snowy(), lite = low || PHONE, tiny = OLD || MID || FLAT, cam = new THREE.Vector3(), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), col = new THREE.Color();
  const chance = (i, j, k) => { let s = (Math.imul(i, 73856093) ^ Math.imul(j, 19349663) ^ Math.imul(k, 83492791)) >>> 0; s = s % 2147483646 + 1; for (let q = 0; q < 3; q++) s = s * 16807 % 2147483647; return () => (s = s * 16807 % 2147483647) / 2147483647; };
  let q0 = 424243; const R0 = () => (q0 = q0 * 16807 % 2147483647) / 2147483647;   /* for the shapes alone */
  /* ---- where nothing of this may stand ---- */
  const paved = (x, z, m) => { for (const [cx, cz, ry, w, d] of K.noGrass || []) { const dx = x - cx, dz = z - cz, c = Math.cos(ry), s = Math.sin(ry); if (Math.abs(dx * c - dz * s) < w + m && Math.abs(dx * s + dz * c) < d + m) return true; } return false; };
  const wood = new Set(); for (const t of K.trees || []) if (t[3] > 0 && Math.hypot(t[0] - A.x, t[2] - A.z) < A.r + 6) wood.add(Math.floor(t[0] / 2) * 65536 + Math.floor(t[2] / 2));
  const byTree = (x, z) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) if (wood.has((Math.floor(x / 2) + i) * 65536 + Math.floor(z / 2) + j)) { for (const t of K.trees) if (Math.abs(t[0] - x) < 1.5 && Math.abs(t[2] - z) < 1.5 && Math.hypot(t[0] - x, t[2] - z) < 1.25) return true; } return false; };
  const free = (x, z, m) => { const dx = x - A.x, dz = z - A.z, d = Math.hypot(dx, dz), R = K.rinkAt; if (d > A.r - 2 - m) return false;
    if (d < 34.2 + m && d > 26.6 - m) return false;                                  /* the ring path, its benches and lamps */
    if (d < 41 + m && d > 35.2 - m) return false;                                    /* the sculptures round it */
    if (d < 7.5 + m) return false;                                                   /* the fountain */
    if (Math.hypot(dx, dz + 44) < 14 + m) return false;                              /* the stage and its benches */
    if (Math.abs(dx) < 3.3 + m && dz > 5 && dz < 62) return false; if (Math.abs(dx) < 3.2 + m && dz < -28 && dz > -56) return false;   /* the walks, with room for their benches */
    if (d < 28 && (Math.abs(dx) < 3.2 + m || Math.abs(dz) < 3.2 + m)) return false; if (Math.abs(dz) < 3.4 + m && Math.abs(dx) < 64) return false;
    if (dx < -40 && dx > -70 && Math.abs(dz - 4) < 16) return false;
    if (Math.hypot(dx + 60, dz + 64) < 9 + m) return false;                          /* the basketball stand */
    for (const [hx, hz] of [[4.4, 34], [-31, 13], [26, -27], [5, 62]]) if (Math.hypot(dx - hx, dz - hz) < 1 + m) return false;   /* the hydrants */
    if (R && Math.hypot((x - R.x) / (R.rx + 6 + m), (z - R.z) / (R.rz + 6 + m)) < 1) return false;
    if (G(x, z) < .35) return false;                                                 /* water and its edge */
    if (W && W.onRoad && W.onRoad(x, z, 1 + m)) return false; if (K.nearRoad && K.nearRoad(x, z, 8.5)) return false; if (paved(x, z, .6 + m)) return false;
    return !byTree(x, z); };

  /* ---- the six shapes ---- */
  const paint = list => { const p = [], n = [], c = [], I = []; for (const [g, cc, k0 = 1, k1 = 1, top = null] of list) { if (!g.attributes.normal) g.computeVertexNormals(); g.computeBoundingBox(); const a = g.attributes.position, b = g.attributes.normal, o = p.length / 3, y0 = g.boundingBox.min.y, h = g.boundingBox.max.y - y0 || 1; for (let i = 0; i < a.count; i++) { const f = (a.getY(i) - y0) / h, u = k0 + (k1 - k0) * f; col.set(cc); if (top && b.getY(i) > .45 && f > .35) col.lerp(new THREE.Color(top), Math.min(1, (b.getY(i) - .45) * 2.6)); p.push(a.getX(i), a.getY(i), a.getZ(i)); n.push(b.getX(i), b.getY(i), b.getZ(i)); c.push(col.r * u, col.g * u, col.b * u); } if (g.index) for (const i of g.index.array) I.push(o + i); else for (let i = 0; i < a.count; i++) I.push(o + i); g.dispose(); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(I); return g; };
  /* a tuft of foliage: a ball pushed about by slow waves, so that no two sides are alike and nothing is round */
  const tuft = (r, sx, sy, sz, x, y, z, k) => { const g = new THREE.IcosahedronGeometry(r, lite ? 2 : 3), a = g.attributes.position, nn = g.attributes.normal; for (let i = 0; i < a.count; i++) { const px = a.getX(i), py = a.getY(i), pz = a.getZ(i), w = 1 + .16 * Math.sin(px * 9 / r + k) * Math.cos(pz * 7 / r + k * 1.7) + .1 * Math.sin(py * 11 / r + k * 2.3); a.setXYZ(i, px * w * sx, py * w * sy, pz * w * sz); const l = Math.hypot(px / sx, py / sy, pz / sz) || 1; nn.setXYZ(i, px / sx / l, py / sy / l, pz / sz / l);   /* round to the eye: each corner looks the way the ball did there, so no facet shows */ } return g.translate(x, y, z); };
  const leaf = (L, w, rise, bend, a, sg = 4, off = .02) => { const p = [], n = [], I = [], ca = Math.cos(a), sa = Math.sin(a); for (let i = 0; i <= sg; i++) { const f = i / sg, out = off + L * f * (1 - .12 * bend * f), y = L * (rise * f - bend * f * f), b = w * Math.sin(P * Math.min(1, .12 + f * .88)) ** .8 * (f < 1 ? 1 : 0); for (const e of [-1, 1]) { p.push(ca * out - sa * e * b, y + Math.abs(e) * b * .25, sa * out + ca * e * b); n.push(ca * .3, .95, sa * .3); } if (i) { const o = i * 2; I.push(o - 2, o - 1, o, o - 1, o + 1, o); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setIndex(I); return g; };
  const GR = ['#3f6a2c', '#4b7a32', '#587f38', '#35602a'], CAP = snow ? '#f3f7fc' : null;
  const bush = () => { const L = []; for (let i = 0; i < (lite ? 5 : 8); i++) { const a = i * 2.39996, d = i ? .28 + R0() * .3 : 0, r = .42 - i * .028 + R0() * .08; L.push([tuft(r, 1.1, .82, 1, Math.cos(a) * d, .3 + r * .55 + R0() * .12, Math.sin(a) * d, i * 1.3), GR[i % 4], .55, 1.12, CAP]); } for (let i = 0; i < 4; i++) { const a = i * 1.57 + .4; L.push([new THREE.CylinderGeometry(.018, .03, .42, 5).rotateZ(Math.cos(a) * .5).rotateX(Math.sin(a) * .5).translate(Math.cos(a) * .12, .2, Math.sin(a) * .12), '#4a3a2a']); } return paint(L); };
  /* the same, lower and wider, with blossoms sitting on it: white ones, which take the colour given to each copy */
  const bloomer = () => { const L = []; for (let i = 0; i < (lite ? 4 : 6); i++) { const a = i * 2.39996 + 1, d = i ? .22 + R0() * .26 : 0, r = .34 - i * .02 + R0() * .06; L.push([tuft(r, 1.15, .78, 1.05, Math.cos(a) * d, .22 + r * .5, Math.sin(a) * d, i * 2.1 + 5), GR[(i + 1) % 4], .5, 1.05]); } for (let i = 0; i < (lite ? 12 : 22); i++) { const a = i * 2.39996, f = .25 + .75 * ((i * 7) % 10) / 10, y = .34 + .42 * (1 - f * f) + R0() * .05, d = .08 + f * .52, hd = petals(THREE, 5, .05, .02, .3, { bend: .12, cup: .2 }); hd.rotateX(Math.sin(a) * f * .9).rotateZ(-Math.cos(a) * f * .9).translate(Math.cos(a) * d, y, Math.sin(a) * d); L.push([hd, '#ffffff']); L.push([new THREE.SphereGeometry(.012, 5, 4).translate(Math.cos(a) * d, y + .008, Math.sin(a) * d), '#d8b030']); } return paint(L); };
  const grass = () => { const L = []; for (let i = 0; i < (lite ? 16 : 30); i++) { const a = i * 2.39996, len = .7 + ((i * 5) % 7) * .09; L.push([leaf(len, .014, 1.25 - (i % 5) * .13, .55 + (i % 3) * .12, a, lite ? 4 : 6, .01 + (i % 4) * .012), i % 3 ? '#6a8a3c' : '#86994a', .6, 1.2]); } for (let i = 0; i < (lite ? 3 : 6); i++) { const a = i * 1.1 + .3, len = 1.05 + i * .05, g = leaf(len, .006, 1.35, .28, a, 4, .01); L.push([g, '#8a8a4a']); const tx = Math.cos(a) * (.01 + len * (1 - .12 * .28)), ty = len * (1.35 - .28); L.push([tuft(.04, .7, 2.6, .7, tx, ty, Math.sin(a) * (.01 + len * (1 - .12 * .28)), i), '#d8c79a', .8, 1.1]); } return paint(L); };
  const broad = () => { const L = []; for (let i = 0; i < (lite ? 10 : 16); i++) { const a = i * 2.39996; L.push([leaf(.42 + (i % 4) * .09, .1 + (i % 3) * .02, .55 + (i % 3) * .3, .55, a, lite ? 4 : 5, .02), i % 3 ? '#3f6f34' : '#5a8a40', .5, 1.15]); } return paint(L); };
  const cover = () => { const L = []; for (let i = 0; i < (lite ? 7 : 12); i++) { const a = i * 2.39996, d = .12 + .55 * Math.sqrt(i / 12), r = .2 + R0() * .08; L.push([tuft(r, 1.3, .42, 1.2, Math.cos(a) * d, r * .3, Math.sin(a) * d, i * 1.9 + 2), i % 2 ? '#4a7434' : '#5c8440', .55, 1.1, CAP]); } return paint(L); };
  /* a young conifer: skirts of drooping needles one above the other, each a cone pushed out of round */
  const conifer = () => { const L = [new THREE.CylinderGeometry(.03, .05, .5, 6).translate(0, .25, 0)].map(g => [g, '#4a382a']); for (let i = 0; i < (lite ? 5 : 7); i++) { const f = i / 7, r = .62 * (1 - f) + .1, h = .55, g = new THREE.ConeGeometry(r, h, lite ? 10 : 14, 3, true), a = g.attributes.position; for (let k = 0; k < a.count; k++) { const x = a.getX(k), y = a.getY(k), z = a.getZ(k), an = Math.atan2(z, x), w = 1 + .16 * Math.sin(an * 5 + i * 1.7) + .08 * Math.sin(an * 9 + i); a.setXYZ(k, x * w, y - (y < 0 ? .1 * Math.abs(Math.sin(an * 5 + i * 1.7)) : 0), z * w); } g.computeVertexNormals(); g.rotateY(i * .9).translate(0, .42 + f * 1.55, 0); L.push([g, i % 2 ? '#2f5a34' : '#3a6a3c', .5, 1.08, CAP]); } return paint(L); };

  /* petals drawn white take the colour given to their copy; all else keeps its own */
  const soft = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); soft.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\n#ifdef USE_INSTANCING_COLOR\nvColor.rgb = color.r > .95 && color.b > .95 ? instanceColor.rgb : color.rgb;\n#endif'); }; soft.customProgramCacheKey = () => 'country-plant';
  const hard = new THREE.MeshLambertMaterial({ vertexColors: true });
  const HUES = ['#ffffff', '#f6c0d8', '#e86a9a', '#f4d23a', '#b48ae0', '#ff9a5a', '#f8f0c8', '#d84a4a'];
  /* [name, shape, how many to a square of eight metres, material, gone under snow, room it needs] */
  /* Dec 24, 2026: the bushes and the young conifers are the forest's own (land-trees.js: real branches, leaves from a photograph), small; the balls of green, the flowering balls and the flat pads of ground cover are gone, he found them ugly */
  const FL = K.flora && K.flora.model ? K.flora : null, TINT = ['#5f7f36', '#6b8a3a', '#4f7432', '#7a9440', '#58803a'];
  const KD = [FL && ['bush', 5, 2.3, null, 0, 1.0, 1.25], ['grass', grass, 1.9, soft, 1, .5], ['broad', broad, 1.7, soft, 1, .55], FL && ['conifer', 3, .45, null, 0, 1.0, 2.4]].filter(q => q && !(snow && q[4])).map(([name, make, per, mat, , room, tall]) => ({ name, make, per: per * (tiny ? .3 : 1), mat, room, tall, m: null }));
  const CEL = 8, REACH = tiny ? 16 : low ? 22 : lite ? 34 : 62, area = P * (REACH + CEL) ** 2 / (CEL * CEL);
  const one = (g, mat, n, name) => { const m = new THREE.InstancedMesh(g, mat, n); m.name = 'park-' + name; m.count = 0; m.frustumCulled = false; m.raycast = () => {}; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); group.add(m); return m; };
  const batch = (q, n) => { if (typeof q.make === 'number') { const parts = FL.model(q.make); let top = 0; for (const p of parts) { p.geometry.computeBoundingBox(); top = Math.max(top, p.geometry.boundingBox.max.y); } q.k = q.tall / (top || 1); q.more = []; let first = null; for (const p of parts) { const m = one(p.geometry, p.material, n, q.name); if (p.leaf) { m.setColorAt(0, col.set('#fff')); q.leaf = m; } if (first) q.more.push(m); else first = m; } return first; }
    const m = new THREE.InstancedMesh(q.make(), q.mat, n); m.name = 'park-' + q.name; m.count = 0; m.frustumCulled = false; m.raycast = () => {}; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); if (q.name === 'bloomer') m.setColorAt(0, col.set('#fff')); group.add(m); return m; };
  /* a square's plants: they stand in little groups (a thicket here, a clearing there), each group of one sort and one colour */
  const cells = new Map(), cell = (i, j) => { const k = i * 65536 + j; let L = cells.get(k); if (L) return L; if (cells.size > 400) cells.clear(); L = []; const cx = (i + .5) * CEL, cz = (j + .5) * CEL; if (Math.hypot(cx - A.x, cz - A.z) > A.r + CEL) { cells.set(k, L); return L; }
    const r = chance(i, j, 23), lush = .35 + 1.5 * r(), hue = Math.floor(r() * HUES.length); KD.forEach((q, n) => { let c = q.per * lush; c = Math.floor(c) + (r() < c % 1 ? 1 : 0); const gx = (i + .15 + r() * .7) * CEL, gz = (j + .15 + r() * .7) * CEL; for (; c > 0; c--) { const a = r() * P * 2, d = Math.sqrt(r()) * 2.6, x = gx + Math.cos(a) * d, z = gz + Math.sin(a) * d, s = r(), an = r(), t = r(); if (!free(x, z, q.room)) continue; let ok = true; for (const o of L) if (Math.hypot(o[1] - x, o[3] - z) < (q.room + KD[o[0]].room) * .62) { ok = false; break; } if (!ok) continue; L.push([n, x, RY + G(x, z), z, s, an * P * 2, t < .75 ? hue : Math.floor(t * 97) % HUES.length]); } }); cells.set(k, L); return L; };
  const last = new THREE.Vector3(1e9, 0, 0); let shown = false;
  const hide = () => { if (!shown) return; shown = false; for (const q of KD) if (q.m) for (const m of [q.m, ...(q.more || [])]) m.visible = false; last.set(1e9, 0, 0); };
  const around = () => { const n = KD.map(() => 0), R = Math.ceil(REACH / CEL), a = Math.floor(cam.x / CEL), b = Math.floor(cam.z / CEL); for (const q of KD) q.m ??= batch(q, Math.min(q.k === undefined && typeof q.make === 'number' ? (tiny ? 14 : low ? 40 : lite ? 70 : 220) : 1e9, Math.ceil(area * q.per * 1.9) + 8));
    for (let i = -R; i <= R; i++) for (let j = -R; j <= R; j++) for (const [k, x, y, z, s, an, h] of cell(a + i, b + j)) { const d = Math.hypot(x - cam.x, z - cam.z); if (d > REACH) continue; const q = KD[k], m = q.m; if (n[k] >= m.instanceMatrix.count) continue; const e = (.72 + s * .7) * Math.min(1, (REACH - d) / 7 + .1) * (q.k || 1); M4.compose(V.set(x, y - .03, z), Q.setFromAxisAngle(UP, an), S.set(e * (q.k ? 1.15 : 1), e * (.9 + ((s * 7) % 1) * .25), e * (q.k ? 1.15 : 1))); m.setMatrixAt(n[k], M4); if (q.more) for (const o of q.more) o.setMatrixAt(n[k], M4); if (q.leaf) q.leaf.setColorAt(n[k], col.set(TINT[h % TINT.length])); n[k]++; }
    KD.forEach((q, k) => { for (const m of [q.m, ...(q.more || [])]) { m.count = n[k]; m.visible = n[k] > 0; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } }); shown = true; };
  let next = 0; ticks.push(t => { if (t < next && next - t < 2) return; next = t + .3; camera.getWorldPosition(cam); group.worldToLocal(cam); if (Math.hypot(cam.x - A.x, cam.z - A.z) > A.r + REACH + 6 || cam.y - RY - G(cam.x, cam.z) > 260) return hide(); if (Math.hypot(cam.x - last.x, cam.z - last.z) < (lite ? 3 : 2)) return; last.copy(cam); around(); });
  return { get count() { return KD.reduce((a, q) => a + (q.m ? q.m.count : 0), 0); } };
}
