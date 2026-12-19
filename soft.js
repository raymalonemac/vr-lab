/* ---------------------------------------------------------------------------
   NOTHING BLOCKY. The town, the country and the shops are made of thousands of
   boxes drawn as instances of one. This is that one box, with its edges and
   corners rounded: the rounding is worked out for each box from its own size,
   so a plank gets a plank's edge and a cupboard a cupboard's, and none is
   stretched. 'pill' rounds as far as it will go: limbs, bodies, animals.

     const GEOS = { box: softBox(THREE), pill: softBox(THREE, { pill: 2 }) };  soften(Object.values(MATS));
   Any other shape drawn with a softened material is left exactly as it was.
   --------------------------------------------------------------------------- */
import { GRAIN_V, GRAIN_F, LIGHT, grainT } from './photo-room.js';
let TH = null;   /* the grain of wood and the like (photo-room.js), given by whoever makes the first box */
export function softBox(THREE, { pill = 0 } = {}) { TH ??= THREE;
  const P = [], N = [], B = [], U = [], I = [], w = 2 + (pill ? .49 : .26), axes = [[0, 1, 2], [1, 2, 0], [2, 0, 1]];
  const vert = (sg, n, a) => { U.push(.5 + .5 * (a === 0 ? -sg[0] * sg[2] : a === 1 ? sg[0] : sg[2] * sg[0]), .5 + .5 * (a === 1 ? -sg[1] * sg[2] : sg[1])); const l = Math.hypot(...n); P.push(sg[0] * .5, sg[1] * .5, sg[2] * .5); N.push(n[0] / l, n[1] / l, n[2] / l); B.push(n[0] / l, n[1] / l, n[2] / l, w); return P.length / 3 - 1; };
  const tri = (a, b, c) => { const p = i => [P[i * 3] + N[i * 3] * .2, P[i * 3 + 1] + N[i * 3 + 1] * .2, P[i * 3 + 2] + N[i * 3 + 2] * .2], A = p(a), C = p(b), D = p(c), u = [C[0] - A[0], C[1] - A[1], C[2] - A[2]], v = [D[0] - A[0], D[1] - A[1], D[2] - A[2]], x = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], m = N[a * 3] + N[b * 3] + N[c * 3], m2 = N[a * 3 + 1] + N[b * 3 + 1] + N[c * 3 + 1], m3 = N[a * 3 + 2] + N[b * 3 + 2] + N[c * 3 + 2]; if (x[0] * m + x[1] * m2 + x[2] * m3 >= 0) I.push(a, b, c); else I.push(a, c, b); };
  if (pill) { const T = []; for (let j = pill; j >= 0; j--) T.push([-1, Math.tan(j / pill * Math.PI / 4)]); for (let j = 0; j <= pill; j++) T.push([1, Math.tan(j / pill * Math.PI / 4)]); const K = T.length;
    for (const [a, b, c] of axes) for (const s of [-1, 1]) { const at = P.length / 3; for (const [su, tu] of T) for (const [sv, tv] of T) { const sg = [0, 0, 0], n = [0, 0, 0]; sg[a] = s; sg[b] = su; sg[c] = sv; n[a] = s; n[b] = su * tu; n[c] = sv * tv; vert(sg, n, a); } for (let i = 0; i < K - 1; i++) for (let j = 0; j < K - 1; j++) { const p = at + i * K + j; tri(p, p + 1, p + K); tri(p + 1, p + K + 1, p + K); } } }
  else { const id = {}; for (const [a, b, c] of axes) for (const s of [1, -1]) { const q = []; for (const [su, sv] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const sg = [0, 0, 0], n = [0, 0, 0]; sg[a] = s; sg[b] = su; sg[c] = sv; n[a] = s; q.push(id[a + '|' + sg] = vert(sg, n, a)); } tri(q[0], q[1], q[2]); tri(q[0], q[2], q[3]); }
    for (const [a, b, c] of axes) for (const sa of [-1, 1]) for (const sb of [-1, 1]) { const g = s => { const v = [0, 0, 0]; v[a] = sa; v[b] = sb; v[c] = s; return v; }, p = [id[a + '|' + g(-1)], id[a + '|' + g(1)], id[b + '|' + g(1)], id[b + '|' + g(-1)]]; tri(p[0], p[1], p[2]); tri(p[0], p[2], p[3]); }
    for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) tri(id['0|' + [x, y, z]], id['1|' + [x, y, z]], id['2|' + [x, y, z]]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('aBox', new THREE.Float32BufferAttribute(B, 4)); g.setIndex(I); return g; }

