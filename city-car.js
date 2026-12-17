/* ---------------------------------------------------------------------------
   DOWNTOWN — the pink car.

   Parked on the avenue near where you arrive, its driver's door open. Aim at
   it and press: you are at the wheel. Left stick (or W A S D, or the thumb
   pad) drives it; it goes anywhere there is ground: the streets, the roads
   out of town, the country (slower off the road; not into the lakes, not
   through the houses). The screen in the dash shows your speed, tunes the
   radio (real stations) and lets you out. Left alone far away, it finds its
   way back to its parking place.
   --------------------------------------------------------------------------- */
const SANS = '"Avenir Next", "Helvetica Neue", Arial, sans-serif', MONO = '"Courier New", monospace';
const STATIONS = [['Rock classique', 'https://listen.181fm.com/181-eagle_128k.mp3'], ['Groove tranquille', 'https://ice2.somafm.com/groovesalad-128-mp3'], ['Noël lounge', 'https://ice2.somafm.com/christmas-128-mp3'], ['Années 70', 'https://ice2.somafm.com/seventies-128-mp3'], ['Radio Paradise', 'https://stream.radioparadise.com/mp3-128'], ['Indie pop', 'https://ice2.somafm.com/indiepop-128-mp3'], ['Jazz secret', 'https://ice2.somafm.com/secretagent-128-mp3']];

