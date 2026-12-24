/* ---------------------------------------------------------------------------
   TANK LIFE: what grows on the bottom of a fish tank, and moves in the water.
   Dec 2026: "NO more blocky flowers or fish anywhere, real coral that moves in tanks".
     staghorn   branching coral, the branches thinning to pale tips
     fan        a sea fan: a flat lace of branches, swaying as one
     anemone    a column crowned with many tentacles, each waving
     grass      sea grass and kelp ribbons, bending with the swell
   Everything is built one unit tall and sways in its vertex shader (uT), the
   tips most, the foot not at all. coralBed(THREE, opts) -> { group, tick(t) }
   --------------------------------------------------------------------------- */
import { mergeGeometries, mergeVertices } from './lib/addons/utils/BufferGeometryUtils.js';
import { blade } from './flower-geo.js';

let MK = null;   /* a maker of base materials the room can hand in (the aquarium's water fog), else plain */
const swayMat = (THREE, o, amp, U) => { const m = MK ? MK({ roughness: .62, side: THREE.DoubleSide, ...o }) : new THREE.MeshStandardMaterial({ roughness: .62, side: THREE.DoubleSide, ...o }); const base = m.onBeforeCompile, key = m.customProgramCacheKey ? m.customProgramCacheKey() : '';
  m.customProgramCacheKey = () => key + 'sway';   /* Dec 24, 2026: how far it sways is a number handed to the shader, so all the swaying plants of a kind share one */ m.onBeforeCompile = (sh, r) => { if (base && base !== THREE.Material.prototype.onBeforeCompile) base.call(m, sh, r); sh.uniforms.uT = U; sh.uniforms.uSway = { value: amp }; sh.vertexShader = 'uniform float uT; uniform float uSway;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    float hh = max(position.y, 0.0); float ph = position.x * 7.0 + position.z * 5.0;
    #ifdef USE_INSTANCING
      ph += instanceMatrix[3][0] * 13.0 + instanceMatrix[3][2] * 11.0;
    #endif
    transformed.x += sin(uT * 1.3 + hh * 3.0 + ph) * uSway * hh * hh;
    transformed.z += cos(uT * 1.05 + hh * 2.4 + ph * .7) * uSway * .7 * hh * hh;`); }; return m; };

/* a branching coral: a trunk that forks, the forks fork; tubes taper; colour pales toward the tips (vertex colours) */
function staghorn(THREE, seed, col, low) { let q = seed; const r = () => (q = (q * 16807) % 2147483647) / 2147483647; const parts = [], C = new THREE.Color(col), tip = C.clone().lerp(new THREE.Color('#fff4ec'), .55);
  const grow = (p, d, len, rad, depth) => { const e = p.clone().addScaledVector(d, len), mid = p.clone().lerp(e, .5).add(new THREE.Vector3((r() - .5) * len * .2, 0, (r() - .5) * len * .2));
    const cv = new THREE.QuadraticBezierCurve3(p, mid, e), TS = low ? 4 : 6, RS = low ? 7 : 9, g = new THREE.TubeGeometry(cv, TS, rad, RS, false); { const P0 = g.attributes.position, cp = new THREE.Vector3(), v = new THREE.Vector3(); for (let k = 0; k < P0.count; k++) { const sg = Math.floor(k / (RS + 1)) / TS; cv.getPoint(sg, cp); v.fromBufferAttribute(P0, k).sub(cp).multiplyScalar(1 - .3 * sg).add(cp); P0.setXYZ(k, v.x, v.y, v.z); } g.computeVertexNormals(); }   /* tapering along each branch, no steps */ const pos = g.attributes.position, cl = []; for (let i = 0; i < pos.count; i++) { const k = Math.min(1, Math.max(0, (pos.getY(i)) / 1.0)); const c = C.clone().lerp(tip, Math.pow(k, 1.5)); cl.push(c.r, c.g, c.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); g.deleteAttribute('uv'); parts.push(g);
    const cap = new THREE.SphereGeometry(rad * .7, low ? 6 : 8, low ? 4 : 6).translate(e.x, e.y, e.z); const cc = []; for (let i = 0; i < cap.attributes.position.count; i++) cc.push(tip.r, tip.g, tip.b); cap.setAttribute('color', new THREE.Float32BufferAttribute(cc, 3)); cap.deleteAttribute('uv'); parts.push(cap);
    if (depth <= 0) return; const n = depth > 1 ? 2 + (r() < .4 ? 1 : 0) : 2; for (let k = 0; k < n; k++) { const a = r() * 6.28, tilt = .35 + r() * .45, nd = new THREE.Vector3(Math.cos(a) * Math.sin(tilt), Math.cos(tilt), Math.sin(a) * Math.sin(tilt)).lerp(d, .35).normalize(); grow(e, nd, len * (.62 + r() * .2), rad * .72, depth - 1); } };
  grow(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 1, 0), .34, .055, low ? 2 : 3); const m = mergeGeometries(parts); parts.forEach(g => g.dispose()); return m; }

/* a sea fan: a lace of branches drawn on a canvas, cut out on a bowed sheet */
function fanTex(THREE, col) { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.strokeStyle = col; g.lineCap = 'round'; let q = 5; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
  const br = (x, y, a, L, w, d) => { const x2 = x + Math.cos(a) * L, y2 = y - Math.sin(a) * L; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke(); if (d > 0) { br(x2, y2, a + .35 + r() * .2, L * .78, w * .75, d - 1); br(x2, y2, a - .35 - r() * .2, L * .78, w * .75, d - 1); } };
  br(128, 250, Math.PI / 2, 46, 9, 6); g.lineWidth = 1.2; g.globalAlpha = .55; for (let i = 0; i < 140; i++) { const x = 30 + r() * 196, y = 20 + r() * 200; if (Math.hypot(x - 128, (y - 140) * 1.2) > 110) continue; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 26, y + (r() - .5) * 26); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

/* an anemone: a short column and a crown of tentacles, each a thin curved tube with a pale tip */
function anemone(THREE, low) { const parts = [new THREE.CylinderGeometry(.16, .2, .22, low ? 10 : 16).translate(0, .11, 0)], n = low ? 18 : 34;
  for (let i = 0; i < n; i++) { const a = i * 2.39996, rr = .04 + .12 * Math.sqrt((i + .5) / n), x = Math.cos(a) * rr, z = Math.sin(a) * rr, L = .45 + (1 - rr / .16) * .3, out = .18 + rr;
    const c = new THREE.CatmullRomCurve3([new THREE.Vector3(x, .2, z), new THREE.Vector3(x * (1 + out * 2), .2 + L * .5, z * (1 + out * 2)), new THREE.Vector3(x * (1 + out * 4), .2 + L, z * (1 + out * 4))]); parts.push(new THREE.TubeGeometry(c, low ? 4 : 6, .022, 5, false)); }
  for (const g of parts) g.deleteAttribute('uv'); const m = mergeGeometries(parts); parts.forEach(g => g.dispose()); return m; }

/* a reef rock: a lumpy stone, its colour mottled with pink coralline crust and green film */
/* Dec 2026: a real reef stone: worn limestone in layers of noise, deep cracks and pits, dark in its hollows, crusted on top with pink coralline and green-brown algae, speckled */
const hsh = (x, y, z) => { const h = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return h - Math.floor(h); };
const vnz = (x, y, z) => { const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z), fx = x - ix, fy = y - iy, fz = z - iz, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), w = fz * fz * (3 - 2 * fz), L = (a, b, t) => a + (b - a) * t;
  return L(L(L(hsh(ix, iy, iz), hsh(ix + 1, iy, iz), u), L(hsh(ix, iy + 1, iz), hsh(ix + 1, iy + 1, iz), u), v), L(L(hsh(ix, iy, iz + 1), hsh(ix + 1, iy, iz + 1), u), L(hsh(ix, iy + 1, iz + 1), hsh(ix + 1, iy + 1, iz + 1), u), v), w) * 2 - 1; };
const fbm = (x, y, z, o) => { let a = .5, f = 1, t = 0; for (let k = 0; k < o; k++) { t += a * vnz(x * f, y * f, z * f); f *= 2.03; a *= .5; } return t; };
/* Dec 2026: the stone's fine grain, drawn by the graphics chip: pits, pores and grit that catch the light, so a rock up close is not a smooth lump */
export function rocky(m) { const f = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { if (f) f(sh, r); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRk;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRk = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vRk; float rkH(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float rkN(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(rkH(i), rkH(i + vec3(1,0,0)), f.x), mix(rkH(i + vec3(0,1,0)), rkH(i + vec3(1,1,0)), f.x), f.y), mix(mix(rkH(i + vec3(0,0,1)), rkH(i + vec3(1,0,1)), f.x), mix(rkH(i + vec3(0,1,1)), rkH(i + vec3(1,1,1)), f.x), f.y), f.z); }
float rkF(vec3 p) { return rkN(p * 3.) * .45 + rkN(p * 7.) * .35 + rkN(p * 16.) * .2; }`)
      .replace('#include <color_fragment>', '#include <color_fragment>\nfloat rkh = rkF(vRk); diffuseColor.rgb *= .86 + .3 * rkh;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ vec3 vp = -vViewPosition, sx = dFdx(vp), sy = dFdy(vp), nn = normalize(normal), r1 = cross(sy, nn), r2 = cross(nn, sx); float det = dot(sx, r1); float hx = dFdx(rkh), hy = dFdy(rkh); vec3 gr = sign(det) * (hx * r1 + hy * r2) * .22; normal = normalize(abs(det) * nn - gr); }`); };
  const k = m.customProgramCacheKey ? m.customProgramCacheKey.bind(m) : () => ''; m.customProgramCacheKey = () => k() + '|rocky'; return m; }
const ROCKS = new Map();
export function reefRock(THREE, seed = 1, lite = false) { const key = (Math.abs(Math.round(seed)) % 6) + (lite ? 'l' : 'h'); if (ROCKS.has(key)) return ROCKS.get(key); seed = Math.abs(Math.round(seed)) % 6 + 1; const g0 = new THREE.IcosahedronGeometry(1, lite ? 4 : 5); g0.deleteAttribute('normal'); g0.deleteAttribute('uv'); const g = mergeVertices(g0), p = g.attributes.position, c = [], v = new THREE.Vector3(), o = seed * 3.7;
  const LIME = new THREE.Color('#b9ad9a'), DARK = new THREE.Color('#2e2a28'), PINK = new THREE.Color('#c97a8e'), MAUVE = new THREE.Color('#8a6a86'), ALG = new THREE.Color('#6b7a46'), BRN = new THREE.Color('#6a5640'), SND = new THREE.Color('#c8b898');
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const x = v.x + o, y = v.y, z = v.z - o;
    const big = fbm(x * .9, y * .9, z * .9, 3), ridge = 1 - Math.abs(fbm(x * 2.4 + 9, y * 2.4, z * 2.4, 3)), pit = Math.max(0, vnz(x * 7, y * 7, z * 7) - .35), fine = fbm(x * 9, y * 9, z * 9, 2);
    const lump = fbm(x * 1.6 + 5, y * 1.6, z * 1.6, 2), k = 1 + .42 * big + .16 * lump + .12 * ridge * ridge - .14 * pit + .045 * fine; v.multiplyScalar(k); if (v.y < -.15) v.y = -.15 + (v.y + .15) * .2; v.y *= .85; p.setXYZ(i, v.x, v.y, v.z);
    const cav = Math.max(0, Math.min(1, .55 - big * .9 + pit * 1.6 - ridge * .25)), up = Math.max(0, v.y / Math.max(.3, v.length())), col = LIME.clone();
    const crust = fbm(x * 3.1 + 40, y * 3.1, z * 3.1, 3); if (crust > .08) col.lerp(crust > .25 ? PINK : MAUVE, Math.min(1, (crust - .08) * 3) * .85); const alg = fbm(x * 2.2 - 30, y * 2.2, z * 2.2, 2); if (up > .35 && alg > .1) col.lerp(alg > .25 ? ALG : BRN, Math.min(.8, (alg - .1) * 3));
    if (v.y < .02) col.lerp(SND, Math.min(.6, (.02 - v.y) * 6)); col.lerp(DARK, cav * .6); const sp = .86 + .28 * hsh(i, seed, 3); col.multiplyScalar(sp); c.push(col.r, col.g, col.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); ROCKS.set(key, g); return g; }

/* a brain coral: a dome whose skin winds in grooves */
function brain(THREE, low) { const g = new THREE.SphereGeometry(1, low ? 24 : 40, low ? 12 : 20, 0, Math.PI * 2, 0, Math.PI * .55), p = g.attributes.position, c = [], v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const q = Math.sin(v.x * 14 + Math.sin(v.z * 9) * 2.2) * Math.sin(v.z * 13 + Math.sin(v.x * 8) * 2), groove = q > .55 ? 1 : 0; v.multiplyScalar(1 - groove * .05); v.y *= .7; p.setXYZ(i, v.x, v.y - .05, v.z); const k = groove ? .55 : 1; c.push(k, k, k); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); return g; }
/* a plate (table) coral: a wide thin dish on a short foot, its rim in waves */
function plate(THREE, low) { const pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push(new THREE.Vector2(.05 + t * .95, .35 + Math.pow(t, 1.6) * .18)); } for (let i = 10; i >= 0; i--) { const t = i / 10; pts.push(new THREE.Vector2(.05 + t * .95, .33 + Math.pow(t, 1.6) * .18 - .02)); } pts.push(new THREE.Vector2(.08, 0));
  const g = new THREE.LatheGeometry(pts, low ? 24 : 40), p = g.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const r = Math.hypot(v.x, v.z), a = Math.atan2(v.z, v.x); v.y += Math.sin(a * 7) * .05 * r * r; p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; }
