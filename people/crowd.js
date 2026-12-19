/* ---------------------------------------------------------------------------
   THE TOWNSFOLK — real people, ready made.

   The dressing room builds a person piece by piece, which is slow and heavy.
   These thirty-three were built the same way once, ahead of time, and each baked
   down to one mesh with one picture (people/cast/, made by pipeline/bake.js):
   about twelve thousand triangles for somebody close, two thousand for
   somebody across the room. Here they are fetched when first needed, shared by
   every place in the lab, and posed bone by bone: walking, standing about,
   sitting, talking with their hands, turning to look at you when you are near.

   const folk = crowd({ THREE, parent, camera, low });
   const p = folk.add('m1', { x, y, z, yaw, scale, mode: 'stand' });   (yaw 0 faces +z)
   folk.update(t, dt)        every frame;  folk.remove(p);  folk.clear()
   --------------------------------------------------------------------------- */
import { PHONE } from '../lean.js';

export const MEN = ['m1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8', 'm9', 'm10', 'm11'], WOMEN = ['f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7', 'f8', 'f9', 'f10', 'f11', 'f12'], KIDS = ['k1', 'k2', 'k3', 'k4', 'k5', 'k6'], COPS = ['cop1', 'cop2', 'cop3'];
/* mean colours of skin, top, legs and hair, for a far-off stand-in of the same person */
export const COLS = {'cop1': ['#d19978', '#101d3b', '#101d3b', '#3c2c22'], 'cop2': ['#c39073', '#101d3b', '#101d3b', '#5e422d'], 'cop3': ['#6e4431', '#101d3b', '#101d3b', '#1b1716'], 'f1': ['#c49276', '#9b968d', '#0a0d12', '#b89e6b'], 'f10': ['#c49477', '#808fa8', '#808fa8', '#95836c'], 'f11': ['#a97152', '#5f231e', '#0a0b0d', '#3c2c22'], 'f12': ['#c59276', '#3a4e6c', '#3a4e6c', '#dcc696'], 'f2': ['#bd8c6d', '#45403e', '#45403e', '#1d1916'], 'f3': ['#6e402f', '#852f2a', '#25334d', '#1e1816'], 'f4': ['#bc886a', '#7589a1', '#7589a1', '#713a25'], 'f5': ['#ca9f88', '#5c3c5d', '#110f14', '#c9c6c3'], 'f6': ['#a1684b', '#956e27', '#3c3128', '#302119'], 'f7': ['#c39073', '#501917', '#090b0b', '#824427'], 'f8': ['#7d4b36', '#423416', '#423416', '#1c1716'], 'f9': ['#bf8c6e', '#7b7975', '#122021', '#1a1615'], 'k1': ['#d29b7b', '#1c6c47', '#323a45', '#8a6b46'], 'k2': ['#c59276', '#994770', '#4f417b', '#5d422d'], 'k3': ['#724331', '#3a3955', '#3a3955', '#1d1816'], 'k4': ['#c8906e', '#955c1c', '#26334f', '#1d1916'], 'k5': ['#c59276', '#7e8ba4', '#7e8ba4', '#ba9e6c'], 'k6': ['#794d36', '#a18120', '#33415d', '#191615'], 'm1': ['#c49476', '#272727', '#272727', '#3c2c22'], 'm10': ['#bf8664', '#3f4a60', '#3f4a60', '#1b1716'], 'm11': ['#c29273', '#2d2e38', '#2d2e38', '#77593c'], 'm2': ['#cc9674', '#1e2226', '#1e2226', '#2e211b'], 'm3': ['#65412f', '#86785c', '#0e0f13', '#1b1716'], 'm4': ['#d8a682', '#2a4737', '#14110f', '#b0aca7'], 'm5': ['#a97554', '#425674', '#425674', '#2e221b'], 'm6': ['#c8906e', '#203f66', '#26272d', '#1d1916'], 'm7': ['#cb9473', '#848177', '#110f09', '#875a2f'], 'm8': ['#c09071', '#3e5f7b', '#3e5f7b', '#69615a'], 'm9': ['#7d4f38', '#a8b0b8', '#a8b0b8', '#161514'], 'waiter': ['#cf9878', '#272727', '#272727', '#2d211a']};
/* Nobody looks like anybody else: the second time a person is out, they are in other clothes, with other hair and
   a slightly different skin and height, and so on for the third. look 0 is how they were made. */
