/* ---------------------------------------------------------------------------
   DOWNTOWN — TONNERRE BORÉAL, the roller coaster hidden far out in the park.

   In a clearing ringed by tall trees, north-east of town: 2.5 km of track,
   149 m high, a drop at 84°, 190 km/h at the bottom, a great overbanked turn,
   a camelback that lifts you out of your seat, a wave turn, a launch into a
   95 m top hat, a zero-g roll, brakes and a helix home. Steel on its first
   half and its last; the middle runs on a lattice of timber.

   It is on no map. Land the drone on the painted square by the entrance (or
   find the road), aim at the green button, press: you ride in the front row.
   The page hands over while `ride.on` is true and calls ride.drive(inp, dt).

   The track is laid by a turtle (length, yaw, pitch; or a smooth climb to a
   height), closed by a slow curve; speed comes from energy, and "up" at each
   point is where the seat pushes, so the banking is the ride's own.
   --------------------------------------------------------------------------- */
const SANS = '"Avenir Next", "Helvetica Neue", Arial, sans-serif', BLACK = '"Arial Black", Impact, "Helvetica Neue", Arial, sans-serif';
/* the track: a turtle lays it down piece by piece (length m, yaw°, pitch°), then a slow curve closes it back to the station */
function coasterTrack(SEG) {
  const D = Math.PI / 180, P = [], Z = [], RL = []; let x = -30, y = 4, z = 250, yaw = 90 * D, pit = 0, roll = 0;
  for (const sg of SEG) { if (sg[0] === 'loop') { const [, r, w] = sg, n = Math.round(2 * Math.PI * r), x0 = x, y0 = y, z0 = z, fx = Math.sin(yaw), fz = Math.cos(yaw), sx = Math.cos(yaw), sz = -Math.sin(yaw);   /* a full vertical circle, sliding sideways as it goes so the way out clears the way in */
      for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI, e = (1 - Math.cos(a / 2)) / 2; P.push([x0 + fx * r * Math.sin(a) + sx * w * e, y0 + r * (1 - Math.cos(a)), z0 + fz * r * Math.sin(a) + sz * w * e]); Z.push(''); RL.push(roll); } x = x0 + sx * w; z = z0 + sz * w; pit = 0; continue; }
    if (sg[0] === 'h') { const [, len, dy = 0, yT, zone = '', turns = 0] = sg, n = Math.round(len), y0 = y;   /* a smooth rise or fall to a height, turning as it goes */
      for (let i = 0; i < n; i++) { P.push([x, y, z]); Z.push(zone); RL.push(roll); const t = (i + .5) / n, sl = (yT - y0) * 30 * t * t * (1 - t) * (1 - t) / len; pit = Math.asin(Math.max(-.95, Math.min(.95, sl))); yaw += dy * D / n; roll += turns * 2 * Math.PI / n; x += Math.cos(pit) * Math.sin(yaw); y += Math.sin(pit); z += Math.cos(pit) * Math.cos(yaw); } pit = 0; continue; }
    const [len, dy = 0, dp = 0, zone = '', turns = 0] = sg, n = Math.round(len); for (let i = 0; i < n; i++) { P.push([x, y, z]); Z.push(zone); RL.push(roll); yaw += dy * D / n; pit += dp * D / n; roll += turns * 2 * Math.PI / n; x += Math.cos(pit) * Math.sin(yaw); y += Math.sin(pit); z += Math.cos(pit) * Math.cos(yaw); } }
  /* close: a cubic from the end back to the start */
  { const a = [x, y, z], da = [Math.cos(pit) * Math.sin(yaw), Math.sin(pit), Math.cos(pit) * Math.cos(yaw)], b = P[0], db = [1, 0, 0], d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), k = d * .45, c1 = a.map((v, i) => v + da[i] * k), c2 = b.map((v, i) => v - db[i] * k), n = Math.round(d * 1.15);
    for (let i = 0; i < n; i++) { const t = i / n, u = 1 - t; P.push([0, 1, 2].map(j => u * u * u * a[j] + 3 * u * u * t * c1[j] + 3 * u * t * t * c2[j] + t * t * t * b[j])); Z.push('home'); RL.push(roll); } }
  const N = P.length, at = i => P[(i + N) % N], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], len = a => Math.hypot(a[0], a[1], a[2]), nrm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const S = [0]; for (let i = 1; i <= N; i++) S.push(S[i - 1] + len(sub(at(i), at(i - 1)))); const L = S[N];
  const T = P.map((_, i) => nrm(sub(at(i + 1), at(i - 1))));
  /* speed, from energy: chain and launch add it, brakes take it */
  const V = new Array(N).fill(0); let v = 2.5;
  for (let i = 0; i < N; i++) { const ds = S[i + 1] - S[i], dy = at(i + 1)[1] - P[i][1], zn = Z[i]; let v2 = v * v - 2 * 9.81 * dy - 2 * ds * (.008 * 9.81 + .00012 * v * v); v = Math.sqrt(Math.max(v2, 1));
    const to = (tv, acc) => { if (v < tv) v = Math.min(tv, Math.sqrt(v * v + 2 * acc * ds)); else v = Math.max(tv, Math.sqrt(Math.max(1, v * v - 2 * acc * ds))); };
    if (zn === 'station') to(2.5, 2); else if (zn === 'drive') to(8, 3); else if (zn === 'lift') to(9, 4); else if (zn === 'launch') { if (v < 50) v = Math.min(50, Math.sqrt(v * v + 2 * 13 * ds)); } else if (zn === 'brake') { if (v > 7) v = Math.max(7, Math.sqrt(v * v - 2 * 13 * ds)); } else if (zn === 'home') to(5, 4);
    V[i] = v; }
  /* which way is up: where the seat pushes (the turn's pull and gravity together), smoothed; rolls are turned on top */
  let U = [], prev = [0, 1, 0], ref = [0, 1, 0]; const G = [];   /* ref: heads-up, carried along the track (and gently righted), so a hill that lifts you out of the seat does not turn the train over */
  for (let i = 0; i < N; i++) { const k = sub(T[(i + 1) % N], T[(i - 1 + N) % N]).map(c => c / (S[i + 1] - S[i] + (i ? S[i] - S[i - 1] : 1))), a = k.map(c => c * V[i] * V[i]); let n = [a[0], a[1] + 9.81, a[2]]; const t = T[i], d = dot(n, t); n = [n[0] - t[0] * d, n[1] - t[1] * d, n[2] - t[2] * d]; G.push(n);
    { const r0 = [ref[0], ref[1] + .04, ref[2]], dr = dot(r0, t), r1 = [r0[0] - t[0] * dr, r0[1] - t[1] * dr, r0[2] - t[2] * dr]; if (len(r1) > 1e-4) ref = nrm(r1); }
    if (len(n) > 3) { const dv = dot(n, ref); if (dv < 0) { const lat = [n[0] - ref[0] * dv, n[1] - ref[1] * dv, n[2] - ref[2] * dv]; if (len(lat) < -dv * 2.5) n = [lat[0] - ref[0] * dv, lat[1] - ref[1] * dv, lat[2] - ref[2] * dv]; else { const q = Math.max(dv, -.2 * len(lat)); n = [lat[0] + ref[0] * q, lat[1] + ref[1] * q, lat[2] + ref[2] * q]; } } prev = nrm(n); } else prev = ref; U.push(prev); }
  for (let pass = 0; pass < 3; pass++) { const W = 9, o = []; for (let i = 0; i < N; i++) { let s = [0, 0, 0]; for (let j = -W; j <= W; j++) { const u = U[(i + j + N) % N]; s[0] += u[0]; s[1] += u[1]; s[2] += u[2]; } const t = T[i], d = dot(s, t); o.push(nrm([s[0] - t[0] * d, s[1] - t[1] * d, s[2] - t[2] * d])); } U = o; }
  for (let i = 0; i < N; i++) if (RL[i]) { const t = T[i], u = U[i], c = Math.cos(RL[i]), s = Math.sin(RL[i]), w = cross(t, u); U[i] = nrm([u[0] * c + w[0] * s, u[1] * c + w[1] * s, u[2] * c + w[2] * s]); }
  const gV = G.map((n, i) => dot(n, U[i]) / 9.81), gL = G.map((n, i) => dot(n, cross(T[i], U[i])) / 9.81);
  return { P, T, U, V, S, Z, L, N, gV, gL };
}
const SEG = [
  [40, 0, 0, 'station'], [70, 90, 0, 'drive'],
  [40, 0, 40, 'lift'], [185, 0, 0, 'lift'], [40, 0, -40, 'lift'],
  [30, 0, -84], [41, 0, 0], [139, 0, 84],                                   /* the first drop */
  ['h', 150, 80, 48], ['h', 170, 110, 7],                                   /* the great overbanked turn */
  ['h', 150, 0, 64], ['h', 170, 0, 6],                                      /* camelback: out of your seat */
  ['h', 90, 90, 16], ['h', 90, 90, 6],                                      /* wave turn */
  [80, 0, 0, 'launch'], [110, 0, 88], [62, 0, -176], [110, 0, 88],            /* launch into the top hat */
  ['h', 165, 180, 34],                                                      /* low turn */
  ['loop', 26, 7],                                                           /* the loop: 52 m of it, right over your head; you come out 7 m to the side of where you went in */
  [35, 0, 0], ['h', 110, 0, 60], ['h', 45, 0, 62, '', 1], ['h', 140, 0, 20],            /* zero-g roll */
  [52, 0, 0, 'brake'], [20, 0, 0, 'brake'], ['h', 141, -270, 4, 'home'],      /* the brakes, the turn home */
];

