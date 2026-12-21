/* ---------------------------------------------------------------------------
   ONE DINOSAUR, ALIVE. How it stands, walks, breathes, looks and roars, worked
   out bone by bone and written as one line of its kind's table (dino-kind.js).

   - Feet are planted: a foot on the ground stays where it was put until it is
     lifted, and is put down where the body will be. The legs are folded to fit
     (hip, knee, ankle), the hips ride on them.
   - The spine is one long spring: hips sway, the chest goes against them, the
     tail follows late, the head stays level.
   - The eyes look at something, always: at you, or here and there in little
     jumps; the lids close now and then, and the jaw, tongue and throat move
     with what it does.
   Angles in radians; x forward, y up, z to its right. No garbage: all in arrays.
   --------------------------------------------------------------------------- */
const { sin, cos, sqrt, abs, min, max, atan2, PI, hypot } = Math, TAU = PI * 2;
export const clamp = (x, a, b) => (x < a ? a : x > b ? b : x), ease = t => t * t * (3 - 2 * t), to = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), turn = a => a - TAU * Math.round(a / TAU);
/* a head that weighs something: it gathers speed, slows down and stops, never past the mark */
const soft = (b, k, x, w, dt) => { const V = b.vel, v = V[k] || 0, y = b[k] - x, e = Math.exp(-w * dt), q = (v + w * y) * dt; V[k] = (v - w * q) * e; return b[k] = x + (y + q) * e; };
const wob = (t, p) => sin(t * 1.13 + p * 5.1) * .5 + sin(t * .47 + p * 9.7) * .35 + sin(t * 2.31 + p * 2.3) * .15;

/* what is the same for all of a kind */
export function rigOf(K) {
  const B = K.bones, n = B.length, ix = {}; B.forEach((b, i) => { ix[b[0]] = i; }); const par = B.map(b => (b[1] === null ? -1 : ix[b[1]])), o = new Float32Array(n * 3); B.forEach((b, i) => o.set(b[2], i * 3)); const M = K.meta, at = k => [o[ix[k] * 3], o[ix[k] * 3 + 1], o[ix[k] * 3 + 2]];
  const legs = []; for (const g of M.legs || []) for (const sd of [1, -1]) { const nm = g.b.map(q => (sd > 0 ? q : q.slice(0, -1) + 'L')), P = [g.hip, g.knee, g.ankle, g.toe].map(p => [p[0], p[1], p[2] * sd]), len = [0, 1, 2].map(i => hypot(...P[i + 1].map((v, k) => v - P[i][k]))), dir = [0, 1, 2].map(i => P[i + 1].map((v, k) => (v - P[i][k]) / len[i])); legs.push({ b: nm.map(q => ix[q]), P, len, dir, fore: !!g.fore, sd, home: [P[3][0], P[3][2] * .86], h: P[3][1], off: (M.kind === 'biped' ? (sd > 0 ? 0 : .5) : (g.fore ? .25 : 0) + (sd > 0 ? 0 : .5)) % 1 }); }
  const neck = (M.neck || []).map(k => ix[k]), tail = []; for (let i = 1; i <= (M.tail || 0); i++) tail.push(ix['tail' + i]); const set = new Set(legs.flatMap(l => l.b)), sn = M.snout || [1, 1, 0];
  /* the side view of the reach: hips, then each joint of the neck, then the snout */
  const chain = [M.kind === 'biped' ? ix.hips : neck[0], ...neck].filter((v, i, a) => a.indexOf(v) === i), pts = chain.map(i => [o[i * 3], o[i * 3 + 1]]); pts.push([sn[0], sn[1]]);
  /* where the neck folds: shared out, or for a very long one mostly at its foot */
  const m = neck.length - 1, bw = m < 1 ? [] : M.kind === 'biped' ? [.26, .5, .08] : m > 4 ? [.29, .25, .18, .12, .08, .04, 0].slice(0, m) : Array(m).fill(1 / m);
  return { bw, n, ix, par, o, legs, neck, tail, set, chain, pts, M, K, hip: M.hip || 1, q: new Float32Array(n * 4), l: new Float32Array(n * 4), p: new Float32Array(n * 3) }; }

