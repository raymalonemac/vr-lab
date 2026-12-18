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
const STATIONS = [['Rock classique', 'https://listen.181fm.com/181-eagle_128k.mp3'], ['Groove tranquille', 'https://listen.181fm.com/181-chilled_128k.mp3'], ['Noël lounge', 'https://listen.181fm.com/181-xtraditional_128k.mp3'], ['Années 70', 'https://listen.181fm.com/181-70s_128k.mp3'], ['Radio Paradise', 'https://stream.radioparadise.com/mp3-128'], ['Indie pop', 'https://ice2.somafm.com/indiepop-128-mp3'], ['Jazz secret', 'https://ice2.somafm.com/secretagent-128-mp3']];

export function cityCar(K) {
  const { THREE, group, camera, low, keys, ticks, click, ENV, MATS, solids, C } = K, { RY, RW } = C;
  /* a free place at the south curb, a little east of the crosswalk */
  let hx = (K.crossX ?? -5.5) + 16; const parked = (K.traffic && K.traffic.parked) || []; for (let x = hx; x < hx + 40; x += 1) if (!parked.some(p => p.z > 0 && Math.abs(p.x - x) < 5.6) && !(K.C.CX || []).some(c => Math.abs(x - c) < 10) && !(K.spots && K.spots.subway && K.spots.subway.z > 0 && Math.abs(x - K.spots.subway.x - 2.9) < 5.4)) { hx = x; break; }   /* nor in front of the subway stairs, where you would stand in the hedge to get in */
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
  /* ---- out in the country, a little sign where you get out ---- */
  const post = new THREE.Group(); post.visible = false; group.add(post);
  { const t = new THREE.CanvasTexture((() => { const c = document.createElement('canvas'); c.width = 512; c.height = 320; const g = c.getContext('2d'); g.fillStyle = '#fff8ea'; g.fillRect(0, 0, 512, 320); g.lineWidth = 12; g.strokeStyle = '#ff7ad8'; g.strokeRect(6, 6, 500, 308); g.fillStyle = '#3a1230'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 40px ${SANS}`; g.fillText('Pour rentrer en ville', 256, 62); g.font = `600 30px ${SANS}`; g.fillText('Bouton X (ou touche X) :', 256, 130); g.fillText('la carte te ramène partout.', 256, 172); g.fillStyle = '#b3421c'; g.fillText('Ou remonte dans la voiture :', 256, 232); g.fillText('le téléphone montre la route.', 256, 274); return c; })()); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .69), new THREE.MeshBasicMaterial({ map: t })); m.position.y = 1.35; post.add(m); { const bk = new THREE.Mesh(m.geometry, new THREE.MeshStandardMaterial({ color: '#fff8ea', roughness: .8 })); bk.rotation.y = Math.PI; bk.position.z = -.006; m.add(bk); }   /* a plain back in the sign's own colour: nothing reads backwards from behind */ const st = new THREE.Mesh(new THREE.BoxGeometry(.08, 1.1, .08), new THREE.MeshStandardMaterial({ color: '#5a3a22' })); st.position.set(0, .5, -.03); post.add(st); }
  /* ---- the phone on the dash: a little GPS, the way you are heading at the top, the roads, the town, and how far home is ---- */
  const GW = 256, GH = 448, gcv = document.createElement('canvas'); gcv.width = GW; gcv.height = GH; const gtx = new THREE.CanvasTexture(gcv); gtx.colorSpace = THREE.SRGBColorSpace;
  { const ph = new THREE.Mesh(new THREE.BoxGeometry(.125, .215, .014), new THREE.MeshStandardMaterial({ color: '#111114', roughness: .3, metalness: .6 })), sc = new THREE.Mesh(new THREE.PlaneGeometry(.112, .196), new THREE.MeshBasicMaterial({ map: gtx, toneMapped: false })), arm = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .12, 8), new THREE.MeshStandardMaterial({ color: '#222' }));
    const hold = new THREE.Group(); hold.position.set(-.16, 1.34, -.5); hold.rotation.set(-.18, .22, 0); sc.position.z = .008; arm.position.set(0, -.16, -.02); hold.add(ph, sc, arm); tilt.add(hold); }
  /* the road map as a graph, once: points 4 m apart, joined along each road and wherever two roads meet; then one sweep out from town gives every point its next step home */
  let NAV = null; const nav = () => { if (NAV || !K.roads) return NAV; const X = [], Z = [], rd = [], ix = [], adj = [], T = K.townRect || K.cityRect;
    K.roads.forEach((r, ri) => r.forEach((p, i) => { const n = X.length; X.push(p[0]); Z.push(p[1]); rd.push(ri); ix.push(i); adj.push(i ? [n - 1] : []); if (i) adj[n - 1].push(n); }));
    const n = X.length, cell = new Map(), key = (x, z) => Math.floor(x / 8) + ':' + Math.floor(z / 8); for (let i = 0; i < n; i++) { const k = key(X[i], Z[i]); (cell.get(k) || cell.set(k, []).get(k)).push(i); }
    for (let i = 0; i < n; i++) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const c = cell.get((Math.floor(X[i] / 8) + a) + ':' + (Math.floor(Z[i] / 8) + b)); if (c) for (const j of c) if (j > i && (rd[j] !== rd[i] || Math.abs(ix[j] - ix[i]) > 6) && (X[i] - X[j]) ** 2 + (Z[i] - Z[j]) ** 2 < 49) { adj[i].push(j); adj[j].push(i); } }
    const next = new Int32Array(n).fill(-2), q = []; for (let i = 0; i < n; i++) if (T && Math.max(T.x0 - X[i], X[i] - T.x1, T.z0 - Z[i], Z[i] - T.z1) < 14) { next[i] = -1; q.push(i); }
    for (let h = 0; h < q.length; h++) { const i = q[h]; for (const j of adj[i]) if (next[j] === -2) { next[j] = i; q.push(j); } }
    NAV = { n, X, Z, next }; return NAV; };
  const gps = () => { const g = gcv.getContext('2d'), c = Math.cos(D.yaw), s = Math.sin(D.yaw), K2 = .42, ox = GW / 2, oy = GH * .68, T = K.townRect || K.cityRect;
    const X = (x, z) => ox + ((x - D.x) * c - (z - D.z) * s) * K2, Y = (x, z) => oy + ((x - D.x) * s + (z - D.z) * c) * K2;
    g.fillStyle = '#cfe6c4'; g.fillRect(0, 0, GW, GH);
    if (T) { g.fillStyle = '#b9bcc6'; g.beginPath(); g.moveTo(X(T.x0, T.z0), Y(T.x0, T.z0)); g.lineTo(X(T.x1, T.z0), Y(T.x1, T.z0)); g.lineTo(X(T.x1, T.z1), Y(T.x1, T.z1)); g.lineTo(X(T.x0, T.z1), Y(T.x0, T.z1)); g.closePath(); g.fill();
      g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.moveTo(X(T.x0, 0), Y(T.x0, 0)); g.lineTo(X(T.x1, 0), Y(T.x1, 0)); for (const x of (K.C && K.C.CX) || []) { g.moveTo(X(x, T.z0), Y(x, T.z0)); g.lineTo(X(x, T.z1), Y(x, T.z1)); } g.stroke(); }
    if (K.roads) { g.strokeStyle = '#fff'; g.lineWidth = 6; g.lineJoin = 'round'; g.beginPath(); for (const r of K.roads) { let pen = false; for (let i = 0; i < r.length; i += 3) { const p = r[i]; if (Math.abs(p[0] - D.x) > 760 || Math.abs(p[1] - D.z) > 760) { pen = false; continue; } const x = X(p[0], p[1]), y = Y(p[0], p[1]); if (pen) g.lineTo(x, y); else { g.moveTo(x, y); pen = true; } } } g.stroke(); }
    /* the way home, along the roads: every road point knows its next step toward town (worked out once), so the route is just followed from wherever you are */
    const inT = inTown(D.x, D.z), N = nav(); let msg = 'Tu es en ville';
    if (!inT) { let best = -1, bd = 1e9; if (N) for (let i = 0; i < N.n; i++) { if (N.next[i] === -2) continue; const dd = (N.X[i] - D.x) ** 2 + (N.Z[i] - D.z) ** 2; if (dd < bd) { bd = dd; best = i; } }
      if (best < 0) { const far = Math.hypot(D.x, D.z); g.strokeStyle = '#ff3a8a'; g.lineWidth = 4; g.setLineDash([10, 8]); g.beginPath(); g.moveTo(ox, oy); g.lineTo(X(0, 0), Y(0, 0)); g.stroke(); g.setLineDash([]); msg = 'La ville · ' + Math.round(far / 10) * 10 + ' m'; }
      else { const P = [[D.x, D.z]]; for (let i = best, k = 0; i >= 0 && k < 900; i = N.next[i], k++) P.push([N.X[i], N.Z[i]]);
        g.strokeStyle = '#ff3a8a'; g.lineWidth = 8; g.lineJoin = g.lineCap = 'round'; g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(X(p[0], p[1]), Y(p[0], p[1])) : g.moveTo(X(p[0], p[1]), Y(p[0], p[1])))); g.stroke();
        const e = P[P.length - 1]; g.fillStyle = '#ff3a8a'; g.beginPath(); g.arc(X(e[0], e[1]), Y(e[0], e[1]), 9, 0, 7); g.fill();
        /* what to do next: the first real bend along it, as seen on the screen (up is ahead) */
        const S = P.map(p => [X(p[0], p[1]), Y(p[0], p[1])]), dir = (a, b) => { const dx = S[b][0] - S[a][0], dy = S[b][1] - S[a][1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; }; let dist = 0, total = 0; for (let i = 1; i < P.length; i++) total += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
        const h0 = P.length > 4 ? dir(1, Math.min(P.length - 1, 5)) : [0, -1], km = v => (v > 950 ? (v / 1000).toFixed(1).replace('.', ',') + ' km' : Math.max(10, Math.round(v / 10) * 10) + ' m'); msg = '↑  Tout droit · ' + km(total);
        if (Math.sqrt(bd) > 30) msg = 'Rejoins la route rose';
        else if (h0[1] > .5) msg = '↶  Fais demi-tour';
        else if (Math.abs(h0[0]) > .75) msg = (h0[0] > 0 ? '↱  À droite' : '↰  À gauche') + ' maintenant';
        else for (let i = 2; i < P.length - 6; i++) { dist += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); const a = dir(Math.max(1, i - 4), i), b = dir(i, i + 6), cr = a[0] * b[1] - a[1] * b[0], dt2 = a[0] * b[0] + a[1] * b[1]; if (dt2 < .72) { msg = (cr > 0 ? '↱  À droite' : '↰  À gauche') + ' dans ' + km(dist); break; } } } }
    g.fillStyle = '#1a73e8'; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(ox, oy - 15); g.lineTo(ox + 11, oy + 11); g.lineTo(ox, oy + 5); g.lineTo(ox - 11, oy + 11); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = 'rgba(18,22,30,.92)'; g.fillRect(0, 0, GW, 74); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 25px ${SANS}`; g.fillText(msg, GW / 2, 38, GW - 12);
    gtx.needsUpdate = true; };
  /* ---- the radio: real stations ---- */
  const RD = K.radio || { on: false, name: () => 'Radio', off() {}, panel: () => ({ toggle() {}, close() {} }), onChange: [] }, rp = RD.panel(tilt, .2, 1.52, -.62, -.12, .44);   /* the radio is a ♪ on the dash: it opens this panel */
  const BT = [['♪', 20, 150, 130, 'radio'], ['SORTIR', 322, 150, 170, 'out']];
  const draw = () => { const g = cv.getContext('2d'); g.fillStyle = '#12060e'; g.fillRect(0, 0, CW, CH); g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = '#ff9ad0'; g.font = `600 22px ${SANS}`; g.fillText(RD.name(), 22, 34, 300); g.fillStyle = '#fff'; g.font = `700 76px ${MONO}`; g.textAlign = 'right'; g.fillText(String(Math.round(Math.abs(D.v) * 3.6)), 420, 92); g.font = `600 22px ${SANS}`; g.textAlign = 'left'; g.fillText('km/h', 430, 104);
    g.fillStyle = '#7fd4ff'; g.font = `600 20px ${SANS}`; g.fillText(D.on ? (D.v < -.3 ? 'marche arrière' : '') : 'vise la voiture et appuie', 22, 84, 260);
    for (const [t, x, y, w, id] of BT) { g.beginPath(); g.roundRect(x, y, w, 86, 16); g.fillStyle = id === 'out' ? '#b3421c' : RD.on ? '#2f8f55' : 'rgba(255,154,208,.2)'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#ff9ad0'; g.stroke(); g.fillStyle = '#fff'; g.font = `800 ${id === 'out' ? 34 : 46}px ${SANS}`; g.textAlign = 'center'; g.fillText(t, x + w / 2, y + 45); } tx.needsUpdate = true; };
  draw();
  /* ---- getting in and out ---- */
  const place = rig => { const c = Math.cos(D.yaw), s = Math.sin(D.yaw), lx = -.42, lz = .3, sx = D.x + lx * c + lz * s, sz = D.z - lx * s + lz * c, ry = rig.rotation.y, cr = Math.cos(ry), sr = Math.sin(ry);
    rig.position.set(sx - (D.hx * cr + D.hz * sr), RY + hAt(D.x, D.z) + 1.55 - D.headY, sz - (-D.hx * sr + D.hz * cr)); pose(); };
  const board = () => { if (D.on || (K.flightOn && K.flightOn()) || (K.mayDrive && !K.mayDrive())) return; click(); post.visible = false; const rig = camera.parent, e = E.setFromQuaternion(camera.getWorldQuaternion(Q), 'YXZ'); D.on = true; D.v = 0; D.door = 0; D.away = 0;
    { const y = rig.rotation.y + D.yaw - e.y; if (!xr() && K.setYaw) K.setYaw(y); rig.rotation.y = y; }   /* your eyes, wherever the phone or the headset is turned, look down the road */
   
    D.hx = camera.position.x; D.hz = camera.position.z; D.headY = camera.position.y || 1.2; place(rig); draw(); gps(); if (K.speak) K.speak('Bienvenue dans la voiture rose. Elle freine toute seule devant les gens. Pour sortir, vise le bouton orange SORTIR sur l’écran et appuie, quand tu veux.'); };
  /* left in a lane in town, it tucks itself in at the nearest curb so nobody is held up */
  const curb = () => { const T = K.traffic, CXs = (K.C && K.C.CX) || [], CH = (K.C && K.C.CH) || 5, taken = (x, z, ax) => T && T.parked.some(p => Math.abs(p.z - z) < 1.5 && Math.abs(p.x - x) < 5.6);
    let cx = null; for (const x of CXs) if (Math.abs(D.x - x) < CH + 1) cx = x;
    if (cx !== null && Math.abs(D.z) > 12) { const sd = D.x >= cx ? 1 : -1; D.x = cx + sd * (CH - .9); D.yaw = sd > 0 ? 0 : Math.PI; }                     /* a cross street: against its kerb, facing the way that side runs */
    else if (Math.abs(D.z) < 6.6) { const sd = D.z >= 0 ? 1 : -1; let x = D.x; if (cx !== null) x = cx + (D.x >= cx ? 1 : -1) * (CH + 9); for (let k = 0; k < 40 && (taken(x, sd * 5.45) || CXs.some(c => Math.abs(x - c) < CH + 7)); k++) x += (k % 2 ? -1 : 1) * (k + 1) * 1.4; D.x = x; D.z = sd * 5.45; D.yaw = sd > 0 ? -Math.PI / 2 : Math.PI / 2; }
    D.pitch = D.roll = 0; };
  const leave = () => { post.visible = false; const town = inTown(D.x, D.z); if (town) curb(); if (!inTown(D.x, D.z)) { const c = Math.cos(D.yaw), s = Math.sin(D.yaw), px = D.x - 3.2 * c - 1.6 * s, pz = D.z + 3.2 * s - 1.6 * c; post.position.set(px, RY + hAt(px, pz), pz); post.rotation.y = Math.atan2(D.x - 1.9 * c - px, D.z + 1.9 * s - pz); post.visible = true; }
    D.on = false; D.v = 0; D.door = 1; RD.off(); const rig = camera.parent; rig.position.y = 0; pose(); draw(); const c = Math.cos(D.yaw), s = Math.sin(D.yaw), k = town ? -2.2 : 1.9; return { ok: false, x: D.x - k * c + .2 * s, z: D.z + k * s + .2 * c }; };   /* in town you step out on the sidewalk side */
  let lastRay = null, wantOut = false;
  hit.userData = { hover: 0, label: 'Monter · la voiture rose', onSelect: () => { if (!D.on) board(); } };
  screen.userData = { hover: 0, label: 'Radio', onSelect: () => { const h = lastRay && lastRay.intersectObject(screen, false)[0]; if (!h || !h.uv) return; const x = h.uv.x * CW, y = (1 - h.uv.y) * CH, b = BT.find(b => x >= b[1] && x <= b[1] + b[3] && y >= b[2] && y <= b[2] + 86); if (!b) return; click();
    if (b[4] === 'out') { if (D.on) wantOut = true; } else rp.toggle(); draw(); } }; keys.push(screen); RD.onChange.push(() => draw());
  /* ---- nobody gets hurt: the car slows by itself when someone or something is ahead, and what it does touch it only nudges off ---- */
  const OB = [], obstacles = D => { OB.length = 0; const T = K.traffic, P = K.parts && K.parts.people, hs = K.heads ? K.heads() : [];
    if (T) { for (const v of T.moving) { const L = v.lane, x = L.x0 + L.dx * v.s, z = L.z0 + L.dz * v.s; if (Math.abs(x - D.x) < 60 && Math.abs(z - D.z) < 60) { const h = Math.max(0, v.L / 2 - 1.1); OB.push(x - L.dx * h, z - L.dz * h, 2.5, 0, x + L.dx * h, z + L.dz * h, 2.5, 0); } }
      for (const p of T.parked) if (Math.abs(p.x - D.x) < 40 && Math.abs(p.z - D.z) < 40 && Math.hypot(p.x - HOME.x, p.z - HOME.z) > 1) OB.push(p.x - 1.1, p.z, 1.9, 2, p.x + 1.1, p.z, 1.9, 2); }
    if (P && P.folk) for (const p of P.folk) if (Math.abs(p.x - D.x) < 40 && Math.abs(p.z - D.z) < 40) OB.push(p.x, p.z, 2.5, 1);
    for (const h of hs) if (h && Math.abs(h.x - D.x) < 40 && Math.abs(h.z - D.z) < 40) OB.push(h.x, h.z, 2.6, 1); };
  let obT = 0;
  const soft = (D, nx, nz, dt) => { const kk = D.k || 1; if ((obT -= dt) <= 0) { obT = .1; obstacles(D); } const fx = -Math.sin(D.yaw) * Math.sign(D.v || 1), fz = -Math.cos(D.yaw) * Math.sign(D.v || 1), sp = Math.abs(D.v);
    for (let i = 0; i < OB.length; i += 4) { const ox = OB[i], oz = OB[i + 1], R = OB[i + 2] * kk, soul = OB[i + 3], dx = ox - nx, dz = oz - nz, d = Math.hypot(dx, dz) || .001, ahead = (dx * fx + dz * fz) / d;
      if (soul < 2 && ahead > .3 && Math.abs(dx * fz - dz * fx) < (soul ? 2.1 : 1.5) * kk && d < R + (soul ? 5 : 2) * kk + sp * 1.1) { const lim = Math.max(0, (d - R - (soul ? 1.2 : .3)) * (soul ? .9 : 1.6)); if (sp > lim) D.v = Math.sign(D.v) * Math.max(lim, sp - (soul === 1 ? 60 : 40) * dt); }   /* brakes by itself */
      if (d < R) { nx = ox - dx / d * R; nz = oz - dz / d * R; D.v = -Math.sign(D.v) * Math.min(.8, sp * .15); } }
    return [nx, nz]; };
  K.rideSoft = soft;   /* the bike uses the same manners */
  /* ---- driving ---- */
  const drive = (inp, dt) => { if (!D.on) return null; dt = Math.min(dt, .1); const rig = camera.parent;
    if (wantOut) { wantOut = false; return leave(); }
    /* the stick that drives also steers, and a thumb pushed forward always leans a little: nothing sideways counts until it is meant */
    const wide = v => (Math.abs(v) < .32 ? 0 : Math.sign(v) * (Math.abs(v) - .32) / .68), sIn = xr() ? wide(inp.s || 0) + wide(inp.turn || 0) : (inp.s || 0) + (inp.turn || 0);
    const thr = inp.f || 0, st = Math.max(-1, Math.min(1, sIn)), road = inTown(D.x, D.z) || (K.nearRoad && K.nearRoad(D.x, D.z, 6)), vmax = inTown(D.x, D.z) ? 12 : road ? 50 : 22;   /* gently in town (about 45 km/h); out on the country roads it can run */
    if (thr > .05) D.v += (D.v < 0 ? 14 : 9.5) * thr * dt; else if (thr < -.05) D.v += (D.v > 0 ? 13 : 3.5) * thr * dt; else D.v -= Math.sign(D.v) * Math.min(Math.abs(D.v), 1.6 * dt);
    if (D.v > vmax) D.v = Math.max(vmax, D.v - 9 * dt); if (D.v < -6) D.v = -6;
    D.steer += (st - D.steer) * (1 - Math.exp(-dt / (st ? .16 : .07))); if (!st && Math.abs(D.steer) < .02) D.steer = 0; const ang = D.steer * (.5 / (1 + Math.abs(D.v) * .11)), dpsi = -Math.tan(ang) * D.v / 2.8 * dt; D.yaw += dpsi;
    if (xr()) rig.rotation.y += dpsi; else if (K.setYaw) { const y = rig.rotation.y + dpsi; K.setYaw(y); rig.rotation.y = y; }
    let nx = D.x - Math.sin(D.yaw) * D.v * dt, nz = D.z - Math.cos(D.yaw) * D.v * dt;
    for (const b of solids) { const x0 = b[0] - 1.3, x1 = b[1] + 1.3, z0 = b[2] - 1.3, z1 = b[3] + 1.3; if (nx <= x0 || nx >= x1 || nz <= z0 || nz >= z1) continue; const a = nx - x0, c = x1 - nx, d = nz - z0, e = z1 - nz, m = Math.min(a, c, d, e); if (m === a) nx = x0; else if (m === c) nx = x1; else if (m === d) nz = z0; else nz = z1; D.v = -Math.sign(D.v) * Math.min(1.4, Math.abs(D.v) * .2); }
    { const o = soft(D, nx, nz, dt); nx = o[0]; nz = o[1]; }
    if (K.lakeAt && K.lakeAt(nx, nz)) { nx = D.x; nz = D.z; D.v = -D.v * .2; }
    if (K.country) { nx = Math.max(K.country.x0 + 8, Math.min(K.country.x1 - 8, nx)); nz = Math.max(K.country.z0 + 8, Math.min(K.country.z1 - 8, nz)); }
    D.x = nx; D.z = nz; const s = Math.sin(D.yaw), c = Math.cos(D.yaw), hf = hAt(D.x - s * 1.4, D.z - c * 1.4), hb = hAt(D.x + s * 1.4, D.z + c * 1.4), hl = hAt(D.x - c * .9, D.z + s * .9), hr = hAt(D.x + c * .9, D.z - s * .9), k = 1 - Math.exp(-dt / .3);
    D.pitch += (Math.atan2(hf - hb, 2.8) - D.pitch) * k; D.roll += (Math.max(-.07, Math.min(.07, Math.atan2(hr - hl, 1.8) * .35)) - D.steer * Math.min(.03, Math.abs(D.v) * .002) - D.roll) * k;
    place(rig); return null; };
  let acc = 0;
  ticks.push((t, dt, hovered, ray) => { lastRay = ray; if (D.on) { if ((acc += dt) > .2) { acc = 0; draw(); gps(); } return; }
    /* left far from anyone for a while, it goes home */
    /* it stays where it was left, so you can get back in and drive home */ });
  return { ride: { get on() { return D.on; }, drive, noLift: true, hud: 'La voiture rose · manette gauche : avancer, reculer · manette droite : tourner · W A S D ou le pavé · l’écran du tableau de bord : radio et SORTIR', get state() { return D; } },
    reset() { if (D.on) leave(); D.x = HOME.x; D.z = HOME.z; D.yaw = HOME.yaw; D.pitch = D.roll = 0; pose(); post.visible = false; gps(); }, board, home: HOME, get spot() { const c = Math.cos(HOME.yaw), s = Math.sin(HOME.yaw), x = HOME.x + 2.3 * c, z = HOME.z - 2.3 * s;   /* on the sidewalk beside it */ return { x, z, yaw: Math.atan2(x - HOME.x, z - HOME.z) }; } };
}
