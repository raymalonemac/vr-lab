/* ---------------------------------------------------------------------------
   DOWNTOWN — the people.

   Walkers go up and down both sidewalks at their own pace, some with a child
   by the hand, one with a dog. They step round you and round each other, wait
   at the curb for the light, cross, and turn back at the ends of the street.
   Others stand about: a line at the hot dog cart, people waiting for the bus,
   sitting on the benches, talking outside the pub, queuing at the cinema.

   Everybody is the same few shapes drawn as instances (limbs are tapered
   tubes that swing from their top end, heads and hands are balls), so a
   crowd costs three draw calls. That is for the far ones only: whoever is near
   you is a real person (people/crowd.js), dressed in the same colours.

   Come close and they speak: a bubble over the head, a hello, a kind word,
   where to find a place, what a button does (city-talk.js).
   --------------------------------------------------------------------------- */
import { dogs as makePack } from './beasts.js';
import { streetTalk } from './city-talk.js';
import { crowd, castFor, COLS, lookOf, lampLit } from './people/crowd.js';
import { PHONE, OLD, MID, FLAT } from './lean.js';
import { snowy } from './season.js';
import { wrapOf } from './city-rink.js';

export function people(K) {
  const { THREE, group, low, rnd, pick, ticks, camera, shops, spots, C } = K;
  const { RW, HALF, LEN, RY, CX, CH } = C;
  const SKIN = ['#f1c9a5', '#e0ac69', '#c68642', '#8d5524', '#5c3a1e', '#f6d7c0'], HAIR = ['#17120e', '#2b1d12', '#5a3a1c', '#8a5a2a', '#c9a45a', '#7a7a7a', '#a8321c', '#111418'];
  const TOPS = ['#1b1c1f', '#2a2f4a', '#5a1014', '#254a34', '#c8b890', '#3a3d42', '#8a1c1c', '#1f5fae', '#e9e6dc', '#e9a81c', '#6b2a6e', '#2c5a6a', '#b04a2a'], LEGS = ['#1b2a44', '#23395a', '#15171c', '#2e2e32', '#5a4a34', '#3a3028', '#0e0f12'];

  /* ---- who is out tonight ---- */
  const folk = [], used = {}, seen = {};
  let heads_ = 0, small = 0;
  /* two in three are children. `kid` says so outright; `grown` (the vendor, those outside the pub) says no; otherwise whoever is needed to keep the count */
  const person = (o) => { o.kid = o.kid ?? (!o.apron && !o.grown && small < (heads_ + 1) * .667 ? 1 : 0); heads_++; small += o.kid ? 1 : 0; const s = o.kid ? .62 + rnd() * .1 : .93 + rnd() * .14, coat = !o.kid && rnd() < .3;
    const p = Object.assign({ x: 0, z: 0, y: 0, yaw: 0, s, v: 0, ph: rnd() * 6.28, mode: 'stand', off: 0, sway: rnd() * 6.28, coat, wide: .92 + rnd() * .2,
      skin: pick(SKIN), hair: pick(HAIR), top: pick(TOPS), legs: pick(LEGS), bald: rnd() < .08, long: rnd() < .4 }, o);
    p.cast = o.apron ? 'waiter' : castFor({ kid: o.kid }, rnd, used); const c = COLS[p.cast]; if (c) { [p.skin, p.top, p.legs, p.hair] = c; p.bald = false; p.coat = false; p.long = /^f|^k[235]/.test(p.cast); p.look = seen[p.cast] = (seen[p.cast] ?? -1) + 1; const L = lookOf(p.cast, p.look); if (L) { p.hair = L.hair || p.hair; if (L.top) { const one = c[1] === c[2]; p.top = L.top; p.legs = one ? L.top : L.legs; } } } p.style = Math.floor(rnd() * 4); if (snowy() && p.cast !== 'waiter' && c) { p.wrap = wrapOf(folk.length + 7, p.cast); p.top = p.wrap.coat; p.legs = p.wrap.legs; if (p.wrap.hat) p.hair = p.wrap.hat; }   /* a coat, a hat and a scarf, in the snow */
    folk.push(p); return p; };
  const laneZ = [RW + 2.15, RW + 2.6, RW + 3.05];
  const nWalk = OLD ? 3 : MID ? 7 : low ? 14 : 30;
  for (let i = 0; i < nWalk; i++) { const side = i % 2 ? 1 : -1, dir = rnd() < .5 ? 1 : -1, lz = pick(laneZ);
    const big = i % 3 === 0, p = person({ mode: 'walk', kid: big ? 0 : 1, side, dir, lz, x: (rnd() * 2 - 1) * (LEN + 20), z: side * lz, v0: big ? 1.05 + rnd() * .6 : 1.15 + rnd() * .75 }); p.v = p.v0; p.yaw = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
    if (i % 9 === 3 || i % 9 === 6) { p.v0 = 1.0; const k = person({ mode: 'kid', kid: 1, lead: p, top: pick(['#e84a7a', '#f2c230', '#3ad0ff', '#7dff9a', '#b04adf']) }); k.x = p.x; k.z = p.z; }
    if (i === 3 || i === 12) p.dog = { ph: 0, col: i === 3 ? '#d9a44a' : '#3a2c22' }; }
  const stand = (x, z, yaw, o = {}) => person(Object.assign({ mode: 'stand', x, z, yaw }, o));
  { const v = spots.vendor; if (v) { stand(v.x, -(RW + .78), Math.PI, { top: '#e9e6dc', apron: 1 }); if (!OLD) { stand(v.x - .25, -(RW + 2.1), 0); stand(v.x + .55, -(RW + 2.3), .25); } } }
  if (!OLD) for (const w of spots.wait || []) { stand(w.x - w.side * .6, w.side * (RW + 1.55), w.side > 0 ? Math.PI : 0, { mode: 'sit', seat: .47 }); if (FLAT) continue; stand(w.x + 2.5, w.side * (RW + 1.5), w.side > 0 ? Math.PI * .9 : .2); stand(w.x - 2.9, w.side * (RW + 1.2), w.side > 0 ? Math.PI * 1.2 : -.3); }
  (spots.bench || []).forEach((b, i) => { if (i % (OLD ? 9 : MID ? 4 : 2)) return; stand(b.x - .35, b.z + b.side * .06, b.side > 0 ? 0 : Math.PI, { mode: 'sit', seat: .47 }); });   /* one place always left free, to sit */
  const shop = id => shops.find(s => s.id === id);
  { const s = shop('pub'); if (s && s.door) { const z = s.zf - s.side * 1.3; stand(s.door.x + 1.5, z, Math.PI / 2 - .25, { talk: 1, grown: 1 }); stand(s.door.x + 2.55, z + .15, -Math.PI / 2 - .05, { talk: 1, grown: 1 });   /* face to face */ stand(s.door.x - 2.2, s.zf - s.side * .7, s.side > 0 ? Math.PI : 0, { grown: 1 }); } }
  { const s = shop('cinema'); if (s) { const xc = (s.x0 + s.x1) / 2; for (let i = FLAT ? 1 : 0; i < (OLD ? 2 : 4); i++) stand(xc + 1.1 + i * .72, s.zf - s.side * (1.0 + (i % 2) * .12), -Math.PI / 2, { talk: i === 2 }); } }   /* the line for tickets, along the wall */
  for (const id of OLD ? [] : MID ? ['arcade', 'gallery'] : ['arcade', 'clothes', 'gallery', 'records']) { const s = shop(id); if (s && s.door) stand(s.door.x + 2.6 + rnd(), s.zf - s.side * .9, s.side > 0 ? .15 : Math.PI + .15); }
  if (spots.subway) stand(spots.subway.x - 2.6, spots.subway.z + 1.5, Math.PI / 2);

  /* ---- what they say when you come near ---- */
  let talk = null; try { talk = streetTalk(K, folk); } catch (e) { console.warn('city: talk did not build', e); }

  /* ---- the shapes ---- */
  const N = folk.length, dogs = folk.filter(p => p.dog), pack = makePack(THREE, { lite: low || PHONE, env: K.ENV }); dogs.forEach((p, i) => { p.dog.real = pack.add(group, i ? { coat: '#3a2418', fur: .42, scale: .92 } : { scale: 1 }); p.dog.real.hide = true; });
  const tubeG = new THREE.CylinderGeometry(.5, .4, 1, low ? 6 : 8).translate(0, -.5, 0), ballG = new THREE.SphereGeometry(.5, low ? 8 : 10, low ? 6 : 8);
  const mat = () => new THREE.MeshStandardMaterial({ roughness: .85 });
  const tubes = new THREE.InstancedMesh(tubeG, mat(), N * 10 + dogs.length * 7), balls = new THREE.InstancedMesh(ballG, mat(), N * 4 + dogs.length * 2);
  const shadeT = K.tex(64, 64, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(0,0,0,.55)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
  const shades = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: shadeT, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }), N);
  for (const m of [tubes, balls, shades]) { m.frustumCulled = false; group.add(m); } shades.renderOrder = 1;
  const c = new THREE.Color(), shoe = '#101012';
  folk.forEach((p, i) => { const t = i * 10, b = i * 4, top = p.apron ? '#e9e6dc' : p.top;
    tubes.setColorAt(t, c.set(top)); tubes.setColorAt(t + 1, c.set(p.coat ? top : p.legs)); tubes.setColorAt(t + 2, c.set(top)); tubes.setColorAt(t + 3, c.set(top));
    for (let k = 4; k < 8; k++) tubes.setColorAt(t + k, c.set(p.legs)); tubes.setColorAt(t + 8, c.set(shoe)); tubes.setColorAt(t + 9, c.set(shoe));
    balls.setColorAt(b, c.set(p.skin)); balls.setColorAt(b + 1, c.set(p.bald ? p.skin : p.hair)); balls.setColorAt(b + 2, c.set(p.skin)); balls.setColorAt(b + 3, c.set(p.skin)); });
  dogs.forEach((p, i) => { for (let k = 0; k < 7; k++) tubes.setColorAt(N * 10 + i * 7 + k, c.set(p.dog.col)); for (let k = 0; k < 2; k++) balls.setColorAt(N * 4 + i * 2 + k, c.set(p.dog.col)); });
  tubes.instanceColor.needsUpdate = true; balls.instanceColor.needsUpdate = true;

  /* ---- posing: every part is root · move to the joint · turn · size ---- */
  const R = new THREE.Matrix4(), L = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(), cam = new THREE.Vector3();
  const part = (mesh, idx, px, py, pz, rx, sx, sy, sz, rz = 0) => { L.compose(v.set(px, py, pz), q.setFromEuler(e.set(rx, 0, rz)), sc.set(sx, sy, sz)); mesh.setMatrixAt(idx, L.premultiply(R)); };
  /* the near ones, as real people: the closest few within reach, each lent a body while it is close */
  ticks.push(() => { lampLit.value = K.isDay && !K.isDay() ? .42 : 0; });
  const near = crowd({ THREE, parent: group, camera, low }), PH = PHONE, MAX = OLD ? 2 : MID ? 4 : low ? 7 : PH ? 12 : 26, REACH = low ? 13 : PH ? 20 : 36; let sortAt = 0; const zero = new THREE.Matrix4().makeScale(0, 0, 0);
  const lend = t => { if (t < sortAt && sortAt - t < 1) return; sortAt = t + .3; for (const p of folk) p.away = Math.hypot(p.x - cam.x, p.z - cam.z); const L = folk.slice().sort((a, b) => a.away - b.away); L.forEach((p, i) => { const want = i < MAX && p.away < REACH + (p.live ? 3 : 0) && cam.y < 25;
    if (want && !p.live) p.live = near.add(p.cast, { look: p.look, wrap: p.wrap, mode: p.mode === 'sit' ? 'sit' : 'stand', scale: p.kid ? p.s * 1.2 : p.s, style: p.style, seed: p.sway / 6.28, talk: p.talk, ph: p.ph }); else if (!want && p.live) { near.remove(p.live); p.live = null; } }); };
  const follow = p => { const l = p.live; l.x = p.x; l.y = p.y; l.z = p.z; l.yaw = p.yaw; l.v = p.v; l.mode = p.mode === 'sit' ? 'sit' : p.v > .05 ? 'walk' : 'stand'; l.seat = p.seat || .47; if (p.speaking) { if (p.mode !== 'sit') l.yaw = Math.atan2(cam.x - p.x, cam.z - p.z); l.talk = 1; l.told = 1; } else if (l.told) { l.told = 0; l.talk = p.talk; } };   /* whoever speaks to you turns to you */
  const pose = (p, i, t) => { const s = p.s, t0 = i * 10, b0 = i * 4, sit = p.mode === 'sit', H = sit ? p.seat + .06 : .9 * s, moving = p.v > .05, w = p.wide;
    const a = moving ? Math.sin(p.ph) * .52 : 0, a2 = moving ? Math.sin(p.ph + Math.PI) * .52 : 0, k1 = moving ? Math.max(0, Math.sin(p.ph - 1.9)) * .95 : 0, k2 = moving ? Math.max(0, Math.sin(p.ph + Math.PI - 1.9)) * .95 : 0;
    const bob = moving ? Math.abs(Math.cos(p.ph)) * .03 * s : 0, sw = moving ? 0 : Math.sin(t * .6 + p.sway) * .02, talk = p.talk ? Math.sin(t * 2.2 + p.sway) : 0;
    if (p.live) { follow(p); if (p.live.g) { if (!p.hid) { p.hid = true; for (let k = 0; k < 10; k++) tubes.setMatrixAt(t0 + k, zero); for (let k = 0; k < 4; k++) balls.setMatrixAt(b0 + k, zero); } L.compose(v.set(p.x, p.y + .02, p.z), q.identity(), sc.set(.9 * s, 1, .9 * s)); shades.setMatrixAt(i, L); return; } } p.hid = false;
    R.compose(v.set(p.x, p.y + bob, p.z), q.setFromEuler(e.set(0, p.yaw + sw, 0)), sc.set(1, 1, 1));
    const lt = .44 * s, ls = .45 * s, th = .15 * s * w;
    part(tubes, t0, 0, H + .56 * s, 0, .04, .42 * s * w, .6 * s, .25 * s * w);                                            /* chest */
    part(tubes, t0 + 1, 0, H + .08 * s, 0, 0, .36 * s * w, (p.coat ? .5 : .2) * s, (p.coat ? .3 : .23) * s * w);         /* hips, or the skirt of a coat */
    const armL = sit ? -.5 : a * .8, armR = sit ? -.5 : p.talk ? -1.1 - talk * .35 : a2 * .8;   /* an arm swings against its leg */
    part(tubes, t0 + 2, -.23 * s * w, H + .52 * s, 0, armL, .1 * s, .56 * s, .1 * s, -.06); part(tubes, t0 + 3, .23 * s * w, H + .52 * s, 0, armR, .1 * s, .56 * s, .1 * s, .06);
    const hipL = sit ? -1.5 : -a, hipR = sit ? -1.5 : -a2, kneeL = sit ? 1.5 : k1, kneeR = sit ? 1.5 : k2;
    part(tubes, t0 + 4, -.095 * s * w, H, 0, hipL, th, lt, th); part(tubes, t0 + 5, .095 * s * w, H, 0, hipR, th, lt, th);
    const kl = [-.095 * s * w, H - Math.cos(hipL) * lt, -Math.sin(hipL) * lt], kr = [.095 * s * w, H - Math.cos(hipR) * lt, -Math.sin(hipR) * lt];
    part(tubes, t0 + 6, kl[0], kl[1], kl[2], hipL + kneeL, th * .82, ls, th * .82); part(tubes, t0 + 7, kr[0], kr[1], kr[2], hipR + kneeR, th * .82, ls, th * .82);
    const fl = hipL + kneeL, fr = hipR + kneeR;
    part(tubes, t0 + 8, kl[0], kl[1] - Math.cos(fl) * ls + .03, kl[2] - Math.sin(fl) * ls - .05 * s, -Math.PI / 2, .1 * s, .26 * s, .08 * s); part(tubes, t0 + 9, kr[0], kr[1] - Math.cos(fr) * ls + .03, kr[2] - Math.sin(fr) * ls - .05 * s, -Math.PI / 2, .1 * s, .26 * s, .08 * s);
    part(balls, b0, 0, H + .7 * s, .012, 0, .2 * s, .24 * s, .21 * s);                                                                               /* head */
    part(balls, b0 + 1, 0, H + (p.long ? .69 : .735) * s, -.03 * s, 0, .215 * s, (p.long ? .3 : .19) * s, .21 * s);                                /* hair */
    part(balls, b0 + 2, -.23 * s * w - .035, H + .52 * s - Math.cos(armL) * .58 * s, -Math.sin(armL) * .58 * s, 0, .085 * s, .1 * s, .085 * s);
    part(balls, b0 + 3, .23 * s * w + .035, H + .52 * s - Math.cos(armR) * .58 * s, -Math.sin(armR) * .58 * s, 0, .085 * s, .1 * s, .085 * s);
    L.compose(v.set(p.x, p.y + .02, p.z), q.identity(), sc.set(.9 * s, 1, .9 * s)); shades.setMatrixAt(i, L);
  };
  /* a dog trots a little ahead of whoever holds the lead */