/* ---- turning things: quaternions as [x y z w] inside long arrays ---- */
const qm = (A, a, B, b, C, c) => { const ax = A[a], ay = A[a + 1], az = A[a + 2], aw = A[a + 3], bx = B[b], by = B[b + 1], bz = B[b + 2], bw = B[b + 3]; C[c] = aw * bx + ax * bw + ay * bz - az * by; C[c + 1] = aw * by - ax * bz + ay * bw + az * bx; C[c + 2] = aw * bz + ax * by - ay * bx + az * bw; C[c + 3] = aw * bw - ax * bx - ay * by - az * bz; };
const rv = (Q, i, x, y, z, O) => { const a = Q[i], b = Q[i + 1], c = Q[i + 2], w = Q[i + 3], tx = 2 * (b * z - c * y), ty = 2 * (c * x - a * z), tz = 2 * (a * y - b * x); O[0] = x + w * tx + b * tz - c * ty; O[1] = y + w * ty + c * tx - a * tz; O[2] = z + w * tz + a * ty - b * tx; return O; };
/* yaw (y), then pitch (z: nose up), then roll (x) */
const eul = (yaw, pit, rol, Q, i) => { const cy = cos(yaw / 2), sy = sin(yaw / 2), cp = cos(pit / 2), sp = sin(pit / 2), cr = cos(rol / 2), sr = sin(rol / 2), x = sy * sp, y = sy * cp, z = cy * sp, w = cy * cp; Q[i] = x * cr + w * sr; Q[i + 1] = y * cr + z * sr; Q[i + 2] = z * cr - y * sr; Q[i + 3] = w * cr - x * sr; };
const fromTo = (ax, ay, az, bx, by, bz, Q) => { let w = 1 + ax * bx + ay * by + az * bz, x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx; if (w < 1e-4) { x = 0; y = 0; z = 1; w = 0; } const l = 1 / sqrt(x * x + y * y + z * z + w * w); Q[0] = x * l; Q[1] = y * l; Q[2] = z * l; Q[3] = w * l; };
const a3 = [0, 0, 0], b3 = [0, 0, 0], q4 = new Float32Array(4), y4 = new Float32Array(4), t4 = new Float32Array(4), u4 = new Float32Array(4);

/* an animal's own body, beyond what decides for it (city-dino.js): where its feet are, how its head is held... */
export function bodyOf(R, seed = 0) { return { seed, cyc: seed % 1, vy: 0, lag: 0, lagV: 0, feet: R.legs.map(() => ({ x: 0, y: 0, z: 0, sx: 0, sy: 0, sz: 0, up: 0, sw: 0, set: 0 })), bend: 0, nyaw: 0, hp: 0, side: 0, vel: {}, yn: [], jaw: 0, lid: 0, blink: 2 + (seed * 7) % 3, ex: 0, ey: 0, tx: 0, ty: 0, hop: 0, head: [0, 0, 0], mouth: [0, 0, 0], fwd: [1, 0, 0], hq: new Float32Array(4) }; }

/* how far the neck must fold for the snout to come to a height: 0 up .. 1 down */
const snout = (R, f, up, O) => { const P = R.pts, m = P.length - 1, bi = R.M.kind === 'biped', trunk = bi ? .42 : 0, mx = R.M.maxBend || 1.35; let x = P[0][0], y = P[0][1] - max(0, f) * (bi ? .24 : .02) * R.hip, acc = 0; for (let i = 0; i < m; i++) { acc -= f * mx * (trunk ? (i ? (1 - trunk) * (R.bw[i - 1] || 0) : trunk) : R.bw[i] || 0); const a = i === m - 1 ? up : acc, dx = P[i + 1][0] - P[i][0], dy = P[i + 1][1] - P[i][1]; x += dx * cos(a) - dy * sin(a); y += dx * sin(a) + dy * cos(a); } O[0] = x; O[1] = y; return O; };
export function reachFor(R, s, height, up) { let a = -.35, b = 1; for (let i = 0; i < 12; i++) { const m = (a + b) / 2; snout(R, m, up, b3); if (b3[1] * s > height) a = m; else b = m; } snout(R, (a + b) / 2, up, b3); return { f: (a + b) / 2, x: b3[0] * s }; }