const TOPS = ['#8e3b46', '#2f5d8a', '#d9c9a3', '#3f6b4f', '#6d4a7c', '#c9702f', '#34495e', '#b9c4cc', '#a8506b', '#5c7f86', '#8a6a3c', '#e0b84a', '#49525c', '#c05a48', '#7b8f5a', '#e3ddd2', '#33526b'], LEGS = ['#2b3550', '#5b4a38', '#23262c', '#6e7480', '#3c4a3e', '#8c7a5c', '#443246'];
const LOCKS = ['#2a1c14', '#6a4628', '#15110f', '#a87c48', '#7a3a22', '#4a3222', '#cfae78'], GREY = ['#8c8880', '#d8d4cc', '#6b6762', '#b5aea2'], PLAY = ['#e2508e', '#2fa3b8', '#f0b429', '#58a84c', '#8a5cd0', '#e8653a', '#3b6fd4', '#d8d4ea', '#b23a5c', '#45b89a', '#f07ba8'];
const hashOf = id => [...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
export const lookOf = (id, n) => { if (!n) return null; if (typeof n === 'object') return n;   /* a uniform, given as it is */ const h = hashOf(id), P = /^k/.test(id) ? PLAY : TOPS, U = /^(cop|waiter)/.test(id), G = /^(m4|f5|m8)$/.test(id) ? GREY : LOCKS, w = ((h + n * 37) % 100) / 100; return { top: U ? null : P[(h + n * 4) % P.length], legs: U ? null : LEGS[(h + n * 3) % LEGS.length], hair: /^k[23]$/.test(id) ? null : G[(h + n * 2) % G.length], skin: .9 + w * .18, tall: .955 + ((h + n * 53) % 100) / 100 * .09 }; };
const JEANS = { m2: -.055, m8: .02, m9: -.02, m10: .035, m11: -.02, f4: .035, f10: .035 };   /* shirt and trousers in one piece: only the shirt changes */
const out = new Map();   /* who is out, and in which looks */
const takeLook = id => { const S = out.get(id) || out.set(id, new Set()).get(id); let n = 0; while (S.has(n)) n++; S.add(n); return n; }, giveBack = (id, n) => { const S = out.get(id); if (S) S.delete(n); };
/* their material, with the clothes and hair of that look: each has its own place in the picture, whose colour is swapped, its folds kept */
const dress = (THREE, T, id, n) => { const L = lookOf(id, n); if (!L || !T.M.at) return T.mat; const K = T.looks ??= new Map(); if (K.has(n)) return K.get(n); const m = T.mat.clone(), no = [2, 2, 2, 2], c = new THREE.Color(), lum = h => { c.set(h); return Math.max(.004, .2126 * c.r + .7152 * c.g + .0722 * c.b); };
  const R = ['top', 'legs', 'hair', 'beard'].map(k => new THREE.Vector4(...(T.M.at[k] && L[k === 'beard' ? 'hair' : k] ? T.M.at[k] : no))), C = ['top', 'legs', 'hair', 'hair'].map(k => { const q = new THREE.Color(L[k] || '#fff'), v = lum(T.M.cols[k]); return new THREE.Vector4(q.r, q.g, q.b, v); });
  m.onBeforeCompile = s => { s.uniforms.lkR = { value: R }; s.uniforms.lkC = { value: C }; s.uniforms.lkS = { value: L.skin }; s.uniforms.lkY = { value: id in JEANS ? T.rest[HIP].y + JEANS[id] : -9 }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vRestY;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRestY = position.y;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec4 lkR[4]; uniform vec4 lkC[4]; uniform float lkS, lkY; varying float vRestY;').replace('#include <map_fragment>', `#include <map_fragment>
    { bool hit = false; for (int i = 0; i < 4; i++) { vec4 r = lkR[i]; if (vMapUv.x > r.x && vMapUv.x < r.z && vMapUv.y > r.y && vMapUv.y < r.w) { hit = true; if (i == 0 && vRestY < lkY) continue; float l = dot(diffuseColor.rgb, vec3(.2126, .7152, .0722)) / lkC[i].w; vec3 c = lkC[i].rgb * min(l, 1.4); diffuseColor.rgb = mix(c, vec3(.8), smoothstep(5., 14., l) * .8); } } if (!hit && vMapUv.x < .5) diffuseColor.rgb *= vec3(lkS, lkS * lkS, lkS * lkS); }`); };
  m.customProgramCacheKey = () => 'folk-look'; K.set(n, m); return m; };
const PARENT = [-1, 0, 1, 2, 3, 4, 3, 6, 7, 8, 3, 10, 11, 12, 0, 14, 15, 0, 17, 18];
const HIP = 0, SP1 = 1, SP2 = 2, SP3 = 3, NECK = 4, HEAD = 5, UAL = 7, LAL = 8, HAL = 9, UAR = 11, LAR = 12, HAR = 13, THL = 14, CAL = 15, FTL = 16, THR = 17, CAR = 18, FTR = 19;

const made = new Map();
const fetchOne = (THREE, id) => { if (!made.has(id)) { const job = (async () => {
  const at = f => new URL('./cast/' + id + f, import.meta.url).href;
  const [buf, img] = await Promise.all([fetch(at('.bin.gz')).then(r => { if (!r.ok) throw new Error(r.status); return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }),
    fetch(at('.webp')).then(r => r.blob()).then(b => createImageBitmap(b, PHONE ? { resizeWidth: 1024, resizeHeight: 512, resizeQuality: 'high', premultiplyAlpha: 'none' } : { premultiplyAlpha: 'none' }))]);
  const n = new Uint32Array(buf, 0, 1)[0], M = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))); let o = 4 + n; const pad = b => (4 - b % 4) % 4;
  const P = new Int16Array(buf, o, M.v * 3); o += P.byteLength + pad(P.byteLength); const N = new Int8Array(buf, o, M.v * 4); o += N.byteLength; const U = new Uint16Array(buf, o, M.v * 2); o += U.byteLength; const J = new Uint8Array(buf, o, M.v * 4); o += J.byteLength; const W = new Uint8Array(buf, o, M.v * 4); o += W.byteLength; const I0 = new Uint16Array(buf, o, M.n0); o += I0.byteLength + pad(I0.byteLength); const I1 = new Uint16Array(buf, o, M.n1);
  const pos = new Float32Array(M.v * 3); for (let i = 0; i < pos.length; i++) pos[i] = P[i] / 32767 * 2;
  const A = { position: new THREE.BufferAttribute(pos, 3), normal: new THREE.BufferAttribute(N, 4, true), uv: new THREE.BufferAttribute(U, 2, true), skinIndex: new THREE.BufferAttribute(J, 4), skinWeight: new THREE.BufferAttribute(W, 4, true) };
  const geo = I => { const g = new THREE.BufferGeometry(); for (const k in A) g.setAttribute(k, A[k]); g.setIndex(new THREE.BufferAttribute(I, 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, M.h / 2, 0), M.h * .75); return g; };
  const t = new THREE.Texture(img); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true;
  const rest = M.bones.map(b => new THREE.Vector3(...b)), inv = rest.map(b => new THREE.Matrix4().makeTranslation(-b.x, -b.y, -b.z));
  return { id, M, g0: geo(I0), g1: geo(I1), rest, inv, mat: new THREE.MeshStandardMaterial({ map: t, roughness: .82, metalness: 0, side: THREE.DoubleSide, alphaTest: .4 }) };
})(); job.catch(e => { console.warn('crowd: ' + id, e); made.delete(id); }); made.set(id, job); } return made.get(id); };

export function crowd({ THREE, parent, camera, low = false }) {
  const list = [], X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), q3 = new THREE.Quaternion(), cam = new THREE.Vector3(), eu = new THREE.Euler();
  const NEAR = low ? 2.6 : PHONE ? 4.5 : 7;
  const rx = (b, a) => b.quaternion.setFromAxisAngle(X, a), ex = (b, x, y, z) => b.quaternion.setFromEuler(eu.set(x, y, z, 'YXZ'));
  /* an arm: s swings it from the shoulder (− forward), out lifts it from the side, e bends the elbow, tw brings the forearm in across the body */
  const arm = (B, sd, s, out, e, tw = 0) => { const U = sd > 0 ? UAL : UAR, L = sd > 0 ? LAL : LAR, dn = -sd * (1.5 - out); q.setFromAxisAngle(Z, dn); B[U].quaternion.setFromAxisAngle(X, s).multiply(q);
    q2.setFromAxisAngle(Z, -dn).multiply(q3.setFromAxisAngle(Y, -sd * tw)).multiply(q.setFromAxisAngle(X, -e)).multiply(q3.setFromAxisAngle(Z, dn)); B[L].quaternion.copy(q2); };
  const leg = (B, left, h, k, out = 0) => { const T = left ? THL : THR, C = left ? CAL : CAR, F = left ? FTL : FTR; ex(B[T], h, 0, (left ? 1 : -1) * out); rx(B[C], k); rx(B[F], -(h + k) * .75); };
  const build = (p, T) => { if (p.gone) return; const M = T.M, bones = T.rest.map((r, i) => { const b = new THREE.Bone(), o = PARENT[i] < 0 ? null : T.rest[PARENT[i]]; b.position.copy(r); if (o) b.position.sub(o); return b; }); bones.forEach((b, i) => { if (PARENT[i] >= 0) bones[PARENT[i]].add(b); });
    const g = new THREE.Group(), sk = new THREE.Skeleton(bones, T.inv), coat = dress(THREE, T, p.id, p.look), mesh = G => { const m = new THREE.SkinnedMesh(G, coat); m.bind(sk, new THREE.Matrix4()); m.boundingSphere = G.boundingSphere; return m; };
    const a = mesh(T.g0), b = mesh(T.g1); a.visible = false; g.add(bones[0], a, b); g.scale.setScalar(p.scale); g.name = 'folk'; parent.add(g); Object.assign(p, { g, bones, a, b, M, rest: T.rest, hipY: T.rest[0].y }); if (p.onReady) p.onReady(p); };
  /* ---- how people really move. The walk is measured, not invented: hip, knee and ankle over one whole step cycle, from the heel
     touching down (0) to the same heel again (1). The hips ride at whatever height the standing foot allows, so nobody floats or
     sinks, and a stride covers exactly the ground the standing foot pushes back: no sliding. ---- */
  const CYC = { hip: [30, 25, 15, 4, -6, -11, -4, 14, 28, 33], knee: [4, 17, 16, 8, 4, 11, 38, 61, 50, 17], ank: [0, -4, 3, 6, 9, 8, -15, -8, 0, 1] };
  const at = (A, u) => { u = ((u % 1) + 1) % 1 * 10; const i = Math.floor(u), f = u - i, p0 = A[(i + 9) % 10], p1 = A[i % 10], p2 = A[(i + 1) % 10], p3 = A[(i + 2) % 10]; return (p1 + .5 * f * (p2 - p0 + f * (2 * p0 - 5 * p1 + 4 * p2 - p3 + f * (3 * (p1 - p2) + p3 - p0)))) * Math.PI / 180; };
  const hold = (t, every, s) => { const n = Math.floor(t / every + s * 17), f = (t / every + s * 17) - n, h = k => { const x = Math.sin((n + k) * 127.1 + s * 311.7) * 43758.5; return x - Math.floor(x); }, e = Math.min(1, f * every / 1.1); return h(-1) + (h(0) - h(-1)) * e * e * (3 - 2 * e); };   /* a value that stays put, then goes to another in about a second, as people do */
  const reach = (R, h, k, f) => { const a = h + k + f, ah = R.ah; return R.l1 * Math.cos(h) + R.l2 * Math.cos(h + k) + Math.max(ah * Math.cos(a) - .06 * Math.sin(a), ah * Math.cos(a) + .13 * Math.sin(a)); };   /* from the hip joint down to the lowest of heel and toe */
  const back = (R, h, k, f) => { const a = h + k + f, heel = R.ah * Math.cos(a) - .06 * Math.sin(a) > R.ah * Math.cos(a) + .13 * Math.sin(a); return -R.l1 * Math.sin(h) - R.l2 * Math.sin(h + k) + (heel ? -.06 : .13) * Math.cos(a) - R.ah * Math.sin(a); };
  const gait = (u, k) => { const h = at(CYC.hip, u); return [-(h - .17) * k - .17 * k, at(CYC.knee, u) * (.35 + .65 * k), -at(CYC.ank, u) * k]; };
  const strideOf = (p, k) => { const R = p.R, K = Math.round(k * 20); if (R.st[K]) return R.st[K]; let d = 0, pr = null; for (let i = 0; i <= 80; i++) { const u = i / 80, A = gait(u, K / 20), B2 = gait(u + .5, K / 20), L = reach(R, ...A) >= reach(R, ...B2) ? 0 : 1, z = back(R, ...(L ? B2 : A)); if (pr && pr[0] === L) d += Math.max(0, pr[1] - z); else if (pr) d += .012; pr = [L, z]; } return R.st[K] = Math.max(.5, d); };
  const _sn = Array.from({ length: 20 }, () => new THREE.Quaternion());
  const pose = (p, t, dt) => { const B = p.bones, s = p.seed, d = p.dist, walking = p.mode === 'walk' && p.v > .04, m = walking ? 'walk' : p.mode === 'walk' ? 'stand' : p.mode; let y = p.hipY, lean = 0, twist = 0, side = 0, sway = 0, hipYaw = 0, headFix = 0;
    if (!p.R) { const r = p.rest, o = p.h01 = [s * 7.3 % 1, s * 13.7 % 1, s * 29.1 % 1, s * 41.9 % 1]; p.R = { l1: r[THL].distanceTo(r[CAL]), l2: r[CAL].distanceTo(r[FTL]), ah: r[FTL].y, dh: r[THL].y - r[HIP].y, st: {} }; p.arms = .7 + o[0] * .55; p.hips = (/^f/.test(p.id) ? 1.15 : .75) * (.75 + o[1] * .5); p.stoop = o[2] ** 3 * .12; p.toe = .04 + o[3] * .1; }
    /* changing what you are doing takes a moment: the old pose melts into the new one */
    const kind = m + (m === 'stand' ? (p.talk ? 't' : p.carry ? 'c' : p.act ?? p.style) : ''); if (p.kind !== kind) { if (p.kind) { (p.sn ??= _sn.map(() => new THREE.Quaternion())).forEach((z, i) => z.copy(B[i].quaternion)); p.y0 = B[HIP].position.y; p.bl = 0; } p.kind = kind; }
    const br = Math.sin(t * 1.35 + s * 7) * .011 + Math.sin(t * .6 + s * 3) * .004, wob = Math.sin(t * .9 + s * 20) * .5 + Math.sin(t * 1.7 + s * 9) * .3;
    if (m === 'walk') { const k = Math.max(.42, Math.min(1.18, .28 + p.v / p.scale / (p.M.h / 1.72) * .62)); p.ph += p.v * dt / p.scale / strideOf(p, k); const u = p.ph, A = gait(u, k), C = gait(u + .5, k), c = Math.cos(u * 6.2832), n = Math.sin(u * 6.2832);
      ex(B[THL], A[0], 0, .075 * -1 + .02 * n); rx(B[CAL], A[1]); ex(B[FTL], A[2], p.toe, 0); ex(B[THR], C[0], 0, .075 + .02 * n); rx(B[CAR], C[1]); ex(B[FTR], C[2], -p.toe, 0);
      const ty = Math.max(reach(p.R, ...A), reach(p.R, ...C)) - p.R.dh; p.gy = p.gy === undefined ? ty : p.gy + (ty - p.gy) * Math.min(1, dt * 22); y = p.gy;
      hipYaw = -c * .085 * k; side = n * .05 * p.hips * k; sway = n * .018 * k; twist = c * .15 * k; lean = .035 + p.stoop + Math.sin(u * 12.5664 + .6) * .012 * k; headFix = -(hipYaw + twist) * .85;
      const al = c * .36 * k * p.arms, ar = -c * .36 * k * p.arms, lag = Math.cos((u - .06) * 6.2832), el = .34 + Math.max(0, -al) * .8, er = .34 + Math.max(0, -ar) * .8;   /* each arm goes with the other leg, and the elbow closes as it comes forward */
      if (p.carry) { const w = Math.sin(u * 12.5664) * .02; arm(B, p.carry, -.25 + w, .12, 1.45, .05); arm(B, -p.carry, (p.carry > 0 ? ar : al) * .8, .07, .3); } else if (p.h01[2] > .86 && !/^k/.test(p.id)) { arm(B, 1, .2, .16, .62, .5); arm(B, -1, .2, .16, .62, .5); } else { arm(B, 1, al + .07, .07, el, .12); arm(B, -1, ar + .07, .07, er, .12); } }
    else if (m === 'sit') { const w = hold(t, 11, s) - .5, f = hold(t, 17, s + .31); y = p.seat / p.scale + .095; leg(B, true, -1.5 + w * .06, 1.45 - f * .35, .09 + f * .08); leg(B, false, -1.5 - w * .06, 1.2 + f * .25, .07 + (1 - f) * .07); side = w * .05; twist = w * .12; lean = (p.lean ?? .05) + w * .05 + br;
      if (p.drive) { lean = .02; leg(B, true, -1.5, 1.45, .09); leg(B, false, -1.5, 1.45, .09); arm(B, 1, -1.05, .1, .45, .15); arm(B, -1, -1.05, .1, .45, .15); } else if (p.talk) { const g = Math.max(0, hold(t, 2.6, s) - .35), h = Math.max(0, hold(t, 3.1, s + .5) - .45); arm(B, 1, -.42 - g * .5, .08 + g * .2, .72 + g * .9 + wob * .05, .62 - g * .5); arm(B, -1, -.42 - h * .5, .08 + h * .2, .72 + h * .9 - wob * .05, .62 - h * .5); } else { arm(B, 1, -.42 - w * .08, .08, .72 + w * .1, .62); arm(B, -1, -.42 + w * .08, .08, .72 - w * .1, .62); } }
    else { /* standing: the weight rests on one leg for a while, the other knee loosens, then it changes over */
      const w = hold(t, 7 + p.h01[1] * 6, s) * 2 - 1, kL = Math.max(0, w) * .3, kR = Math.max(0, -w) * .3, L = [-kL * .52 - .015, kL, -kL * .45], R2 = [-kR * .52 - .015, kR, -kR * .45]; side = -w * .055 * p.hips; sway = w * -.028; twist = (hold(t, 9, s + .7) - .5) * .16;
      ex(B[THL], L[0], 0, -.075 - side - sway * .9 - kL * .05); rx(B[CAL], L[1]); ex(B[FTL], L[2], p.toe + kL * .25, side * .5); ex(B[THR], R2[0], 0, .075 - side - sway * .9 + kR * .05); rx(B[CAR], R2[1]); ex(B[FTR], R2[2], -p.toe - kR * .25, side * .5);
      y = Math.max(reach(p.R, ...L), reach(p.R, ...R2)) - p.R.dh - Math.abs(side) * .06; lean = p.stoop * .7 + br;
      /* what the hands are up to, changing now and then */
      if (p.style !== undefined && !p.carry && !p.talk && !p.still) { const n = Math.floor(t / (14 + p.h01[0] * 12) + s * 9); if (p.actN !== n) { p.actN = n; const q0 = Math.sin(n * 91.7 + s * 57) * 1e4, r = q0 - Math.floor(q0); p.act = r < .42 ? p.style : r < .66 ? 0 : r < .8 ? 3 : r < .9 ? 1 : 4; } }
      const st = p.act ?? p.style; if (p.carry) { arm(B, p.carry, -.25 + wob * .02, .12, 1.45, .05); arm(B, -p.carry, .04, .07, .28, .1); }
      else if (p.talk) { const g = Math.max(0, hold(t, 1.9, s) - .3), h = Math.max(0, hold(t, 2.3, s + .5) - .4), on = hold(t, 8, s + .2) > .3 ? 1 : .15; arm(B, 1, -.12 - g * .55 * on, .1 + g * .22, .55 + g * 1.1 * on + wob * .06, .35 - g * .4); arm(B, -1, -.12 - h * .6 * on, .1 + h * .25, .5 + h * 1.2 * on - wob * .06, .35 - h * .45); lean += (g + h) * .03; }
      else if (st === 1) { arm(B, 1, -.3 + br, .1, 1.62, 1.3); arm(B, -1, -.22 + br, .1, 1.5, 1.3); }                              /* arms folded */
      else if (st === 2) { const sc2 = hold(t, 2.4, s) * .06; arm(B, 1, .04, .06, .28, .15); arm(B, -1, -.45, .02, 1.85 + sc2, .25 + sc2); }          /* looking at a phone */
      else if (st === 3) { arm(B, 1, .42, .42, 1.15, 1.0); arm(B, -1, .05 + wob * .02, .07, .28, .12); }                                   /* a hand at the waist */
      else if (st === 5) { const w = Math.sin(t * 7 + s) * .02; arm(B, 1, -.72 + w, .05, .72, .5); arm(B, -1, -.5 + w, .05, 1.0, .35); lean += .08; }                                   /* both hands on a hose */
      else if (st === 4) { arm(B, 1, -.16, .04, .5, .85); arm(B, -1, -.2, .04, .55, .85); }                                   /* hands joined in front */
      else { arm(B, 1, .05 + wob * .03 + br, .065, .24, .12); arm(B, -1, .05 - wob * .03 - br, .065, .27, .12); }
      if (p.wave > 0) { p.wave -= dt; arm(B, -1, -.2, 1.5, 1.1 + Math.sin(t * 9) * .35, -.9); } }
    B[HIP].position.y = y; B[HIP].position.x = sway; ex(B[HIP], 0, hipYaw, side); ex(B[SP1], lean * .45, -hipYaw * .6 + twist * .25, -side * .75); ex(B[SP2], lean * .35 + br, twist * .4, -side * .45); ex(B[SP3], lean * .1 + br * .8, twist * .35, 0);
    /* the head: to you when you are near and it can; else it looks at one thing, then another */
    let hy = (hold(t, 3.4, s + .11) - .5) * (m === 'walk' ? .5 : .95), hx = (p.act ?? p.style) === 2 && m === 'stand' && !p.talk ? .45 + (hold(t, 5, s) > .8 ? -.4 : 0) : (hold(t, 4.3, s + .4) - .45) * .22; if (d < 3.6 && !p.noLook) { let a = Math.atan2(cam.x - p.x, cam.z - p.z) - (p.ry ?? p.yaw); a = Math.atan2(Math.sin(a), Math.cos(a)); if (Math.abs(a) < 1.35) { hy = Math.max(-1.05, Math.min(1.05, a)); hx = -Math.atan2(cam.y - (p.y + p.M.h * p.scale * .93 - (m === 'sit' ? .45 : 0)), Math.max(.5, d)) * .8; } }
    if (p.talk) hx += Math.max(0, Math.sin(t * 5 + s)) * .05 * (hold(t, 2.2, s + .8) > .55 ? 1 : 0);
    const e = 1 - Math.pow(.004, dt); p.hy += (hy - p.hy) * e; p.hx += (Math.max(-.4, Math.min(.5, hx)) - p.hx) * e; ex(B[NECK], p.hx * .4 - lean * .4, p.hy * .4 + headFix * .4, 0); ex(B[HEAD], p.hx * .6 - lean * .4, p.hy * .6 + headFix * .6, (hold(t, 6, s + .9) - .5) * .09);
    if (p.bl < 1) { p.bl = Math.min(1, p.bl + dt / .5); const f = p.bl * p.bl * (3 - 2 * p.bl); for (let i = 0; i < 20; i++) { q.copy(p.sn[i]).slerp(B[i].quaternion, f); B[i].quaternion.copy(q); } B[HIP].position.y = p.y0 + (y - p.y0) * f; } };
  return { list, preload: ids => Promise.all(ids.map(i => fetchOne(THREE, i).catch(() => {}))),
    add(id, o = {}) { const p = Object.assign({ id, x: 0, y: 0, z: 0, yaw: 0, scale: 1, mode: 'stand', v: 0, ph: Math.random() * 6, seat: .46, style: 0, seed: Math.random(), dist: 99, hx: 0, hy: 0, wave: 0 }, o); if (p.look === undefined) { p.look = takeLook(id); p.own = true; } { const L = lookOf(id, p.look); if (L) p.scale *= L.tall; } list.push(p); fetchOne(THREE, id).then(T => build(p, T)).catch(() => {}); return p; },
    remove(p) { if (p.own) { giveBack(p.id, p.look); p.own = false; } p.gone = true; const i = list.indexOf(p); if (i >= 0) list.splice(i, 1); if (p.g) { p.g.removeFromParent(); p.a.skeleton.dispose(); p.g = null; } },
    clear() { while (list.length) this.remove(list[0]); },
    update(t, dt) { camera.getWorldPosition(cam); parent.worldToLocal(cam); for (const p of list) { if (!p.g) continue; p.dist = Math.hypot(cam.x - p.x, cam.z - p.z); p.g.position.set(p.x, p.y, p.z); { if (p.ry === undefined || p.dist > 60) p.ry = p.yaw; const a = Math.atan2(Math.sin(p.yaw - p.ry), Math.cos(p.yaw - p.ry)); p.ry += a * (1 - Math.exp(-dt * 5.5)); p.g.rotation.y = p.ry; }   /* nobody turns on the spot in no time */ const hi = p.dist < (p.a.visible ? NEAR + .6 : NEAR); p.a.visible = hi; p.b.visible = !hi; p.skip = (p.skip || 0) + dt; if (p.dist > 14 && p.skip < .05) continue; pose(p, t, p.skip); p.skip = 0; } } };
}
/* somebody suited to a part: a child, somebody in an apron, or anyone, never the same one twice in a row */
export const castFor = (o, rnd, used = {}) => { const L = o.kid ? (o.elf ? ['k1', 'k2', 'k4'] : KIDS) : [...MEN, ...WOMEN], U = used[o.kid ? 'k' : 'a'] ??= []; const left = L.filter(i => !U.includes(i)), id = (left.length ? left : L)[Math.floor(rnd() * (left.length || L.length))]; U.push(id); if (U.length >= L.length - (o.kid ? 1 : 3)) U.shift(); return id; };
