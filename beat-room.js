/* ---------------------------------------------------------------------------
   BEATLINER 1000 — the drum room (Dec 24, 2026).

   A bar of sixteen steps drawn as a clock, and you stand in the middle of it.
   Sixteen pillars stand round a ring on the floor: 1.1 straight ahead, the
   bar turning clockwise. Each drum is a shape joining its hits — the kick a
   blue line, the snare a purple one, the hats a teal polygon, the rim
   yellow, the clap pink (ten drums in all) — drawn flat on the floor and again, one above the
   other, in a great cone of light overhead. A hand of light sweeps the ring
   in time; a pillar flares when its step is struck.

     the desk     in front of you (beat-desk.js): the whole BEATLINER1000 app, ten drums,
                  their sound, eight kits, the effects, what you keep, the MIDI file.
     the boards   left: the styles, each makes a new beat. Right: from above, from the front.
     the pillars  press one: the chosen drum plays there, then harder, then not.
     the sound    made here, in the page (beat-core.js): no file, no stream.

   On coming in the beat builds as in the film that inspired it: kick, then
   snare, then hats, then the rest.
   --------------------------------------------------------------------------- */
import { kit } from './town-rooms.js';
import { key } from './town-rooms2.js';
import { button, screen } from './town-rooms3.js';
import * as CORE from './beat-core.js';
import { desk as makeDesk, HUES } from './beat-desk.js';
const P = Math.PI, N = 16, SANS = '"Avenir Next", "Helvetica Neue", Arial, sans-serif', BLACK = '"Arial Black", Impact, Arial, sans-serif';
/* the ten drums, as the app has them, and the order in which they come in */
const DR = CORE.TRACKS.map((t, i) => [t.id, HUES[i]]), ORD = [0, 1, 6, 7, 5, 4, 2, 3, 8, 9], TURN = DR.map((_, d) => ORD.indexOf(d));
/* Dec 24, 2026: a light room, white like a drum machine's case, and the whole clock leaning towards you, so all sixteen pillars are seen from the door */
const TILT = P / 5.2, LIFT = 3.85;