export function cityCar(K) {
  const { THREE, group, camera, low, keys, ticks, click, ENV, MATS, solids, C } = K, { RY, RW } = C;
  /* a free place at the south curb, a little east of the crosswalk */
  let hx = (K.crossX ?? -5.5) + 11; const parked = (K.traffic && K.traffic.parked) || []; for (let x = hx; x < hx + 40; x += 1) if (!parked.some(p => p.z > 0 && Math.abs(p.x - x) < 5.6)) { hx = x; break; }
  const HOME = { x: hx, z: 5.45, yaw: -Math.PI / 2 };
  /* ---- the car ---- */
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S1 = new THREE.Vector3(1, 1, 1);
  const build = fn => { const P = [], Nn = [], Cc = [], col = new THREE.Color(); const add = (g, c, x, y, z, rx = 0, ry = 0, rz = 0) => { g = g.index ? g.toNonIndexed() : g; g.applyMatrix4(M.compose(V.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S1)); col.set(c); const p = g.attributes.position.array, n = g.attributes.normal.array; for (let i = 0; i < p.length; i += 3) { P.push(p[i], p[i + 1], p[i + 2]); Nn.push(n[i], n[i + 1], n[i + 2]); Cc.push(col.r, col.g, col.b); } };
    fn((c, w, h, d, x, y, z, rx, ry, rz) => add(new THREE.BoxGeometry(w, h, d), c, x, y, z, rx, ry, rz), add); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(Cc, 3)); return g; };
  const PINK = '#ff5fb0', PINK2 = '#ff8cc8', CREAM = '#fff1e0', paint = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .3, metalness: .35, envMap: ENV, envMapIntensity: 1 });
  const car = new THREE.Group(), tilt = new THREE.Group(); car.add(tilt); group.add(car);
  tilt.add(new THREE.Mesh(build((box, add) => {   /* forward is -z; the driver sits on the left (-x) */
    box(PINK, 1.84, .5, 4.3, 0, .62, 0); box(PINK2, 1.8, .14, 1.5, 0, .93, -1.36, .05); box(PINK2, 1.8, .14, 1.0, 0, .93, 1.62, -.04); box(PINK, 1.86, .2, .3, 0, .5, -2.2); box(PINK, 1.86, .2, .3, 0, .5, 2.2);
    box(CREAM, 1.7, .08, 1.9, 0, .42, .1); box(PINK, .1, .5, 1.9, .88, 1.02, .15); box(PINK, 1.84, .45, .1, 0, 1.05, 1.12); box(PINK, 1.6, .3, .34, 0, 1.0, -.62, .25);   /* floor, right door, rear wall, dash */
    for (const sx of [-.42, .42]) { box(CREAM, .6, .14, .56, sx, .58, .3); box(CREAM, .6, .7, .14, sx, .95, .62, -.14); box(PINK2, .4, .2, .1, sx, 1.36, .66, -.14); } box(CREAM, 1.5, .14, .5, 0, .58, .86); box(CREAM, 1.5, .5, .12, 0, .9, 1.04);
    for (const sx of [-.8, .8]) { box('#c9ced6', .05, .56, .05, sx, 1.4, -.72, -.35); } box('#c9ced6', 1.66, .05, .05, 0, 1.66, -.82);   /* the windscreen's frame */
    box('#c9ced6', 1.9, .12, .12, 0, .42, -2.28); box('#c9ced6', 1.9, .12, .12, 0, .42, 2.28); for (const sx of [-.66, .66]) { box('#fff6d0', .3, .16, .06, sx, .72, -2.17); box('#ff2a2a', .3, .12, .06, sx, .74, 2.17); } box('#f4f1e8', .5, .14, .03, 0, .5, 2.36);
    for (const [sx, sz] of [[-.92, -1.4], [.92, -1.4], [-.92, 1.4], [.92, 1.4]]) { add(new THREE.CylinderGeometry(.36, .36, .24, 16), '#1a1a1c', sx, .36, sz, 0, 0, Math.PI / 2); add(new THREE.CylinderGeometry(.2, .2, .26, 12), '#f4f1e8', sx, .36, sz, 0, 0, Math.PI / 2); box(PINK, .12, .14, .96, sx, .8, sz); }
    add(new THREE.TorusGeometry(.17, .022, 6, 18), '#2a2a2e', -.42, .98, -.36, -.5); box('#2a2a2e', .04, .04, .3, -.42, .93, -.48, -.5); box('#1c1c20', .1, .26, .1, 0, .7, -.1);   /* wheel, column, shifter */
  }), paint));
  const glass = new THREE.Mesh(new THREE.BoxGeometry(1.58, .52, .03), MATS.glass); glass.position.set(0, 1.4, -.74); glass.rotation.x = -.35; glass.renderOrder = 5; tilt.add(glass);
  const hinge = new THREE.Group(); hinge.position.set(-.9, 0, -.78); tilt.add(hinge); hinge.add(new THREE.Mesh(build(box => { box(PINK, .1, .5, 1.9, 0, 1.02, .95); box(CREAM, .04, .4, 1.6, .06, 1.0, .95); box('#c9ced6', .04, .05, .16, -.06, 1.12, 1.5); }), paint));
  /* the screen in the dash */
  const CW = 512, CH = 256, cv = document.createElement('canvas'); cv.width = CW; cv.height = CH; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(.5, .25), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })); screen.position.set(.2, 1.26, -.56); screen.rotation.x = -.2; screen.name = 'car-dash'; tilt.add(screen);
  const hit = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.5, 4.5), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); hit.position.y = .9; hit.name = 'pink-car'; car.add(hit); keys.push(hit);
  /* ---- state ---- */
  const D = { on: false, x: HOME.x, z: HOME.z, yaw: HOME.yaw, v: 0, hx: 0, hz: 0, headY: 1.2, door: 1, pitch: 0, roll: 0, st: 0, radio: false, away: 0, steer: 0 }, xr = () => !!(K.renderer && K.renderer.xr && K.renderer.xr.isPresenting);
  const hAt = (x, z) => (K.townRect && x > K.townRect.x0 && x < K.townRect.x1 && z > K.townRect.z0 && z < K.townRect.z1) || !K.heightAt ? 0 : K.heightAt(x, z) + .02, inTown = (x, z) => !K.townRect || (x > K.townRect.x0 && x < K.townRect.x1 && z > K.townRect.z0 && z < K.townRect.z1);
  const pose = () => { car.position.set(D.x, RY + hAt(D.x, D.z), D.z); car.rotation.y = D.yaw; tilt.rotation.set(D.pitch, 0, D.roll); hinge.rotation.y = -D.door * 1.15; };
  pose();
  /* ---- the radio: real stations ---- */
  let el = null; const tune = () => { if (!D.radio) { if (el) { el.pause(); el.removeAttribute('src'); el.load(); } return; } if (!el) { el = new Audio(); el.preload = 'none'; el.addEventListener('error', () => { if (D.radio && el.src) { D.st = (D.st + 1) % STATIONS.length; tune(); draw(); } }); } el.src = STATIONS[D.st][1]; el.volume = .32; const p = el.play(); if (p && p.catch) p.catch(() => {}); };
  const BT = [['◀', 20, 150, 90, 'prev'], ['▶', 120, 150, 90, 'next'], ['⏻', 220, 150, 90, 'pow'], ['SORTIR', 322, 150, 170, 'out']];
  const draw = () => { const g = cv.getContext('2d'); g.fillStyle = '#12060e'; g.fillRect(0, 0, CW, CH); g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = '#ff9ad0'; g.font = `600 22px ${SANS}`; g.fillText(D.radio ? '♪ ' + STATIONS[D.st][0] : 'Radio éteinte', 22, 34, 300); g.fillStyle = '#fff'; g.font = `700 76px ${MONO}`; g.textAlign = 'right'; g.fillText(String(Math.round(Math.abs(D.v) * 3.6)), 420, 92); g.font = `600 22px ${SANS}`; g.textAlign = 'left'; g.fillText('km/h', 430, 104);
    g.fillStyle = '#7fd4ff'; g.font = `600 20px ${SANS}`; g.fillText(D.on ? (D.v < -.3 ? 'marche arrière' : '') : 'vise la voiture et appuie', 22, 84, 260);
    for (const [t, x, y, w, id] of BT) { g.beginPath(); g.roundRect(x, y, w, 86, 16); g.fillStyle = id === 'out' ? '#b3421c' : id === 'pow' && D.radio ? '#2f8f55' : 'rgba(255,154,208,.2)'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#ff9ad0'; g.stroke(); g.fillStyle = '#fff'; g.font = `800 ${id === 'out' ? 34 : 46}px ${SANS}`; g.textAlign = 'center'; g.fillText(t, x + w / 2, y + 45); } tx.needsUpdate = true; };
  draw();
  /* ---- getting in and out ---- */
  const place = rig => { const c = Math.cos(D.yaw), s = Math.sin(D.yaw), lx = -.42, lz = .3, sx = D.x + lx * c + lz * s, sz = D.z - lx * s + lz * c, ry = rig.rotation.y, cr = Math.cos(ry), sr = Math.sin(ry);
    rig.position.set(sx - (D.hx * cr + D.hz * sr), RY + hAt(D.x, D.z) + 1.24 - D.headY, sz - (-D.hx * sr + D.hz * cr)); pose(); };
  const board = () => { if (D.on || (K.flightOn && K.flightOn())) return; click(); const rig = camera.parent, e = E.setFromQuaternion(camera.getWorldQuaternion(Q), 'YXZ'); D.on = true; D.v = 0; D.door = 0; D.away = 0;
    if (xr()) rig.rotation.y += D.yaw - e.y; else if (K.setYaw) { K.setYaw(D.yaw); rig.rotation.y = D.yaw; }
    D.hx = camera.position.x; D.hz = camera.position.z; D.headY = camera.position.y || 1.2; place(rig); draw(); };
  const leave = () => { D.on = false; D.v = 0; D.door = 1; D.radio = false; tune(); const rig = camera.parent; rig.position.y = 0; pose(); draw(); const c = Math.cos(D.yaw), s = Math.sin(D.yaw); return { ok: false, x: D.x - 1.9 * c + .2 * s, z: D.z + 1.9 * s + .2 * c }; };
  let lastRay = null, wantOut = false;
  hit.userData = { hover: 0, label: 'Monter · la voiture rose', onSelect: () => { if (!D.on) board(); } };
  screen.userData = { hover: 0, label: 'Radio', onSelect: () => { const h = lastRay && lastRay.intersectObject(screen, false)[0]; if (!h || !h.uv) return; const x = h.uv.x * CW, y = (1 - h.uv.y) * CH, b = BT.find(b => x >= b[1] && x <= b[1] + b[3] && y >= b[2] && y <= b[2] + 86); if (!b) return; click();
    if (b[4] === 'out') { if (D.on) wantOut = true; } else if (b[4] === 'pow') { D.radio = !D.radio; tune(); } else { D.st = (D.st + (b[4] === 'next' ? 1 : STATIONS.length - 1)) % STATIONS.length; D.radio = true; tune(); } draw(); } }; keys.push(screen);
  /* ---- driving ---- */
  const drive = (inp, dt) => { if (!D.on) return null; dt = Math.min(dt, .1); const rig = camera.parent;
    if (wantOut) { wantOut = false; return leave(); }
    const thr = inp.f || 0, st = Math.max(-1, Math.min(1, (inp.s || 0) + (inp.turn || 0))), road = inTown(D.x, D.z) || (K.nearRoad && K.nearRoad(D.x, D.z, 6)), vmax = road ? 27 : 11;
    if (thr > .05) D.v += (D.v < 0 ? 12 : 5.5) * thr * dt; else if (thr < -.05) D.v += (D.v > 0 ? 13 : 3.5) * thr * dt; else D.v -= Math.sign(D.v) * Math.min(Math.abs(D.v), 1.6 * dt);
    if (D.v > vmax) D.v = Math.max(vmax, D.v - 9 * dt); if (D.v < -6) D.v = -6;
    D.steer += (st - D.steer) * (1 - Math.exp(-dt / .12)); const ang = D.steer * (.55 / (1 + Math.abs(D.v) * .09)), dpsi = -Math.tan(ang) * D.v / 2.8 * dt; D.yaw += dpsi;
    if (xr()) rig.rotation.y += dpsi; else if (K.setYaw) { const y = rig.rotation.y + dpsi; K.setYaw(y); rig.rotation.y = y; }
    let nx = D.x - Math.sin(D.yaw) * D.v * dt, nz = D.z - Math.cos(D.yaw) * D.v * dt;
    for (const b of solids) { const x0 = b[0] - 1.3, x1 = b[1] + 1.3, z0 = b[2] - 1.3, z1 = b[3] + 1.3; if (nx <= x0 || nx >= x1 || nz <= z0 || nz >= z1) continue; const a = nx - x0, c = x1 - nx, d = nz - z0, e = z1 - nz, m = Math.min(a, c, d, e); if (m === a) nx = x0; else if (m === c) nx = x1; else if (m === d) nz = z0; else nz = z1; D.v *= .5; }
    if (K.lakeAt && K.lakeAt(nx, nz)) { nx = D.x; nz = D.z; D.v = -D.v * .2; }
    if (K.country) { nx = Math.max(K.country.x0 + 8, Math.min(K.country.x1 - 8, nx)); nz = Math.max(K.country.z0 + 8, Math.min(K.country.z1 - 8, nz)); }
    D.x = nx; D.z = nz; const s = Math.sin(D.yaw), c = Math.cos(D.yaw), hf = hAt(D.x - s * 1.4, D.z - c * 1.4), hb = hAt(D.x + s * 1.4, D.z + c * 1.4), hl = hAt(D.x - c * .9, D.z + s * .9), hr = hAt(D.x + c * .9, D.z - s * .9), k = 1 - Math.exp(-dt / .15);
    D.pitch += (Math.atan2(hf - hb, 2.8) - D.pitch) * k; D.roll += (Math.atan2(hr - hl, 1.8) - D.steer * Math.min(.06, Math.abs(D.v) * .004) - D.roll) * k;
    place(rig); return null; };
  let acc = 0;
  ticks.push((t, dt, hovered, ray) => { lastRay = ray; if (D.on) { if ((acc += dt) > .2) { acc = 0; draw(); } return; }
    /* left far from anyone for a while, it goes home */
    if (D.x !== HOME.x || D.z !== HOME.z) { camera.getWorldPosition(V); if (Math.hypot(V.x - D.x, V.z - D.z) > 80) { if ((D.away += dt) > 25) { D.x = HOME.x; D.z = HOME.z; D.yaw = HOME.yaw; D.pitch = D.roll = 0; D.away = 0; pose(); } } else D.away = 0; } });
  return { ride: { get on() { return D.on; }, drive, noLift: true, hud: 'La voiture rose · manette gauche, W A S D ou le pavé pour rouler · l’écran du tableau de bord : radio et SORTIR', get state() { return D; } },
    reset() { if (D.on) leave(); D.x = HOME.x; D.z = HOME.z; D.yaw = HOME.yaw; D.pitch = D.roll = 0; pose(); }, board, home: HOME };
}
