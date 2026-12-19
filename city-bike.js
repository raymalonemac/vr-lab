import { ghost } from './ghost.js';
import { block } from './soft.js';
/* ---------------------------------------------------------------------------
   DOWNTOWN — the bikes on the stands.

   Aim at a bike stand and press: a bike is yours. It rides the way the pink
   car drives (left stick or W S to pedal and brake, right stick or A D to
   steer), only slower, and with the same manners: it slows by itself for
   people, it only nudges what it touches, houses are solid. The red button on
   the handlebar lets you off whenever you like; the bike waits where you left
   it, and is put away once you have walked well off.
   --------------------------------------------------------------------------- */
export function cityBike(K) {
  const { THREE, group, camera, ticks, keys, click, solids, C } = K, RY = C.RY, racks = (K.parts && K.parts.props && K.parts.props.racks) || []; if (!racks.length) return {};
  const xr = () => !!(K.renderer && K.renderer.xr && K.renderer.xr.isPresenting);
  const hAt = (x, z) => (K.townRect && x > K.townRect.x0 && x < K.townRect.x1 && z > K.townRect.z0 && z < K.townRect.z1) || !K.heightAt ? 0 : K.heightAt(x, z) + .02, inTown = (x, z) => !K.townRect || (x > K.townRect.x0 && x < K.townRect.x1 && z > K.townRect.z0 && z < K.townRect.z1);
  /* ---- the bike: forward is -z ---- */
  const bike = new THREE.Group(), lean = new THREE.Group(); bike.add(lean); bike.visible = false; group.add(bike);
  const M = c => new THREE.MeshStandardMaterial({ color: c, roughness: .4, metalness: .5 }), red = M('#d8201c'), dark = M('#141416'), steel = M('#c8cdd2');
  const bar = (m, x0, y0, z0, x1, y1, z1, r = .022) => { const a = new THREE.Vector3(x0, y0, z0), b = new THREE.Vector3(x1, y1, z1), g = new THREE.Mesh(new THREE.CylinderGeometry(r, r, a.distanceTo(b), 8), m); g.position.copy(a).add(b).multiplyScalar(.5); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); lean.add(g); return g; };
  const wheels = [-.56, .56].map(z => { const w = new THREE.Group(); w.position.set(0, .35, z); const t = new THREE.Mesh(new THREE.TorusGeometry(.33, .028, 8, 28), dark); t.rotation.y = Math.PI / 2; w.add(t); for (let i = 0; i < 8; i++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(.005, .005, .64, 4), steel); s.rotation.x = i * Math.PI / 8; w.add(s); } lean.add(w); return w; });
  bar(red, 0, .35, .56, 0, .84, .22); bar(red, 0, .84, .22, 0, .92, -.4, .026); bar(red, 0, .35, .56, 0, .38, .02); bar(red, 0, .38, .02, 0, .84, .22); bar(red, 0, .38, .02, 0, .9, -.42, .026); bar(steel, 0, .35, -.56, 0, 1.06, -.4, .02); const tube = (m, pts, r, n = 28) => { const g = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), n, r, 10), m); lean.add(g); return g; }, ball = (m, r, x, y, z, sx = 1, sy = 1, sz = 1) => { const g = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), m); g.position.set(x, y, z); g.scale.set(sx, sy, sz); lean.add(g); return g; };
  tube(steel, [[-.3, 1.1, -.2], [-.28, 1.13, -.32], [-.14, 1.11, -.42], [0, 1.06, -.42], [.14, 1.11, -.42], [.28, 1.13, -.32], [.3, 1.1, -.2]], .014); for (const q of [-1, 1]) { tube(dark, [[q * .302, 1.098, -.19], [q * .29, 1.126, -.3]], .021, 6); tube(steel, [[q * .25, 1.1, -.35], [q * .29, 1.075, -.27], [q * .31, 1.06, -.2]], .006, 10); }
  ball(steel, .032, -.17, 1.15, -.41, 1, .7, 1); { const lamp = ball(new THREE.MeshBasicMaterial({ color: '#fff6d8', toneMapped: false }), .04, 0, 1.0, -.5); lamp.scale.z = .6; ball(dark, .05, 0, 1.0, -.47); }
  /* your own hands on the grips, while you ride */
  const hands = new THREE.Group(); hands.visible = false; lean.add(hands); { const glove = M('#2a5a8a'), coat = new THREE.MeshStandardMaterial({ color: '#c8452a', roughness: .9 }); glove.metalness = 0; glove.roughness = .8; for (const q of [-1, 1]) { const add = (m, g, x, y, z) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); hands.add(o); return o; }; add(glove, new THREE.SphereGeometry(.046, 18, 12), q * .297, 1.128, -.24).scale.set(.85, .7, 1.25); for (let i = 0; i < 4; i++) { const f = add(glove, new THREE.CapsuleGeometry(.0125, .035, 5, 8), q * (.3 - i * .002), 1.112, -.285 + i * .024); f.rotation.z = q * .5; } const th = add(glove, new THREE.CapsuleGeometry(.013, .04, 5, 8), q * .262, 1.118, -.235); th.rotation.x = 1.3;
      const arm = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(q * .3, 1.128, -.185), new THREE.Vector3(q * .33, 1.11, 0), new THREE.Vector3(q * .37, 1.08, .3), new THREE.Vector3(q * .36, 1.16, .7), new THREE.Vector3(q * .3, 1.28, 1.1)]), 24, .036, 12), coat); hands.add(arm); } }
  { const sd = new THREE.Mesh(block(THREE, .17, .06, .28), dark); sd.position.set(0, .93, .24); lean.add(sd); const bk = new THREE.Mesh(block(THREE, .3, .2, .22), M('#8a5a2a')); bk.position.set(0, .96, -.62); lean.add(bk); const cr = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .02, 14), steel); cr.rotation.z = Math.PI / 2; cr.position.set(.05, .38, .02); lean.add(cr); }
  const off = new THREE.Mesh(new THREE.CylinderGeometry(.045, .05, .04, 16), new THREE.MeshBasicMaterial({ color: '#ff2a2a', toneMapped: false })); off.position.set(0, 1.13, -.4); off.name = 'bike-off'; lean.add(off); keys.push(off);
  const grab = new THREE.Mesh(block(THREE, .9, 1.3, 1.9), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); grab.position.y = .7; grab.name = 'bike-rest'; bike.add(grab); keys.push(grab);
  const E = new THREE.Euler(), Q = new THREE.Quaternion();
  /* ---- a way in at every stand ---- */
  const B = { k: .42, on: false, rest: false, x: 0, z: 0, yaw: 0, v: 0, steer: 0, roll: 0, spin: 0, hx: 0, hz: 0, headY: 1.5, quit: false };
  const pose = () => { bike.position.set(B.x, RY + hAt(B.x, B.z), B.z); bike.rotation.y = B.yaw; lean.rotation.z = B.roll; for (const w of wheels) w.rotation.x = B.spin; };
  /* on a screen the eye sits further back: looking straight ahead, you have the handlebar, the basket and your hands in the picture */
  const place = rig => { const c = Math.cos(B.yaw), s = Math.sin(B.yaw), flat = !xr(), back = flat ? .78 : .34, eye = flat ? 1.52 : 1.6, sx = B.x + back * s, sz = B.z + back * c; hands.visible = flat && B.on;
    const ry = rig.rotation.y, cr = Math.cos(ry), sr = Math.sin(ry); rig.position.set(sx - (B.hx * cr + B.hz * sr), RY + hAt(B.x, B.z) + eye - B.headY, sz - (-B.hx * sr + B.hz * cr)); pose(); };
  const V = new THREE.Vector3();
  const board = (x, z, yaw) => { if (B.on || (K.flightOn && K.flightOn())) return; click(); const rig = camera.parent, e = E.setFromQuaternion(camera.getWorldQuaternion(Q), 'YXZ'); Object.assign(B, { on: true, rest: false, x, z, yaw, v: 0, steer: 0, roll: 0, quit: false }); bike.visible = true;
    { const y = rig.rotation.y + yaw - e.y; if (!xr() && K.setYaw) K.setYaw(y); rig.rotation.y = y; }   /* your eyes, wherever the phone or the headset is turned, look down the road */
    ghost(THREE, bike, true); B.hx = camera.position.x; B.hz = camera.position.z; B.headY = camera.position.y || 1.5; place(rig);
    if (K.speak) K.speak('En selle ! Le vélo ralentit tout seul devant les gens. Pour descendre, vise le bouton rouge du guidon et appuie, quand tu veux.'); };
  for (const r of racks) { const h = new THREE.Mesh(block(THREE, 3.2, 1.3, 1.9), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); h.position.set(r.x, RY + .7, r.z); h.name = 'bike-stand'; group.add(h); keys.push(h);
    h.userData = { hover: 0, label: 'Prendre un vélo', onSelect: () => board(r.x, r.z + r.side * 1.5, r.x < 0 === r.side > 0 ? -Math.PI / 2 : -Math.PI / 2) }; }
  off.userData = { hover: 0, label: 'Descendre du vélo', onSelect: () => { if (B.on) { click(); B.quit = true; } } };
  grab.userData = { hover: 0, label: 'Remonter sur le vélo', onSelect: () => { if (!B.on && B.rest) board(B.x, B.z, B.yaw); } };
  const leave = () => { ghost(THREE, bike, false); B.on = false; hands.visible = false; B.rest = true; B.v = 0; B.roll = 0; camera.parent.position.y = 0; pose(); const c = Math.cos(B.yaw), s = Math.sin(B.yaw); return { ok: false, x: B.x + .9 * c, z: B.z - .9 * s }; };
  const drive = (inp, dt) => { if (!B.on) return null; dt = Math.min(dt, .1); const rig = camera.parent; if (B.quit) { B.quit = false; return leave(); }
    const wide = v => (Math.abs(v) < .32 ? 0 : Math.sign(v) * (Math.abs(v) - .32) / .68), sIn = wide(inp.s || 0) + wide(inp.turn || 0), thr = inp.f || 0, st = Math.max(-1, Math.min(1, sIn)), vmax = inTown(B.x, B.z) || (K.nearRoad && K.nearRoad(B.x, B.z, 6)) ? 8 : 5;
    if (thr > .05) B.v += (B.v < 0 ? 8 : 3.6) * thr * dt; else if (thr < -.05) B.v += (B.v > 0 ? 9 : 1.5) * thr * dt; else B.v -= Math.sign(B.v) * Math.min(Math.abs(B.v), 1.2 * dt); if (B.v > vmax) B.v = Math.max(vmax, B.v - 6 * dt); if (B.v < -1.5) B.v = -1.5;
    B.steer += (st - B.steer) * (1 - Math.exp(-dt / (st ? .16 : .07))); if (!st && Math.abs(B.steer) < .02) B.steer = 0; const dpsi = -Math.tan(B.steer * (.6 / (1 + Math.abs(B.v) * .12))) * B.v / 1.1 * dt; B.yaw += dpsi; if (xr()) rig.rotation.y += dpsi; else if (K.setYaw) { /* under way, a glance aside comes back to the road by itself */
      const e = E.setFromQuaternion(camera.getWorldQuaternion(Q), 'YXZ'), off = Math.atan2(Math.sin(B.yaw - dpsi - e.y), Math.cos(B.yaw - dpsi - e.y)), y = rig.rotation.y + dpsi + off * Math.min(1, dt * 1.8 * Math.min(1, Math.abs(B.v) / 1.5)); K.setYaw(y); rig.rotation.y = y; }
    let nx = B.x - Math.sin(B.yaw) * B.v * dt, nz = B.z - Math.cos(B.yaw) * B.v * dt;
    for (const b of solids) { const x0 = b[0] - .5, x1 = b[1] + .5, z0 = b[2] - .5, z1 = b[3] + .5; if (nx <= x0 || nx >= x1 || nz <= z0 || nz >= z1) continue; const a = nx - x0, c = x1 - nx, d = nz - z0, e = z1 - nz, m = Math.min(a, c, d, e); if (m === a) nx = x0; else if (m === c) nx = x1; else if (m === d) nz = z0; else nz = z1; B.v = -Math.sign(B.v) * Math.min(.8, Math.abs(B.v) * .2); }
    if (K.rideSoft) { const o = K.rideSoft(B, nx, nz, dt); nx = o[0]; nz = o[1]; }
    if (K.lakeAt && K.lakeAt(nx, nz)) { nx = B.x; nz = B.z; B.v = -B.v * .2; } if (K.country) { nx = Math.max(K.country.x0 + 8, Math.min(K.country.x1 - 8, nx)); nz = Math.max(K.country.z0 + 8, Math.min(K.country.z1 - 8, nz)); }
    B.spin -= Math.hypot(nx - B.x, nz - B.z) * Math.sign(B.v) / .35; B.x = nx; B.z = nz; B.roll += (-B.steer * Math.min(.22, Math.abs(B.v) * .035) - B.roll) * (1 - Math.exp(-dt / .2)); place(rig); return null; };
  ticks.push(() => { if (B.rest && !B.on) { camera.getWorldPosition(V); if (Math.hypot(V.x - B.x, V.z - B.z) > 45) { B.rest = false; bike.visible = false; } } });
  const come = (x, z, yaw) => { if (B.on) return; Object.assign(B, { x, z, yaw, v: 0, steer: 0, roll: 0, rest: true }); bike.visible = true; hands.visible = false; pose(); };
  return { model: () => { ghost(THREE, bike, false); const b = bike.clone(true); if (B.on) ghost(THREE, bike, true); b.position.set(0, 0, 0); b.rotation.set(0, 0, 0); b.visible = true; const dead = []; b.traverse(o => { if (o.name === 'bike-rest' || o.name === 'bike-off') dead.push(o); }); dead.forEach(o => o.removeFromParent()); return b; }, come, ride: { get on() { return B.on; }, drive, noLift: true, hud: 'Le vélo · manette gauche : pédaler, freiner · manette droite : tourner · W A S D ou le pavé · bouton rouge du guidon : descendre', get state() { return B; } }, reset() { if (B.on) leave(); B.rest = false; bike.visible = false; } };
}
