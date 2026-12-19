/* ---------------------------------------------------------------------------
   SEE-THROUGH MACHINES — what you drive must not hide what you drive through.
   ghost(THREE, root, on): every part of it turns to the faintest glass, its
   screens and keys excepted; off again, it is solid as before. Only your own
   machine, only while you sit in it: from behind, and to everybody else, it
   is whole.
   --------------------------------------------------------------------------- */
let nothing = null; const none = THREE => nothing ??= new THREE.MeshBasicMaterial({ visible: false });
const twin = new WeakMap(), was = new WeakMap();
/* k = 0: not even glass, it is simply not drawn (an aeroplane's frame in flight) */
export function ghost(THREE, root, on, k = .09) {
  root.traverse(o => { if (!o.isMesh || /dash|radio|view|off|rest|phone|pink-car/.test(o.name || '') || o.userData.onSelect || o.userData.solid) return;
    if (on) { if (was.has(o)) return; const m = o.material; if (!k) { if (!Array.isArray(m) && m.colorWrite === false) return; was.set(o, [m, o.renderOrder]); o.material = none(THREE); return; } if (Array.isArray(m) || m.colorWrite === false || (m.map && m.isMeshBasicMaterial)) return; let g = twin.get(m); if (!g) { g = m.clone(); g.onBeforeCompile = () => {}; g.customProgramCacheKey = () => 'ghost'; g.transparent = true; g.opacity = k; g.depthWrite = false; g.side = THREE.FrontSide; if (g.envMapIntensity !== undefined) g.envMapIntensity *= .3; twin.set(m, g); } was.set(o, [m, o.renderOrder]); o.material = g; o.renderOrder = 4; }
    else if (was.has(o)) { [o.material, o.renderOrder] = was.get(o); was.delete(o); } });
}
