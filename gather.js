/* ---------------------------------------------------------------------------
   THINGS THAT NEVER MOVE, DRAWN TOGETHER (Dec 25, 2026), on the Quest 2 only. Pluuume's house is made of a thousand little things, each asked of the chip by
   itself, for each eye. Those that keep still and are of the same matter are poured into one shape, their colours in its corners. Nothing changes on screen
   and nothing is taken away: the little things are all still there for the room (moved, hidden, coloured, pointed at), they are only not drawn. One that is
   hidden goes out of the big shape and comes back with it; one that moves or changes colour is drawn by itself again, for good.

     const T = gather(THREE, scene, group, { skip: things never to touch });   T.tick()   once a frame, after everything has moved
   --------------------------------------------------------------------------- */
import { HEADSET2 } from './lean.js';
const WATCH = 3000;   /* looked at that long first: what moves by itself is left alone */
export function gather(THREE, scene, group, { skip = [] } = {}) {
  if (!HEADSET2) return { tick() {} };
  const NO = new Set(skip), PLAIN = String(THREE.Material.prototype.onBeforeCompile), HID = new THREE.Layers(), root = new THREE.Group(); root.name = 'together'; root.matrixAutoUpdate = false;
  const before = scene.onBeforeRender, after = scene.onAfterRender; scene.onBeforeRender = function (...a) { before.apply(this, a); HID.mask = 0; }; scene.onAfterRender = function (...a) { HID.mask = 1; after.apply(this, a); };   /* out of sight, but a ray still finds them */
  root.userData.free = () => { if (scene.onBeforeRender === mine) { scene.onBeforeRender = before; scene.onAfterRender = after; } }; group.add(root); const mine = scene.onBeforeRender;
  let t0 = 0, all = null, jobs = null, live = [], nodes = [], G0 = null, on = true;
  const shown = o => { for (let q = o; q && q !== group; q = q.parent) if (!q.visible) return false; return true; };
  const kind = m => { if (!m || Array.isArray(m) || m.transparent || !m.visible || !(m.isMeshStandardMaterial || m.isMeshBasicMaterial || m.isMeshLambertMaterial) || m.aoMap || m.lightMap || m.displacementMap || m.wireframe || (m.clippingPlanes && m.clippingPlanes.length)) return '';
    const own = m.customProgramCacheKey(); if (own !== PLAIN && !(m.userData.soft && own.startsWith('soft|') && own.endsWith(PLAIN))) return ''; const L = [own];
    for (const k of Object.keys(m).sort()) { const v = m[k]; if (/^(uuid|name|id|_?version|color|userData|vertexColors|_listeners)$/.test(k) || typeof v === 'function') continue; L.push(k + ':' + (v && v.isTexture ? v.uuid : v && v.isColor ? v.r + ',' + v.g + ',' + v.b : v && v.toArray ? v.toArray().join() : v && typeof v === 'object' ? JSON.stringify(v) : v)); } return L.join(';'); };
  const good = o => { const g = o.geometry, a = g && g.attributes, P = a && a.position; return o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !o.isBatchedMesh && !NO.has(o) && !o.userData.onSelect && !o.renderOrder && o.layers.mask === 1 && !Object.hasOwn(o, 'onBeforeRender') && P && a.normal && !a.aBox && !P.isInterleavedBufferAttribute && P.array.length >= P.count * 3 && !g.isInstancedBufferGeometry && !Object.keys(g.morphAttributes).length && g.drawRange.start === 0 && g.drawRange.count === Infinity; };
  const look = o => { const m = o.material, c = m.color, e = m.emissive; return { mat: m, geo: o.geometry, v: P0(o), c: [c.r, c.g, c.b, e ? e.r : 0, e ? e.g : 0, e ? e.b : 0, e ? m.emissiveIntensity : 0, m.opacity], map: m.map }; }, P0 = o => Float64Array.from(o.matrixWorld.elements);
  const same = (o, L) => { const m = o.material; if (m !== L.mat || o.geometry !== L.geo || m.map !== L.map || !m.visible) return false; const a = o.matrixWorld.elements, b = L.v; for (let i = 0; i < 16; i++) if (Math.abs(a[i] - b[i]) > 1e-5) return false; const c = m.color, e = m.emissive, q = L.c; return c.r === q[0] && c.g === q[1] && c.b === q[2] && m.opacity === q[7] && (!e || (e.r === q[3] && e.g === q[4] && e.b === q[5] && m.emissiveIntensity === q[6])); };
  /* one matter: its things poured into one shape */
  const pour = list => { list = list.filter(q => shown(q.o) && same(q.o, q.L)); if (list.length < 2) return; const tex = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'alphaMap', 'bumpMap'].some(k => list[0].o.material[k]); if (tex) list = list.filter(q => q.o.geometry.attributes.uv); if (list.length < 2) return;
    let nv = 0, ni = 0; for (const { o } of list) { const g = o.geometry; nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3), uv = tex ? new Float32Array(nv * 2) : null, ix = nv < 65536 ? new Uint16Array(ni) : new Uint32Array(ni), inv = group.matrixWorld.clone().invert(), M = new THREE.Matrix4(), N3 = new THREE.Matrix3(), v = new THREE.Vector3(); let at = 0, ia = 0; const bits = [];
    for (const { o, L } of list) { const g = o.geometry, A = g.attributes, m = o.material, C = m.vertexColors ? A.color : null, n = A.position.count; M.multiplyMatrices(inv, o.matrixWorld); N3.getNormalMatrix(M); const flip = M.determinant() < 0;
      for (let i = 0; i < n; i++) { v.fromBufferAttribute(A.position, i).applyMatrix4(M).toArray(pos, (at + i) * 3); v.fromBufferAttribute(A.normal, i).applyMatrix3(N3).normalize().toArray(nor, (at + i) * 3); const j = (at + i) * 3; col[j] = m.color.r * (C ? C.getX(i) : 1); col[j + 1] = m.color.g * (C ? C.getY(i) : 1); col[j + 2] = m.color.b * (C ? C.getZ(i) : 1); if (uv) { uv[(at + i) * 2] = A.uv.getX(i); uv[(at + i) * 2 + 1] = A.uv.getY(i); } }
      const k = g.index ? g.index.count : n, get = i => at + (g.index ? g.index.getX(i) : i); for (let i = 0; i + 2 < k; i += 3) { ix[ia + i] = get(i); ix[ia + i + 1] = get(flip ? i + 2 : i + 1); ix[ia + i + 2] = get(flip ? i + 1 : i + 2); }
      bits.push({ o, L, from: ia, n: k, was: ix.slice(ia, ia + k), in: true, was0: o.layers }); at += n; ia += k; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); if (uv) g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(new THREE.BufferAttribute(ix, 1));
    const m0 = list[0].o.material, m = m0.clone(); if (Object.hasOwn(m0, 'onBeforeCompile')) m.onBeforeCompile = m0.onBeforeCompile; if (Object.hasOwn(m0, 'customProgramCacheKey')) m.customProgramCacheKey = m0.customProgramCacheKey; m.vertexColors = true; m.color.setRGB(1, 1, 1);
    const mesh = new THREE.Mesh(g, m); mesh.name = 'together'; mesh.matrixAutoUpdate = false; mesh.raycast = () => {}; root.add(mesh); for (const b of bits) { b.ix = g.index; b.o.layers = HID; let q = b.o; b.up = []; for (; q && q !== group; q = q.parent) { let e = seen.get(q); if (!e) { seen.set(q, e = { q, p: q.parent, ok: true }); nodes.push(e); } b.up.push(e); } live.push(b); } };
  const seen = new Map();
  const put = (b, yes) => { if (b.in === yes) return; b.in = yes; const a = b.ix.array; if (yes) a.set(b.was, b.from); else a.fill(0, b.from, b.from + b.n); b.ix.addUpdateRange(b.from, b.n); b.ix.needsUpdate = true; };
  const tick = () => { if (!group.visible || !group.parent) return; const now = performance.now();
    if (!all) { if (!t0) { t0 = now; return; } if (now - t0 < 400) return; all = []; G0 = P0(group); group.traverse(o => { if (good(o) && shown(o) && kind(o.material)) all.push({ o, L: look(o) }); }); t0 = now; return; }
    if (!jobs) { all = all.filter(q => same(q.o, q.L)); if (now - t0 < WATCH) return; const K = new Map(); for (const q of all) { const k = kind(q.o.material); if (k) (K.get(k) || K.set(k, []).get(k)).push(q); } jobs = [...K.values()].filter(l => l.length > 1); root.updateMatrixWorld(true); return; }
    if (jobs.length) { for (let k = 2; k-- && jobs.length;) pour(jobs.pop()); if (!jobs.length) all = []; }
    for (const e of nodes) e.ok = e.q.visible && e.q.parent === e.p;
    for (let i = live.length - 1; i >= 0; i--) { const b = live[i]; let ok = true; for (const e of b.up) if (!e.ok) { ok = false; break; }
      if (ok && !same(b.o, b.L)) { put(b, false); b.o.layers = b.was0; live.splice(i, 1); continue; } put(b, ok); } };
  return { tick, get size() { return live.length; }, get left() { return jobs ? jobs.length : -1; }, root,
    /* for a test: everything drawn by itself again, or together */
    show(v) { on = v; root.visible = v; for (const b of live) b.o.layers = v ? HID : b.was0; } };
}