/* h: x z yaw s v (speed) turn (its rate); want: { look:[x,y,z]|null, bend 0..1, up, jaw 0..1.2, shake, alert, chew, hush } */
export function pose(R, h, b, want, t, dt, ground, out, row) {
  const { o, par, q, l, p, n, M, ix } = R, s = h.s, hip = R.hip, biped = M.kind === 'biped', sd = b.seed, v = abs(h.v), way = h.v < 0 ? -1 : 1; l.fill(0); for (let i = 0; i < n; i++) l[i * 4 + 3] = 1;
  const cY = cos(h.yaw), sY = sin(h.yaw), fr = v * v / (9.8 * hip * s), stride = max(.5, 2.3 * Math.pow(max(fr, .004), .3)) * hip * s, duty = clamp(biped ? .7 - fr * .16 : .63 - fr * .12, .36, .68);
  /* does it have to step? walking, turning, or a foot left behind */
  let left = 0; R.legs.forEach((g, i) => { const f = b.feet[i]; if (!f.set) return; const hx = h.x + (g.home[0] * cY + g.home[1] * sY) * s, hz = h.z + (-g.home[0] * sY + g.home[1] * cY) * s; left = max(left, hypot(f.x - hx, f.z - hz)); });
  const go = v > .05 ? v / stride : left > .16 * hip * s ? .62 / sqrt(hip * s * .5) : b.feet.some(f => f.up) ? .7 : 0; b.cyc = (b.cyc + go * dt) % 1; const C = b.cyc * TAU, mv = clamp(v / (.5 * sqrt(hip * s)), 0, 1), run = clamp((fr - .6) / 1.5, 0, 1);
  let gy = 0; R.legs.forEach((g, i) => { const f = b.feet[i], ph = (b.cyc + g.off) % 1, st = ph < duty, hx = h.x + (g.home[0] * cY + g.home[1] * sY) * s, hz = h.z + (-g.home[0] * sY + g.home[1] * cY) * s;
    if (!f.set || hypot(f.x - hx, f.z - hz) > stride * 1.2 + hip * s) { f.x = hx; f.z = hz; f.y = ground(hx, hz); f.set = 1; f.up = 0; }
    if (!st && !f.up && go) { f.up = 1; f.told = 0; f.sx = f.x; f.sz = f.z; f.sy = f.y; }
    if (f.up) { if (st) { f.up = 0; f.sw = 0; f.hit = 1; f.y = ground(f.x, f.z); } else { const u = (ph - duty) / (1 - duty), e = ease(u), left_ = (1 - u) * (1 - duty) / max(go, .01), ah = (stride * duty * .5 * mv + v * left_) * way, tx = hx + cY * ah, tz = hz - sY * ah; f.x = f.sx + (tx - f.sx) * e; f.z = f.sz + (tz - f.sz) * e; f.y = f.sy + (ground(tx, tz) - f.sy) * e + sin(PI * Math.pow(u, .8)) * hip * s * (.07 + .07 * mv + .16 * run); f.sw = u; f.left = left_; } }
    gy += (f.up ? ground(f.x, f.z) : f.y) / R.legs.length; });
  if (!R.legs.length) gy = h.y; b.gy = b.gy === undefined ? gy : to(b.gy, gy, 6, dt);
  /* the spine */
  soft(b, 'bend', want.bend || 0, (want.fast || 4) * 1.6, dt); const bend_ = b.bend, mx = M.maxBend || 1.35, calm = 1 - mv, br = sin(t * (1.1 + (want.alert || 0) * 1.6) * (1.6 / sqrt(hip * s)) + sd * 7);
  const trunk = biped ? .42 : 0, np = R.neck.length - 1 + (biped ? 0 : 0), roll = sin(C) * (.035 * mv + .05 * run), bob = (biped ? -cos(C * 2) : -cos(C * 2) * .4) * hip * s * (.012 * mv + .03 * run) - hip * s * (.02 * mv + .05 * run), lat = sin(C) * hip * s * .022 * mv;
  eul(h.yaw + sin(C) * .06 * mv, -bend_ * mx * trunk - .03 * run + sin(C * 2 + 1) * .012 * mv, roll + (want.bank || 0), q, 0); const hb = ix.hips; h.root = h.root || [0, 0, 0]; const ry = b.gy + (o[hb * 3 + 1] + (want.low || 0)) * s + bob - max(0, bend_) * (biped ? .24 : .02) * hip * s + br * .004 * hip * s;
  p[hb * 3] = h.x + (o[hb * 3] * cY) * s + sY * lat; p[hb * 3 + 1] = ry; p[hb * 3 + 2] = h.z - (o[hb * 3] * sY) * s + cY * lat; if (hb) { q[hb * 4] = q[0]; q[hb * 4 + 1] = q[1]; q[hb * 4 + 2] = q[2]; q[hb * 4 + 3] = q[3]; }
  const loc = (i, yaw, pit, rol) => eul(yaw, pit, rol, l, i * 4);
  /* the tail: late, long, never stiff */
  const tr = clamp(h.turn || 0, -1.2, 1.2); b.lagV += ((tr - b.lag) * 14 - b.lagV * 5) * dt; b.lag += b.lagV * dt; R.tail.forEach((i, k) => { const m = R.tail.length, u = (k + 1) / m; loc(i, (sin(C - u * 2.6 + .4) * (.07 * mv + .05 * run) + wob(t * .55 - u * 1.3, sd) * .11 * calm * u - b.lag * .16) * (6 / m), (bend_ * mx * trunk * (k < 2 ? .62 : .04) + sin(C * 2 - u * 2) * .014 * mv + wob(t * .4 - u, sd + 3) * .02) * (k ? 1 : 1), 0); });
  /* chest and neck: against the hips; down to you; towards what it looks at */
  for (const k of ['chest', 'chest2']) if (ix[k] !== undefined && !R.neck.includes(ix[k])) loc(ix[k], -sin(C) * .035 * mv, 0, -roll * .4); const L = want.look, N = R.neck, m = N.length; let yw = 0, pw = 0;
  if (L) { const hx = b.head[0] || h.x, hy = b.head[1] || ry, hz = b.head[2] || h.z, bx = p[hb * 3] + cY * R.pts[1 % R.pts.length][0] * s * .6, bz = p[hb * 3 + 2] - sY * R.pts[1 % R.pts.length][0] * s * .6; yw = clamp(turn(atan2(-(L[2] - bz), L[0] - bx) - h.yaw), -(M.maxYaw || 1.5), M.maxYaw || 1.5); pw = clamp(atan2(L[1] - hy, max(.4 * s, hypot(L[0] - hx, L[2] - hz))), -1.1, .6); } else { yw = wob(t * .23, sd + 1) * .38 * calm * (want.hush ? .2 : 1); pw = wob(t * .31, sd + 6) * .12 * calm - .05; }
  const YM = M.maxYaw || 1.5; soft(b, 'side', want.side || 0, 4, dt); soft(b, 'nyaw', clamp(yw + b.side, -YM, YM), (want.quick || 2.6) * 1.6, dt); soft(b, 'hp', min(M.maxUp || 9, pw + (want.up || 0)), (want.quick || 3) * 1.6, dt);
  /* the strain of a roar: a tremor in small ones, next to nothing in what weighs tons. The head of a long neck leads, the rest comes after, down to the shoulders */
  const sh = want.shake || 0, j1 = sh * clamp(1.3 - M.len / 11, 0, .7) * (sin(t * 23 + sd) * .5 + sin(t * 34) * .5), long = m > 5; if (long) for (let k = 0; k < m; k++) b.yn[k] = to(b.yn[k] || 0, b.nyaw, .8 + 3.2 * (k / (m - 1)) ** 2, dt);
  N.forEach((i, k) => { const last = k === m - 1, part = k === 0 && biped ? .12 : 1; loc(i, (long ? b.yn[k] : b.nyaw) * (biped ? [.12, .26, .3, .32][k + 4 - m] || 1 / m : 1 / m) + j1 * .02 + sin(C + 1.2) * .02 * mv * (last ? -1 : 1), (last ? 0 : -bend_ * mx * (1 - trunk) * (R.bw[k] || 0)) + sin(C * 2) * .012 * mv + br * .008 + j1 * .012, j1 * .012); });
  /* bones from the hips outwards; legs apart */
  const W = i => { const a = par[i]; if (a < 0) return; qm(q, a * 4, l, i * 4, q, i * 4); rv(q, a * 4, (o[i * 3] - o[a * 3]) * s, (o[i * 3 + 1] - o[a * 3 + 1]) * s, (o[i * 3 + 2] - o[a * 3 + 2]) * s, a3); p[i * 3] = p[a * 3] + a3[0]; p[i * 3 + 1] = p[a * 3 + 1] + a3[1]; p[i * 3 + 2] = p[a * 3 + 2] + a3[2]; };
  const hd = ix.head, jw = ix.jaw; b.jaw = to(b.jaw, (want.jaw || 0) + (want.chew ? max(0, sin(t * 4.2 + sd)) * .16 : 0), want.snap || 9, dt); const open = M.jawOpen || .4, jt = b.jaw + sh * sin(t * 39) * .025;
  for (let i = 0; i < n; i++) { if (R.set.has(i) || i === hb) continue;
    if (i === hd) { /* the head keeps its own level, whatever the neck does */ const a = par[i]; rv(q, a * 4, 1, 0, 0, a3); let now = atan2(a3[1], hypot(a3[0], a3[2])); rv(q, a * 4, 0, 1, 0, a3); if (a3[1] < 0) now = (now > 0 ? PI : -PI) - now; /* a neck arched right over */ loc(i, (long ? b.yn[m - 1] : b.nyaw) * (biped ? .32 : 1 / m) + j1 * .03, clamp(b.hp - now, -1.15, M.maxHead || (biped ? 1.6 : 1.9)), (want.tilt || 0) + j1 * .03 + wob(t * .3, sd + 2) * .03); }
    else if (i === jw) loc(i, (want.chew ? sin(t * 2.1 + sd) * .03 : 0), open * (1 - jt), 0);
    else if (i === ix.tong0) loc(i, 0, jt * .10 + sh * sin(t * 17) * .05, 0); else if (i === ix.tong1) loc(i, sh * sin(t * 13) * .06, -.02 + jt * .16 + sh * sin(t * 19 + 1) * .09, 0); else if (i === ix.tong2) loc(i, sh * sin(t * 15) * .1, -.22 * jt + sh * sin(t * 23 + 2) * .14, 0);
    else if (i === ix.eyeR || i === ix.eyeL || i === ix.lidR || i === ix.lidL) { const g = i === ix.eyeR || i === ix.lidR ? 1 : -1; eyeBone(R, b, i, g, want, t, dt); }
    else if (i === ix.humR || i === ix.humL) { if (biped) loc(i, 0, .12 * br * .3 + sin(C + (i === ix.humR ? 0 : PI)) * .14 * mv + (want.alert || 0) * .25, 0); } else if (i === ix.radR || i === ix.radL) { if (biped) loc(i, 0, (want.alert || 0) * .3 + sin(t * 2.3 + i) * .05, 0); }
    else if (i === ix.win1R || i === ix.win1L) { const g = i === ix.win1R ? 1 : -1; loc(i, 0, 0, -g * (want.flap || 0)); } else if (i === ix.win2R || i === ix.win2L) { const g = i === ix.win2R ? 1 : -1; loc(i, 0, 0, -g * (want.flap2 || 0)); } else if (i === ix.win3R || i === ix.win3L) { const g = i === ix.win3R ? 1 : -1; loc(i, 0, 0, -g * (want.flap2 || 0) * 1.3); }
    W(i); }
  /* the legs: from the hip to a foot that does not slide */
  eul(h.yaw, 0, 0, y4, 0); R.legs.forEach((g, li) => { const f = b.feet[li], [bf, bt, bm, bo] = g.b, a = par[bf], ph = (b.cyc + g.off) % 1; rv(q, a * 4, (o[bf * 3] - o[a * 3]) * s, (o[bf * 3 + 1] - o[a * 3 + 1]) * s, (o[bf * 3 + 2] - o[a * 3 + 2]) * s, a3); const Hx = p[a * 3] + a3[0], Hy = p[a * 3 + 1] + a3[1], Hz = p[a * 3 + 2] + a3[2];
    let heel = 0, toe = 0; if (f.up) { const u = f.sw; heel = u < .5 ? -.75 * (1 - u * 1.2) : .25 * sin((u - .5) * PI * 2) * .6; toe = -.75 * sin(PI * min(1, u * 1.15)); heel *= .4 + .6 * mv; toe *= .35 + .65 * mv; } else if (go) { const u = ph / duty; heel = -.5 * ease(clamp((u - .62) / .38, 0, 1)) * mv; }
    const tx = f.x, ty = f.y + g.h * s, tz = f.z; /* the foot's own bone, leaning over the toes */ const D = g.dir[2], ch = cos(heel), shh = sin(heel), dx = D[0] * ch - D[1] * shh, dy = D[0] * shh + D[1] * ch; rv(y4, 0, dx, dy, D[2], a3); let mxx = a3[0], my = a3[1], mz = a3[2]; let Nx = tx - mxx * g.len[2] * s, Ny = ty - my * g.len[2] * s, Nz = tz - mz * g.len[2] * s;
    const l1 = g.len[0] * s, l2 = g.len[1] * s; let ex = Nx - Hx, ey = Ny - Hy, ez = Nz - Hz, d = sqrt(ex * ex + ey * ey + ez * ez), mxL = (l1 + l2) * .995; if (d > mxL) { const k = mxL / d; ex *= k; ey *= k; ez *= k; d = mxL; Nx = Hx + ex; Ny = Hy + ey; Nz = Hz + ez; const rx = tx - Nx, rY = ty - Ny, rz = tz - Nz, rl = hypot(rx, rY, rz) || 1; mxx = rx / rl; my = rY / rl; mz = rz / rl; } ex /= d; ey /= d; ez /= d; const ca = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), sa = sqrt(1 - ca * ca), pg = g.fore ? -1 : 1; let px = cY * pg + sY * g.sd * .12, py = 0, pz = -sY * pg + cY * g.sd * .12; const k = px * ex + py * ey + pz * ez; px -= ex * k; py -= ey * k; pz -= ez * k; const pl = hypot(px, py, pz) || 1; px /= pl; py /= pl; pz /= pl;
    const kx = ex * ca + px * sa, ky = ey * ca + py * sa, kz = ez * ca + pz * sa, Kx = Hx + kx * l1, Ky = Hy + ky * l1, Kz = Hz + kz * l1;
    const lay = (i, x, y, z, r, ax, ay, az) => { rv(y4, 0, r[0], r[1], r[2], a3); fromTo(a3[0], a3[1], a3[2], ax, ay, az, t4); qm(t4, 0, y4, 0, q, i * 4); p[i * 3] = x; p[i * 3 + 1] = y; p[i * 3 + 2] = z; };
    lay(bf, Hx, Hy, Hz, g.dir[0], kx, ky, kz); let sx = Nx - Kx, sy = Ny - Ky, sz = Nz - Kz; const sl = hypot(sx, sy, sz) || 1; lay(bt, Kx, Ky, Kz, g.dir[1], sx / sl, sy / sl, sz / sl); lay(bm, Nx, Ny, Nz, g.dir[2], mxx, my, mz); eul(0, toe, 0, u4, 0); qm(y4, 0, u4, 0, q, bo * 4); p[bo * 3] = Nx + mxx * g.len[2] * s; p[bo * 3 + 1] = Ny + my * g.len[2] * s; p[bo * 3 + 2] = Nz + mz * g.len[2] * s; });
  /* remember where the head is, for the next look; then write it all down */
  if (hd !== undefined) { b.head[0] = p[hd * 3]; b.head[1] = p[hd * 3 + 1]; b.head[2] = p[hd * 3 + 2]; b.hq.set(q.subarray(hd * 4, hd * 4 + 4)); rv(q, hd * 4, (M.mouth[0] - o[hd * 3]) * s, (M.mouth[1] - o[hd * 3 + 1]) * s, 0, a3); b.mouth[0] = p[hd * 3] + a3[0]; b.mouth[1] = p[hd * 3 + 1] + a3[1]; b.mouth[2] = p[hd * 3 + 2] + a3[2]; rv(q, hd * 4, 1, 0, 0, b.fwd); }
  const base = row * n * 12, cs = ix.chest; for (let i = 0; i < n; i++) { const x = q[i * 4], y = q[i * 4 + 1], z = q[i * 4 + 2], w = q[i * 4 + 3], k = i === cs ? 1 + br * .014 + (want.puff || 0) * .035 : 1, ox = o[i * 3], oy = o[i * 3 + 1], oz = o[i * 3 + 2], sy = s * k;
    const m0 = (1 - 2 * (y * y + z * z)) * s, m1 = 2 * (x * y - z * w) * sy, m2 = 2 * (x * z + y * w) * sy, m4 = 2 * (x * y + z * w) * s, m5 = (1 - 2 * (x * x + z * z)) * sy, m6 = 2 * (y * z - x * w) * sy, m8 = 2 * (x * z - y * w) * s, m9 = 2 * (y * z + x * w) * sy, m10 = (1 - 2 * (x * x + y * y)) * sy, d = base + i * 12;
    out[d] = m0; out[d + 1] = m1; out[d + 2] = m2; out[d + 3] = p[i * 3] - (m0 * ox + m1 * oy + m2 * oz); out[d + 4] = m4; out[d + 5] = m5; out[d + 6] = m6; out[d + 7] = p[i * 3 + 1] - (m4 * ox + m5 * oy + m6 * oz); out[d + 8] = m8; out[d + 9] = m9; out[d + 10] = m10; out[d + 11] = p[i * 3 + 2] - (m8 * ox + m9 * oy + m10 * oz); } }

