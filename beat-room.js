/* ---------------------------------------------------------------------------
   BEATLINER 1000 — the drum room (Dec 24, 2026).

   A bar of sixteen steps drawn as a clock, and you stand in the middle of it.
   Sixteen pillars stand round a ring on the floor: 1.1 straight ahead, the
   bar turning clockwise. Each drum is a shape joining its hits — the kick a
   blue line, the snare a purple one, the hats a teal polygon, the rim
   yellow, the clap pink (eight drums in all) — drawn flat on the floor and again, one above the
   other, in a great cone of light overhead. A hand of light sweeps the ring
   in time; a pillar flares when its step is struck.

     the boards   left of the way in: the styles of the BEATLINER1000 app itself, with its
                  own sub-styles and chances (beat-styles.js); each makes a new beat.
                  right: the eight drums (press one to choose it, press it again
                  to silence it), slower, faster, play, and the dice.
     the pillars  press one: the chosen drum plays there, or stops playing there.
     the sound    made here, in the page: no file, no stream.

   On coming in the beat builds as in the film that inspired it: kick, then
   snare, then hats, then the rest.
   --------------------------------------------------------------------------- */
import { kit } from './town-rooms.js';
import { key } from './town-rooms2.js';
import { button, screen } from './town-rooms3.js';
import { GEN } from './beat-styles.js';
const P = Math.PI, N = 16, SANS = '"Avenir Next", "Helvetica Neue", Arial, sans-serif', BLACK = '"Arial Black", Impact, Arial, sans-serif';
/* the eight drums of the room, and which of the app's ten tracks each one plays */
const DR = [['KICK', '#2f6bff', ['BD']], ['SNARE', '#8a3ff0', ['SD']], ['CLAP', '#f0388c', ['HC']], ['RIM', '#f2ae00', ['RS']], ['HAT', '#10b5a6', ['CH']], ['OPEN', '#35bf5c', ['OH']], ['TOMS', '#f5761a', ['LT', 'HT']], ['CYMBAL', '#5d6f8f', ['CC', 'RC']]];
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
  const pat = DR.map(() => new Uint8Array(N)), mute = DR.map(() => false); let sel = 0, style = 'Drum & bass', sub = '', bpm = 174, swing = 0, playing = true;
  const capG = new THREE.CylinderGeometry(.3, .34, .16, 28), stemG = new THREE.CylinderGeometry(.11, .16, .86, 18), beamG = new THREE.CylinderGeometry(.1, .17, 1, 16, 1, true).translate(0, .5, 0);
  const stemM = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .4, metalness: 0, envMap: R.ENV, envMapIntensity: .5 });
  const pill = Array.from({ length: N }, (_, s) => { const p = at(s, RC), stem = new THREE.Mesh(stemG, stemM); stem.position.set(p.x, .43, p.z); stem.raycast = () => {}; dial.add(stem);
    const cap = new THREE.Mesh(capG, new THREE.MeshBasicMaterial({ color: '#223', toneMapped: false })); cap.position.set(p.x, .94, p.z); cap.raycast = () => {}; dial.add(cap);
    const beam = new THREE.Mesh(beamG, add({ color: '#fff', opacity: 0, side: THREE.DoubleSide })); beam.position.set(p.x, 1.02, p.z); beam.scale.set(1, .01, 1); beam.raycast = () => {}; beam.visible = false; dial.add(beam);
    const k = key(T, p.x, .7, p.z, .8, 1.5, .8, 'step', () => toggle(s)); k.userData.onSelect = () => toggle(s);   /* Dec 25, 2026: a pillar makes no sound when pressed, neither a click nor its drum: it lights up, and is heard when the hand comes round */ dial.add(k); return { stem, cap, beam, k, v: 0, c: new THREE.Color('#fff'), base: new THREE.Color() }; });

  /* ---- the shapes: on the floor, and stacked in a cone overhead ---- */
  const edgeG = new THREE.CylinderGeometry(1, 1, 1, low ? 6 : 10, 1, true).rotateX(P / 2).translate(0, 0, .5), dotG = new THREE.SphereGeometry(1, low ? 10 : 16, low ? 8 : 12), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), S3 = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1), dir = new THREE.Vector3();
  const TOP = d => ({ r: 4.6 - d * .46, y: 2.6 + d * .66 });
  const shape = DR.map(([, col], d) => { const mk = (g, n) => { const m = new THREE.InstancedMesh(g, add({ color: col, opacity: .9 }), n); m.count = 0; m.frustumCulled = false; m.raycast = () => {}; dial.add(m); return m; }; return { e: mk(edgeG, N * 2), p: mk(dotG, N * 2), v: 0, col: new THREE.Color(col) }; });
  const draw = () => shape.forEach((sh, d) => { const hits = []; for (let s = 0; s < N; s++) if (pat[d][s]) hits.push(s); let ne = 0, np = 0; const T2 = TOP(d);
    for (const [r, y, w] of [[RC - .42, .045 + d * .01, .026], [T2.r, T2.y, .042]]) { const pts = hits.map(s => at(s, r, y)); pts.forEach((p, i) => { M4.compose(p, Q.identity(), S3.setScalar(w * (pat[d][hits[i]] > 1 ? 3.6 : 2.4))); sh.p.setMatrixAt(np++, M4); if (pts.length < 2 || (pts.length === 2 && i)) return; const q = pts[(i + 1) % pts.length]; dir.subVectors(q, p); const L = dir.length(); Q.setFromUnitVectors(Z, dir.normalize()); M4.compose(p, Q, S3.set(w, w, L)); sh.e.setMatrixAt(ne++, M4); }); }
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
  const spark = new THREE.Points(spG, new THREE.PointsMaterial({ size: .07, color: DR[4][1], transparent: true, opacity: .12, depthWrite: false, toneMapped: false })); spark.raycast = () => {}; spark.frustumCulled = false; dial.add(spark); let hatV = 0;
  /* the snare and the clap throw lasers down from the top of the cone to every other pillar */
  const laser = new THREE.InstancedMesh(edgeG, add({ color: '#ffffff', opacity: 0 }), 8); laser.frustumCulled = false; laser.raycast = () => {}; { const top = new THREE.Vector3(0, 7.9, 0); for (let i = 0; i < 8; i++) { const q = at(i * 2 + 1, RC, 1.1); dir.subVectors(q, top); const L = dir.length(); Q.setFromUnitVectors(Z, dir.normalize()); M4.compose(top, Q, S3.set(.022, .022, L)); laser.setMatrixAt(i, M4); } } laser.visible = false; dial.add(laser); let lasV = 0; const lasC = new THREE.Color();
  /* light bars up the walls: they jump with the beat */
  const BARS = low ? 24 : 40, barG = new THREE.BoxGeometry(.16, 1, .05).translate(0, .5, 0), bars = new THREE.InstancedMesh(barG, add({ color: '#ffffff', opacity: .8 }), BARS * 3), barV = new Float32Array(BARS * 3), barC = new THREE.Color(); bars.frustumCulled = false; bars.raycast = () => {}; group.add(bars);
  const barAt = i => { const w = Math.floor(i / BARS), k = i % BARS, u = (k + .5) / BARS * (W - 3) - (W - 3) / 2; return w === 0 ? [u, -hd + .08, 0] : w === 1 ? [-W / 2 + .08, u, P / 2] : [W / 2 - .08, u, P / 2]; }, BP = new THREE.Vector3(), UPY = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < BARS * 3; i++) bars.setColorAt(i, barC.set('#fff'));

  /* ---- the board standing left of the clock: the style, the tempo, the grid (on the far wall the rings of light covered it) ---- */
  put('box', 'plain', 6.7, 2.56, .14, -10.3 - Math.sin(.72) * .1, 3.5, -1.6 - Math.cos(.72) * .1, '#ffffff', 0, .72, 0); put('cyl', 'plain', .12, 2.3, .12, -10.37, 1.15, -1.68, '#cfd6e3'); put('cyl', 'plain', .8, .06, .8, -10.37, .03, -1.68, '#cfd6e3');
  const show = screen(T, 6.4, 2.28, 1024, 364, -10.3, 3.5, -1.6, .72, (g, w, h) => { g.fillStyle = '#f7f9fc'; g.fillRect(0, 0, w, h); g.fillStyle = '#232b3a'; g.font = `900 50px ${BLACK}`; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillText('BEATLINER 1000', 28, 62, 470); g.textAlign = 'right'; g.fillStyle = '#6e56f0'; g.font = `800 50px ${SANS}`; g.fillText(bpm + ' BPM', w - 28, 62); g.font = `700 30px ${SANS}`; g.fillStyle = '#5a667d'; g.fillText(style.toUpperCase() + (sub ? ' · ' + sub : ''), w - 236, 58, 270);
    const x0 = 170, cw = (w - x0 - 28) / N, y0 = 84, rh = 34; DR.forEach(([nm, col], d) => { g.textAlign = 'left'; g.font = `800 22px ${SANS}`; g.fillStyle = mute[d] ? 'rgba(35,43,58,.25)' : col; g.fillText((d === sel ? '▸ ' : '  ') + nm, 22, y0 + d * rh + 25); for (let s = 0; s < N; s++) { g.fillStyle = pat[d][s] ? (mute[d] ? 'rgba(35,43,58,.22)' : col) : (s % 4 === 0 ? 'rgba(35,43,58,.13)' : 'rgba(35,43,58,.06)'); g.beginPath(); g.roundRect(x0 + s * cw + 4, y0 + d * rh + 6, cw - 8, rh - 10, 7); g.fill(); } }); });

  /* ---- a new beat in a style ---- */
  let seed = 20261224; const rr = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const WHITE = new THREE.Color('#ffffff'); const paintCaps = () => pill.forEach((p, s) => { p.base.set('#c3ccda'); for (let d = DR.length - 1; d >= 0; d--) if (pat[d][s] && !mute[d]) p.base.set(DR[d][1]).lerp(WHITE, d === sel ? 0 : .35); });
  const fresh = () => { draw(); paintCaps(); show(); };
  /* the app's own way: a sub-style drawn by weight, each step a chance in nine, letters for accents; a closed hat gives way to an open one on the same step */
  const generate = (name = style) => { const G = GEN[name] || GEN['Drum & bass']; style = name; let w = rr() * G.v.reduce((a, v) => a + v.w, 0), V = G.v[0]; for (const v of G.v) if ((w -= v.w) < 0) { V = v; break; } sub = V.n; const br = V.bpm || G.bpm, sr = V.sw || G.sw; bpm = Math.round(br[0] + rr() * (br[1] - br[0])); swing = Math.round(sr[0] + rr() * (sr[1] - sr[0]));
    DR.forEach(([, , ids], d) => { pat[d].fill(0); for (const id of ids) { const tp = V.t[id]; if (!tp) continue; for (let c = 0; c < N; c++) { const ch = tp[c]; let p = 0, acc = 0; if (ch >= '1' && ch <= '9') p = +ch / 9; else if (ch >= 'A' && ch <= 'I') { p = (ch.charCodeAt(0) - 64) / 9; acc = 1; } if (p && rr() < p) pat[d][c] = Math.max(pat[d][c], acc ? 2 : 1); } } });
    for (let c = 0; c < N; c++) if (pat[5][c] && pat[4][c]) pat[4][c] = 0; fresh(); };
  const toggle = s => { pat[sel][s] = pat[sel][s] ? 0 : 1; if (pat[sel][s]) { pill[s].v = 1; pill[s].c.set(DR[sel][1]); } fresh(); };

  /* ---- the drums: made here ---- */
  let noise = null; const A = () => R.audio();
  const nz = ac => { if (!noise) { noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const b = noise.getChannelData(0); for (let i = 0; i < b.length; i++) b[i] = Math.random() * 2 - 1; } const n = ac.createBufferSource(); n.buffer = noise; n.loop = true; return n; };
  const env = (ac, out, t, v, d) => { const g = ac.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); g.connect(out); return g; };
  const tone = (ac, out, t, type, f0, f1, ft, v, d) => { const o = ac.createOscillator(), g = env(ac, out, t, v, d); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + ft); o.connect(g); o.start(t); o.stop(t + d + .02); };
  const hiss = (ac, out, t, type, f, q, v, d) => { const n = nz(ac), b = ac.createBiquadFilter(), g = env(ac, out, t, v, d); b.type = type; b.frequency.value = f; b.Q.value = q; n.connect(b); b.connect(g); n.start(t); n.stop(t + d + .03); };
  const hit = (d, when = 0, V = 1, s = 0) => { const a = A(); if (!a) return; const { ac, out } = a, t = Math.max(ac.currentTime, when) + .001;
    if (d === 0) { tone(ac, out, t, 'sine', 165, 46, .11, .95 * V, .34); tone(ac, out, t, 'square', 900, 0, 0, .22 * V, .02); }
    else if (d === 1) { hiss(ac, out, t, 'bandpass', 2300, .7, .5 * V, .17); tone(ac, out, t, 'triangle', 250, 170, .07, .4 * V, .09); }
    else if (d === 2) { for (const [o, v, l] of [[0, .3, .02], [.012, .3, .02], [.026, .42, .16]]) hiss(ac, out, t + o, 'bandpass', 1350, 1.1, v * V, l); }
    else if (d === 3) { tone(ac, out, t, 'triangle', 820, 780, .02, .3 * V, .035); hiss(ac, out, t, 'highpass', 3000, .7, .12 * V, .02); }
    else if (d === 4) hiss(ac, out, t, 'highpass', 7600, .7, .2 * V, .045);
    else if (d === 5) hiss(ac, out, t, 'highpass', 6500, .7, .2 * V, .26);
    else if (d === 6) { const hi = s % 2 || s > 9; tone(ac, out, t, 'sine', hi ? 210 : 140, hi ? 150 : 95, .12, .6 * V, .26); }
    else { hiss(ac, out, t, 'highpass', 8200, .5, .13 * V, s === 0 ? .9 : .22); tone(ac, out, t, 'square', 5400, 0, 0, .03 * V, .12); } };

  /* ---- time: what is sent ahead to the sound, and shown when its moment comes ---- */
  let next = 0, step = 0, bar = 0, open = false; const due = [];
  const layers = () => (bar < 2 ? 1 : bar < 4 ? 3 : bar < 6 ? 6 : 8);
  const flare = (s, d) => { const p = pill[s]; if (d >= 0) { p.v = 1; p.c.set(DR[d][1]); shape[d].v = 1; if (d === 1 || d === 2) { lasV = 1; lasC.set(DR[d][1]); } if (d === 0) kickV = 1; if (d === 4 || d === 5 || d === 7) hatV = 1; const e = d === 0 ? 1 : d === 1 || d === 2 ? .85 : .35; for (let i = 0; i < barV.length; i++) if (((i * 7 + s * 3 + d) % 5) < (d === 0 ? 3 : 2)) { barV[i] = Math.max(barV[i], e * (.5 + .5 * rnd())); bars.setColorAt(i, barC.set(DR[d][1])); } bars.instanceColor.needsUpdate = true; } };
  R.starts.push(() => { open = true; next = 0; step = 0; bar = 0; due.length = 0; }); R.stops.push(() => { open = false; due.length = 0; });
  ticks.push((t, dt, hov) => { const a = A(), now = a ? a.ac.currentTime : t, per = 60 / bpm / 4;
    if (open && playing && a) { if (!next || next < now - .5) { next = now + .08; step = 0; } while (next < now + .14) { const L = layers(); for (let d = 0; d < DR.length; d++) { const sw = step % 2 ? per * swing / 100 * .6 : 0; if (pat[d][step] && !mute[d] && d < L) { hit(d, next + sw, pat[d][step] > 1 ? 1 : .72, step); due.push([next + sw, step, d]); } } due.push([next, step, -1]); next += per; step = (step + 1) % N; if (!step) bar++; } }
    due.sort((p, q) => p[0] - q[0]); while (due.length && due[0][0] <= now) { const [, s, d] = due.shift(); if (d < 0) hand.userData.s = s, hand.userData.t = now; else flare(s, d); }
    { const s = hand.userData.s || 0, f = playing ? Math.min(1, (now - (hand.userData.t || now)) / per) : 0; hand.rotation.y = -(s + f) / N * P * 2; }
    pill.forEach((p, s) => { p.v = Math.max(0, p.v - dt * 3.2); const on = p.v > .01; p.beam.visible = on; if (on) { p.beam.material.color.copy(p.c); p.beam.material.opacity = p.v * .55; p.beam.scale.set(1 + p.v * .5, .3 + 3 * Math.sqrt(p.v), 1 + p.v * .5); } p.cap.material.color.copy(p.base).lerp(p.c, p.v).multiplyScalar(hov === p.k ? .78 : 1); p.cap.scale.setScalar(1 + p.v * .45 + (hov === p.k ? .12 : 0)); });
    shape.forEach(sh => { sh.v = Math.max(0, sh.v - dt * 4); const k = .3 * (1 - sh.v); sh.e.material.color.copy(sh.col).lerp(WHITE, k); sh.p.material.color.copy(sh.col); sh.e.material.opacity = .75 + sh.v * .25; });
    kickV = Math.max(0, kickV - dt * 2.6); kickR.material.opacity = kickV * .8; kickR.scale.setScalar(.4 + (1 - kickV) * (RC - .5)); rim.material.opacity = .55 + kickV * .45;
    lasV = Math.max(0, lasV - dt * 3.4); laser.visible = lasV > .02; if (laser.visible) { laser.material.color.copy(lasC); laser.material.opacity = lasV * .85; }
    hatV = Math.max(0, hatV - dt * 7); spark.material.opacity = .1 + hatV * .75; spark.rotation.y = 0;
    for (let i = 0; i < barV.length; i++) { barV[i] = Math.max(.03, barV[i] - dt * 2.4); const [x, z, ry] = barAt(i); M4.compose(BP.set(x, .3, z), Q.setFromAxisAngle(UPY, ry), S3.set(1, .2 + barV[i] * 8.5, 1)); bars.setMatrixAt(i, M4); } bars.instanceMatrix.needsUpdate = true; });

  /* ---- seen from the top (Dec 25, 2026): it is the clock that turns to face you, straight on, so nobody is lifted off the ground in a headset ---- */
  let above = false, turn = 0; const EYE = [1.6, hd - 2.6], TOPY = 4.6, TOPZ = -3, TOPS = .73, FACE = P / 2 + Math.atan2(TOPY - EYE[0], EYE[1] - TOPZ);
  ticks.push((t, dt) => { const to = above ? 1 : 0; if (turn === to) return; turn = to > turn ? Math.min(1, turn + Math.min(dt, .05) / 1.3) : Math.max(0, turn - Math.min(dt, .05) / 1.3); const k = turn * turn * (3 - 2 * turn); dial.rotation.x = TILT + (FACE - TILT) * k; dial.position.set(0, LIFT + (TOPY - LIFT) * k, CZ + (TOPZ - CZ) * k); dial.scale.setScalar(1 + (TOPS - 1) * k); const ft = dial.userData.foot; ft.visible = k < .98; ft.scale.set(1 - k * .9, Math.max(.02, 1 - k), 1 - k * .9); ft.position.y = (LIFT - 1.1) / 2 * Math.max(.02, 1 - k); });

  /* ---- the boards ---- */
  const lamp = (x, y, z, col) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.07, 14, 10), new THREE.MeshBasicMaterial({ color: col, toneMapped: false })); m.position.set(x, y, z); m.raycast = () => {}; group.add(m); return m; };
  const BZ = 7.6, post = x => { put('cyl', 'metal', .09, 2.5, .09, x, 1.25, BZ - .1, '#cfd6e3'); put('cyl', 'metal', .5, .05, .5, x, .025, BZ - .1, '#cfd6e3'); };
  post(-4.4); post(4.4);
  const GC = ['#3a8cff', '#7a5cff', '#8a6aff', '#d8453a', '#b6e03a', '#ff8a3a', '#e0a23a', '#3ac8e0', '#2fbf9a', '#e0457a', '#c9a227'];
  Object.keys(GEN).forEach((nm, i) => button(T, -4.4 + (i % 2 ? .6 : -.6), 2.75 - (i >> 1) * .4, BZ, 0, nm, GC[i % GC.length], () => { generate(nm); bar = 9; }));
  const dl = DR.map(([nm, col], d) => { const x = 4.4 + (d % 2 ? .6 : -.6), y = 2.75 - (d >> 1) * .4; button(T, x, y, BZ, 0, nm, col, () => { if (sel === d) mute[d] = !mute[d]; else sel = d; lampsNow(); fresh(); }); return lamp(x + (d % 2 ? .62 : -.62), y, BZ + .05, col); });
  const lampsNow = () => dl.forEach((m, d) => { m.material.color.set(mute[d] ? '#b9c1cf' : DR[d][1]); m.scale.setScalar(d === sel ? 1.8 : 1); });
  button(T, 3.8, .95, BZ, 0, '−', '#2a3350', () => { bpm = Math.max(70, bpm - 2); show(); }); button(T, 5.0, .95, BZ, 0, '+', '#2a3350', () => { bpm = Math.min(200, bpm + 2); show(); });
  button(T, 3.8, .55, BZ, 0, '▶ ■', '#1f9a5a', () => { playing = !playing; next = 0; }); button(T, 5.0, .55, BZ, 0, '🎲', '#b04adf', () => { generate(style); });

  for (const [txt, on] of [['VUE DE HAUT', true], ['VUE DE FACE', false]]) button(T, on ? -.62 : .62, .62, 6, 0, txt, '#6e56f0', () => { above = on; });   /* in front of you as you come in */
  put('cyl', 'plain', .06, .5, .06, 0, .25, 5.95, '#cfd6e3'); put('cyl', 'plain', .34, .05, .34, 0, .025, 5.95, '#cfd6e3');

  generate('Drum & bass'); lampsNow();
  R.exitDoor(0, hd - .04, P, { color: '#6e56f0' }); R.build();
  /* the others in the room hear the master's beat: all there is of it, sent each time it changes */
  const snapshot = () => ({ p: pat.map(a => a.join('')), m: mute.map(Number), st: style, sb: sub, b: bpm, w: swing, on: playing ? 1 : 0 }); let told = '', tellAt = 0;
  ticks.push(t => { if (t < tellAt && tellAt - t < 1) return; tellAt = t + .1; const s = JSON.stringify(snapshot()); if (s === told) return; const first = !told; told = s; if (!first) dispatchEvent(new CustomEvent('vrlab:state')); });
  const apply = v => { if (!v || !Array.isArray(v.p) || !Array.isArray(v.m)) return; DR.forEach((_, d) => { const s = String(v.p[d] || ''); for (let c = 0; c < N; c++) pat[d][c] = Math.min(2, +s[c] || 0); mute[d] = !!v.m[d]; }); if (Object.hasOwn(GEN, v.st)) style = v.st; sub = String(v.sb || '').slice(0, 40); if (v.b >= 40 && v.b <= 240) bpm = +v.b; if (v.w >= 0 && v.w <= 100) swing = +v.w; if (playing !== !!v.on) { playing = !!v.on; next = 0; } bar = 9; lampsNow(); fresh(); told = JSON.stringify(snapshot()); };
  const view = R.api({ hud: 'Beatliner 1000 · les piliers sont les seize temps : touches-en un pour y mettre le tambour choisi · à gauche les styles · à droite les tambours, le tempo et le dé · la porte derrière toi ramène à la rue', start: { x: 0, z: hd - 2.6, yaw: 0 } });
  return Object.assign(view, { snapshot, apply, plays: o => !/^room-(door|seat)$/.test(o.name || '') });
}
