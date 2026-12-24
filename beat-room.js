/* ---------------------------------------------------------------------------
   BEATLINER 1000 — the drum room (Dec 24, 2026).

   A bar of sixteen steps drawn as a clock, and you stand in the middle of it.
   Sixteen pillars stand round a ring on the floor: 1.1 straight ahead, the
   bar turning clockwise. Each drum is a shape joining its hits — the kick a
   blue line, the snare a purple one, the hats a teal polygon, ghost notes
   yellow, the clap pink — drawn flat on the floor and again, one above the
   other, in a great cone of light overhead. A hand of light sweeps the ring
   in time; a pillar flares when its step is struck.

     the boards   left of the way in: the styles (each makes a new beat).
                  right: the five drums (press one to choose it, press it again
                  to silence it), slower, faster, play, and the dice.
     the pillars  press one: the chosen drum plays there, or stops playing there.
     the sound    made here, in the page: no file, no stream.

   On coming in the beat builds as in the film that inspired it: kick, then
   snare, then hats, then the rest.
   --------------------------------------------------------------------------- */
import { kit } from './town-rooms.js';
import { key } from './town-rooms2.js';
import { button, screen } from './town-rooms3.js';
const P = Math.PI, N = 16, SANS = '"Avenir Next", "Helvetica Neue", Arial, sans-serif', BLACK = '"Arial Black", Impact, Arial, sans-serif';
const DR = [['KICK', '#3a8cff'], ['SNARE', '#b06aff'], ['HAT', '#2fe0c0'], ['GHOST', '#ffd84a'], ['CLAP', '#ff5aa8']];
/* a style: tempo, then for each drum what is sure, and what may be added (step, chance) */
const STYLES = {
  'DnB': { bpm: 174, k: [0, 10], ko: [[14, .25], [6, .12]], s: [4, 12], h: [0, 2, 4, 6, 8, 10, 12, 14], ho: [[3, .2], [7, .25], [11, .2], [15, .3]], g: [], go: [[7, .8], [9, .8], [15, .35], [1, .2]], c: [], co: [[12, .2]] },
  'House': { bpm: 124, k: [0, 4, 8, 12], ko: [[15, .15]], s: [], so: [[4, .25], [12, .25]], h: [2, 6, 10, 14], ho: [[0, .3], [4, .3], [8, .3], [12, .3], [7, .25], [15, .3]], g: [], go: [[3, .3], [11, .3], [13, .25]], c: [4, 12], co: [] },
  'Techno': { bpm: 132, k: [0, 4, 8, 12], ko: [], s: [], so: [[12, .2]], h: [2, 6, 10, 14], ho: [[1, .5], [3, .5], [5, .5], [7, .5], [9, .5], [11, .5], [13, .5], [15, .5]], g: [], go: [[3, .4], [6, .3], [11, .4], [14, .3]], c: [], co: [[4, .5], [12, .6]] },
  'Garage': { bpm: 132, k: [0, 10], ko: [[7, .35], [14, .2]], s: [4, 12], h: [2, 6, 10, 14], ho: [[1, .2], [5, .3], [9, .2], [13, .3]], g: [], go: [[3, .5], [11, .5], [15, .5]], c: [], co: [[4, .3], [12, .3]] },
  'Trap': { bpm: 140, k: [0], ko: [[6, .5], [10, .6], [11, .3], [14, .3]], s: [8], so: [], h: [0, 2, 4, 6, 8, 10, 12, 14], ho: [[5, .4], [7, .3], [13, .5], [15, .5], [11, .3]], g: [], go: [[15, .3], [3, .2]], c: [8], co: [] },
  'Breaks': { bpm: 130, k: [0, 10], ko: [[3, .3], [6, .25], [13, .2]], s: [4, 12], h: [0, 2, 4, 6, 8, 10, 12, 14], ho: [[15, .3]], g: [], go: [[7, .6], [9, .5], [15, .4]], c: [], co: [] },
};