/* eyes: at you, or jumping from one thing to the next as eyes do; the lid comes down over them */
function eyeBone(R, b, i, g, want, t, dt) { const { l, ix, M } = R, E = M.eye; if (!E) return; const eye = i === ix.eyeR || i === ix.eyeL, ax = E.ax;
  if (i === ix.eyeR || (ix.eyeR === undefined && eye)) { b.hop -= dt; if (b.hop < 0) { b.hop = .4 + ((b.seed * 13 + t * 7.3) % 1) * 2.2; b.tx = sin(t * 91 + b.seed) * .22; b.ty = sin(t * 57 + b.seed * 3) * .10; } b.blink -= dt; if (b.blink < -.24) b.blink = 1.6 + ((t * 3.7 + b.seed * 5) % 1) * 4.5;
    const LK = want.look || want.eyes; b.ex = to(b.ex, LK ? 0 : b.tx, 28, dt); b.ey = to(b.ey, LK ? 0 : b.ty, 28, dt); }
  if (eye) { let dx = ax[0], dy = ax[1], dz = ax[2] * g; const LK = want.look || want.eyes; if (LK) { /* into the head's own directions: the eyes follow you even when the head does not */ const H = b.hq, x = LK[0] - b.head[0], y = LK[1] - b.head[1], z = LK[2] - b.head[2], k = 1 / (hypot(x, y, z) || 1); q4[0] = -H[0]; q4[1] = -H[1]; q4[2] = -H[2]; q4[3] = H[3]; rv(q4, 0, x * k, y * k, z * k, a3); const dd = a3[0] * dx + a3[1] * dy + a3[2] * dz, lim = clamp((1 - dd) * 1.2, 0, 1), w = .5 - .22 * lim; dx += a3[0] * w; dy += a3[1] * w; dz += a3[2] * w; dx += b.tx * (want.look ? .06 : .02); dy += b.ty * (want.look ? .08 : .02); } else { dx += b.ex; dy += b.ey; } const k = 1 / hypot(dx, dy, dz); fromTo(ax[0], ax[1], ax[2] * g, dx * k, dy * k, dz * k, t4); l.set(t4, i * 4); }
  else { const bl = b.blink < 0 ? sin(clamp(-b.blink / .24, 0, 1) * PI) : 0, a = max(bl, want.lid || 0) * 1.45 + .06 - (want.alert || 0) * .12, hx = ax[2] * g, hz = -ax[0], k = 1 / hypot(hx, hz), sn = sin(a * g * .5); l[i * 4] = hx * k * sn; l[i * 4 + 1] = 0; l[i * 4 + 2] = hz * k * sn; l[i * 4 + 3] = cos(a / 2); } }
