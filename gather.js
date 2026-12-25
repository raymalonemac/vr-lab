/* ---------------------------------------------------------------------------
   THINGS THAT NEVER MOVE, DRAWN TOGETHER (Dec 25, 2026), on the Quest 2 only. Pluuume's house is made of a thousand little things, each asked of the chip by
   itself, for each eye. Those that keep still and are of the same matter are poured into one shape, their colours in its corners. Nothing changes on screen
   and nothing is taken away: the little things are all still there for the room (moved, hidden, coloured, pointed at), they are only not drawn. One that is
   hidden goes out of the big shape and comes back with it; one that moves or changes colour is drawn by itself until it is back as it was. A group that
   moves as a whole (a little world turning in its bubble) is given a gather of its own: what is still inside it is drawn together, and turns with it.

     const T = gather(THREE, scene, group, { skip: things, or whole groups, never to touch, wait: ms before the first look (things that grow into place) });   T.tick()   once a frame, after everything has moved
   --------------------------------------------------------------------------- */
import { HEADSET2 } from './lean.js';
const HOOK = new WeakMap(); let poured = 0;
/* the layer of what is not drawn, though a ray still finds it: whatever is given it is skipped while the scene is drawn */
export function unseen(THREE, scene) { let L = HOOK.get(scene); if (!L) { HOOK.set(scene, L = new THREE.Layers()); const before = scene.onBeforeRender, after = scene.onAfterRender; scene.onBeforeRender = function (...a) { before.apply(this, a); L.mask = 0; }; scene.onAfterRender = function (...a) { L.mask = 1; after.apply(this, a); }; } return L; }
const WATCH = 3000;   /* looked at that long first: what moves by itself is left alone */
export function gather(THREE, scene, group, { skip = [], wait = 400 } = {}) {
  if (!HEADSET2) return { tick() {} };
  const NO = new Set(skip), PLAIN = String(THREE.Material.prototype.onBeforeCompile), root = new THREE.Group(); root.name = 'together'; root.matrixAutoUpdate = false; group.add(root);
  let HID = unseen(THREE, scene);   /* out of sight, but a ray still finds them */
  let t0 = 0, all = null, jobs = null; const live = [], nodes = new Map();
  /* a thing and all it hangs from, up to the group: where each stood when first looked at */
  const node = q => { let e = nodes.get(q); if (!e) nodes.set(q, e = { q, p: q.parent, m: q.matrix.clone(), seen: true, still: true }); return e; }, chain = o => { const up = []; for (let q = o; q && q !== group; q = q.parent) up.push(node(q)); return up; };
  const check = () => { for (const e of nodes.values()) { e.seen = e.q.visible && e.q.parent === e.p; const a = e.q.matrix.elements, b = e.m.elements; let k = true; for (let i = 0; i < 16; i++) if (Math.abs(a[i] - b[i]) > 1e-5) { k = false; break; } e.still = k; } };
  const seen = L => { for (const e of L.up) if (!e.seen) return false; return true; }, still = L => { for (const e of L.up) if (!e.still) return false; return true; };
  const walk = (o, f) => { if (NO.has(o) || o === root || !o.visible) return; f(o); for (const c of o.children) walk(c, f); };
  const kind = m => { if (!m || Array.isArray(m) || m.transparent || !m.visible || !(m.isMeshStandardMaterial || m.isMeshBasicMaterial || m.isMeshLambertMaterial) || m.aoMap || m.lightMap || m.displacementMap || m.wireframe || (m.clippingPlanes && m.clippingPlanes.length)) return '';
    const own = m.customProgramCacheKey(); if (own !== PLAIN && !(m.userData.soft && own.startsWith('soft|') && own.endsWith(PLAIN))) return ''; const L = [own];
    for (const k of Object.keys(m).sort()) { const v = m[k]; if (/^(uuid|name|id|_?version|color|userData|vertexColors|_listeners)$/.test(k) || typeof v === 'function') continue; L.push(k + ':' + (v && v.isTexture ? v.uuid : v && v.isColor ? v.r + ',' + v.g + ',' + v.b : v && v.toArray ? v.toArray().join() : v && typeof v === 'object' ? JSON.stringify(v) : v)); } return L.join(';'); };
  const good = o => { const g = o.geometry, a = g && g.attributes, P = a && a.position; return o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !o.isBatchedMesh && !NO.has(o) && !o.userData.onSelect && !o.renderOrder && o.layers.mask === 1 && !Object.hasOwn(o, 'onBeforeRender') && P && a.normal && !a.aBox && !P.isInterleavedBufferAttribute && P.array.length >= P.count * 3 && !g.isInstancedBufferGeometry && !Object.keys(g.morphAttributes).length && g.drawRange.start === 0 && g.drawRange.count === Infinity; };
  const look = o => { const m = o.material, c = m.color, e = m.emissive; return { mat: m, geo: o.geometry, up: chain(o), c: [c.r, c.g, c.b, e ? e.r : 0, e ? e.g : 0, e ? e.b : 0, e ? m.emissiveIntensity : 0, m.opacity], map: m.map, w: worn(o.geometry) }; }, worn = g => { let n = g.drawRange.count === Infinity ? 0 : 1e6; for (const k in g.attributes) n += g.attributes[k].version || 0; return n; };   /* a shape redrawn on the spot (a flag, a rope) counts as moving */
  const same = (o, L) => { const m = o.material; if (m !== L.mat || o.geometry !== L.geo || m.map !== L.map || !m.visible || !still(L) || worn(L.geo) !== L.w) return false; const c = m.color, e = m.emissive, q = L.c; return c.r === q[0] && c.g === q[1] && c.b === q[2] && m.opacity === q[7] && (!e || (e.r === q[3] && e.g === q[4] && e.b === q[5] && m.emissiveIntensity === q[6])); };
  /* one matter: its things poured into one shape */
  const pour = list => { list = list.filter(q => seen(q.L) && same(q.o, q.L)); if (list.length < 2) return; const tex = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'alphaMap', 'bumpMap'].some(k => list[0].o.material[k]); if (tex) list = list.filter(q => q.o.geometry.attributes.uv); if (list.length < 2) return;
    let nv = 0, ni = 0; for (const { o } of list) { const g = o.geometry; nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3), uv = tex ? new Float32Array(nv * 2) : null, ix = nv < 65536 ? new Uint16Array(ni) : new Uint32Array(ni), M = new THREE.Matrix4(), N3 = new THREE.Matrix3(), v = new THREE.Vector3(); let at = 0, ia = 0; const bits = [];
    for (const { o, L } of list) { const g = o.geometry, A = g.attributes, m = o.material, C = m.vertexColors ? A.color : null, n = A.position.count; M.identity(); for (const e of L.up) M.premultiply(e.m); N3.getNormalMatrix(M); const flip = M.determinant() < 0;
      for (let i = 0; i < n; i++) { v.fromBufferAttribute(A.position, i).applyMatrix4(M).toArray(pos, (at + i) * 3); v.fromBufferAttribute(A.normal, i).applyMatrix3(N3).normalize().toArray(nor, (at + i) * 3); const j = (at + i) * 3; col[j] = m.color.r * (C ? C.getX(i) : 1); col[j + 1] = m.color.g * (C ? C.getY(i) : 1); col[j + 2] = m.color.b * (C ? C.getZ(i) : 1); if (uv) { uv[(at + i) * 2] = A.uv.getX(i); uv[(at + i) * 2 + 1] = A.uv.getY(i); } }
      const k = g.index ? g.index.count : n, get = i => at + (g.index ? g.index.getX(i) : i); for (let i = 0; i + 2 < k; i += 3) { ix[ia + i] = get(i); ix[ia + i + 1] = get(flip ? i + 2 : i + 1); ix[ia + i + 2] = get(flip ? i + 1 : i + 2); }
      bits.push({ o, L, from: ia, n: k, was: ix.slice(ia, ia + k), in: true, was0: o.layers }); at += n; ia += k; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); if (uv) g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(new THREE.BufferAttribute(ix, 1));
    const m0 = list[0].o.material, m = m0.clone(); if (Object.hasOwn(m0, 'onBeforeCompile')) m.onBeforeCompile = m0.onBeforeCompile; if (Object.hasOwn(m0, 'customProgramCacheKey')) m.customProgramCacheKey = m0.customProgramCacheKey; m.vertexColors = true; m.color.setRGB(1, 1, 1);
    const mesh = new THREE.Mesh(g, m); mesh.name = 'together'; mesh.matrixAutoUpdate = false; mesh.raycast = () => {}; root.add(mesh); for (const b of bits) { b.ix = g.index; b.o.layers = HID; live.push(b); } };
  const put = (b, yes) => { if (b.in === yes) return; b.in = yes; const a = b.ix.array; if (yes) a.set(b.was, b.from); else a.fill(0, b.from, b.from + b.n); b.ix.addUpdateRange(b.from, b.n); b.ix.needsUpdate = true; };
  const tick = () => { if (!group.parent) return; for (let q = group; q; q = q.parent) if (!q.visible) return; const now = performance.now();
    if (!all) { if (!t0) { t0 = now; return; } if (now - t0 < wait) return; all = []; walk(group, o => { if (good(o) && kind(o.material)) all.push({ o, L: look(o) }); }); t0 = now; return; }
    if (jobs && !jobs.length && !live.length) return; check();
    if (!jobs) { all = all.filter(q => same(q.o, q.L)); if (now - t0 < WATCH) return; const K = new Map(); for (const q of all) { const k = kind(q.o.material); if (k) (K.get(k) || K.set(k, []).get(k)).push(q); } jobs = [...K.values()].filter(l => l.length > 1); const keep = new Set(jobs.flatMap(l => l.flatMap(q => q.L.up))); for (const [q, e] of nodes) if (!keep.has(e)) nodes.delete(q); return; }
    if (jobs.length && now - poured > 12) { poured = now; for (let k = 2; k-- && jobs.length;) pour(jobs.pop()); if (!jobs.length) all = []; }
    for (const b of live) { const s = same(b.o, b.L); b.o.layers = s ? HID : b.was0; put(b, s && seen(b.L)); } };
  return { tick, get size() { return live.length; }, get left() { return jobs ? jobs.length : -1; }, root,
    /* for a test: everything drawn by itself again, or together */
    show(v) { HID = v ? HOOK.get(scene) : new THREE.Layers(); root.visible = v; for (const b of live) b.o.layers = HID; } };
}