const dogPose = (p, n) => { const d = p.dog, D = d.real, x = p.x + Math.sin(p.yaw) * .55 + Math.cos(p.yaw) * .55, z = p.z + Math.cos(p.yaw) * .55 - Math.sin(p.yaw) * .55; const far = D.x === 0 && D.z === 0 || Math.hypot(x - D.x, z - D.z) > 4; if (far) { D.x = x; D.z = z; D.yaw = p.yaw; } else { D.x += (x - D.x) * .12; D.z += (z - D.z) * .12; } D.y = p.y; D.yaw += Math.atan2(Math.sin(p.yaw - D.yaw), Math.cos(p.yaw - D.yaw)) * .08; const go = p.mode === 'walk' && p.v > .12; d.still = go ? 0 : (d.still || 0) + 1; D.mode = go ? 'walk' : d.still > 150 ? 'sit' : 'stand'; D.v = p.v || 0; D.joy = .35 + .3 * Math.sin(d.still * .003); D.pant = true; const away = Math.hypot(cam.x - D.x, cam.z - D.z); D.hide = away > 60; D.look = away < 3.2 ? { x: cam.x, y: cam.y, z: cam.z } : null;
    for (let k = 0; k < 7; k++) tubes.setMatrixAt(N * 10 + n * 7 + k, zero); for (let k = 0; k < 2; k++) balls.setMatrixAt(N * 4 + n * 2 + k, zero); };

  /* ---- walking ---- */
  const END = LEN + 34, stops = [];   /* where a walker waits for the light: [x of the curb, side of the crossing it is on, which crossing] */
  CX.forEach((cx, i) => stops.push([cx - CH - .7, -1, i], [cx + CH + .7, 1, i]));
  ticks.push((t, dt) => { const d = Math.min(dt, .05); camera.getWorldPosition(cam); group.worldToLocal(cam);
    for (let i = 0; i < N; i++) { const p = folk[i];
      if (p.mode === 'walk') {
        let want = p.v0;
        /* the light: stop at the curb unless the avenue has green (the side street is held) or you are already across the line */
        for (const [sx, sd, ci] of stops) { const ahead = (sx - p.x) * p.dir; if (sd * p.dir < 0 && ahead > -.2 && ahead < 1.2 && K.signal && K.signal(ci, t)[0] !== 'g') want = 0; }
        /* people and things in the way: slow for what is dead ahead, drift to the clear side */
        let push = 0;
        const look = (ox, oz, r) => { const ax = (ox - p.x) * p.dir, lat = oz - p.z; if (ax > -.3 && ax < 2.4 && Math.abs(lat) < r + .45) { push += (lat > 0 ? -1 : 1) * (1 - ax / 2.6); if (ax < .9 && Math.abs(lat) < r + .1) want = Math.min(want, .25); } };
        look(cam.x, cam.z, .45); if (p.speaking) want = 0;   /* and stops to say it */
        for (let j = 0; j < N; j++) { const o = folk[j]; if (o === p || o.mode === 'kid') continue; if (Math.abs(o.x - p.x) < 2.6 && Math.abs(o.z - p.z) < 1.3 && (o.mode !== 'walk' || o.dir !== p.dir || o.v < p.v - .1)) look(o.x, o.z, .3); }
        p.off += (Math.max(-1, Math.min(1, push)) * .8 - p.off * .5) * d * 1.6;
        const tz = p.side * Math.max(RW + 1.5, Math.min(HALF - 1.15, p.lz + p.off * p.side * 0)) + p.off;
        p.v += Math.max(-4 * d, Math.min(1.8 * d, want - p.v)); p.x += p.dir * p.v * d; p.z += (Math.max(p.side > 0 ? RW + 1.45 : -HALF + 1.1, Math.min(p.side > 0 ? HALF - 1.1 : -RW - 1.45, tz)) - p.z) * Math.min(1, d * 3);
        p.ph += p.v * d * 4.3 / p.s; { const vz = (p.z - (p.z0 ?? p.z)) / Math.max(d, .001); p.z0 = p.z; p.drift = (p.drift || 0) + (Math.max(-.7, Math.min(.7, vz)) - (p.drift || 0)) * Math.min(1, d * 5); p.yaw = Math.atan2(p.dir * Math.max(.6, p.v), p.drift); }   /* they face the way they are really going */
        if (Math.abs(p.x) > END) { p.dir = p.x > 0 ? -1 : 1; p.lz = pick(laneZ); }                                             /* far enough: turn back */
        const inRoad = CX.some(cx => Math.abs(p.x - cx) < CH + .05); p.y += ((inRoad ? RY : 0) - p.y) * Math.min(1, d * 9);      /* down the curb and up again */
        if (p.dog) p.dog.ph += p.v * d * 9;
      } else if (p.mode === 'kid') { const a = p.lead, tx = a.x - a.dir * .1, tz = a.z + (a.side > 0 ? -.5 : .5), dx = tx - p.x, dz = tz - p.z, dist = Math.hypot(dx, dz);
        p.v = Math.min(2.2, dist * 3 + a.v * .5); if (dist > .02) { p.x += dx / dist * Math.min(dist, p.v * d); p.z += dz / dist * Math.min(dist, p.v * d); } p.v = a.v; p.ph += a.v * d * 6.4; p.yaw = a.yaw; p.y = a.y; }
      pose(p, i, t);
    }
    lend(t); near.update(t, d); dogs.forEach(dogPose); pack.update(t, d, camera);
    tubes.instanceMatrix.needsUpdate = true; balls.instanceMatrix.needsUpdate = true; shades.instanceMatrix.needsUpdate = true;
    if (talk) talk.update(Math.min(dt, .25), cam);
  });
  return { folk, talk };
}
