/* ---------------------------------------------------------------------------
   FIELD LIFE (Dec 2026) — round hay bales lying in a mown field (K.hayAt), and
   out past the edge of the map, small herds of deer grazing in the outland
   meadows, heads down, now and then one looking up. All instanced: a bale is
   one shape, a deer is one small merged shape; nothing to load.
   --------------------------------------------------------------------------- */
import { PHONE, OLD } from './lean.js';
const P = Math.PI;
export function fieldLife(K) {
  const { THREE, group, low, C, ticks } = K, lite = low || PHONE || OLD, RY = C.RY; let s = 777; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  /* the bales: rolled straw, the spiral showing on the flat faces */
  const H = K.hayAt; if (H && K.heightAt) { const c = document.createElement('canvas'); c.width = 128; c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#c8a860'; g.fillRect(0, 0, 128, 64); for (let i = 0; i < 900; i++) { g.strokeStyle = `rgba(${120 + rnd() * 90 | 0},${100 + rnd() * 70 | 0},${50 + rnd() * 30 | 0},.6)`; const x = rnd() * 128, y = rnd() * 64; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 6 + rnd() * 10, y + (rnd() - .5) * 3); g.stroke(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping;
    const n = lite ? 10 : 22, im = new THREE.InstancedMesh(new THREE.CylinderGeometry(.75, .75, 1.2, 20, 1), new THREE.MeshStandardMaterial({ map: t, roughness: 1 }), n);
    for (let i = 0; i < n; i++) { const a = rnd() * P * 2, d = Math.sqrt(rnd()) * H.r, x = H.x + Math.cos(a) * d, z = H.z + Math.sin(a) * d; M4.compose(V.set(x, RY + K.heightAt(x, z) + .7, z), Q.setFromEuler(new THREE.Euler(0, rnd() * P, P / 2)), S.set(1, 1, 1)); im.setMatrixAt(i, M4); } im.raycast = () => {}; group.add(im); }
  /* the deer out in the far meadows */
  const O = K.outland, W = K.land; if (O && O.H && W) { const parts = [new THREE.CapsuleGeometry(.32, .9, 3, 8).rotateZ(P / 2).translate(0, 1.05, 0), new THREE.CapsuleGeometry(.12, .5, 2, 6).rotateZ(-.9).translate(.75, 1.4, 0), new THREE.CapsuleGeometry(.11, .22, 2, 6).rotateZ(P / 2 - .4).translate(1.05, 1.62, 0)]; for (const [x, z] of [[.45, .14], [.45, -.14], [-.45, .14], [-.45, -.14]]) parts.push(new THREE.CylinderGeometry(.05, .04, .9, 5).translate(x, .45, z));
    const pos = [], nor = []; for (const q of parts) { const g = q.toNonIndexed(); pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); } const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); dg.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    const N = lite ? 24 : 70, deer = new THREE.InstancedMesh(dg, new THREE.MeshLambertMaterial({ color: '#8a5a34' }), N), at = []; const out = (x, z) => Math.hypot(Math.max(0, W.X0 - x, x - W.X1), Math.max(0, W.Z0 - z, z - W.Z1));
    for (let i = 0, k = 0; i < 4000 && k < N; i++) { const a = rnd() * P * 2, r = 1800 + rnd() * 1500, x = Math.cos(a) * r, z = Math.sin(a) * r, d = out(x, z); if (d < 40 || d > 900) continue; const h = O.H(x, z); if (h < .5 || h > 60) continue; const n = Math.min(N - k, 3 + Math.floor(rnd() * 5)); for (let j = 0; j < n; j++) { const px = x + (rnd() - .5) * 30, pz = z + (rnd() - .5) * 30, ph = O.H(px, pz); if (ph < .5) continue; at.push({ x: px, z: pz, y: RY - 2.5 + ph, yaw: rnd() * P * 2, t: rnd() * 10 }); k++; } }
    deer.count = at.length; const put = (o, look) => { M4.compose(V.set(o.x, o.y, o.z), Q.setFromAxisAngle(UP, o.yaw), S.set(1, 1, 1)); if (!look) M4.multiply(new THREE.Matrix4().makeRotationZ(-.35).setPosition(.2, -.05, 0)); };
    at.forEach((o, i) => { put(o, false); deer.setMatrixAt(i, M4); }); deer.raycast = () => {}; deer.frustumCulled = false; group.add(deer);
    /* every few seconds one of them lifts its head, then grazes again */
    let next = 0; ticks.push(t => { if (t < next || !at.length) return; next = t + 2.5; for (let k = 0; k < 3; k++) { const i = Math.floor(rnd() * at.length), o = at[i]; o.up = !o.up; put(o, o.up); deer.setMatrixAt(i, M4); } deer.instanceMatrix.needsUpdate = true; }); }
  return {};
}
