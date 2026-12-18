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
export const lookOf = (id, n) => { if (!n) return null; const h = hashOf(id), P = /^k/.test(id) ? PLAY : TOPS, U = /^(cop|waiter)/.test(id), G = /^(m4|f5|m8)$/.test(id) ? GREY : LOCKS, w = ((h + n * 37) % 100) / 100; return { top: U ? null : P[(h + n * 4) % P.length], legs: U ? null : LEGS[(h + n * 3) % LEGS.length], hair: /^k[23]$/.test(id) ? null : G[(h + n * 2) % G.length], skin: .9 + w * .18, tall: .955 + ((h + n * 53) % 100) / 100 * .09 }; };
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
    const a = mesh(T.g0), b = mesh(T.g1); a.visible = false; g.add(bones[0], a, b); g.scale.setScalar(p.scale); g.name = 'folk'; parent.add(g); Object.assign(p, { g, bones, a, b, M, hipY: T.rest[0].y }); if (p.onReady) p.onReady(p); };
  const pose = (p, t, dt) => { const B = p.bones, s = p.seed, d = p.dist, m = p.mode; let y = p.hipY, lean = 0, twist = 0, side = 0;
    const br = Math.sin(t * 1.5 + s * 7) * .012;
    if (m === 'walk' && p.v > .04) { p.ph += p.v * dt * 4.35 / p.scale / (p.M.h / 1.72); const a = p.ph, k = Math.min(1, p.v / 1.1), S = Math.sin(a) * .46 * k, S2 = -S, up = x => Math.max(0, Math.sin(x - 1.15)) * 1.0 * k + .06;
      leg(B, true, -S - .03, up(a + Math.PI), -.085); leg(B, false, -S2 - .03, up(a), -.085); y -= .012 + Math.abs(Math.sin(a)) * .03 * k; twist = Math.sin(a) * .09 * k; lean = .03; side = Math.cos(a) * .02 * k;
      if (p.carry) { arm(B, p.carry, -.25, .12, 1.45, .05); arm(B, -p.carry, -S * .7 * p.carry, .05, .25); } else { arm(B, 1, S * .8, .04, .28 + Math.max(0, -S) * .6); arm(B, -1, S2 * .8, .04, .28 + Math.max(0, -S2) * .6); } }
    else if (m === 'sit') { y = p.seat / p.scale + .095; leg(B, true, -1.5, 1.45, .09); leg(B, false, -1.5, 1.45, .09); const g = p.talk ? Math.sin(t * 2.1 + s * 9) * .18 : 0; lean = p.lean ?? .05;
      if (p.drive) { arm(B, 1, -1.05, .1, .45, .15); arm(B, -1, -1.05, .1, .45, .15); } else { arm(B, 1, -.42, .08, .72, .62); arm(B, -1, -.42 - Math.abs(g), .08, .72 + Math.abs(g) * 2, .62); } }
    else { const w = Math.sin(t * .33 + s * 11) * .5 + Math.sin(t * .21 + s * 5) * .5, kL = Math.max(0, w) * .16, kR = Math.max(0, -w) * .16; side = w * .035; leg(B, true, -kL * .6 - .02, kL * 1.2, -.075); leg(B, false, -kR * .6 - .02, kR * 1.2, -.075); y -= .006 + Math.abs(w) * .006;
      const st = p.style; if (p.carry) { arm(B, p.carry, -.25, .12, 1.45, .05); arm(B, -p.carry, .02, .05, .25); }
      else if (p.talk) { const g = Math.sin(t * 1.9 + s * 9), h = Math.sin(t * 2.7 + s * 4); arm(B, 1, -.22 - g * .12, .12, 1.15 + h * .25, .1); arm(B, -1, -.28 + h * .12, .12, 1.0 + g * .3, .1); }
      else if (st === 1) { arm(B, 1, -.3, .1, 1.62, 1.3); arm(B, -1, -.22, .1, 1.5, 1.3); }                              /* arms folded */
      else if (st === 2) { arm(B, 1, .02, .05, .25); arm(B, -1, -.45, .02, 1.85, .25); }                                  /* looking at a phone */
      else if (st === 3) { arm(B, 1, .42, .42, 1.15, 1.0); arm(B, -1, .42, .42, 1.15, 1.0); }                                   /* hands at the waist */
      else { arm(B, 1, .03 + br, .05, .2); arm(B, -1, .03 - br, .05, .22); }
      if (p.wave > 0) { p.wave -= dt; arm(B, -1, -.2, 1.5, 1.1 + Math.sin(t * 9) * .35, -.9); } }
    B[HIP].position.y = y; ex(B[HIP], 0, twist * .5, side); ex(B[SP1], lean * .5, -twist * .5, -side * .6); ex(B[SP2], lean * .3 + br, -twist * .6, -side * .4); rx(B[SP3], br);
    /* the head: to you when you are near and it can, else about its own business */
    let hy = Math.sin(t * .4 + s * 13) * .22, hx = p.style === 2 && m === 'stand' && !p.talk ? .42 : .02; if (d < 3.6 && !p.noLook) { let a = Math.atan2(cam.x - p.x, cam.z - p.z) - p.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); if (Math.abs(a) < 1.35) { hy = Math.max(-1.05, Math.min(1.05, a)); hx = -Math.atan2(cam.y - (p.y + p.M.h * p.scale * .93 - (m === 'sit' ? .45 : 0)), Math.max(.5, d)) * .8; } }
    else if (p.talk) hx += Math.sin(t * 2.4 + s) * .04;
    const e = 1 - Math.pow(.015, dt); p.hy += (hy - p.hy) * e; p.hx += (Math.max(-.4, Math.min(.5, hx)) - p.hx) * e; ex(B[NECK], p.hx * .4, p.hy * .4, 0); ex(B[HEAD], p.hx * .6, p.hy * .6, 0); };
  return { list, preload: ids => Promise.all(ids.map(i => fetchOne(THREE, i).catch(() => {}))),
    add(id, o = {}) { const p = Object.assign({ id, x: 0, y: 0, z: 0, yaw: 0, scale: 1, mode: 'stand', v: 0, ph: Math.random() * 6, seat: .46, style: 0, seed: Math.random(), dist: 99, hx: 0, hy: 0, wave: 0 }, o); if (p.look === undefined) { p.look = takeLook(id); p.own = true; } { const L = lookOf(id, p.look); if (L) p.scale *= L.tall; } list.push(p); fetchOne(THREE, id).then(T => build(p, T)).catch(() => {}); return p; },
    remove(p) { if (p.own) { giveBack(p.id, p.look); p.own = false; } p.gone = true; const i = list.indexOf(p); if (i >= 0) list.splice(i, 1); if (p.g) { p.g.removeFromParent(); p.a.skeleton.dispose(); p.g = null; } },
    clear() { while (list.length) this.remove(list[0]); },
    update(t, dt) { camera.getWorldPosition(cam); parent.worldToLocal(cam); for (const p of list) { if (!p.g) continue; p.dist = Math.hypot(cam.x - p.x, cam.z - p.z); p.g.position.set(p.x, p.y, p.z); p.g.rotation.y = p.yaw; const hi = p.dist < (p.a.visible ? NEAR + .6 : NEAR); p.a.visible = hi; p.b.visible = !hi; p.skip = (p.skip || 0) + dt; if (p.dist > 14 && p.skip < .05) continue; pose(p, t, p.skip); p.skip = 0; } } };
}
/* somebody suited to a part: a child, somebody in an apron, or anyone, never the same one twice in a row */
export const castFor = (o, rnd, used = {}) => { const L = o.kid ? (o.elf ? ['k1', 'k2', 'k4'] : KIDS) : [...MEN, ...WOMEN], U = used[o.kid ? 'k' : 'a'] ??= []; const left = L.filter(i => !U.includes(i)), id = (left.length ? left : L)[Math.floor(rnd() * (left.length || L.length))]; U.push(id); if (U.length >= L.length - (o.kid ? 1 : 3)) U.shift(); return id; };