export function mount(ctx) {
  const W = 26, D = 26, H = 13.5, T = kit(ctx, 1000, W, D, H), R = T.R, { THREE, group, ticks, put } = R, low = !!ctx.low, hd = D / 2, CZ = -1.5, RC = 5;
  Object.assign(T, { low, camera: ctx.camera, renderer: ctx.renderer, GEOS: R.GEOS, MATS: R.MATS, ticks, starts: R.starts, group, plate: '#ffffff' });
  const add = o => new THREE.MeshBasicMaterial(Object.assign({ transparent: true, depthWrite: false, toneMapped: false }, o));
  const dial = new THREE.Group(); dial.position.set(0, LIFT, CZ); dial.rotation.x = TILT; group.add(dial);   /* everything of the clock is placed in the dial's own space */
  const at = (s, r, y = 0) => { const a = s / N * P * 2; return new THREE.Vector3(Math.sin(a) * r, y, -Math.cos(a) * r); };

  /* ---- the hall ---- */
  const wallT = T.tex(512, 512, (g, w, h) => { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#f6f8fc'); s.addColorStop(1, '#dfe5ef'); g.fillStyle = s; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(120,136,170,.16)'; g.lineWidth = 2; for (let x = 0; x <= w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } }, 4, 1);
  R.shell(W, D, H, { floor: new THREE.MeshStandardMaterial({ color: '#dde3ec', roughness: .5, metalness: 0, envMap: R.ENV, envMapIntensity: .3 }), ceil: new THREE.MeshStandardMaterial({ color: '#eef1f6', roughness: 1 }), wall: T.lit(wallT, { roughness: .9 }) });
  T.sky(0xffffff, 0xe6ebf5, 3.1);
  { const plateM = new THREE.MeshStandardMaterial({ color: '#f4f6fa', roughness: .45, envMap: R.ENV, envMapIntensity: .3 }), plate = new THREE.Mesh(new THREE.CylinderGeometry(6.2, 6.05, .3, low ? 72 : 128), plateM), lip = new THREE.Mesh(new THREE.TorusGeometry(6.2, .09, 12, low ? 72 : 128), plateM); plate.position.y = -.16; lip.rotation.x = P / 2; for (const m of [plate, lip]) { m.raycast = () => {}; dial.add(m); }
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(.8, 2.6, LIFT - 1.1, 48), new THREE.MeshStandardMaterial({ color: '#d5dce8', roughness: .6 })); foot.position.set(0, (LIFT - 1.1) / 2, CZ); foot.raycast = () => {}; group.add(foot); dial.userData.foot = foot; }

  /* ---- the clock on the floor: its ring, its ticks, its numbers ---- */
  const faceT = T.tex(1024, 1024, (g, w) => { const c = w / 2, k = w / 12.4; g.clearRect(0, 0, w, w); g.strokeStyle = 'rgba(70,86,122,.6)'; g.lineWidth = 3; g.beginPath(); g.arc(c, c, RC * k, 0, P * 2); g.stroke(); g.strokeStyle = 'rgba(70,86,122,.2)'; g.lineWidth = 2; for (const r of [1.6, 3.3]) { g.beginPath(); g.arc(c, c, r * k, 0, P * 2); g.stroke(); }
    g.textAlign = 'center'; g.textBaseline = 'middle'; for (let s = 0; s < N; s++) { const a = s / N * P * 2, x = c + Math.sin(a) * 5.72 * k, y = c - Math.cos(a) * 5.72 * k, beat = s % 4 === 0; g.fillStyle = beat ? '#232b3a' : '#7d889e'; g.font = `${beat ? 800 : 600} ${beat ? 40 : 28}px ${SANS}`; g.fillText((1 + (s >> 2)) + '.' + (1 + (s & 3)), x, y); g.strokeStyle = 'rgba(70,86,122,' + (beat ? .5 : .2) + ')'; g.lineWidth = beat ? 3 : 2; g.beginPath(); g.moveTo(c + Math.sin(a) * 1.6 * k, c - Math.cos(a) * 1.6 * k); g.lineTo(c + Math.sin(a) * RC * k, c - Math.cos(a) * RC * k); g.stroke(); } });
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(12.4, 12.4), add({ map: faceT })); m.rotation.x = -P / 2; m.position.set(0, .012, 0); m.raycast = () => {}; dial.add(m); }
  const rim = new THREE.Mesh(new THREE.TorusGeometry(RC, .035, 10, low ? 72 : 128), add({ color: '#6e56f0', opacity: .85 })); rim.rotation.x = P / 2; rim.position.set(0, .05, 0); rim.raycast = () => {}; dial.add(rim);

  /* ---- sixteen pillars, and the light that leaps out of each ---- */
  const S = { b: { genre: 'Drum & bass', kit: '909', variant: '', pat: DR.map(() => Array(N).fill(0)), tp: DR.map(() => ({ ...CORE.TP_DEF })), fx: { ...CORE.FX_DEF }, bpm: 174, swing: 0 }, sel: 0, mute: DR.map(() => false), lock: DR.map(() => false), auto: true, playing: true, dev: 0, note: '', noteT: 0, H: [], hi: -1 }, mute = S.mute;
  const capG = new THREE.CylinderGeometry(.3, .34, .16, 28), stemG = new THREE.CylinderGeometry(.11, .16, .86, 18), beamG = new THREE.CylinderGeometry(.1, .17, 1, 16, 1, true).translate(0, .5, 0);
  const stemM = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .4, metalness: 0, envMap: R.ENV, envMapIntensity: .5 });
  const pill = Array.from({ length: N }, (_, s) => { const p = at(s, RC), stem = new THREE.Mesh(stemG, stemM); stem.position.set(p.x, .43, p.z); stem.raycast = () => {}; dial.add(stem);
    const cap = new THREE.Mesh(capG, new THREE.MeshBasicMaterial({ color: '#223', toneMapped: false })); cap.position.set(p.x, .94, p.z); cap.raycast = () => {}; dial.add(cap);
    const beam = new THREE.Mesh(beamG, add({ color: '#fff', opacity: 0, side: THREE.DoubleSide })); beam.position.set(p.x, 1.02, p.z); beam.scale.set(1, .01, 1); beam.raycast = () => {}; beam.visible = false; dial.add(beam);
    const k = key(T, p.x, .7, p.z, .8, 1.5, .8, 'step', () => toggle(s)); k.userData.onSelect = () => toggle(s);   /* Dec 25, 2026: a pillar makes no sound when pressed, neither a click nor its drum: it lights up, and is heard when the hand comes round */ dial.add(k); return { stem, cap, beam, k, v: 0, c: new THREE.Color('#fff'), base: new THREE.Color() }; });

  /* ---- the shapes: on the floor, and stacked in a cone overhead ---- */
  const edgeG = new THREE.CylinderGeometry(1, 1, 1, low ? 6 : 10, 1, true).rotateX(P / 2).translate(0, 0, .5), dotG = new THREE.SphereGeometry(1, low ? 10 : 16, low ? 8 : 12), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), S3 = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1), dir = new THREE.Vector3();
  const TOP = d => ({ r: 4.6 - TURN[d] * .42, y: 2.6 + TURN[d] * .53 });
  const shape = DR.map(([, col], d) => { const mk = (g, n) => { const m = new THREE.InstancedMesh(g, add({ color: col, opacity: .9 }), n); m.count = 0; m.frustumCulled = false; m.raycast = () => {}; dial.add(m); return m; }; return { e: mk(edgeG, N * 2), p: mk(dotG, N * 2), v: 0, col: new THREE.Color(col) }; });
  const draw = () => shape.forEach((sh, d) => { const hits = []; for (let s = 0; s < N; s++) if (S.b.pat[d][s]) hits.push(s); let ne = 0, np = 0; const T2 = TOP(d);
    for (const [r, y, w] of [[RC - .42, .045 + d * .006, .026], [T2.r, T2.y, .042]]) { const pts = hits.map(s => at(s, r, y)); pts.forEach((p, i) => { M4.compose(p, Q.identity(), S3.setScalar(w * (S.b.pat[d][hits[i]] > 1 ? 3.6 : 2.4))); sh.p.setMatrixAt(np++, M4); if (pts.length < 2 || (pts.length === 2 && i)) return; const q = pts[(i + 1) % pts.length]; dir.subVectors(q, p); const L = dir.length(); Q.setFromUnitVectors(Z, dir.normalize()); M4.compose(p, Q, S3.set(w, w, L)); sh.e.setMatrixAt(ne++, M4); }); }
    sh.e.count = ne; sh.p.count = np; sh.e.instanceMatrix.needsUpdate = sh.p.instanceMatrix.needsUpdate = true; });
  /* the rings the overhead shapes hang on */
  DR.forEach(([, col], d) => { const T2 = TOP(d), m = new THREE.Mesh(new THREE.TorusGeometry(T2.r, .014, 6, low ? 56 : 96), add({ color: col, opacity: .3 })); m.rotation.x = P / 2; m.position.set(0, T2.y, 0); m.raycast = () => {}; dial.add(m); });

  /* ---- the hand ---- */
  const hand = new THREE.Group(); dial.add(hand);
  { const a = new THREE.Mesh(new THREE.BoxGeometry(.05, .02, RC), add({ color: '#232b3a', opacity: .9 })); a.position.set(0, .07, -RC / 2); a.raycast = () => {}; hand.add(a);
    const b = new THREE.Mesh(new THREE.PlaneGeometry(.9, 2.6), add({ color: '#8f7cff', opacity: .16, side: THREE.DoubleSide })); b.position.set(0, 1.3, -RC); b.raycast = () => {}; hand.add(b);
    const c = new THREE.Mesh(new THREE.BoxGeometry(.03, .03, 4.5), add({ color: '#232b3a', opacity: .4 })); c.position.set(0, 2.7, -2.25); c.raycast = () => {}; hand.add(c); }
  /* the kick opens a ring on the floor; the hats sparkle in the cone */
  const kickR = new THREE.Mesh(new THREE.TorusGeometry(1, .03, 8, 64), add({ color: DR[0][1], opacity: 0 })); kickR.rotation.x = P / 2; kickR.position.set(0, .06, 0); kickR.raycast = () => {}; dial.add(kickR); let kickV = 0;
  const SP = low ? 120 : 320, spG = new THREE.BufferGeometry(), spP = new Float32Array(SP * 3); let q0 = 7; const rnd = () => (q0 = q0 * 16807 % 2147483647) / 2147483647; for (let i = 0; i < SP; i++) { const a = rnd() * P * 2, y = 2.5 + rnd() * 5, r = (1 - (y - 2.5) / 6) * 4.6 * Math.sqrt(rnd()); spP[i * 3] = Math.cos(a) * r; spP[i * 3 + 1] = y; spP[i * 3 + 2] = Math.sin(a) * r; } spG.setAttribute('position', new THREE.BufferAttribute(spP, 3));
  const spark = new THREE.Points(spG, new THREE.PointsMaterial({ size: .07, color: DR[6][1], transparent: true, opacity: .12, depthWrite: false, toneMapped: false })); spark.raycast = () => {}; spark.frustumCulled = false; dial.add(spark); let hatV = 0;
  /* the snare and the clap throw lasers down from the top of the cone to every other pillar */
  const laser = new THREE.InstancedMesh(edgeG, add({ color: '#ffffff', opacity: 0 }), 8); laser.frustumCulled = false; laser.raycast = () => {}; { const top = new THREE.Vector3(0, 7.9, 0); for (let i = 0; i < 8; i++) { const q = at(i * 2 + 1, RC, 1.1); dir.subVectors(q, top); const L = dir.length(); Q.setFromUnitVectors(Z, dir.normalize()); M4.compose(top, Q, S3.set(.022, .022, L)); laser.setMatrixAt(i, M4); } } laser.visible = false; dial.add(laser); let lasV = 0; const lasC = new THREE.Color();
  /* light bars up the walls: they jump with the beat */
  const BARS = low ? 24 : 40, barG = new THREE.BoxGeometry(.16, 1, .05).translate(0, .5, 0), bars = new THREE.InstancedMesh(barG, add({ color: '#ffffff', opacity: .8 }), BARS * 3), barV = new Float32Array(BARS * 3), barC = new THREE.Color(); bars.frustumCulled = false; bars.raycast = () => {}; group.add(bars);
  const barAt = i => { const w = Math.floor(i / BARS), k = i % BARS, u = (k + .5) / BARS * (W - 3) - (W - 3) / 2; return w === 0 ? [u, -hd + .08, 0] : w === 1 ? [-W / 2 + .08, u, P / 2] : [W / 2 - .08, u, P / 2]; }, BP = new THREE.Vector3(), UPY = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < BARS * 3; i++) bars.setColorAt(i, barC.set('#fff'));

  /* ---- the board standing left of the clock: the style, the tempo, the grid (on the far wall the rings of light covered it) ---- */
  put('box', 'plain', 6.7, 2.56, .14, -10.3 - Math.sin(.72) * .1, 3.5, -1.6 - Math.cos(.72) * .1, '#ffffff', 0, .72, 0); put('cyl', 'plain', .12, 2.3, .12, -10.37, 1.15, -1.68, '#cfd6e3'); put('cyl', 'plain', .8, .06, .8, -10.37, .03, -1.68, '#cfd6e3');
  const show = screen(T, 6.4, 2.28, 1024, 364, -10.3, 3.5, -1.6, .72, (g, w, h) => { g.fillStyle = '#f7f9fc'; g.fillRect(0, 0, w, h); g.fillStyle = '#232b3a'; g.font = `900 50px ${BLACK}`; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillText('BEATLINER 1000', 28, 62, 470); g.textAlign = 'right'; g.fillStyle = '#6e56f0'; g.font = `800 50px ${SANS}`; g.fillText(S.b.bpm + ' BPM', w - 28, 62); g.font = `700 30px ${SANS}`; g.fillStyle = '#5a667d'; g.fillText(S.b.genre.toUpperCase() + (S.b.variant ? ' · ' + S.b.variant : ''), w - 236, 58, 270);
    const x0 = 170, cw = (w - x0 - 28) / N, y0 = 78, rh = 28; DR.forEach(([nm, col], d) => { g.textAlign = 'left'; g.font = `800 22px ${SANS}`; g.fillStyle = mute[d] ? 'rgba(35,43,58,.25)' : col; g.fillText((d === S.sel ? '▸ ' : '  ') + nm, 22, y0 + d * rh + 22); for (let s = 0; s < N; s++) { g.fillStyle = S.b.pat[d][s] ? (mute[d] ? 'rgba(35,43,58,.22)' : col) : (s % 4 === 0 ? 'rgba(35,43,58,.13)' : 'rgba(35,43,58,.06)'); g.beginPath(); g.roundRect(x0 + s * cw + 4, y0 + d * rh + 4, cw - 8, rh - 8, 6); g.fill(); } }); });

  /* ---- a new beat in a style ---- */
  const WHITE = new THREE.Color('#ffffff'); const paintCaps = () => pill.forEach((p, s) => { p.base.set('#c3ccda'); for (let d = DR.length - 1; d >= 0; d--) if (S.b.pat[d][s] && !mute[d]) p.base.set(DR[d][1]).lerp(WHITE, d === S.sel ? 0 : .35); });
  let desk = null; const fresh = () => { draw(); paintCaps(); show(); if (desk) desk.paint(); };
  /* the beat in hand, and the ones before it */
  const copy = () => structuredClone(S.b), keep = () => { S.H.splice(S.hi + 1); S.H.push(copy()); if (S.H.length > 50) S.H.shift(); S.hi = S.H.length - 1; }, tuned = () => { if (kitS) kitS.set(S.b); show(); }, lay = b => { S.b = b; keep(); tuned(); fresh(); };
  const generate = (name = S.b.genre) => { const b = copy(); b.genre = name; lay(CORE.generate(b, S.lock, S.auto)); bar = 9; };
  const hear = (d, v = .85, when = 0) => { const k = sound(); if (k) k.voice(d, Math.max(A().ac.currentTime + .01, when), v); };
  const toggle = s => { const p = S.b.pat[S.sel], v = p[s] = (p[s] + 1) % 3; if (v) { pill[s].v = 1; pill[s].c.set(DR[S.sel][1]); if (!S.playing) hear(S.sel, v > 1 ? 1 : .72); } keep(); fresh(); };

  /* ---- the drums: made here, as the app makes them, through its five effects ---- */
  let kitS = null; const A = () => R.audio(), sound = () => { const a = A(); if (!a) return null; if (!kitS) { kitS = CORE.desk(a.ac, a.out); kitS.set(S.b); } return kitS; };

  /* ---- time: what is sent ahead to the sound, and shown when its moment comes ---- */
  let next = 0, step = 0, bar = 0, open = false; const due = [];
  const layers = () => (bar < 2 ? 1 : bar < 4 ? 4 : bar < 6 ? 6 : 10);
  const flare = (s, d) => { const p = pill[s]; if (d >= 0) { p.v = 1; p.c.set(DR[d][1]); shape[d].v = 1; if (d === 1 || d === 5) { lasV = 1; lasC.set(DR[d][1]); } if (d === 0) kickV = 1; if (d > 5) hatV = 1; const e = d === 0 ? 1 : d === 1 || d === 5 ? .85 : .35; for (let i = 0; i < barV.length; i++) if (((i * 7 + s * 3 + d) % 5) < (d === 0 ? 3 : 2)) { barV[i] = Math.max(barV[i], e * (.5 + .5 * rnd())); bars.setColorAt(i, barC.set(DR[d][1])); } bars.instanceColor.needsUpdate = true; } };
  R.starts.push(() => { open = true; next = 0; step = 0; bar = 0; due.length = 0; }); R.stops.push(() => { open = false; due.length = 0; const k = kitS; kitS = null; if (k) setTimeout(() => k.stop(), 700); });
  ticks.push((t, dt, hov) => { const a = A(), now = a ? a.ac.currentTime : t, per = 60 / S.b.bpm / 4;
    if (open && S.playing && a) { const k = sound(); if (!next || next < now - .5) { next = now + .08; step = 0; } while (next < now + .2) { const L = layers(); for (let d = 0; d < DR.length; d++) { const sw = step % 2 ? per * S.b.swing / 100 * .66 : 0; if (S.b.pat[d][step] && !mute[d] && TURN[d] < L) { k.voice(d, next + sw, S.b.pat[d][step] > 1 ? 1 : .72); due.push([next + sw, step, d]); } } due.push([next, step, -1]); next += per; step = (step + 1) % N; if (!step) bar++; } }
    due.sort((p, q) => p[0] - q[0]); while (due.length && due[0][0] <= now) { const [, s, d] = due.shift(); if (d < 0) { hand.userData.s = s; hand.userData.t = now; if (desk) desk.light(s); } else flare(s, d); }
    { const s = hand.userData.s || 0, f = S.playing ? Math.min(1, (now - (hand.userData.t || now)) / per) : 0; hand.rotation.y = -(s + f) / N * P * 2; }
    pill.forEach((p, s) => { p.v = Math.max(0, p.v - dt * 3.2); const on = p.v > .01; p.beam.visible = on; if (on) { p.beam.material.color.copy(p.c); p.beam.material.opacity = p.v * .55; p.beam.scale.set(1 + p.v * .5, .3 + 3 * Math.sqrt(p.v), 1 + p.v * .5); } p.cap.material.color.copy(p.base).lerp(p.c, p.v).multiplyScalar(hov === p.k ? .78 : 1); p.cap.scale.setScalar(1 + p.v * .45 + (hov === p.k ? .12 : 0)); });
    shape.forEach(sh => { sh.v = Math.max(0, sh.v - dt * 4); const k = .3 * (1 - sh.v); sh.e.material.color.copy(sh.col).lerp(WHITE, k); sh.p.material.color.copy(sh.col); sh.e.material.opacity = .75 + sh.v * .25; });
    kickV = Math.max(0, kickV - dt * 2.6); kickR.material.opacity = kickV * .8; kickR.scale.setScalar(.4 + (1 - kickV) * (RC - .5)); rim.material.opacity = .55 + kickV * .45;
    lasV = Math.max(0, lasV - dt * 3.4); laser.visible = lasV > .02; if (laser.visible) { laser.material.color.copy(lasC); laser.material.opacity = lasV * .85; }
    hatV = Math.max(0, hatV - dt * 7); spark.material.opacity = .1 + hatV * .75; spark.rotation.y = 0;
    for (let i = 0; i < barV.length; i++) { barV[i] = Math.max(.03, barV[i] - dt * 2.4); const [x, z, ry] = barAt(i); M4.compose(BP.set(x, .3, z), Q.setFromAxisAngle(UPY, ry), S3.set(1, .2 + barV[i] * 8.5, 1)); bars.setMatrixAt(i, M4); } bars.instanceMatrix.needsUpdate = true; });

  /* ---- seen from the top (Dec 25, 2026): it is the clock that turns to face you, straight on, so nobody is lifted off the ground in a headset ---- */
  let above = false, turn = 0; const EYE = [1.6, hd - 1.6], TOPY = 4.6, TOPZ = -3, TOPS = .73, FACE = P / 2 + Math.atan2(TOPY - EYE[0], EYE[1] - TOPZ);
  ticks.push((t, dt) => { const to = above ? 1 : 0; if (turn === to) return; turn = to > turn ? Math.min(1, turn + Math.min(dt, .05) / 1.3) : Math.max(0, turn - Math.min(dt, .05) / 1.3); const k = turn * turn * (3 - 2 * turn); dial.rotation.x = TILT + (FACE - TILT) * k; dial.position.set(0, LIFT + (TOPY - LIFT) * k, CZ + (TOPZ - CZ) * k); dial.scale.setScalar(1 + (TOPS - 1) * k); const ft = dial.userData.foot; ft.visible = k < .98; ft.scale.set(1 - k * .9, Math.max(.02, 1 - k), 1 - k * .9); ft.position.y = (LIFT - 1.1) / 2 * Math.max(.02, 1 - k); });

  /* ---- the boards ---- */
  const lamp = (x, y, z, col) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.07, 14, 10), new THREE.MeshBasicMaterial({ color: col, toneMapped: false })); m.position.set(x, y, z); m.raycast = () => {}; group.add(m); return m; };
  const BZ = 7.6, post = x => { put('cyl', 'metal', .09, 2.5, .09, x, 1.25, BZ - .1, '#cfd6e3'); put('cyl', 'metal', .5, .05, .5, x, .025, BZ - .1, '#cfd6e3'); };
  post(-4.4); post(4.4);
  const GC = ['#3a8cff', '#7a5cff', '#8a6aff', '#d8453a', '#b6e03a', '#ff8a3a', '#e0a23a', '#3ac8e0', '#2fbf9a', '#e0457a', '#c9a227'];
  CORE.GENRES.forEach((nm, i) => button(T, -4.4 + (i % 2 ? .6 : -.6), 2.75 - (i >> 1) * .4, BZ, 0, nm, GC[i % GC.length], () => generate(nm)));
  for (const [txt, on] of [['VUE DE HAUT', true], ['VUE DE FACE', false]]) button(T, 4.4, on ? 2.35 : 1.95, BZ, 0, txt, '#6e56f0', () => { above = on; });
  desk = makeDesk(T, S, { z: hd - 3.35, copy, put: lay, fresh, tuned, keep, hear, step: toggle, roll: () => generate(), pick(r) { S.sel = r; if (!S.playing) hear(r); fresh(); }, run() { S.playing = !S.playing; next = 0; }, genre(n) { const G = CORE.GENRES; generate(G[(G.indexOf(S.b.genre) + n + G.length) % G.length]); },
    past(n) { const i = S.hi + n; if (!S.H[i]) return desk.say(n < 0 ? 'LE PREMIER' : 'LE DERNIER'); S.hi = i; S.b = structuredClone(S.H[i]); tuned(); fresh(); }, wipe() { const b = copy(); b.pat = b.pat.map((p, r) => S.lock[r] ? p : Array(N).fill(0)); lay(b); }, kit(n) { S.auto = !n; S.b.kit = n || CORE.bestKit(S.b); tuned(); fresh(); if (!S.playing) { const t = A() ? A().ac.currentTime : 0; [[0, .02], [6, .2], [1, .4]].forEach(([d, o]) => hear(d, .85, t + o)); } } });

  generate('Drum & bass'); bar = 0;
  R.exitDoor(0, hd - .04, P, { color: '#6e56f0' }); R.build();
  /* the others in the room hear the master's beat: all there is of it, sent each time it changes */
  const snapshot = () => ({ v: 2, b: { ...S.b, pat: S.b.pat.map(a => a.join('')), tp: S.b.tp.map(p => TK.map(k => p[k])) }, m: S.mute.map(Number), l: S.lock.map(Number), a: +S.auto, on: S.playing ? 1 : 0 }), TK = Object.keys(CORE.TP_DEF); let told = '', tellAt = 0;
  ticks.push(t => { if (t < tellAt && tellAt - t < 1) return; tellAt = t + .1; const s = JSON.stringify(snapshot()); if (s === told) return; const first = !told; told = s; if (!first) dispatchEvent(new CustomEvent('vrlab:state')); });
  const num = (v, a, b, d) => Number.isFinite(+v) ? Math.min(b, Math.max(a, Math.round(+v))) : d;
  const apply = v => { const b = v && v.b; if (!b || !Array.isArray(b.pat) || !Array.isArray(b.tp) || !b.fx) return; S.b = { genre: Object.hasOwn(CORE.GEN, b.genre) ? b.genre : S.b.genre, kit: CORE.KITS.includes(b.kit) ? b.kit : S.b.kit, variant: String(b.variant || '').slice(0, 40), pat: DR.map((_, d) => Array.from({ length: N }, (_, c) => num((b.pat[d] || '')[c], 0, 2, 0))), tp: DR.map((_, d) => Object.fromEntries(TK.map((k, i) => [k, num((b.tp[d] || [])[i], k === 'tune' ? -50 : 0, k === 'tune' ? 50 : 100, CORE.TP_DEF[k])]))), fx: Object.fromEntries(Object.keys(CORE.FX_DEF).map(k => [k, num(b.fx[k], k === 'flt' ? -50 : 0, k === 'flt' ? 50 : 100, CORE.FX_DEF[k])])), bpm: num(b.bpm, 60, 200, 120), swing: num(b.swing, 0, 75, 0) };
    DR.forEach((_, d) => { S.mute[d] = !!(v.m || [])[d]; S.lock[d] = !!(v.l || [])[d]; }); S.auto = !!v.a; if (S.playing !== !!v.on) { S.playing = !!v.on; next = 0; } bar = 9; tuned(); fresh(); told = JSON.stringify(snapshot()); };
  const view = R.api({ hud: 'Beatliner 1000 · les piliers sont les seize temps : touches-en un pour y mettre le tambour choisi · devant toi la machine : les sons, les batteries et les niveaux · à gauche les styles · la porte derrière toi ramène à la rue', start: { x: 0, z: hd - 1.6, yaw: 0 } });
  const update = view.update; view.update = (t, dt, hov, rc) => { desk.aim(rc); update(t, dt, hov); };
  return Object.assign(view, { grabConsole: desk.grab, releaseConsole: desk.release, snapshot, apply, plays: o => !/^room-(door|seat)$/.test(o.name || '') });
}
