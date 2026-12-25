import { block } from './soft.js';
/* ---------------------------------------------------------------------------
   DOWNTOWN — LA CHENILLE, the little coaster beside the big one.

   For anyone the big one is too much for: a green caterpillar that trundles
   twice round a small oval, over three gentle bumps no higher than a house
   door is tall twice over, at the pace of a bicycle. No drops, no tilting to
   speak of, nothing upside down. Aim at its green button and press; the red
   button in front of you stops it at once.
   --------------------------------------------------------------------------- */
const SANS = '"Avenir Next", "Helvetica Neue", Arial, sans-serif', BLACK = '"Arial Black", Impact, "Helvetica Neue", Arial, sans-serif';
import { rideOut } from './ride-out.js';
import { rideGroup, rideBoard } from './ride-group.js';
export function cityCoaster2(K) {
  const { THREE, group, camera, tex, put, halo, ticks, keys, click, C } = K, RY0 = C.RY, PADB = K.coasterPad, TR = K.coasterPts || []; let RY = RY0; if (!PADB) return {};
  /* ---- the track: an oval, three soft bumps, flat through the station ---- */
  const N = 420, RX = 21, RZ = 11.5, A0 = Math.PI / 2, ss = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  const local = a => { const d = Math.abs(Math.atan2(Math.sin(a - A0), Math.cos(a - A0))), w = ss(.45, 1.1, d); return [RX * Math.cos(a), 1.0 + (1.5 + 1.3 * Math.sin(3 * a + .4)) * w, RZ * Math.sin(a)]; };
  /* where it fits: near the big one's entrance, clear of its track */
  let CX = PADB.x + 40, CZ = PADB.z + 30, ROT = 0, found = false;
  for (let d = 34; d < 120 && !found; d += 6) for (let k = 0; k < 16 && !found; k++) { const an = k / 16 * Math.PI * 2, cx = PADB.x + Math.cos(an) * d, cz = PADB.z + Math.sin(an) * d; if (K.coasterAt && Math.hypot(cx - K.coasterAt.x, cz - K.coasterAt.z) > K.coasterAt.r - 40) continue;
    for (const rot of [0, Math.PI / 2, Math.PI / 4]) { let ok = true; for (let i = 0; i < 24 && ok; i++) { const a = i / 24 * Math.PI * 2, lx = (RX + 5) * Math.cos(a), lz = (RZ + 5) * Math.sin(a), x = cx + lx * Math.cos(rot) - lz * Math.sin(rot), z = cz + lx * Math.sin(rot) + lz * Math.cos(rot); for (let j = 0; j < TR.length; j++) { const dx = TR[j][0] - x, dz = TR[j][1] - z; if (dx * dx + dz * dz < 144) { ok = false; break; } } }
      if (ok) { CX = cx; CZ = cz; ROT = rot; found = true; break; } } }
  /* Dec 25, 2026: on the ground as it is here, a metre and a half higher than the town's: it was half buried, its button under the ground */
  if (K.heightAt) { const c = Math.cos(ROT), s = Math.sin(ROT); for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2; for (const m of [0, 4]) { const lx = (RX + m) * Math.cos(a), lz = (RZ + m) * Math.sin(a), near = Math.abs(Math.atan2(Math.sin(a - A0), Math.cos(a - A0))) < .5; if (near || !m) RY = Math.max(RY, K.heightAt(CX + lx * c - lz * s, CZ + lx * s + lz * c) - (near ? 0 : .7)); } } }
  const cr = Math.cos(ROT), sr = Math.sin(ROT), W = a => { const p = local(a); return new THREE.Vector3(CX + p[0] * cr - p[2] * sr, RY + p[1], CZ + p[0] * sr + p[2] * cr); };
  const P = [], S = [0]; for (let i = 0; i < N; i++) P.push(W(A0 + i / N * Math.PI * 2)); for (let i = 1; i <= N; i++) S.push(S[i - 1] + P[i % N].distanceTo(P[i - 1])); const L = S[N];
  for (let i = 0; i < N; i += 5) TR.push([P[i].x, P[i].z]);   /* the dinosaurs keep off it too */
  const fr = { p: new THREE.Vector3(), t: new THREE.Vector3(), u: new THREE.Vector3(), x: new THREE.Vector3() }, UP = new THREE.Vector3(0, 1, 0), tmp = new THREE.Vector3();
  const frameAt = s => { s = ((s % L) + L) % L; let i = Math.min(N - 1, Math.floor(s / L * N)); while (i > 0 && S[i] > s) i--; while (i < N - 1 && S[i + 1] < s) i++; const f = (s - S[i]) / (S[i + 1] - S[i]), a = P[i], b = P[(i + 1) % N], c = P[(i + 2) % N], z = P[(i - 1 + N) % N];
    fr.p.lerpVectors(a, b, f); fr.t.subVectors(b, a).lerp(tmp.subVectors(c, b), f).normalize(); const turn = tmp.subVectors(c, b).normalize().sub(new THREE.Vector3().subVectors(a, z).normalize()); fr.x.crossVectors(fr.t, UP).normalize(); const bank = Math.max(-.14, Math.min(.14, turn.dot(fr.x) * 2.2));
    fr.u.copy(UP).addScaledVector(fr.x, bank).addScaledVector(fr.t, -fr.t.y).normalize(); fr.x.crossVectors(fr.t, fr.u).normalize(); fr.u.crossVectors(fr.x, fr.t).normalize(); return fr; };
  /* ---- rails, ties, candy-coloured posts ---- */
  { const railM = new THREE.MeshStandardMaterial({ color: '#ffd23a', roughness: .35, metalness: .6 }); for (const sd of [-.42, .42]) { const pts = []; for (let i = 0; i <= 210; i++) { const f = frameAt(i / 210 * L); pts.push(f.p.clone().addScaledVector(f.x, sd).addScaledVector(f.u, .12)); } const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 420, .05, 6, true), railM); m.frustumCulled = false; group.add(m); }
    const nT = Math.floor(L / .8), ties = new THREE.InstancedMesh(block(THREE, 1.05, .07, .16), new THREE.MeshStandardMaterial({ color: '#8a5a34', roughness: .9 }), nT), M = new THREE.Matrix4(), nz = new THREE.Vector3(); for (let i = 0; i < nT; i++) { const f = frameAt(i * .8); M.makeBasis(f.x, f.u, nz.copy(f.t).negate()).setPosition(f.p.x, f.p.y + .04, f.p.z); ties.setMatrixAt(i, M); } ties.frustumCulled = false; group.add(ties);
    const COL = ['#ff5a5a', '#3aa0ff', '#34d058', '#ff7ad8', '#ff9a2a', '#b98cff']; for (let i = 0, k = 0; i < L; i += 5.5, k++) { const f = frameAt(i), h = f.p.y - RY; if (h > .5) { const gy = K.heightAt ? Math.min(RY, K.heightAt(f.p.x, f.p.z)) : RY; put('cyl', 'plain', .22, f.p.y - gy + .2, .22, f.p.x, (f.p.y + gy - .2) / 2, f.p.z, COL[k % 6]); put('cyl', 'plain', .5, .1, .5, f.p.x, gy + .05, f.p.z, '#e8e2d6'); } } }
  /* ---- the little station: a striped canopy, a fence, the sign, the button ---- */
  const st = frameAt(0), sx = st.p.x, sz = st.p.z, ox = -st.x.x, oz = -st.x.z;   /* o: out of the oval, where you stand */
  const BT = { x: sx + ox * 2.6 + st.t.x * 1.2, z: sz + oz * 2.6 + st.t.z * 1.2 };
  { for (const k of [-3.2, 3.2]) for (const q of [-1.3, 1.3]) put('cyl', 'plain', .14, 3.2, .14, sx + st.t.x * k + st.x.x * q, RY + 1.6, sz + st.t.z * k + st.x.z * q, '#ffffff');
    const yaw = Math.atan2(st.t.x, st.t.z); for (let i = 0; i < 8; i++) put('box', 'plain', 3.4, .12, .9, sx + st.t.x * (-3.15 + i * .9), RY + 3.26, sz + st.t.z * (-3.15 + i * .9), i % 2 ? '#ff5a5a' : '#ffffff', 0, yaw);
    put('box', 'plain', 1.6, .16, 7.4, sx + ox * 1.6, RY + .82, sz + oz * 1.6, '#e8d8b8', 0, yaw);
    const t = tex(768, 400, (g, w, h) => { g.fillStyle = '#eaffea'; g.fillRect(0, 0, w, h); g.lineWidth = 18; g.strokeStyle = '#34d058'; g.strokeRect(9, 9, w - 18, h - 18); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#1f7a3a'; g.font = `900 84px ${BLACK}`; g.fillText('LA CHENILLE', w / 2, 84); g.fillStyle = '#1c1c20'; g.font = `700 40px ${SANS}`; g.fillText('Le petit manège tout doux', w / 2, 170); g.fillText('pour ceux qui ne veulent pas du grand.', w / 2, 222, w - 50); g.fillStyle = '#1f7a3a'; g.font = `800 40px ${SANS}`; g.fillText('Vise le bouton vert et appuie.', w / 2, 300); g.fillStyle = '#b3201c'; g.fillText('Bouton rouge devant toi : on arrête.', w / 2, 352, w - 50); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.2), new THREE.MeshBasicMaterial({ map: t })); m.position.set(BT.x + st.t.x * 2, RY + 1.7, BT.z + st.t.z * 2); m.rotation.y = Math.atan2(ox, oz); group.add(m); { const bk = new THREE.Mesh(m.geometry, new THREE.MeshStandardMaterial({ color: '#eaffea', roughness: .8 })); bk.rotation.y = Math.PI; bk.position.z = -.006; m.add(bk); }   /* a plain back in the sign's own colour: nothing reads backwards from behind */ if (K.dayLift) K.dayLift(m.material); put('box', 'metal', .1, 1.2, .1, m.position.x, RY + .6, m.position.z, '#2a6a3a');
    put('cyl', 'metal', .26, 1.05, .26, BT.x, RY + .52, BT.z, '#2a6a3a'); halo(BT.x, RY + 1.3, BT.z, '#2aff7a', 'm', .6); }
  const btn = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .14, 22), new THREE.MeshBasicMaterial({ color: '#2aff7a', toneMapped: false })); btn.position.set(BT.x, RY + 1.14, BT.z); btn.name = 'coaster2-go'; group.add(btn); keys.push(btn);
  /* ---- the caterpillar: four round green cars, a face on the first ---- */
  const cars = [0, 1, 2, 3].map(i => { const g = new THREE.Group(), M = c => new THREE.MeshStandardMaterial({ color: c, roughness: .5 }), body = new THREE.Mesh(new THREE.SphereGeometry(.72, 18, 12), M(i % 2 ? '#7ddc4a' : '#34b04a')); body.scale.set(1, .62, 1.15); body.position.y = .5; g.add(body);
    const tub = new THREE.Mesh(block(THREE, 1.0, .12, 1.0), M('#1f6a34')); tub.position.y = .78; g.add(tub); const back = new THREE.Mesh(block(THREE, .9, .5, .1), M('#ffd23a')); back.position.set(0, 1.05, .45); g.add(back);
    if (!i) { const head = new THREE.Mesh(new THREE.SphereGeometry(.5, 18, 12), M('#7ddc4a')); head.position.set(0, .62, -1.1); g.add(head); for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.11, 10, 8), M('#ffffff')); e.position.set(s * .2, .78, -1.5); g.add(e); const pu = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 6), M('#111')); pu.position.set(s * .2, .78, -1.6); g.add(pu); const an = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, .5, 6), M('#1f6a34')); an.position.set(s * .2, 1.25, -1.1); an.rotation.z = -s * .3; g.add(an); const tip = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 6), M('#ff5a5a')); tip.position.set(s * .28, 1.5, -1.1); g.add(tip); }
      const sm = new THREE.Mesh(new THREE.TorusGeometry(.16, .025, 6, 14, Math.PI), M('#b3201c')); sm.position.set(0, .55, -1.57); sm.rotation.z = Math.PI; g.add(sm); }
    g.matrixAutoUpdate = false; g.traverse(o => { o.frustumCulled = false; }); group.add(g); return g; });
  /* two to a car, side by side */
  const SEATS = Array.from({ length: 8 }, (_, i) => ({ c: i >> 1, x: i & 1 ? .27 : -.27, y: 1.34, z: .05 }));
  { const km = new THREE.MeshStandardMaterial({ color: '#e01818', roughness: .4 }), kg = new THREE.CylinderGeometry(.055, .065, .06, 14); for (const g of cars) for (const x of [-.27, .27]) { const b = new THREE.Mesh(kg, km); b.position.set(x, .885, -.42); b.rotation.x = .5; b.frustumCulled = false; g.add(b); } }   /* a red button at every seat; mine is the bright one */
  const stopB = new THREE.Mesh(new THREE.CylinderGeometry(.075, .085, .08, 18), new THREE.MeshBasicMaterial({ color: '#ff2a2a', toneMapped: false })); stopB.position.set(0, .9, -.42); stopB.rotation.x = .5; stopB.name = 'coaster2-stop'; cars[0].add(stopB); keys.push(stopB);
  const Mb = new THREE.Matrix4(), nz = new THREE.Vector3(), Qr = new THREE.Quaternion(), Qy = new THREE.Quaternion(), hv = new THREE.Vector3();
  const G = rideGroup(K, { k: 'petit', seats: SEATS, cars, onRun: ago => { Object.assign(R, { s: HOME, t: 0, v: 0 }); for (let a = ago; a > 0; a -= .05) step(.05); }, onIdle: () => { Object.assign(R, { s: HOME, t: 0, v: 0 }); train(HOME); } });
  const train = s => { { const q = SEATS[Math.max(0, G.me)]; if (stopB.parent !== cars[q.c]) cars[q.c].add(stopB); stopB.position.x = q.x; } for (let c = 0; c < 4; c++) { const f = frameAt(s - c * 1.75); Mb.makeBasis(f.x, f.u, nz.copy(f.t).negate()).setPosition(f.p.x + f.u.x * .16, f.p.y + f.u.y * .16, f.p.z + f.u.z * .16); cars[c].matrix.copy(Mb); cars[c].matrixWorldNeedsUpdate = true; } G.place(); };
  const HOME = 1.2;
  /* ---- riding ---- */
  const R = { on: false, s: HOME, t: 0, v: 0, quit: false, h0: new THREE.Vector3() }, xr = () => !!(K.renderer && K.renderer.xr && K.renderer.xr.isPresenting), LAPS = 2;
  const END = L * LAPS + HOME, step = dt => { R.t += dt; if (R.t > 2.5) { const f = frameAt(R.s), want = Math.min(5.2 - (f.p.y - RY - 1) * .55, Math.max(.6, (END - R.s) * .7)); R.v += (Math.max(1.2, want) - R.v) * (1 - Math.exp(-dt / .8)); R.s = Math.min(END, R.s + R.v * dt); } };
  train(HOME); const board2 = rideBoard(K, G, [[BT.x, RY + 2.3, BT.z, Math.atan2(ox, oz), 1.6], [sx + st.t.x * 5.2 - ox * 1.5, RY + 2.6, sz + st.t.z * 5.2 - oz * 1.5, Math.atan2(-st.t.x, -st.t.z), 1.8]]);
  const seat = rig => { const q = SEATS[Math.max(0, G.me)], f = frameAt(R.s - q.c * 1.75), look = xr() ? 0 : rig.rotation.y; Mb.makeBasis(f.x, f.u, nz.copy(f.t).negate()); Qr.setFromRotationMatrix(Mb); if (look) Qr.multiply(Qy.setFromAxisAngle(UP, look)); const ex = f.p.x + f.x.x * q.x + f.u.x * 1.5 + f.t.x * -.05, ey = f.p.y + f.x.y * q.x + f.u.y * 1.5, ez = f.p.z + f.x.z * q.x + f.u.z * 1.5 + f.t.z * -.05; rig.quaternion.copy(Qr); hv.copy(R.h0).applyQuaternion(Qr); rig.position.set(ex - hv.x, ey - hv.y, ez - hv.z); };
  const board = () => { if (R.on || (K.flightOn && K.flightOn())) return; click(); if (G.join() < 0) return; if (K.coach) K.coach('Bienvenue sur la Chenille, le petit manège tout doux. Deux tours tranquilles. Si tu veux descendre, vise le bouton rouge devant toi et appuie.'); const rig = camera.parent; Object.assign(R, { on: true, quit: false }); R.h0.copy(camera.position); if (!xr()) { R.h0.set(0, camera.position.y, 0); if (K.setYaw) K.setYaw(0); rig.rotation.set(0, 0, 0); } train(R.s); seat(rig); OUT.start(() => { if (R.on) { click(); R.quit = true; } }); };
  const OUT = rideOut(K, { on: stopB, at: [0, .09, -.2], tilt: -1.05, w: .34 });   /* in a headset: both triggers, twice */
  const off = rig => { R.on = false; OUT.stop(); rig.quaternion.identity(); const yaw = Math.atan2(-ox, -oz) + Math.PI; rig.rotation.set(0, yaw, 0); if (K.setYaw) K.setYaw(yaw); rig.position.y = 0; R.quit = false; G.leave(); train(R.s); };
  const drive = (inp, dt) => { if (!R.on) return null; dt = Math.min(dt, .1); const rig = camera.parent, end = END; if (G.tick() === 'run') step(dt);
    if (R.quit || R.s >= end - .05) { off(rig); return { ok: false, x: BT.x + ox * 1.5, z: BT.z + oz * 1.5 }; }
    train(R.s); seat(rig); return null; };
  btn.userData = { hover: 0, label: 'Monter · la Chenille (tout doux)', onSelect: board };
  stopB.userData = { hover: 0, label: 'Arrêter la Chenille', onSelect: () => { if (R.on) { click(); R.quit = true; } } };
  ticks.push((t, dt, hovered) => { if (!R.on) { const p = G.tick(); if (p === 'run') step(Math.min(dt, .1)); if (p !== 'idle') train(R.s); } board2(); btn.scale.setScalar(hovered === btn ? 1.25 : 1 + Math.sin(t * 3) * .06); });
  return { group: G, follow: (v, id) => G.follow(v, id), ride: { get on() { return R.on; }, drive, noLift: true, hud: 'La Chenille · tout doux, deux petits tours · bouton rouge devant toi pour arrêter', get state() { return R; } }, reset() { R.quit = false; if (R.on) off(camera.parent); }, at: { x: CX, z: CZ }, L };
}