export function mount(ctx) {
  const W = 26, D = 26, H = 11, T = kit(ctx, 1000, W, D, H), R = T.R, { THREE, group, ticks, put, halo } = R, low = !!ctx.low, hd = D / 2, CZ = -1.5, RC = 5;
  Object.assign(T, { low, camera: ctx.camera, renderer: ctx.renderer, GEOS: R.GEOS, MATS: R.MATS, ticks, starts: R.starts, group });
  const add = o => new THREE.MeshBasicMaterial(Object.assign({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }, o));
  const at = (s, r, y = 0) => { const a = s / N * P * 2; return new THREE.Vector3(Math.sin(a) * r, y, CZ - Math.cos(a) * r); };

  /* ---- the hall ---- */
  const wallT = T.tex(512, 512, (g, w, h) => { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#05060c'); s.addColorStop(1, '#0d1020'); g.fillStyle = s; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(90,120,220,.10)'; g.lineWidth = 2; for (let x = 0; x <= w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } }, 4, 1);
  R.shell(W, D, H, { floor: new THREE.MeshStandardMaterial({ color: '#07080e', roughness: .32, metalness: .5, envMap: R.ENV, envMapIntensity: .25 }), ceil: new THREE.MeshStandardMaterial({ color: '#04050a', roughness: 1 }), wall: T.lit(wallT, { roughness: .9 }) });
  T.sky(0x8090ff, 0x101020, .55);

  /* ---- the clock on the floor: its ring, its ticks, its numbers ---- */
  const faceT = T.tex(1024, 1024, (g, w) => { const c = w / 2, k = w / 12.4; g.clearRect(0, 0, w, w); g.strokeStyle = 'rgba(150,190,255,.5)'; g.lineWidth = 3; g.beginPath(); g.arc(c, c, RC * k, 0, P * 2); g.stroke(); g.strokeStyle = 'rgba(150,190,255,.14)'; g.lineWidth = 2; for (const r of [1.6, 3.3]) { g.beginPath(); g.arc(c, c, r * k, 0, P * 2); g.stroke(); }
    g.textAlign = 'center'; g.textBaseline = 'middle'; for (let s = 0; s < N; s++) { const a = s / N * P * 2, x = c + Math.sin(a) * 5.72 * k, y = c - Math.cos(a) * 5.72 * k, beat = s % 4 === 0; g.fillStyle = beat ? 'rgba(235,242,255,.95)' : 'rgba(170,190,235,.6)'; g.font = `${beat ? 800 : 600} ${beat ? 40 : 28}px ${SANS}`; g.fillText((1 + (s >> 2)) + '.' + (1 + (s & 3)), x, y); g.strokeStyle = 'rgba(150,190,255,' + (beat ? .5 : .2) + ')'; g.lineWidth = beat ? 3 : 2; g.beginPath(); g.moveTo(c + Math.sin(a) * 1.6 * k, c - Math.cos(a) * 1.6 * k); g.lineTo(c + Math.sin(a) * RC * k, c - Math.cos(a) * RC * k); g.stroke(); } });
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(12.4, 12.4), add({ map: faceT })); m.rotation.x = -P / 2; m.position.set(0, .012, CZ); m.raycast = () => {}; group.add(m); }
  const rim = new THREE.Mesh(new THREE.TorusGeometry(RC, .035, 10, low ? 72 : 128), add({ color: '#9fc0ff', opacity: .85 })); rim.rotation.x = P / 2; rim.position.set(0, .05, CZ); rim.raycast = () => {}; group.add(rim);

  /* ---- sixteen pillars, and the light that leaps out of each ---- */
  const pat = DR.map(() => new Uint8Array(N)), mute = DR.map(() => false); let sel = 0, style = 'DnB', bpm = 174, playing = true;
  const capG = new THREE.CylinderGeometry(.3, .34, .16, 28), stemG = new THREE.CylinderGeometry(.11, .16, .86, 18), beamG = new THREE.CylinderGeometry(.1, .17, 1, 16, 1, true).translate(0, .5, 0);
  const stemM = new THREE.MeshStandardMaterial({ color: '#141824', roughness: .35, metalness: .7, envMap: R.ENV, envMapIntensity: .5 });
  const pill = Array.from({ length: N }, (_, s) => { const p = at(s, RC), stem = new THREE.Mesh(stemG, stemM); stem.position.set(p.x, .43, p.z); stem.raycast = () => {}; group.add(stem);
    const cap = new THREE.Mesh(capG, new THREE.MeshBasicMaterial({ color: '#223', toneMapped: false })); cap.position.set(p.x, .94, p.z); cap.raycast = () => {}; group.add(cap);
    const beam = new THREE.Mesh(beamG, add({ color: '#fff', opacity: 0, side: THREE.DoubleSide })); beam.position.set(p.x, 1.02, p.z); beam.scale.set(1, .01, 1); beam.raycast = () => {}; beam.visible = false; group.add(beam);
    const k = key(T, p.x, .7, p.z, .8, 1.5, .8, 'step', () => toggle(s)); return { stem, cap, beam, k, v: 0, c: new THREE.Color('#fff'), base: new THREE.Color() }; });

  /* ---- the shapes: on the floor, and stacked in a cone overhead ---- */
  const edgeG = new THREE.CylinderGeometry(1, 1, 1, low ? 6 : 10, 1, true).rotateX(P / 2).translate(0, 0, .5), dotG = new THREE.SphereGeometry(1, low ? 10 : 16, low ? 8 : 12), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), S3 = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1), dir = new THREE.Vector3();
  const TOP = d => ({ r: 4.5 - d * .62, y: 3.7 + d * 1.05 });
  const shape = DR.map(([, col], d) => { const mk = (g, n) => { const m = new THREE.InstancedMesh(g, add({ color: col, opacity: .9 }), n); m.count = 0; m.frustumCulled = false; m.raycast = () => {}; group.add(m); return m; }; return { e: mk(edgeG, N * 2), p: mk(dotG, N * 2), v: 0, col: new THREE.Color(col) }; });
  const draw = () => shape.forEach((sh, d) => { const hits = []; for (let s = 0; s < N; s++) if (pat[d][s]) hits.push(s); let ne = 0, np = 0; const T2 = TOP(d);
    for (const [r, y, w] of [[RC - .42, .045 + d * .012, .028], [T2.r, T2.y, .045]]) { const pts = hits.map(s => at(s, r, y)); pts.forEach((p, i) => { M4.compose(p, Q.identity(), S3.setScalar(w * 2.6)); sh.p.setMatrixAt(np++, M4); if (pts.length < 2 || (pts.length === 2 && i)) return; const q = pts[(i + 1) % pts.length]; dir.subVectors(q, p); const L = dir.length(); Q.setFromUnitVectors(Z, dir.normalize()); M4.compose(p, Q, S3.set(w, w, L)); sh.e.setMatrixAt(ne++, M4); }); }
    sh.e.count = ne; sh.p.count = np; sh.e.instanceMatrix.needsUpdate = sh.p.instanceMatrix.needsUpdate = true; });
  /* the rings the overhead shapes hang on */
  DR.forEach(([, col], d) => { const T2 = TOP(d), m = new THREE.Mesh(new THREE.TorusGeometry(T2.r, .014, 6, low ? 56 : 96), add({ color: col, opacity: .28 })); m.rotation.x = P / 2; m.position.set(0, T2.y, CZ); m.raycast = () => {}; group.add(m); });

  /* ---- the hand ---- */
  const hand = new THREE.Group(); hand.position.set(0, 0, CZ); group.add(hand);
  { const a = new THREE.Mesh(new THREE.BoxGeometry(.05, .02, RC), add({ color: '#ffffff', opacity: .9 })); a.position.set(0, .07, -RC / 2); a.raycast = () => {}; hand.add(a);
    const b = new THREE.Mesh(new THREE.PlaneGeometry(.9, 9.5), add({ color: '#bcd4ff', opacity: .16, side: THREE.DoubleSide })); b.position.set(0, 4.75, -RC); b.raycast = () => {}; hand.add(b);
    const c = new THREE.Mesh(new THREE.BoxGeometry(.03, .03, 4.5), add({ color: '#ffffff', opacity: .5 })); c.position.set(0, 3.7, -2.25); c.raycast = () => {}; hand.add(c); }
  /* the kick opens a ring on the floor; the hats sparkle in the cone */
  const kickR = new THREE.Mesh(new THREE.TorusGeometry(1, .03, 8, 64), add({ color: DR[0][1], opacity: 0 })); kickR.rotation.x = P / 2; kickR.position.set(0, .06, CZ); kickR.raycast = () => {}; group.add(kickR); let kickV = 0;
  const SP = low ? 120 : 320, spG = new THREE.BufferGeometry(), spP = new Float32Array(SP * 3); let q0 = 7; const rnd = () => (q0 = q0 * 16807 % 2147483647) / 2147483647; for (let i = 0; i < SP; i++) { const a = rnd() * P * 2, y = 3.4 + rnd() * 6.4, r = (1 - (y - 3.4) / 7.4) * 4.6 * Math.sqrt(rnd()); spP[i * 3] = Math.cos(a) * r; spP[i * 3 + 1] = y; spP[i * 3 + 2] = CZ + Math.sin(a) * r; } spG.setAttribute('position', new THREE.BufferAttribute(spP, 3));
  const spark = new THREE.Points(spG, new THREE.PointsMaterial({ size: .07, color: DR[2][1], transparent: true, opacity: .12, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); spark.raycast = () => {}; spark.frustumCulled = false; group.add(spark); let hatV = 0;
  /* light bars up the walls: they jump with the beat */
  const BARS = low ? 24 : 40, barG = new THREE.BoxGeometry(.16, 1, .05).translate(0, .5, 0), bars = new THREE.InstancedMesh(barG, add({ color: '#ffffff', opacity: .8 }), BARS * 3), barV = new Float32Array(BARS * 3), barC = new THREE.Color(); bars.frustumCulled = false; bars.raycast = () => {}; group.add(bars);
  const barAt = i => { const w = Math.floor(i / BARS), k = i % BARS, u = (k + .5) / BARS * (W - 3) - (W - 3) / 2; return w === 0 ? [u, -hd + .08, 0] : w === 1 ? [-W / 2 + .08, u, P / 2] : [W / 2 - .08, u, P / 2]; }, BP = new THREE.Vector3(), UPY = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < BARS * 3; i++) bars.setColorAt(i, barC.set('#fff'));

  /* ---- the screen on the far wall: the style, the tempo, the grid ---- */
  const show = screen(T, 9, 3.2, 1024, 364, 0, 6.6, -hd + .1, 0, (g, w, h) => { g.fillStyle = '#04050a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = `900 64px ${BLACK}`; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillText('BEATLINER 1000', 28, 66); g.textAlign = 'right'; g.fillStyle = '#9fc0ff'; g.font = `800 50px ${SANS}`; g.fillText(style.toUpperCase() + '  ·  ' + bpm + ' BPM', w - 28, 64);
    const x0 = 170, cw = (w - x0 - 28) / N, y0 = 96, rh = 50; DR.forEach(([nm, col], d) => { g.textAlign = 'left'; g.font = `800 28px ${SANS}`; g.fillStyle = mute[d] ? 'rgba(255,255,255,.25)' : col; g.fillText((d === sel ? '▸ ' : '  ') + nm, 22, y0 + d * rh + 34); for (let s = 0; s < N; s++) { g.fillStyle = pat[d][s] ? (mute[d] ? 'rgba(255,255,255,.22)' : col) : (s % 4 === 0 ? 'rgba(255,255,255,.10)' : 'rgba(255,255,255,.05)'); g.beginPath(); g.roundRect(x0 + s * cw + 4, y0 + d * rh + 8, cw - 8, rh - 14, 9); g.fill(); } }); });

  /* ---- a new beat in a style ---- */
  let seed = 20261224; const rr = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const paintCaps = () => pill.forEach((p, s) => { p.base.set('#1a2030'); for (let d = DR.length - 1; d >= 0; d--) if (pat[d][s] && !mute[d]) p.base.set(DR[d][1]).multiplyScalar(d === sel ? .6 : .32); if (s % 4 === 0) p.base.addScalar(.05); });
  const fresh = () => { draw(); paintCaps(); show(); };
  const generate = (name = style) => { const G = STYLES[name]; style = name; bpm = G.bpm; [['k', 'ko'], ['s', 'so'], ['h', 'ho'], ['g', 'go'], ['c', 'co']].forEach(([a, b], d) => { pat[d].fill(0); for (const s of G[a] || []) pat[d][s] = 1; for (const [s, ch] of G[b] || []) if (rr() < ch) pat[d][s] = 1; }); fresh(); };
  const toggle = s => { pat[sel][s] ^= 1; if (pat[sel][s]) hit(sel, 0, true); fresh(); };

  /* ---- the drums: made here ---- */
  let noise = null; const A = () => R.audio();
  const nz = ac => { if (!noise) { noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const b = noise.getChannelData(0); for (let i = 0; i < b.length; i++) b[i] = Math.random() * 2 - 1; } const n = ac.createBufferSource(); n.buffer = noise; n.loop = true; return n; };
  const env = (ac, out, t, v, d) => { const g = ac.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); g.connect(out); return g; };
  const hit = (d, when = 0, soft = false) => { const a = A(); if (!a) return; const { ac, out } = a, t = Math.max(ac.currentTime, when) + .001, V = soft ? .6 : 1;
    if (d === 0) { const o = ac.createOscillator(), g = env(ac, out, t, .95 * V, .34); o.frequency.setValueAtTime(165, t); o.frequency.exponentialRampToValueAtTime(46, t + .11); o.connect(g); o.start(t); o.stop(t + .36); const c = ac.createOscillator(), cg = env(ac, out, t, .25 * V, .02); c.type = 'square'; c.frequency.value = 900; c.connect(cg); c.start(t); c.stop(t + .03); }
    else if (d === 1 || d === 3) { const v = d === 1 ? .5 : .16, n = nz(ac), f = ac.createBiquadFilter(), g = env(ac, out, t, v * V, d === 1 ? .17 : .08); f.type = 'bandpass'; f.frequency.value = d === 1 ? 2300 : 3000; f.Q.value = .7; n.connect(f); f.connect(g); n.start(t); n.stop(t + .2); const o = ac.createOscillator(), og = env(ac, out, t, v * .8 * V, .09); o.type = 'triangle'; o.frequency.setValueAtTime(d === 1 ? 250 : 300, t); o.frequency.exponentialRampToValueAtTime(170, t + .07); o.connect(og); o.start(t); o.stop(t + .1); }
    else if (d === 2) { const n = nz(ac), f = ac.createBiquadFilter(), g = env(ac, out, t, .2 * V, .045); f.type = 'highpass'; f.frequency.value = 7600; n.connect(f); f.connect(g); n.start(t); n.stop(t + .06); }
    else { const n = nz(ac), f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1350; f.Q.value = 1.1; n.connect(f); for (const [o, v, l] of [[0, .32, .02], [.012, .32, .02], [.026, .42, .16]]) { const g = env(ac, out, t + o, v * V, l); f.connect(g); } n.start(t); n.stop(t + .22); } };

  /* ---- time: what is sent ahead to the sound, and shown when its moment comes ---- */
  let next = 0, step = 0, bar = 0, open = false; const due = [];
  const layers = () => (bar < 2 ? 1 : bar < 4 ? 2 : bar < 6 ? 3 : 5);
  const flare = (s, d) => { const p = pill[s]; if (d >= 0) { p.v = 1; p.c.set(DR[d][1]); shape[d].v = 1; if (d === 0) kickV = 1; if (d === 2) hatV = 1; const e = d === 0 ? 1 : d === 1 || d === 4 ? .8 : .35; for (let i = 0; i < barV.length; i++) if (((i * 7 + s * 3 + d) % 5) < (d === 0 ? 3 : 2)) { barV[i] = Math.max(barV[i], e * (.5 + .5 * rnd())); bars.setColorAt(i, barC.set(DR[d][1])); } bars.instanceColor.needsUpdate = true; } };
  R.starts.push(() => { open = true; next = 0; step = 0; bar = 0; due.length = 0; }); R.stops.push(() => { open = false; due.length = 0; });
  ticks.push((t, dt, hov) => { const a = A(), now = a ? a.ac.currentTime : t, per = 60 / bpm / 4;
    if (open && playing && a) { if (!next || next < now - .5) { next = now + .08; step = 0; } while (next < now + .14) { const L = layers(); for (let d = 0; d < DR.length; d++) if (pat[d][step] && !mute[d] && d < L) { hit(d, next); due.push([next, step, d]); } due.push([next, step, -1]); next += per; step = (step + 1) % N; if (!step) bar++; } }
    while (due.length && due[0][0] <= now) { const [, s, d] = due.shift(); if (d < 0) hand.userData.s = s, hand.userData.t = now; else flare(s, d); }
    { const s = hand.userData.s || 0, f = playing ? Math.min(1, (now - (hand.userData.t || now)) / per) : 0; hand.rotation.y = -(s + f) / N * P * 2; }
    pill.forEach((p, s) => { p.v = Math.max(0, p.v - dt * 3.2); const on = p.v > .01; p.beam.visible = on; if (on) { p.beam.material.color.copy(p.c); p.beam.material.opacity = p.v * .42; p.beam.scale.set(1 + p.v * .5, .5 + 8.5 * Math.sqrt(p.v), 1 + p.v * .5); } p.cap.material.color.copy(p.base).lerp(p.c, p.v).multiplyScalar(1 + (hov === p.k ? .8 : 0) + p.v); p.cap.scale.setScalar(1 + p.v * .25); });
    shape.forEach(sh => { sh.v = Math.max(0, sh.v - dt * 4); const k = .5 + sh.v * 1.3; sh.e.material.color.copy(sh.col).multiplyScalar(k); sh.p.material.color.copy(sh.col).multiplyScalar(k + .3); });
    kickV = Math.max(0, kickV - dt * 2.6); kickR.material.opacity = kickV * .8; kickR.scale.setScalar(.4 + (1 - kickV) * (RC - .5)); rim.material.opacity = .55 + kickV * .45;
    hatV = Math.max(0, hatV - dt * 7); spark.material.opacity = .1 + hatV * .75; spark.rotation.y = 0;
    for (let i = 0; i < barV.length; i++) { barV[i] = Math.max(.03, barV[i] - dt * 2.4); const [x, z, ry] = barAt(i); M4.compose(BP.set(x, .3, z), Q.setFromAxisAngle(UPY, ry), S3.set(1, .2 + barV[i] * 8.5, 1)); bars.setMatrixAt(i, M4); } bars.instanceMatrix.needsUpdate = true; });

  /* ---- the boards ---- */
  const lamp = (x, y, z, col) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.07, 14, 10), new THREE.MeshBasicMaterial({ color: col, toneMapped: false })); m.position.set(x, y, z); m.raycast = () => {}; group.add(m); return m; };
  const BZ = 7.6, post = x => { put('cyl', 'metal', .09, 2.5, .09, x, 1.25, BZ - .1, '#1a1f2c'); put('cyl', 'metal', .5, .05, .5, x, .025, BZ - .1, '#1a1f2c'); };
  post(-4.4); post(4.4);
  Object.keys(STYLES).forEach((nm, i) => button(T, -4.4, 2.45 - i * .4, BZ, 0, nm, ['#3a8cff', '#ff8a3a', '#8a6aff', '#2fbf9a', '#e0457a', '#c9a227'][i], () => { generate(nm); bar = 9; }));
  const dl = DR.map(([nm, col], d) => { button(T, 4.4, 2.45 - d * .4, BZ, 0, nm, col, () => { if (sel === d) mute[d] = !mute[d]; else sel = d; lampsNow(); fresh(); }); return lamp(4.4 + .68, 2.45 - d * .4, BZ + .05, col); });
  const lampsNow = () => dl.forEach((m, d) => { m.material.color.set(mute[d] ? '#2a2a30' : DR[d][1]); m.scale.setScalar(d === sel ? 1.7 : 1); });
  button(T, 3.25, .42 + .4, BZ, 0, '−', '#2a3350', () => { bpm = Math.max(70, bpm - 2); show(); }); button(T, 5.55, .42 + .4, BZ, 0, '+', '#2a3350', () => { bpm = Math.min(200, bpm + 2); show(); });
  button(T, 3.25, .42, BZ, 0, '▶ ■', '#1f9a5a', () => { playing = !playing; next = 0; }); button(T, 5.55, .42, BZ, 0, '🎲', '#b04adf', () => { generate(style); });
  for (const [x, col] of [[-4.4, '#9fc0ff'], [4.4, '#ffb0d8']]) halo(x, 2.85, BZ, col, 'm', .5);

  generate('DnB'); lampsNow();
  R.exitDoor(0, hd - .04, P, { color: '#3a8cff' }); R.build();
  return R.api({ hud: 'Beatliner 1000 · les piliers sont les seize temps : touches-en un pour y mettre le tambour choisi · à gauche les styles · à droite les tambours, le tempo et le dé · la porte derrière toi ramène à la rue', start: { x: 0, z: hd - 2.6, yaw: 0 } });
}