import { slim, chipOnly } from './lean.js';
import { block } from './soft.js';
import { softBox, soften } from './soft.js';
import { rideOut } from './ride-out.js';
import { rideGroup, rideBoard } from './ride-group.js';
export function cityCoaster(K) {
  const { THREE, group, camera, low, tex, put, at, halo, pool, ticks, keys, click, ENV, C } = K, CO = K.coasterAt || { x: 820, z: -760 }, RY = C.RY;
  const k = coasterTrack(SEG), N = k.N, W = i => { const p = k.P[i]; return [CO.x + p[0], RY + p[1], CO.z + p[2]]; };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const timber = i => i > 640 && i < 1400;   /* the stretch that runs on wood */
  /* ---- rails and spine: three ribbons of four-sided tube ---- */
  { const st = low ? 2 : 1, n = Math.ceil(N / st), P = new Float32Array(n * 12 * 3), Cc = new Float32Array(n * 12 * 3), I = [], col = new THREE.Color(), RING = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    for (let q = 0; q < n; q++) { const i = (q * st) % N, p = W(i), u = k.U[i], t = k.T[i], s = cross(t, u), wood = timber(i);
      [[.62, 0, .085, wood ? '#c9ced6' : '#e0452a'], [-.62, 0, .085, wood ? '#c9ced6' : '#e0452a'], [0, -.55, wood ? .12 : .26, wood ? '#7a5a3a' : '#b3301c']].forEach(([ox, oy, r, c], tb) => { col.set(c);
        RING.forEach(([a, b], v) => { const o = (q * 12 + tb * 4 + v) * 3, dx = ox + a * r, dy = oy + b * r; P[o] = p[0] + s[0] * dx + u[0] * dy; P[o + 1] = p[1] + s[1] * dx + u[1] * dy; P[o + 2] = p[2] + s[2] * dx + u[2] * dy; Cc[o] = col.r; Cc[o + 1] = col.g; Cc[o + 2] = col.b; });
        const a0 = q * 12 + tb * 4, b0 = ((q + 1) % n) * 12 + tb * 4; for (let v = 0; v < 4; v++) { const w = (v + 1) % 4; I.push(a0 + v, b0 + v, a0 + w, a0 + w, b0 + v, b0 + w); } }); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(Cc, 3)); g.setIndex(I); g.computeVertexNormals();
    const m = new THREE.Mesh(slim(THREE, g), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .4, metalness: .6, envMap: ENV, envMapIntensity: .9 })); m.frustumCulled = false; m.raycast = () => {}; chipOnly(m); group.add(m); }
  /* ---- ties between the rails ---- */
  { const st = low ? 3 : 1.5, n = Math.floor(N / st), im = new THREE.InstancedMesh(softBox(THREE), soften([new THREE.MeshStandardMaterial({ roughness: .6, metalness: .4 })])[0], n), M = new THREE.Matrix4(), X = new THREE.Vector3(), Yv = new THREE.Vector3(), Zv = new THREE.Vector3(), c1 = new THREE.Color('#8a2416'), c2 = new THREE.Color('#6a4a30');
    for (let q = 0; q < n; q++) { const i = Math.floor(q * st) % N, p = W(i), u = k.U[i], t = k.T[i], s = cross(t, u); X.set(...s).multiplyScalar(1.3); Yv.set(...u).multiplyScalar(timber(i) ? .16 : .1); Zv.set(...t).multiplyScalar(timber(i) ? .22 : .12); M.makeBasis(X, Yv, Zv).setPosition(p[0] - u[0] * .28, p[1] - u[1] * .28, p[2] - u[2] * .28); im.setMatrixAt(q, M); im.setColorAt(q, timber(i) ? c2 : c1); }
    im.frustumCulled = false; group.add(im); }
  /* ---- what holds it up: steel columns under the steel, a lattice of timber under the wood ---- */
  for (let i = 0; i < N; i += low ? 22 : 12) { const p = W(i), u = k.U[i], h = p[1] - RY - u[1] * .8; if (u[1] < .45 || h < 2.5 || k.Z[i] === 'station') continue;
    if (timber(i)) continue; const d = .35 + h * .011, s = cross(k.T[i], u), sp = Math.min(6, 1 + h * .06);
    for (const sd of [-1, 1]) { const bx = p[0] + s[0] * sd * sp, bz = p[2] + s[2] * sd * sp, len = Math.hypot(sp, h), yaw = Math.atan2(s[0], s[2]); put('cyl', 'metal', d, len, d, (p[0] + bx) / 2, RY + h / 2, (p[2] + bz) / 2, '#e8e4da', Math.atan2(sp, h) * sd, yaw, 0); put('cyl', 'plain', d * 2.2, .5, d * 2.2, bx, RY + .25, bz, '#8a8478'); }
    if (h > 40) for (let y = 20; y < h - 6; y += 20) { const f = y / h; put('cyl', 'metal', .2, sp * 2 * (1 - f), .2, p[0], RY + y, p[2], '#e8e4da', 0, Math.atan2(s[0], s[2]), Math.PI / 2); } }
  for (let i = 644; i < 1400; i += low ? 9 : 5) { const p = W(i), u = k.U[i], h = p[1] - RY - .7; if (h < 1.5 || u[1] < .2) continue; const s = cross(k.T[i], [0, 1, 0]), l = Math.hypot(s[0], s[2]) || 1, sx = s[0] / l, sz = s[2] / l, yaw = Math.atan2(sx, sz), wd = 1.6 + h * .09;
    for (const sd of [-1, 1]) put('box', 'plain', .22, Math.hypot(h, wd - 1.2), .22, p[0] + sx * sd * (wd + 1.2) / 2, RY + h / 2, p[2] + sz * sd * (wd + 1.2) / 2, '#8a6a44', Math.atan2(wd - 1.2, h) * sd, yaw, 0);
    for (let y = 2.5; y < h; y += 5) put('box', 'plain', .14, .2, 2 * (1.2 + (wd - 1.2) * (1 - y / h)) + .4, p[0], RY + y, p[2], '#7a5a3a', 0, yaw, 0);
    if (!low && h > 6) put('box', 'plain', .12, Math.hypot(h, 2.4) * .98, .12, p[0], RY + h / 2, p[2], '#9a7a50', (i % 10 ? 1 : -1) * Math.atan2(2.4, h), yaw, 0); }
  /* catwalk and stairs up the lift */
  for (let i = 112; i < 380; i += 2) { const p = W(i), s = cross(k.T[i], k.U[i]); put('box', 'metal', 1.0, .06, 2.1, p[0] + s[0] * 1.5, p[1] - .5, p[2] + s[2] * 1.5, '#8d9399', -Math.asin(k.T[i][1]), Math.atan2(-k.T[i][0], -k.T[i][2]), 0); if (i % 6 === 0) put('box', 'metal', .05, 1.1, .05, p[0] + s[0] * 2, p[1] + .05, p[2] + s[2] * 2, '#f2c81f'); }
  { const p = W(k.gV.length ? 372 : 0); put('sph', 'glow', .5, .5, .5, p[0], p[1] + 3, p[2], '#ff2a1c'); halo(p[0], p[1] + 3, p[2], '#ff2a1c', 'l', 1.2); }
  /* ---- the station ---- */
  const S0 = W(0), sx0 = S0[0], sz0 = S0[2], PLAT = { x: sx0 + 18, z: sz0 + 3.4 }, PAD = { x: sx0 + 46, z: sz0 + 34 };
  put('box', 'plain', 46, 3.3, 5, sx0 + 18, RY + 1.65, sz0 + 4.2, '#b9b2a2'); put('box', 'plain', 46, 3.3, 3, sx0 + 18, RY + 1.65, sz0 - 3.2, '#b9b2a2'); put('box', 'plain', 46, .12, 5, sx0 + 18, RY + 3.36, sz0 + 4.2, '#d8c9a8');
  for (let i = 0; i < 6; i++) for (const dz of [-4.4, 6.4]) put('cyl', 'metal', .3, 5, .3, sx0 - 3 + i * 8.4, RY + 5.8, sz0 + dz, '#2a3a5a');
  put('box', 'plain', 48, .3, 7, sx0 + 18, RY + 8.5, sz0 - 1.4, '#1f4a6a', .22); put('box', 'plain', 48, .3, 7, sx0 + 18, RY + 8.5, sz0 + 4.2, '#1f4a6a', -.22);
  for (let i = 0; i < 12; i++) { put('sph', 'glow', .22, .16, .22, sx0 - 3 + i * 4, RY + 7.9, sz0 + 1.4, '#fff2c8'); if (i % 3 === 0) halo(sx0 - 3 + i * 4, RY + 7.8, sz0 + 1.4, '#ffe2b0', 'l', .5); }
  put('box', 'plain', 3, 2.6, 2.4, sx0 + 38, RY + 4.7, sz0 + 5.2, '#2a3a5a'); put('box', 'glass', 2.6, 1.2, .1, sx0 + 38, RY + 5.2, sz0 + 3.96, '#bfe0f2');   /* the operator's booth */
  for (let i = 0; i < 5; i++) put('box', 'plain', 6, .33, 1.1, sx0 + 44, RY + .17 + i * .66, sz0 + 7.2 + (4 - i) * 1.1, '#b9b2a2');   /* steps up to the platform */
  for (let i = 0; i < 9; i++) { put('box', 'metal', .06, 1, .06, sx0 - 2 + i * 5, RY + 3.9, sz0 + 6.6, '#f2c81f'); put('box', 'metal', 5, .06, .06, sx0 + .5 + i * 5, RY + 4.35, sz0 + 6.6, '#f2c81f'); }
  pool(PLAT.x, PLAT.z, 50, 14, '#ffe2b0', .5);
  { const t = tex(1024, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#0c1a3a'); gr.addColorStop(.5, '#16406a'); gr.addColorStop(1, '#0c1a3a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 5; i++) { g.strokeStyle = `rgba(${90 + i * 30},255,${190 - i * 20},.35)`; g.lineWidth = 10; g.beginPath(); g.moveTo(0, 40 + i * 18); g.bezierCurveTo(w * .3, i * 30, w * .6, 120 + i * 10, w, 30 + i * 22); g.stroke(); }
      g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 104px ${BLACK}`; g.shadowColor = '#7dffd8'; g.shadowBlur = 24; g.fillText('TONNERRE BORÉAL', w / 2, 118, w - 60); g.shadowBlur = 0; g.font = `600 34px ${SANS}`; g.fillStyle = '#bfe8ff'; g.fillText('149 m  ·  190 km/h  ·  2,5 km', w / 2, 206); });
    for (const [z, ry] of [[sz0 + 6.9, 0], [sz0 + 6.7, Math.PI]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(16, 4), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); m.position.set(sx0 + 18, RY + 11.6, z); m.rotation.y = ry; group.add(m); }
    for (const dx of [-7, 7]) put('cyl', 'metal', .3, 4, .3, sx0 + 18 + dx, RY + 9.6, sz0 + 6.8, '#2a3a5a'); }
  /* the landing square, the button, how to ride. Dec 25, 2026: the ground of the clearing is a metre and a half higher than the town's here, and the button was under it: all this stands on the ground as it is */
  const RY0 = RY, rise = (x, z, r) => { let h = RY0; if (K.heightAt) for (const a of [0, -r, r]) for (const b of [0, -r, r]) h = Math.max(h, K.heightAt(x + a, z + b)); return h; };
  { const RY = rise(PAD.x, PAD.z, 4.5) + .02;
  put('box', 'paint', 9, .02, 9, PAD.x, RY + .05, PAD.z, '#f2c81f'); put('box', 'paint', 8, .024, 8, PAD.x, RY + .055, PAD.z, '#2c2d31'); put('box', 'paint', 4.6, .028, .7, PAD.x, RY + .06, PAD.z, '#f2c81f'); put('box', 'paint', .7, .028, 4.6, PAD.x, RY + .062, PAD.z, '#f2c81f');
  for (const [dx, dz] of [[-4.2, -4.2], [4.2, -4.2], [-4.2, 4.2], [4.2, 4.2]]) { put('cyl', 'glow', .2, .1, .2, PAD.x + dx, RY + .08, PAD.z + dz, '#4aa8ff'); halo(PAD.x + dx, RY + .2, PAD.z + dz, '#3a98ff', 'm', .5); }
  }
  K.coasterXYZ = k.P.filter((_, i) => i % 6 === 0).map(p => [CO.x + p[0], RY + p[1], CO.z + p[2]]); K.coasterPts = k.P.filter((_, i) => i % 3 === 0).map(p => [CO.x + p[0], CO.z + p[2]]); K.coasterPad = PAD;   /* for whoever shares the clearing */
  const BT = { x: PAD.x - 7, z: PAD.z - 2 }, GY = rise(BT.x, BT.z, 2.4); put('cyl', 'metal', .3, 1.9, .3, BT.x, GY + .15, BT.z, '#2a3a5a');
  const btn = new THREE.Mesh(new THREE.CylinderGeometry(.34, .34, .16, 24), new THREE.MeshBasicMaterial({ color: '#2aff7a', toneMapped: false })); btn.position.set(BT.x, GY + 1.2, BT.z); btn.rotation.x = .5; btn.name = 'coaster-go'; group.add(btn); keys.push(btn); halo(BT.x, GY + 1.3, BT.z, '#2aff7a', 'm', .8);
  { const t = tex(768, 512, (g, w, h) => { g.fillStyle = '#f1ecdc'; g.fillRect(0, 0, w, h); g.strokeStyle = '#16406a'; g.lineWidth = 14; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = '#16406a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 58px ${BLACK}`; g.fillText('TONNERRE BORÉAL', w / 2, 70, w - 60);
      g.fillStyle = '#1c1c20'; g.font = `600 34px ${SANS}`; ['Vise le bouton vert et appuie :', 'le train attend 30 secondes les autres.', 'Tiens-toi bien : 3 minutes, 190 km/h !', 'Regarde partout autour de toi.'].forEach((l, i) => g.fillText(l, w / 2, 150 + i * 52)); g.fillStyle = '#1f7a4e'; g.font = `700 32px ${SANS}`; g.fillText('Retour en ville : X, ou 🗺️ au téléphone,', w / 2, 392); g.fillText('puis « La rue ».', w / 2, 438); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.6), new THREE.MeshBasicMaterial({ map: t })); m.position.set(BT.x - 2.2, GY + 1.7, BT.z - .6); m.rotation.y = .5; group.add(m); { const bk = new THREE.Mesh(m.geometry, new THREE.MeshStandardMaterial({ color: '#f1ecdc', roughness: .8 })); bk.rotation.y = Math.PI; bk.position.z = -.006; m.add(bk); }   /* a plain back in the sign's own colour: nothing reads backwards from behind */ if (K.dayLift) K.dayLift(m.material); put('box', 'metal', .1, 2.6, .1, BT.x - 2.2, GY + .5, BT.z - .74, '#2a3a5a'); }

  /* the warning, on the other side of the button: fast, high, and how to stop it */
  { const t = tex(768, 512, (g, w, h) => { g.fillStyle = '#fff6d8'; g.fillRect(0, 0, w, h); g.lineWidth = 22; g.strokeStyle = '#e02a1c'; g.strokeRect(11, 11, w - 22, h - 22); g.fillStyle = '#e02a1c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 72px ${BLACK}`; g.fillText('⚠  ATTENTION', w / 2, 86); g.fillStyle = '#1c1c20'; g.font = `700 40px ${SANS}`; g.fillText('Ce manège va très vite et très haut.', w / 2, 176); g.fillText('Ça tourne, ça penche, ça plonge !', w / 2, 228);
      g.beginPath(); g.arc(120, 370, 62, 0, 7); g.fillStyle = '#ff2a2a'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#7a0f0a'; g.stroke(); g.fillStyle = '#1c1c20'; g.textAlign = 'left'; g.font = `800 40px ${SANS}`; g.fillText('Trop fort ? Vise le bouton rouge', 210, 330); g.fillText('devant toi et appuie :', 210, 380); g.fillStyle = '#e02a1c'; g.fillText('le tour s’arrête tout de suite.', 210, 432); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.6), new THREE.MeshBasicMaterial({ map: t })); m.position.set(BT.x + 2.2, GY + 1.7, BT.z - .6); m.rotation.y = -.5; group.add(m); { const bk = new THREE.Mesh(m.geometry, new THREE.MeshStandardMaterial({ color: '#fff6d8', roughness: .8 })); bk.rotation.y = Math.PI; bk.position.z = -.006; m.add(bk); }   /* a plain back in the sign's own colour: nothing reads backwards from behind */ if (K.dayLift) K.dayLift(m.material); put('box', 'metal', .1, 2.6, .1, BT.x + 2.2, GY + .5, BT.z - .74, '#2a3a5a'); }

  /* ---- the train: five cars, two rows each; you sit front left ---- */
  const carGeo = first => { const P = [], Nn = [], Cc = [], col = new THREE.Color(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), Sc = new THREE.Vector3(1, 1, 1);
    const box = (c, w, h, d, x, y, z, rx = 0) => { const g = block(THREE, w, h, d).toNonIndexed(); g.applyMatrix4(M.compose(V.set(x, y, z), Q.setFromEuler(E.set(rx, 0, 0)), Sc)); col.set(c); const p = g.attributes.position.array, n = g.attributes.normal.array; for (let i = 0; i < p.length; i += 3) { P.push(p[i], p[i + 1], p[i + 2]); Nn.push(n[i], n[i + 1], n[i + 2]); Cc.push(col.r, col.g, col.b); } };
    const add = (c, g) => { col.set(c); const p = g.attributes.position.array, n = g.attributes.normal.array; for (let i = 0; i < p.length; i += 3) { P.push(p[i], p[i + 1], p[i + 2]); Nn.push(n[i], n[i + 1], n[i + 2]); Cc.push(col.r, col.g, col.b); } }, knob = (x, y, z) => add('#e01818', new THREE.CylinderGeometry(.05, .06, .05, 14).translate(x, y, z).toNonIndexed());   /* a red button at every seat */
    box('#16406a', 1.9, .16, 2.3, 0, .2, 0); box('#16406a', 1.9, .5, .12, 0, .5, 1.1); for (const sd of [-1, 1]) box('#1f5a8a', .1, .55, 2.3, sd * .95, .5, 0);
    if (first) { box('#16406a', 1.7, .5, .9, 0, .42, -1.5, .35); box('#7dffd8', 1.2, .08, .5, 0, .72, -1.4, .35); }
    for (const rz of [-.45, .65]) for (const sx of [-.45, .45]) { box('#1c1c20', .7, .12, .6, sx, .48, rz); box('#1c1c20', .7, .9, .12, sx, .95, rz + .34, -.12); box('#f2c81f', .08, .08, .5, sx, .92, rz - .28); box('#f2c81f', .5, .1, .1, sx, .92, rz - .5); knob(sx, .985, rz - .5); }
    for (const z of [-.8, .8]) for (const sd of [-1, 1]) box('#2a2a2e', .16, .3, .36, sd * .62, .0, z);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(Cc, 3)); return g; };
  const carM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .4, metalness: .4, envMap: ENV, envMapIntensity: .8 }), g1 = carGeo(true), g2 = carGeo(false), cars = [0, 1, 2, 3, 4].map(i => { const m = new THREE.Mesh(i ? g2 : g1, carM); m.matrixAutoUpdate = false; m.frustumCulled = false; group.add(m); return m; });
  /* where the track is at s metres along it */
  const fr = { p: new THREE.Vector3(), t: new THREE.Vector3(), u: new THREE.Vector3(), x: new THREE.Vector3(), v: 0, z: '' };
  const frameAt = s => { s = ((s % k.L) + k.L) % k.L; let i = Math.min(N - 1, Math.floor(s / k.L * N)); while (i > 0 && k.S[i] > s) i--; while (i < N - 1 && k.S[i + 1] < s) i++; const j = (i + 1) % N, f = Math.max(0, Math.min(1, (s - k.S[i]) / (k.S[i + 1] - k.S[i]))), a = k.P[i], b = k.P[j];
    fr.p.set(CO.x + a[0] + (b[0] - a[0]) * f, RY + a[1] + (b[1] - a[1]) * f, CO.z + a[2] + (b[2] - a[2]) * f); fr.t.set(k.T[i][0] + (k.T[j][0] - k.T[i][0]) * f, k.T[i][1] + (k.T[j][1] - k.T[i][1]) * f, k.T[i][2] + (k.T[j][2] - k.T[i][2]) * f).normalize();
    fr.u.set(k.U[i][0] + (k.U[j][0] - k.U[i][0]) * f, k.U[i][1] + (k.U[j][1] - k.U[i][1]) * f, k.U[i][2] + (k.U[j][2] - k.U[i][2]) * f); fr.u.addScaledVector(fr.t, -fr.u.dot(fr.t)).normalize(); fr.x.crossVectors(fr.t, fr.u); fr.v = k.V[i] + (k.V[j] - k.V[i]) * f; fr.z = k.Z[i]; return fr; };
  const Mb = new THREE.Matrix4(), nz = new THREE.Vector3(), Qr = new THREE.Quaternion(), Qy = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), hv = new THREE.Vector3();
  /* seats: four to a car, the first two in front, side by side, then the row behind, and so on. x, y, z: the eyes, in the car's frame */
  const SEATS = Array.from({ length: 20 }, (_, i) => ({ c: i >> 2, x: i & 1 ? .45 : -.45, y: 1.24, z: i & 2 ? .8 : -.3, up: i > 1 ? .3 : 0, bar: (i & 2 ? .65 : -.45) - .5 }));
  /* my red button, on the bar before my own seat: enough, let me off */
  const stopB = new THREE.Mesh(new THREE.CylinderGeometry(.075, .085, .07, 20), new THREE.MeshBasicMaterial({ color: '#ff2a2a', toneMapped: false })), Ml = new THREE.Matrix4(); stopB.matrixAutoUpdate = false; stopB.frustumCulled = false; stopB.name = 'coaster-stop'; group.add(stopB); keys.push(stopB);
  const G = rideGroup(K, { k: 'big', seats: SEATS, cars, onRun: ago => { R.t = 0; R.s = HOME; for (let a = ago; a > 0; a -= .05) step(.05); }, onIdle: () => { R.t = 0; R.s = HOME; train(HOME); } });
  const train = s => { for (let c = 0; c < 5; c++) { const f = frameAt(s - c * 2.7); Mb.makeBasis(f.x, f.u, nz.copy(f.t).negate()).setPosition(f.p.x + f.u.x * .12, f.p.y + f.u.y * .12, f.p.z + f.u.z * .12); cars[c].matrix.copy(Mb); } { const q = SEATS[Math.max(0, G.me)]; stopB.matrix.multiplyMatrices(cars[q.c].matrix, Ml.makeRotationX(.35).setPosition(q.x, 1.0, q.bar)); } G.place(); stopB.matrixWorldNeedsUpdate = true; };
  const HOME = 16, step = dt => { R.t += dt; if (R.t > 3.5 && R.s < k.L + HOME) R.s += Math.max(1.2, frameAt(R.s).v) * dt; };
  /* ---- sound: wind and rumble with speed, the chain's clack on the lift ---- */
  const snd = (() => { let ac, out, lp, hiss, rum, on = false, clack = 0;
    const start = () => { try { ac = globalThis.__vrlabAC || (globalThis.__vrlabAC = new (window.AudioContext || window.webkitAudioContext)()); if (ac.state === 'suspended') ac.resume(); out = ac.createGain(); out.gain.value = 0; out.connect(ac.destination);
        const n = ac.createBufferSource(), buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), ch = buf.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; n.buffer = buf; n.loop = true; lp = ac.createBiquadFilter(); lp.type = 'bandpass'; lp.frequency.value = 500; lp.Q.value = .5; hiss = ac.createGain(); n.connect(lp); lp.connect(hiss); hiss.connect(out); n.start();
        const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 40; rum = ac.createGain(); rum.gain.value = 0; const f2 = ac.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = 160; o.connect(f2); f2.connect(rum); rum.connect(out); o.start(); snd.o = o; snd.n = n; on = true; } catch (_) { on = false; } };
    return { set(v, zone, dt) { if (!on) { start(); if (!on) return; } const t = ac.currentTime, q = Math.min(1, v / 52); out.gain.setTargetAtTime(.5, t, .2); hiss.gain.setTargetAtTime(.02 + q * q * .5, t, .1); lp.frequency.setTargetAtTime(300 + q * 1800, t, .1); rum.gain.setTargetAtTime(q * .16, t, .1); snd.o.frequency.setTargetAtTime(30 + q * 50, t, .1);
        if (zone === 'lift' && (clack -= dt) <= 0) { clack = .16; const o = ac.createOscillator(), g = ac.createGain(); o.type = 'square'; o.frequency.value = 180; g.gain.setValueAtTime(.05, t); g.gain.exponentialRampToValueAtTime(.001, t + .05); o.connect(g).connect(out); o.start(t); o.stop(t + .06); } },
      stop() { if (!on) return; on = false; const t = ac.currentTime, o2 = out; out.gain.setTargetAtTime(0, t, .3); setTimeout(() => { try { snd.o.stop(); snd.n.stop(); o2.disconnect(); } catch (_) {} }, 1500); } }; })();
  /* ---- riding ---- */
  const R = { on: false, s: HOME, t: 0, h0: new THREE.Vector3() }, xr = () => !!(K.renderer && K.renderer.xr && K.renderer.xr.isPresenting);
  train(HOME); const board1 = rideBoard(K, G, [[BT.x, GY + 2.35, BT.z - .3, 0, 1.9], [sx0 + 27, RY + 5.6, sz0 - 2.2, -Math.PI / 2 + .35, 2.6]]);
  const seat = rig => { const st = SEATS[Math.max(0, G.me)], f = frameAt(R.s - st.c * 2.7), look = xr() ? 0 : rig.rotation.y; Mb.makeBasis(f.x, f.u, nz.copy(f.t).negate()); Qr.setFromRotationMatrix(Mb); if (look) Qr.multiply(Qy.setFromAxisAngle(UP, look));
    const h = st.y + .12 + st.up, ex = f.p.x + f.x.x * st.x + f.u.x * h - f.t.x * st.z, ey = f.p.y + f.x.y * st.x + f.u.y * h - f.t.y * st.z, ez = f.p.z + f.x.z * st.x + f.u.z * h - f.t.z * st.z;
    rig.quaternion.copy(Qr); hv.copy(R.h0).applyQuaternion(Qr); rig.position.set(ex - hv.x, ey - hv.y, ez - hv.z); return f; };
  const board = () => { if (R.on || (K.flightOn && K.flightOn())) return; click(); if (G.join() < 0) return; if (K.coach) K.coach('Attention ! Ce manège va très vite et très haut. Si c’est trop fort, vise le gros bouton rouge juste devant toi et appuie : le tour s’arrête tout de suite. Tu peux l’arrêter quand tu veux.'); const rig = camera.parent; R.on = true; R.quit = false; R.h0.copy(camera.position); if (!xr()) { R.h0.set(0, camera.position.y, 0); if (K.setYaw) K.setYaw(0); rig.rotation.set(0, 0, 0); } train(R.s); seat(rig); OUT.start(() => { if (R.on) { click(); R.quit = true; } }); };
  btn.userData = { hover: 0, label: 'Monter · Tonnerre Boréal', onSelect: board };
  const OUT = rideOut(K, { on: stopB, at: [0, .105, -.06], tilt: -.75, w: .3 });   /* in a headset: both triggers, twice */
  const off = rig => { R.on = false; OUT.stop(); snd.stop(); const yaw = Math.PI; rig.quaternion.identity(); rig.rotation.set(0, yaw, 0); if (K.setYaw) K.setYaw(yaw); rig.position.y = 0; G.leave(); train(R.s); };
  stopB.userData = { hover: 0, label: 'Arrêter le tour', onSelect: () => { if (R.on) { click(); R.quit = true; } } };
  const drive = (inp, dt) => { if (!R.on) return null; dt = Math.min(dt, .1); const rig = camera.parent; if (G.tick() === 'run') step(dt);
    if (R.quit) { R.quit = false; off(rig); return { ok: false, x: PLAT.x + 26, z: PLAT.z + 12 }; }
    if (G.phase === 'run' && R.t > 3.5) { const f = frameAt(R.s); snd.set(f.v, f.z, dt); }
    if (R.s >= k.L + HOME - .5) { off(rig); return { ok: false, x: PLAT.x + 26, z: PLAT.z + 12 }; }
    train(R.s); seat(rig); return null; };
  ticks.push((t, dt, hovered) => { if (!R.on) { const p = G.tick(); if (p === 'run') step(Math.min(dt, .1)); if (p !== 'idle') train(R.s); } board1(); btn.scale.setScalar(hovered === btn ? 1.25 : 1 + Math.sin(t * 3) * .06); });
  return { group: G, follow: (v, id) => G.follow(v, id), ride: { get on() { return R.on; }, drive, noLift: true, hud: 'Tonnerre Boréal · tiens-toi bien ! · trop fort ? vise le bouton rouge devant toi pour arrêter', get state() { return R; } }, reset() { R.quit = false; if (R.on) off(camera.parent); }, track: k, pad: PAD, board, _train: train, _frame: frameAt };   /* _train(s): the empty train at s metres along (the front-page film) */
}