const HEAD = `attribute vec4 aBox;
vec3 softSize() {
#ifdef USE_INSTANCING
  return vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
#else
  return vec3(1.);
#endif
}`;
export function soften(mats) { for (const m of mats) { if (!m || m.userData.soft) continue; m.userData.soft = true; const was = m.onBeforeCompile, key = String(was);
  m.onBeforeCompile = function (s, r) { was.call(this, s, r); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + HEAD).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nif (aBox.w > 1.5) objectNormal = normal * softSize();')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nif (aBox.w > 1.5) { vec3 sz = max(softSize(), vec3(1e-5)); float f = aBox.w - 2., rr = f * min(sz.x, min(sz.y, sz.z)); if (f < .4) rr = min(rr, f < .2 ? .022 : .06); vec3 sg = f < .2 ? vec3( position.x == 0. && position.z == 0. ? vec2( 0. ) : normalize( position.xz ), sign( position.y ) ).xzy : sign(position); transformed = position + (aBox.xyz - sg) * rr / sz; }'); };
  if (m.isMeshStandardMaterial && !m.transparent && !LIGHT && !m.map) { const base = m.onBeforeCompile; m.onBeforeCompile = function (s, r) { base.call(this, s, r); const T3 = TH; if (!T3) return; s.uniforms.uGrain = { value: grainT(T3) }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + GRAIN_V[0]).replace('#include <project_vertex>', GRAIN_V[1] + '\n#include <project_vertex>'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + GRAIN_F[0] + '\nfloat grR = 0.;' + (m.userData.weave ? '\n#define WEAVE' : '')).replace('#include <color_fragment>', '#include <color_fragment>\n' + GRAIN_F[1]).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp( roughnessFactor + grR, .04, 1. );'); }; }
  m.customProgramCacheKey = () => 'soft|' + (m.userData.weave || 0) + key; } return mats; }

/* a cylinder whose rims are rounded the same way: plates, columns, stools, drums. 'r2' narrows the top (lamp shades, pots) */
export function softCyl(THREE, seg = 32, r2 = .5) { TH ??= THREE; const P = [], N = [], B = [], U = [], I = [], k = r2 / .5, K = seg + 1, st = 2, w = 2 + .18, sl = .5 - r2, sn = 1 / Math.hypot(1, sl), rows = []; rows.push([0, -1, 0, -1, 0]); for (let i = 0; i <= st; i++) { const t = i / st * Math.PI / 2; rows.push([.5, -1, Math.sin(t), -Math.cos(t), 1]); } for (let i = 0; i <= st; i++) { const t = i / st * Math.PI / 2; rows.push([r2, 1, Math.cos(t), Math.sin(t), 1]); } rows.push([0, 1, 0, 1, 0]);
  rows.forEach(([r, y, nr, ny, e], j) => { for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); P.push(r * c, y * .5, r * s); const side = e && nr > .99, l = side ? sn : 1; N.push(nr * c * l, side ? sl * sn : ny, nr * s * l); B.push(e ? nr * c : 0, e ? ny : y, e ? nr * s : 0, w); U.push(i / seg, e ? (y + 1) / 2 : .5); if (j && i < seg) { const p = (j - 1) * K + i; I.push(p, p + K, p + 1, p + 1, p + K, p + K + 1); } } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('aBox', new THREE.Float32BufferAttribute(B, 4)); g.setIndex(I); return g; }

/* one box of its own, w × h × d, its edges rounded: in place of new THREE.BoxGeometry. A list of six materials works as it does there. */
const unit = new WeakMap();
export function block(THREE, w = 1, h = 1, d = 1) { let u = unit.get(THREE); if (!u) unit.set(THREE, u = softBox(THREE)); const g = u.clone(), p = g.attributes.position, b = g.attributes.aBox, S = [w, h, d], r = Math.min(.035, .26 * Math.min(w, h, d));
  for (let i = 0; i < p.count; i++) p.setXYZ(i, ...[0, 1, 2].map(k => { const v = p.getComponent(i, k), n = b.getComponent(i, k); return v * S[k] + (n - Math.sign(v)) * r; }));
  g.deleteAttribute('aBox'); for (let i = 0; i < 6; i++) g.addGroup(i * 6, 6, i); g.addGroup(36, g.index.count - 36, 0); return g; }
