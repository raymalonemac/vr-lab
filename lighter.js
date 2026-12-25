/* ---------------------------------------------------------------------------
   LIGHTER THINGS FOR THE QUEST 2 (Dec 25, 2026). Some rooms draw one detailed object a hundred times and more: the pieces of the game library were eight
   hundred thousand triangles by themselves. When a lot is that heavy, the object is made again with fewer triangles, those that change its outline and its colours
   the least (meshoptimizer), and only on the Quest 2: everybody else sees what they always saw.

     lighter(THREE, geometry, how many times it is drawn) -> the same geometry, or a lighter one
   --------------------------------------------------------------------------- */
import { HEADSET2 } from './lean.js';
let S = null; if (HEADSET2) try { const m = await import('./lib/meshopt_simplifier.module.js'); await m.MeshoptSimplifier.ready; S = m.MeshoptSimplifier; } catch (_) { S = null; }
const done = new WeakMap(), ROOM = 26000;
export function lighter(THREE, g, times, room = ROOM) {
  if (!S || !g || !g.attributes.position || !g.attributes.normal) return g; const P = g.attributes.position, tri = (g.index ? g.index.count : P.count) / 3, all = tri * times; if (all < 22000 || tri < 300) return g;
  const share = Math.max(.2, Math.pow(room / all, .75)), old = done.get(g); if (old && old.share <= share * 1.3) return old.geo; const q = slim(THREE, g, share); if (q !== g) { done.set(g, { geo: q, share }); q.addEventListener('dispose', () => { if ((done.get(g) || {}).geo === q) done.delete(g); }); } return q; }
/* the shape with that share of its triangles, or the same one where it cannot be done (it is not the Quest 2, or the page no longer has its numbers) */
export function slim(THREE, g, share, err = .06) { if (!S || !g || !g.attributes.position || !g.attributes.normal) return g; const P = g.attributes.position, tri = (g.index ? g.index.count : P.count) / 3;
  if (Object.values(g.attributes).some(a => !a.array || a.array.length < a.count * a.itemSize || a.isInstancedBufferAttribute) || (g.index && !g.index.array.length)) return g;
  try { const names = Object.keys(g.attributes), A = names.map(n => g.attributes[n]); if (A.some(a => a.isInterleavedBufferAttribute)) return g;
    /* the corners that are the same in every way are one */
    const at = new Map(), from = [], remap = new Uint32Array(P.count); for (let i = 0; i < P.count; i++) { let k = ''; for (const a of A) for (let c = 0; c < a.itemSize; c++) k += Math.round(a.array[i * a.itemSize + c] * (a === P ? 20000 : 60)) + ','; let j = at.get(k); if (j === undefined) { at.set(k, j = from.length); from.push(i); } remap[i] = j; }
    const n = from.length, I = new Uint32Array(tri * 3); for (let i = 0; i < I.length; i++) I[i] = remap[g.index ? g.index.array[i] : i];
    const pos = new Float32Array(n * 3), N = g.attributes.normal, C = g.attributes.color, w = C ? 6 : 3, one = a => a && a.normalized ? 1 / (2 ** (a.array.BYTES_PER_ELEMENT * 8 - (/^Int/.test(a.array.constructor.name) ? 1 : 0)) - 1) : 1, nN = one(N), nC = one(C), at2 = new Float32Array(n * w); from.forEach((s, i) => { for (let c = 0; c < 3; c++) { pos[i * 3 + c] = P.array[s * 3 + c]; at2[i * w + c] = N.array[s * N.itemSize + c] * nN; if (C) at2[i * w + 3 + c] = C.array[s * C.itemSize + c] * nC; } });
    const [out] = S.simplifyWithAttributes(I, pos, 3, at2, w, C ? [.35, .35, .35, .9, .9, .9] : [.35, .35, .35], null, Math.floor(tri * share) * 3, err, ['Permissive', 'Prune']);
    if (!out || out.length < 60 || out.length > I.length * .92) return g;
    const used = new Map(), keep = [], ix = new Uint32Array(out.length); for (let i = 0; i < out.length; i++) { let j = used.get(out[i]); if (j === undefined) { used.set(out[i], j = keep.length); keep.push(from[out[i]]); } ix[i] = j; }
    const q = new THREE.BufferGeometry(); q.name = g.name; names.forEach((m, k) => { const a = A[k], arr = new a.array.constructor(keep.length * a.itemSize); keep.forEach((s, i) => { for (let c = 0; c < a.itemSize; c++) arr[i * a.itemSize + c] = a.array[s * a.itemSize + c]; }); q.setAttribute(m, new THREE.BufferAttribute(arr, a.itemSize, a.normalized)); }); q.setIndex(new THREE.BufferAttribute(keep.length < 65536 ? new Uint16Array(ix) : ix, 1));
    return q; } catch (_) { return g; } }
