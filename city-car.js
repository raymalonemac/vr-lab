/* ---------------------------------------------------------------------------
   DOWNTOWN — the pink car.

   Parked on the avenue near where you arrive, its driver's door open. Aim at
   it and press: you are at the wheel. Left stick (or W A S D, or the thumb
   pad) drives it, and it heads where you look (your head in a headset, the
   view on a screen); it goes anywhere there is ground: the streets, the roads
   out of town, the country (slower off the road; not into the lakes, not
   through the houses). The screen in the dash shows your speed, tunes the
   radio (real stations) and lets you out. Left alone far away, it finds its
   way back to its parking place.
   --------------------------------------------------------------------------- */
import { carSkin } from './car-skin.js';
import { ghost } from './ghost.js';
import { block } from './soft.js';
import { bodyKit } from './cars.js';
import { PHONE, slim, picture } from './lean.js';
import { dials } from './gauges.js';
const SANS = '"Avenir Next", "Helvetica Neue", Arial, sans-serif', MONO = '"Courier New", monospace';

export function cityCar(K) {
  const { THREE, group, camera, low, keys, ticks, click, ENV, MATS, solids, C } = K, { RY, RW } = C;
  /* a free place at the south curb, a little east of the crosswalk */
  let hx = (K.crossX ?? -5.5) + 16; const parked = (K.traffic && K.traffic.parked) || []; for (let x = hx; x < hx + 40; x += 1) if (!parked.some(p => p.z > 0 && Math.abs(p.x - x) < 5.6) && !(K.C.CX || []).some(c => Math.abs(x - c) < 10) && !(K.spots && K.spots.subway && K.spots.subway.z > 0 && Math.abs(x - K.spots.subway.x - 2.9) < 5.4)) { hx = x; break; }   /* nor in front of the subway stairs, where you would stand in the hedge to get in */
  const HOME = { x: hx, z: 5.45, yaw: -Math.PI / 2 };
  /* ---- the car ---- */
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S1 = new THREE.Vector3(1, 1, 1);
  const build = fn => { const P = [], Nn = [], Cc = [], col = new THREE.Color(); const add = (g, c, x, y, z, rx = 0, ry = 0, rz = 0) => { g = g.index ? g.toNonIndexed() : g; g.applyMatrix4(M.compose(V.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S1)); col.set(c); const p = g.attributes.position.array, n = g.attributes.normal.array; for (let i = 0; i < p.length; i += 3) { P.push(p[i], p[i + 1], p[i + 2]); Nn.push(n[i], n[i + 1], n[i + 2]); Cc.push(col.r, col.g, col.b); } };
    fn((c, w, h, d, x, y, z, rx, ry, rz) => add(block(THREE, w, h, d), c, x, y, z, rx, ry, rz), add); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(Cc, 3)); return g; };
  const PINK = '#ff5fb0', PINK2 = '#ff8cc8', CREAM = '#fff1e0', paint = carSkin(new THREE.MeshStandardMaterial({ vertexColors: true, envMap: ENV }), { dirt: .25 });
  const extra = [], car = new THREE.Group(), tilt = new THREE.Group(); car.add(tilt); group.add(car);
  const KIT = bodyKit(THREE, { lite: low || PHONE }), RGB = c => { const q = new THREE.Color(c); return [q.r, q.g, q.b]; }, PK = RGB(PINK), PK2 = RGB(PINK2), CR = RGB(CREAM), SIL = RGB('#c9ced6'), BLK = RGB('#1c1c20'), DK = RGB('#2a2a2e');
  tilt.add(new THREE.Mesh((() => { const { bag, ext, rbox, rod, wheel } = KIT, B = bag(), H2 = Math.PI / 2;   /* forward is -z; the driver sits on the left (-x). ext and rod are drawn nose to +x, then turned */
    const s = new THREE.Shape(), A = .43; s.moveTo(-2.2, .4); s.quadraticCurveTo(-2.3, .66, -2.26, .86); s.quadraticCurveTo(-2.2, .98, -1.95, 1.0); s.quadraticCurveTo(-1.5, 1.03, -1.16, 1.0); s.quadraticCurveTo(-1.08, .99, -1.08, .9); s.lineTo(-1.06, .84); s.lineTo(-.86, .82); s.lineTo(-.84, .42); s.lineTo(.5, .42); s.quadraticCurveTo(.6, .44, .6, .6); s.lineTo(.62, .98); s.quadraticCurveTo(.66, 1.06, .78, 1.05); s.bezierCurveTo(1.4, 1.02, 1.95, .95, 2.14, .8); s.quadraticCurveTo(2.3, .66, 2.24, .4); s.quadraticCurveTo(2.22, .28, 2.08, .28); s.lineTo(1.4 + A, .28); s.absarc(1.4, .36, A, -.2, Math.PI + .2, false); s.lineTo(-1.4 + A, .28); s.absarc(-1.4, .36, A, -.2, Math.PI + .2, false); s.lineTo(-2.06, .28); s.quadraticCurveTo(-2.2, .28, -2.2, .4);
    B.add(ext(s, 1.86, .11), PK, 0, 0, 0, 0, H2); B.add(rbox(1.9, .5, .09, .04), PK, .885, .87, .13, 0, H2); for (const sx of [-.9, .9]) B.add(rod([sx, 1.125, -.82], [sx, 1.125, 1.08], .035), PK2); B.add(rod([-.88, 1.06, 1.12], [.88, 1.06, 1.12], .06), PK2);
    B.add(rbox(1.66, .06, 1.5, .02), CR, 0, .45, .1); B.add(rbox(1.66, .26, .3, .1), PK, 0, 1.02, -.64); B.add(rbox(1.6, .1, .24, .05), CR, 0, 1.14, -.6);
    for (const sx of [-.42, .42]) { B.add(rbox(.6, .17, .58, .08), CR, sx, .58, .28); B.add(rbox(.58, .74, .17, .08), CR, sx, .95, .62, -.14); B.add(rbox(.36, .2, .12, .06), PK2, sx, 1.38, .67, -.14); B.add(rbox(.4, .5, .03, .06), PK2, sx, .95, .52, -.14); } B.add(rbox(1.5, .17, .44, .08), CR, 0, .64, .9); B.add(rbox(1.5, .46, .15, .07), CR, 0, .94, 1.08);
    B.add(rod([-.8, 1.06, -.88], [-.74, 1.64, -.62], .026), SIL).add(rod([.8, 1.06, -.88], [.74, 1.64, -.62], .026), SIL).add(rod([-.74, 1.65, -.62], [.74, 1.65, -.62], .026), SIL);
    for (const z of [-2.27, 2.27]) { B.add(rbox(1.86, .13, .14, .06), SIL, 0, .43, z); for (const sx of [-.5, .5]) B.add(rbox(.1, .2, .12, .05), SIL, sx, .45, z * 1.012); } B.add(rbox(.9, .17, .05, .07), DK, 0, .64, -2.235); for (let i = 0; i < 9; i++) B.add(block(THREE, .02, .15, .02), SIL, -.4 + i * .1, .64, -2.262);
    for (const sx of [-.64, .64]) { B.add(new THREE.SphereGeometry(.13, 18, 12).scale(1, 1, .5), RGB('#fff6d0'), sx, .76, -2.2); B.add(new THREE.TorusGeometry(.135, .02, 8, 26), SIL, sx, .76, -2.215); B.add(rbox(.34, .12, .07, .05), RGB('#ff2a2a'), sx, .8, 2.235); } B.add(rbox(.5, .14, .02, .02), RGB('#f4f1e8'), 0, .58, 2.262);
    for (const [sx, sz] of [[-1, -1.4], [1, -1.4], [-1, 1.4], [1, 1.4]]) { const w = bag(); wheel(w, 0, 0, .36, 1, RGB('#f4f1e8')); const g = w.done(), c = g.attributes.color, p = g.attributes.position, n = g.attributes.normal; g.rotateY(sx > 0 ? H2 : -H2); g.translate(sx * .83, 0, sz); extra.push(g); B.add(new THREE.TorusGeometry(.225, .022, 6, 26), RGB('#fbf8f0'), sx * .905, .36, sz, 0, H2); }
    B.add(new THREE.TorusGeometry(.17, .02, 10, 34), CR, -.42, 1.05, -.36, -.5); B.add(rbox(.3, .04, .03, .015), SIL, -.42, 1.05, -.36, -.5); B.add(rod([-.42, 1.05, -.36], [-.42, .92, -.6], .025), DK); B.add(rod([0, .5, -.12], [0, .76, -.08], .018), SIL); B.add(new THREE.SphereGeometry(.045, 14, 10), CR, 0, .78, -.08); for (const sx of [.88]) B.add(rbox(.12, .1, .18, .045), PK2, sx + .1, 1.16, -.6);
    for (const sx of [-.932, .932]) B.add(rbox(.012, .03, 1.5, .006), SIL, sx, .62, .1);
    /* the small things: sills, seams, lamps, pipes, pedals, belts, knobs, a bonnet bird */
    for (const e of [-1, 1]) { B.add(rbox(.02, .05, 1.7, .01), SIL, e * .925, .34, .0); B.add(rod([e * .5, .3, 2.1], [e * .5, .3, 2.34], .038), SIL); B.add(new THREE.CylinderGeometry(.028, .028, .02, 14), BLK, e * .5, .3, 2.385, Math.PI / 2); B.add(rbox(.16, .07, .04, .03), RGB('#ffb02a'), e * .78, .6, -2.2); B.add(rbox(.05, .05, .12, .02), RGB('#ffb02a'), e * .94, .74, -1.78); B.add(rbox(.018, .018, 1.0, .006), SIL, e * .36, 1.015, -1.6); B.add(rbox(.14, .05, .05, .02), RGB('#ffffff'), e * .34, .78, 2.262); B.add(rod([e * .3, .98, -1.02], [e * .12, 1.2, -.84], .008), BLK); B.add(rod([e * .02, 1.2, -.84], [e * .4, 1.26, -.8], .007), BLK);
      const sx = e * .42; B.add(rod([sx + e * .25, 1.2, .56], [sx - e * .1, .7, .34], .012), DK); B.add(rbox(.06, .05, .05, .015), RGB('#d8201c'), sx - e * .25, .68, .3); for (let i = -2; i <= 2; i++) { B.add(rbox(.012, .44, .012, .004), PK2, sx + i * .09, .96, .515, -.14); B.add(rbox(.012, .012, .5, .004), PK2, sx + i * .09, .668, .27); } B.add(rbox(.4, .012, .5, .006), DK, sx, .485, -.22); }
    for (const [x, w] of [[-.54, .07], [-.42, .09], [-.3, .05]]) { B.add(rbox(w, .1, .02, .01), SIL, x, .56, -.6, -.5); B.add(rod([x, .6, -.62], [x, .74, -.72], .008), DK); }
    for (let i = 0; i < 4; i++) { B.add(new THREE.CylinderGeometry(.018, .02, .025, 16), SIL, .52 + i * .08, 1.06, -.482, Math.PI / 2); } B.add(rbox(.34, .1, .02, .02), PK2, .58, .96, -.49); B.add(rbox(.1, .016, .03, .008), SIL, .58, .985, -.474); for (const x of [-.74, 0, .74]) { B.add(new THREE.TorusGeometry(.04, .01, 8, 20), SIL, x, 1.08, -.48); for (let i = -1; i <= 1; i++) B.add(rbox(.07, .005, .012, .002), BLK, x, 1.08 + i * .02, -.482); }
    B.add(rbox(.3, .1, .06, .04), DK, 0, 1.6, -.66); B.add(rod([0, 1.64, -.63], [0, 1.6, -.65], .012), SIL); B.add(rod([0, 1.0, -2.0], [0, 1.06, -2.06], .014), SIL); B.add(new THREE.SphereGeometry(.03, 14, 10).scale(1, .8, 1.8), SIL, 0, 1.0, -1.98); B.add(new THREE.TorusGeometry(.06, .012, 8, 24), SIL, -.936, .86, 1.62, 0, H2); B.add(rbox(.5, .006, .012, .002), DK, 0, 1.045, 1.5); for (const e of [-1, 1]) B.add(rbox(.006, .006, 1.0, .002), DK, e * .7, 1.02, 1.7); return slim(THREE, B.done()); })(), paint)); for (const g of extra) tilt.add(new THREE.Mesh(slim(THREE, g), paint));
  const glass = new THREE.Mesh(block(THREE, 1.5, .56, .02), MATS.glass); glass.position.set(0, 1.36, -.75); glass.rotation.x = .42; glass.renderOrder = 5; tilt.add(glass);
  const hinge = new THREE.Group(); hinge.position.set(-.9, 0, -.78); tilt.add(hinge); hinge.add(new THREE.Mesh((() => { const { bag, rbox } = KIT, B = bag(), H2 = Math.PI / 2; B.add(rbox(1.88, .52, .09, .04), PK, .015, .87, .93, 0, H2); B.add(rbox(1.6, .38, .05, .05), CR, .07, .88, .93, 0, H2); B.add(rbox(.18, .035, .04, .015), SIL, -.045, 1.0, 1.5, 0, H2); B.add(rbox(.12, .1, .18, .045), PK2, -.08, 1.16, .18); return slim(THREE, B.done()); })(), paint));
  /* the screen in the dash */
  const CW = 512, CH = 256, cv = document.createElement('canvas'); cv.width = CW; cv.height = CH; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(.5, .25), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })); screen.position.set(.2, 1.26, -.56); screen.rotation.x = -.2; screen.name = 'car-dash'; tilt.add(screen);
  /* behind the wheel: speed and engine, two round dials under one hood */
  const nc = document.createElement('canvas'); nc.width = 768; nc.height = 384; const ntx = new THREE.CanvasTexture(nc); ntx.colorSpace = THREE.SRGBColorSpace; const nest = new THREE.Mesh(new THREE.PlaneGeometry(.42, .21), new THREE.MeshBasicMaterial({ map: ntx, transparent: true, toneMapped: false })); nest.position.set(-.42, 1.25, -.56); nest.rotation.x = -.25; nest.name = 'car-dials'; tilt.add(nest); let trip = 0, rev = 0;
  const needles = () => { const g = nc.getContext('2d'), I = dials(g), v = Math.abs(D.v) * 3.6, gear = D.v < -.3 ? 'R' : v < 1 ? 'N' : String(Math.min(5, 1 + Math.floor(v / 26))), want = D.on ? 8 + (v < 1 ? 0 : 12 + (v % 26) / 26 * 34) : 0; rev += (want - rev) * .35; trip += Math.abs(D.v) * .12; g.clearRect(0, 0, 768, 384); g.beginPath(); g.roundRect(4, 4, 760, 376, 90); const q = g.createLinearGradient(0, 0, 0, 384); q.addColorStop(0, '#ff9ccc'); q.addColorStop(1, '#c8407e'); g.fillStyle = q; g.fill();
    I.dial(194, 192, 168, { max: 160, step: 20, v, unit: 'km/h', name: 'VITESSE' }); I.dial(574, 192, 168, { max: 70, step: 10, v: rev, unit: '×100 tr/min', name: 'MOTEUR', red: 60 }); g.fillStyle = '#14060e'; g.beginPath(); g.roundRect(346, 132, 76, 92, 16); g.fill(); I.txt(gear, 384, 180, 66, '#ffd9ec', 800); I.txt((trip / 1000).toFixed(1).replace('.', ',') + ' km', 384, 254, 24, '#fff', 700, 90); for (const [e, x] of [[-1, 350], [1, 418]]) { const on = D.on && e * -D.steer > .25 && Math.floor(performance.now() / 380) % 2; g.fillStyle = on ? '#4bff7a' : 'rgba(0,0,0,.3)'; g.beginPath(); g.moveTo(x + e * 20, 92); g.lineTo(x, 74); g.lineTo(x, 110); g.fill(); } ntx.needsUpdate = true; };
  const hit = new THREE.Mesh(block(THREE, 2.2, 1.5, 4.5), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); hit.position.y = .9; hit.name = 'pink-car'; car.add(hit); keys.push(hit);
  /* ---- state ---- */
  const D = { on: false, x: HOME.x, z: HOME.z, yaw: HOME.yaw, v: 0, hx: 0, hz: 0, headY: 1.2, door: 1, pitch: 0, roll: 0, st: 0, radio: false, away: 0, steer: 0, sS: 0, wS: 0, gw: 0 }, xr = () => !!(K.renderer && K.renderer.xr && K.renderer.xr.isPresenting);
  const hAt = (x, z) => (K.townRect && x > K.townRect.x0 && x < K.townRect.x1 && z > K.townRect.z0 && z < K.townRect.z1) || !K.heightAt ? 0 : K.heightAt(x, z) + .02, inTown = (x, z) => !K.townRect || (x > K.townRect.x0 && x < K.townRect.x1 && z > K.townRect.z0 && z < K.townRect.z1);
  const high = () => D.on && typeof D.y === 'number' ? D.y : hAt(D.x, D.z);
  const pose = () => { car.position.set(D.x, RY + high(), D.z); car.rotation.y = D.yaw; tilt.rotation.set(D.pitch, 0, D.roll); hinge.rotation.y = -D.door * 1.15; };
  pose();
  /* ---- out in the country, a little sign where you get out ---- */
  const post = new THREE.Group(); post.visible = false; group.add(post);
  { const t = picture(THREE, 512, 320, g => { g.fillStyle = '#fff8ea'; g.fillRect(0, 0, 512, 320); g.lineWidth = 12; g.strokeStyle = '#ff7ad8'; g.strokeRect(6, 6, 500, 308); g.fillStyle = '#3a1230'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 40px ${SANS}`; g.fillText('Pour rentrer en ville', 256, 62); g.font = `600 30px ${SANS}`; g.fillText('Sors ton téléphone :', 256, 130); g.fillText('la carte te ramène partout.', 256, 172); g.fillStyle = '#b3421c'; g.fillText('Ou remonte dans la voiture :', 256, 232); g.fillText('le téléphone montre la route.', 256, 274); }); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .69), new THREE.MeshBasicMaterial({ map: t })); m.position.y = 1.35; post.add(m); { const bk = new THREE.Mesh(m.geometry, new THREE.MeshStandardMaterial({ color: '#fff8ea', roughness: .8 })); bk.rotation.y = Math.PI; bk.position.z = -.006; m.add(bk); }   /* a plain back in the sign's own colour: nothing reads backwards from behind */ const st = new THREE.Mesh(block(THREE, .08, 1.1, .08), new THREE.MeshStandardMaterial({ color: '#5a3a22' })); st.position.set(0, .5, -.03); post.add(st); }
  /* ---- the phone on the dash: a little GPS, the way you are heading at the top, the roads, the town, and how far home is ---- */
  const GW = 256, GH = 448, gcv = document.createElement('canvas'); gcv.width = GW; gcv.height = GH; const gtx = new THREE.CanvasTexture(gcv); gtx.colorSpace = THREE.SRGBColorSpace;
  { const ph = new THREE.Mesh(block(THREE, .125, .215, .014), new THREE.MeshStandardMaterial({ color: '#111114', roughness: .3, metalness: .6 })), sc = new THREE.Mesh(new THREE.PlaneGeometry(.112, .196), new THREE.MeshBasicMaterial({ map: gtx, toneMapped: false })), arm = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .12, 8), new THREE.MeshStandardMaterial({ color: '#222' }));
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
    rig.position.set(sx - (D.hx * cr + D.hz * sr), RY + (D.on && typeof D.eye === 'number' && typeof D.y === 'number' ? D.eye : high()) + 1.55 - D.headY, sz - (-D.hx * sr + D.hz * cr)); pose(); };
  const board = () => { if (D.on || (K.flightOn && K.flightOn()) || (K.mayDrive && !K.mayDrive())) return; click(); post.visible = false; const rig = camera.parent, e = E.setFromQuaternion(camera.getWorldQuaternion(Q), 'YXZ'); blocs(); D.on = true; D.v = 0; D.w = 0; D.sS = D.wS = D.gw = 0; D.y = null; D.door = 0; D.away = 0;
    { const y = rig.rotation.y + D.yaw - e.y; if (!xr() && K.setYaw) K.setYaw(y); rig.rotation.y = y; }   /* your eyes, wherever the phone or the headset is turned, look down the road */
   
    ghost(THREE, tilt, true); D.hx = camera.position.x; D.hz = camera.position.z; D.headY = camera.position.y || 1.2; place(rig); draw(); gps(); if (K.coach) K.coach('Bienvenue dans la voiture rose. Elle freine toute seule devant les gens. Pour sortir, vise le bouton orange SORTIR sur l’écran et appuie, quand tu veux.'); };
  /* left in a lane in town, it tucks itself in at the nearest curb so nobody is held up */
  const curb = () => { const T = K.traffic, CXs = (K.C && K.C.CX) || [], CH = (K.C && K.C.CH) || 5, taken = (x, z, ax) => T && T.parked.some(p => Math.abs(p.z - z) < 1.5 && Math.abs(p.x - x) < 5.6);
    let cx = null; for (const x of CXs) if (Math.abs(D.x - x) < CH + 1) cx = x;
    if (cx !== null && Math.abs(D.z) > 12) { const sd = D.x >= cx ? 1 : -1; D.x = cx + sd * (CH - .9); D.yaw = sd > 0 ? 0 : Math.PI; }                     /* a cross street: against its kerb, facing the way that side runs */
    else if (Math.abs(D.z) < 6.6) { const sd = D.z >= 0 ? 1 : -1; let x = D.x; if (cx !== null) x = cx + (D.x >= cx ? 1 : -1) * (CH + 9); for (let k = 0; k < 40 && (taken(x, sd * 5.45) || CXs.some(c => Math.abs(x - c) < CH + 7)); k++) x += (k % 2 ? -1 : 1) * (k + 1) * 1.4; D.x = x; D.z = sd * 5.45; D.yaw = sd > 0 ? -Math.PI / 2 : Math.PI / 2; }
    D.pitch = D.roll = 0; };
  const leave = () => { ghost(THREE, tilt, false); post.visible = false; const town = inTown(D.x, D.z); if (town) curb(); if (!inTown(D.x, D.z)) { const c = Math.cos(D.yaw), s = Math.sin(D.yaw), px = D.x - 3.2 * c - 1.6 * s, pz = D.z + 3.2 * s - 1.6 * c; post.position.set(px, RY + hAt(px, pz), pz); post.rotation.y = Math.atan2(D.x - 1.9 * c - px, D.z + 1.9 * s - pz); post.visible = !(K.isRay && K.isRay());   /* Dec 24, 2026: no way-back signpost for Ray, who knows */ }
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
  /* the trunks and the park's furniture (benches, lamps, the bandstand, the swings), by squares of eight metres: what the car goes round */
  let TR = null, BLOCS = null, asked = false; const blocs = () => { if (asked) return; asked = true; fetch(new URL('./land/blocs.json', import.meta.url)).then(r => r.json()).then(b => { const S = new Set(); for (const L of b) for (let i = 1; i < L.length; i += 2) for (let x = L[i]; x < L[i] + L[i + 1]; x++) S.add(x * 65536 + L[0]); BLOCS = S; }).catch(() => { asked = false; }); };   /* worked out once on a computer: tools/ville/car-blocks.js */
  const BODY = [[0, -2], [-.75, -1.9], [.75, -1.9], [-.85, 0], [.85, 0], [-.75, 1.9], [.75, 1.9]], bumps = (x, z) => { if (!BLOCS || inTown(x, z)) return false; const c = Math.cos(D.yaw), s = Math.sin(D.yaw); for (const [a, b] of BODY) if (BLOCS.has(Math.floor(x + a * c + b * s) * 65536 + Math.floor(z - a * s + b * c))) return true; return false; };   /* any part of the car in a square where something stands */
  const cellOf = (x, z) => Math.floor(x / 8) * 4096 + Math.floor(z / 8), trunks = () => { if (TR && TR.n === (K.trees || []).length) return TR; TR = new Map(); TR.n = (K.trees || []).length; const add = (x, z, r) => { const R = r + 1; for (let a = Math.floor((x - R) / 8); a <= Math.floor((x + R) / 8); a++) for (let b = Math.floor((z - R) / 8); b <= Math.floor((z + R) / 8); b++) { const k = a * 4096 + b; (TR.get(k) || TR.set(k, []).get(k)).push(x, z, r); } };
    for (const t of K.trees || []) if (t[3] !== 0) add(t[0], t[2], .18 + .2 * (t[3] || 1));   /* Dec 24, 2026: a felled tree (size 0: city-forest.js, and those that would have stood on a road) has no trunk to bump into */ return TR; };
  /* ---- driving ---- */
  /* Dec 24, 2026: THE CAR HEADS WHERE YOU LOOK: the head in a headset, the view on a screen. Its nose is brought round to where the eyes are turned, as
     smoothly as the wheel would do it (the answer is a push on that same wheel, -1 to 1, so it never turns harder than the road allows). Not while the
     eyes are on the dash screen (the radio, the way out), nor straight up or down, nor right behind while it goes forward: it then holds its line.
     Backing up with the eyes behind, it is the tail that goes where you look. */
  const GZ = new THREE.Vector3(), GP = new THREE.Vector3(), GS = new THREE.Vector3(), wrap = a => a - Math.PI * 2 * Math.round(a / (Math.PI * 2));
  const look = (thr, dt) => { camera.getWorldDirection(GZ); const hl = Math.hypot(GZ.x, GZ.z); let th = 0, k = 0;
    if (hl > .5) { th = wrap(Math.atan2(-GZ.x, -GZ.z) - D.yaw); k = 1; camera.getWorldPosition(GP); screen.getWorldPosition(GS).sub(GP);
      if (Math.abs(wrap(Math.atan2(-GS.x, -GS.z) - D.yaw - th)) < .3 && Math.abs(Math.atan2(GS.y, Math.hypot(GS.x, GS.z)) - Math.atan2(GZ.y, hl)) < .2) k = 0;   /* the eyes are on the dash */
      const back = D.v < -.05 || (Math.abs(D.v) <= .05 && thr < -.05); if (back && Math.abs(th) > Math.PI / 2) th = wrap(th - Math.PI); else if (Math.abs(th) > 2.6) k = 0; if (back) th = -th; }
    D.gw += (k - D.gw) * (1 - Math.exp(-dt / .15)); const a = Math.abs(th) - .045;   /* a head is never quite still: nothing under two or three degrees counts */
    return a <= 0 ? 0 : -Math.sign(th) * Math.min(1, a * 2.2) * D.gw; };
  /* Dec 24, 2026: RAY'S SPEEDS at the wheel, 8, 20 or 100 times (the keys he has in the drone; index.html sets ride.turbo, for him alone). It gets that much
     faster and picks up that much quicker, and still turns as it does at its own speed, so it can be steered. Everybody else: once, as ever. */
  let TX = 1; const rayX = () => (TX > 1 && K.isRay && K.isRay() ? TX : 1);
  const drive = (inp, dt) => { if (!D.on) return null; dt = Math.min(dt, .1); const rig = camera.parent, RX = rayX();
    if (wantOut) { wantOut = false; return leave(); }
    /* the stick that drives also steers, and a thumb pushed forward always leans a little: nothing sideways counts until it is meant */
    const wide = v => (Math.abs(v) < .32 ? 0 : Math.sign(v) * (Math.abs(v) - .32) / .68), raw = xr() ? wide(inp.s || 0) + wide(inp.turn || 0) : (inp.s || 0) + (inp.turn || 0), sIn = Math.sign(raw) * Math.min(1, Math.abs(raw)) ** 1.5;   /* a small push, a small turn */
    const thr = inp.f || 0, stS = Math.max(-1, Math.min(1, sIn)), st = Math.max(-1, Math.min(1, stS + look(thr, dt))), road = inTown(D.x, D.z) || (K.nearRoad && K.nearRoad(D.x, D.z, 6)), PK_ = K.parkAt, vmax = (inTown(D.x, D.z) ? 12 : PK_ && Math.hypot(D.x - PK_.x, D.z - PK_.z) < PK_.r + 12 ? 10 : road ? 50 : 20) * RX;   /* gently in town (about 45 km/h); out on the country roads it can run */
    if (thr > .05) D.v += (D.v < 0 ? 14 : 9.5) * thr * dt * RX; else if (thr < -.05) D.v += (D.v > 0 ? 13 : 3.5) * thr * dt * RX; else D.v -= Math.sign(D.v) * Math.min(Math.abs(D.v), 1.6 * dt * RX);
    if (typeof D.y === 'number' && !inTown(D.x, D.z)) { if (Math.abs(thr) < .05 && Math.abs(D.v) < 1) D.v = 0; else D.v -= 5 * Math.sin(D.grade || 0) * dt; }   /* uphill is slower, downhill quicker; standing still, it stays */
    if (D.v > vmax) D.v = Math.max(vmax, D.v - 9 * dt * RX); if (D.v < -6 * RX) D.v = -6 * RX; const vs = D.v / RX;   /* vs: the speed it turns by, its own */
    D.steer += (st - D.steer) * (1 - Math.exp(-dt / (st ? .24 : .14))); if (!st && Math.abs(D.steer) < .02) D.steer = 0; const ang = D.steer * (.5 / (1 + Math.abs(vs) * .11)), want = -Math.tan(ang) * vs / 2.8, most = 6.5 / Math.max(4, Math.abs(vs));   /* it never turns harder than it can hold the road, and eases into the turn and out of it */
    D.w = (D.w || 0) + (Math.max(-most, Math.min(most, want)) - (D.w || 0)) * (1 - Math.exp(-dt / .2)); if (!st && Math.abs(D.w) < .002) D.w = 0; const dpsi = D.w * dt; D.yaw += dpsi;
    /* your view is turned only by what the stick (or the keys, or the thumb pad) asked for, as before: what the eyes asked for turns the car under you, until its nose is where you look */
    D.sS += (stS - D.sS) * (1 - Math.exp(-dt / (stS ? .24 : .14))); if (!stS && Math.abs(D.sS) < .02) D.sS = 0; const angS = D.sS * (.5 / (1 + Math.abs(vs) * .11)), wantS = -Math.tan(angS) * vs / 2.8;
    D.wS += (Math.max(-most, Math.min(most, wantS)) - D.wS) * (1 - Math.exp(-dt / .2)); if (!stS && Math.abs(D.wS) < .002) D.wS = 0; const dview = D.wS * dt;
    if (xr()) rig.rotation.y += dview; else if (K.setYaw) { const y = rig.rotation.y + dview; K.setYaw(y); rig.rotation.y = y; }
    let nx = D.x - Math.sin(D.yaw) * D.v * dt, nz = D.z - Math.cos(D.yaw) * D.v * dt;
    let turned = 0; const S_ = Math.sin(D.yaw), C_ = Math.cos(D.yaw), sg = Math.sign(D.v) || 1, fx = -S_ * sg, fz = -C_ * sg;
    /* what it meets (n: the way out of it): head on it slows, and it is led along the side of it, so that you are never stuck against a tree or a wall */
    const glance = (ax, az, give = 1) => { const head = -(fx * ax + fz * az); if (head <= 0) return; D.v *= 1 - head * head * (1 - Math.exp(-dt * 7)) * give; if (Math.abs(D.v) < 1.2 && Math.abs(thr) > .05) D.v = sg * 1.2; const side = (fz * ax - fx * az) || .01; turned += Math.sign(side) * Math.min(1, head * 1.4) * 1.5 * dt; };
    for (const b of solids) { const x0 = b[0] - 1.3, x1 = b[1] + 1.3, z0 = b[2] - 1.3, z1 = b[3] + 1.3; if (nx <= x0 || nx >= x1 || nz <= z0 || nz >= z1) continue; const a = nx - x0, c = x1 - nx, d = nz - z0, e = z1 - nz, m = Math.min(a, c, d, e); if (m === a) { nx = x0; glance(-1, 0); } else if (m === c) { nx = x1; glance(1, 0); } else if (m === d) { nz = z0; glance(0, -1); } else { nz = z1; glance(0, 1); } }
    if (!inTown(nx, nz)) for (const e of [-1.25, 1.25]) { const px = nx + S_ * e, pz = nz + C_ * e, L = trunks().get(cellOf(px, pz)); if (L) for (let i = 0; i < L.length; i += 3) { const dx = px - L[i], dz = pz - L[i + 1], R = L[i + 2] + .95, d = Math.hypot(dx, dz) || .001; if (d < R) { nx += dx / d * (R - d); nz += dz / d * (R - d); glance(dx / d, dz / d); } } }
    { const o = soft(D, nx, nz, dt); nx = o[0]; nz = o[1]; }
    const h0 = hAt(D.x, D.z), inIt = bumps(D.x, D.z), shut = (x, z) => (!inIt && bumps(x, z)) || (K.lakeAt && K.lakeAt(x, z) && hAt(x, z) < 1) ||   /* a bridge over the water is no water (Dec 2026: every bridge used to stop the car) */ (!inTown(x, z) && Math.abs(hAt(x, z) - h0) > Math.max(.9, Math.hypot(x - D.x, z - D.z) * 1.7));   /* water, or the edge of a bridge: the parapet holds */
    if (shut(nx, nz)) { let ok = null; const l = Math.hypot(nx - D.x, nz - D.z); for (const a of [.4, -.4, .8, -.8, 1.2, -1.2, 1.57, -1.57]) { const c = Math.cos(a), q = Math.sin(a), x = D.x + (fx * c + fz * q) * l, z = D.z + (fz * c - fx * q) * l, x2 = x + (fx * c + fz * q) * .9, z2 = z + (fz * c - fx * q) * .9; if (!shut(x, z) && !shut(x2, z2)) { ok = [x, z, a]; break; } } D.v *= Math.exp(-dt * 3); if (ok) { nx = ok[0]; nz = ok[1]; turned += Math.sign(ok[2]) * 1.8 * dt; } else { nx = D.x; nz = D.z; D.v *= Math.exp(-dt * 8); turned += (D.steer < 0 ? 1 : -1) * 1.4 * dt * Math.abs(thr); } }   /* along the shore */
    if (turned) { turned = Math.max(-2 * dt, Math.min(2 * dt, turned)); D.yaw += turned; if (xr()) rig.rotation.y += turned; else if (K.setYaw) { const y = rig.rotation.y + turned; K.setYaw(y); rig.rotation.y = y; } }
    if (K.country) { nx = Math.max(K.country.x0 + 8, Math.min(K.country.x1 - 8, nx)); nz = Math.max(K.country.z0 + 8, Math.min(K.country.z1 - 8, nz)); }
    D.x = nx; D.z = nz; const s = Math.sin(D.yaw), c = Math.cos(D.yaw), hm = hAt(D.x, D.z), w = (lx, lz) => { const h = hAt(D.x + lx * c + lz * s, D.z - lx * s + lz * c); return Math.abs(h - hm) > 2.2 ? hm : h; }, fl = w(-.83, -1.4), fr = w(.83, -1.4), bl = w(-.83, 1.4), br = w(.83, 1.4);   /* the ground under each wheel: the car lies on it, all four of them */
    const pg = Math.atan2(fl + fr - bl - br, 5.6), rg = Math.max(-.4, Math.min(.4, Math.atan2(fr + br - fl - bl, 3.32))), lean = D.steer * Math.min(.03, Math.abs(D.v) * .002);
    D.pitch += (pg - D.pitch) * (1 - Math.exp(-dt / .08)); D.roll += (rg - lean - D.roll) * (1 - Math.exp(-dt / .1)); D.grade = pg;
    const hy = Math.max((fl + fr + bl + br) / 4, hm - .12); if (typeof D.y !== 'number') { D.y = D.eye = hy; } D.y += (hy - D.y) * (1 - Math.exp(-dt / .06));
    { const P = Math.sin(D.pitch), R = Math.sin(D.roll); let low = 1e9; for (const [h, lx, lz] of [[fl, -.83, -1.4], [fr, .83, -1.4], [bl, -.83, 1.4], [br, .83, 1.4]]) low = Math.min(low, D.y - lz * P + lx * R - h); if (low < -.04) D.y += -.04 - low; else if (low > .12) D.y -= low - .12; }   /* never a wheel in the earth, never all of them off it */
    D.eye += (D.y - D.eye) * (1 - Math.exp(-dt / .14)); D.eye = Math.max(D.y - .1, Math.min(D.y + .1, D.eye));   /* your eyes ride a little softer than the wheels */
    place(rig); return null; };
  let acc = 0;
  let acc2 = 0; needles();
  ticks.push((t, dt, hovered, ray) => { lastRay = ray; if (D.on) { if ((acc += dt) > .2) { acc = 0; draw(); gps(); } if ((acc2 += dt) > .08) { acc2 = 0; needles(); } return; }
    /* left far from anyone for a while, it goes home */
    /* it stays where it was left, so you can get back in and drive home */ });
  const come = (x, z, yaw) => { if (D.on) return; Object.assign(D, { x, z, yaw, v: 0, pitch: 0, roll: 0, door: 1 }); post.visible = false; pose(); draw(); gps(); };
  return { model: () => { ghost(THREE, tilt, false); const c = car.clone(true); if (D.on) ghost(THREE, tilt, true); c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); c.visible = true; const dead = []; c.traverse(o => { if (o.name === 'pink-car') dead.push(o); }); dead.forEach(o => o.removeFromParent()); return c; }, come, out() { if (D.on) wantOut = true; }, ride: { get on() { return D.on; }, drive, noLift: true, get turbo() { return TX; }, set turbo(v) { TX = [8, 20, 100].includes(+v) ? +v : 1; }, hud: 'La voiture rose · manette gauche : avancer, reculer · manette droite : tourner · W A S D ou le pavé · l’écran du tableau de bord : radio et SORTIR', get state() { return D; } },
    reset() { if (D.on) leave(); D.x = HOME.x; D.z = HOME.z; D.yaw = HOME.yaw; D.pitch = D.roll = 0; pose(); post.visible = false; gps(); }, board, home: HOME, get spot() { const c = Math.cos(HOME.yaw), s = Math.sin(HOME.yaw), x = HOME.x + 2.3 * c, z = HOME.z - 2.3 * s;   /* on the sidewalk beside it */ return { x, z, yaw: Math.atan2(x - HOME.x, z - HOME.z) }; } };
}