/* tube sponges: a few open pipes of different heights, dark inside */
function tubes(THREE, low) { const L = []; for (let i = 0; i < 5; i++) { const h = .45 + (i * .37 % 1) * .55, a = i * 2.4, r = i ? .09 : 0, pts = [], N = low ? 6 : 10, w = 1 + (i % 3) * .08;
    for (let k = 0; k <= N; k++) { const t = k / N; pts.push(new THREE.Vector2((.05 + .022 * t + .016 * Math.sin(t * 9 + i)) * w, t * h)); } pts.push(new THREE.Vector2(.084 * w, h + .012), new THREE.Vector2(.074 * w, h + .02), new THREE.Vector2(.058 * w, h), new THREE.Vector2(.052 * w, h * .4));
    const g = new THREE.LatheGeometry(pts, low ? 12 : 20).translate(Math.cos(a) * r, 0, Math.sin(a) * r), q = g.attributes.position, c = []; for (let k = 0; k < q.count; k++) { const y = q.getY(k) / h, rr = Math.hypot(q.getX(k) - Math.cos(a) * r, q.getZ(k) - Math.sin(a) * r), inner = rr < .062 * w && y > .35, n = .9 + .2 * Math.sin(q.getX(k) * 90 + q.getY(k) * 70) * Math.sin(q.getZ(k) * 80);
      const kk = inner ? .3 : (.62 + y * .45) * n; c.push(kk, kk * (inner ? .9 : 1), kk * (inner ? .85 : .96)); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.deleteAttribute('uv'); L.push(g); } const m = mergeGeometries(L); L.forEach(g => g.dispose()); return m; }

export function coralBed(THREE, { w = 1.6, d = .5, n = 9, seed = 7, low = false, env = null, glow = 0, mk = null, rich = false } = {}) {
  MK = mk; const group = new THREE.Group(), U = { value: 0 }; let q = seed; const r = () => (q = (q * 16807) % 2147483647) / 2147483647, pick = a => a[Math.floor(r() * a.length)];
  const spot = k => [(k / Math.max(1, n - 1) - .5) * w * .9 + (r() - .5) * w * .08, (r() - .5) * d * .7];
  const C = rich ? ['#d27a92', '#9a6aa8', '#d8a074', '#e8cfa8', '#7a92b8', '#b8645a', '#e894aa', '#c8b06a'] : ['#ff5a8a', '#c85ae0', '#ff8a3a', '#5ad0e0', '#ffcf4a', '#e8406a'];
  /* the corals: three shapes, each one instanced mesh with its own colours */
  const shapes = [0, 1, 2].map(i => staghorn(THREE, seed * 31 + i * 97, '#ffffff', low)), sm = swayMat(THREE, { vertexColors: true, roughness: .5, envMap: env, envMapIntensity: .4, emissive: '#000', }, .06, U);
  const byShape = [[], [], []]; for (let k = 0; k < n; k++) { const [x, z] = spot(k); if (k % 3 === 2) continue; byShape[k % 3].push([x, z, .12 + r() * .1, pick(C)]); }
  shapes.forEach((g, i) => { const L = byShape[i]; if (!L.length) return; const m = new THREE.InstancedMesh(g, sm, L.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), col = new THREE.Color(); L.forEach(([x, z, s, c], j) => { m.setMatrixAt(j, M.compose(new THREE.Vector3(x, 0, z), Q.setFromAxisAngle(Y, r() * 6.28), new THREE.Vector3(s, s, s))); m.setColorAt(j, col.set(c)); }); m.raycast = () => {}; group.add(m); });
  /* anemones where the corals were left out */
  { const g = anemone(THREE, low), L = []; for (let k = 2; k < n; k += 3) L.push(spot(k)); if (L.length) { const m = new THREE.InstancedMesh(g, swayMat(THREE, { color: '#fff', roughness: .45, envMap: env, envMapIntensity: .3, emissive: new THREE.Color(glow ? '#ff7ab8' : '#000'), emissiveIntensity: glow }, .18, U), L.length), M = new THREE.Matrix4(), col = new THREE.Color(); L.forEach(([x, z], j) => { const s = .07 + r() * .04; m.setMatrixAt(j, M.makeScale(s, s, s).setPosition(x, 0, z)); m.setColorAt(j, col.set(pick(['#ff7ab8', '#9affd0', '#ffb070', '#c8a0ff']))); }); m.raycast = () => {}; group.add(m); } }
  /* two sea fans at the back */
  { const t = fanTex(THREE, '#ffffff'); for (const e of [-1, 1]) { const g = new THREE.PlaneGeometry(1, 1, 4, 4).translate(0, .5, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.pow(p.getX(i), 2) * .3); g.computeVertexNormals(); const m = new THREE.Mesh(g, swayMat(THREE, { map: t, alphaTest: .4, color: e < 0 ? '#c83a8a' : '#e8803a', roughness: .7 }, .05, U)); const s = .22 + r() * .08; m.scale.set(s, s, s); m.position.set(e * w * .32, 0, -d * .38); m.rotation.y = e * .3; m.raycast = () => {}; group.add(m); } }
  /* sea grass and kelp ribbons */
  { const g = blade(THREE, 1, .05, { at: .25, bend: .2, cup: .1, segs: low ? 5 : 8, cols: 1 }), N = low ? 14 : 30, m = new THREE.InstancedMesh(g, swayMat(THREE, { color: '#fff', roughness: .7 }, .22, U), N), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), col = new THREE.Color();
    for (let j = 0; j < N; j++) { const x = (r() - .5) * w * .95, z = (r() - .5) * d * .8, s = .1 + r() * .14; m.setMatrixAt(j, M.compose(new THREE.Vector3(x, 0, z), Q.setFromAxisAngle(Y, r() * 6.28), new THREE.Vector3(s * 1.6, s * (1 + r() * .7), s))); m.setColorAt(j, col.set(pick(['#3a8a4a', '#5aa04a', '#7a8a2a', '#2a7a5a']))); } m.raycast = () => {}; group.add(m); }
  /* the rich reef (the aquarium): brain corals, table corals, tube sponges and lumpy stones between the branching ones */
  if (rich) { const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V3 = new THREE.Vector3(), S3 = new THREE.Vector3(), E = new THREE.Euler(), col = new THREE.Color(), mat = o => MK ? MK(o) : new THREE.MeshStandardMaterial(o);
    const lay = (geo, m, count, f) => { const im = new THREE.InstancedMesh(geo, m, count); for (let i = 0; i < count; i++) { const [x, y, z, sx, sy, sz, ry, c] = f(i); im.setMatrixAt(i, M4.compose(V3.set(x, y, z), Q.setFromEuler(E.set((r() - .5) * .2, ry, (r() - .5) * .2)), S3.set(sx, sy, sz))); im.setColorAt(i, col.set(c)); } im.raycast = () => {}; group.add(im); };
    const at = () => [(r() - .5) * w, (r() - .5) * d];
    lay(reefRock(THREE, seed, low), rocky(mat({ vertexColors: true, roughness: .9, color: '#fff' })), Math.max(3, Math.round(n * .6)), () => { const [x, z] = at(), s = .14 + r() * .22; return [x, -.02, z, s * (1 + r() * .8), s * (.5 + r() * .5), s * (1 + r() * .6), r() * 6.3, '#ffffff']; });
    lay(brain(THREE, low), mat({ vertexColors: true, roughness: .7, color: '#fff' }), Math.max(2, Math.round(n * .35)), () => { const [x, z] = at(), s = .07 + r() * .09; return [x, 0, z, s, s, s, r() * 6.3, pick(['#d8b070', '#b8d080', '#e0a0b0', '#a0c0d8', '#c8c090'])]; });
    lay(plate(THREE, low), mat({ roughness: .75, color: '#fff', side: THREE.DoubleSide }), Math.max(2, Math.round(n * .25)), () => { const [x, z] = at(), s = .12 + r() * .14; return [x, 0, z, s, s * (.8 + r() * .6), s, r() * 6.3, pick(['#c8a070', '#8ab0a0', '#d0a0c0', '#b0b870'])]; });
    lay(tubes(THREE, low), swayMat(THREE, { vertexColors: true, roughness: .75, color: '#fff' }, .02, U), Math.max(2, Math.round(n * .25)), () => { const [x, z] = at(), s = .2 + r() * .2; return [x, 0, z, s, s * (.8 + r() * .7), s, r() * 6.3, pick(['#c86a3a', '#7a4a9a', '#d0a040', '#a84a5a', '#4a6a9a', '#b8784a'])]; }); }
  MK = null; return { group, tick(t) { U.value = t; } };
}
