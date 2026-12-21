/* ---------------------------------------------------------------------------
   GLOW GOLF — the mini-golf's own game: five lit holes under the black light,
   up to six players taking turns, a scoreboard, par, holes in one.

   How you play (the same in a headset, with a mouse or with a finger):
     press your ball once: the power starts swinging (the arrow grows and
     shrinks); press again: you putt. The ball goes AWAY from you, so walk
     round it to aim. The arrow shows where and how hard.
   At the stand by the door: « Je joue ! » puts you in the game, « + Un ami »
   adds somebody playing on the same screen, « Nouvelle partie » starts over.
   Each player plays a hole until the ball drops (six strokes at most), then
   the next one; after the last player, everyone moves on to the next hole.

   Together: in a shared visit everyone sees the same game. Each putt is sent
   as where the ball was and how it was struck, and every headset rolls it the
   same way (fixed steps); after it stops, the one who putted sends the whole
   game, so nobody drifts. Only the player whose turn it is can putt.
   --------------------------------------------------------------------------- */
import { PHONE, OLD } from './lean.js';
const P = Math.PI, STEP = 1 / 120, R0 = .045, MAXS = 6;
const COLS = ['#ff4fd8', '#39e6ff', '#c8ff3a', '#ff7a3a', '#b98cff', '#ffe14a'];
/* the holes: green (centre x z, width, depth), tee, cup, round obstacles [x z r], par, name */
const HOLES = [
  { x: -4, z: -4, w: 3, d: 7, tee: [-4, -1.1], cup: [-4, -7], obs: [[-4.55, -4, .34], [-3.45, -4, .34]], par: 2, n: 'Le moulin' },
  { x: 0, z: -5, w: 3, d: 5, tee: [0, -3], cup: [0, -7], obs: [], par: 2, n: 'La boucle' },
  { x: 4, z: -4, w: 3, d: 7, tee: [3.6, -1.1], cup: [4.9, -7], obs: [[4, -4.6, .95]], par: 3, n: 'Le volcan' },
  { x: -3.4, z: 3, w: 4.2, d: 3, tee: [-1.75, 3], cup: [-5, 3], obs: [], par: 2, n: 'Le pont' },
  { x: 3.4, z: 3, w: 4.2, d: 3, tee: [1.75, 3], cup: [5.1, 3], obs: [0, 1, 2, 3, 4].map(i => [2 + i * .7, 3 + Math.sin(i * 2) * .8, .19]), par: 3, n: 'Les champignons' },
];

export function glowGolf(T, net = null) {
  const { THREE, group, put } = T, R = T.R, Y = .056 + R0;
  const me = () => (net && net.me && net.me()) || 'moi', live = () => !!(net && net.live && net.live());
  const send = (a, v) => { if (live()) try { net.act(a, v); } catch (_) {} };

  /* ---------------- the state everyone shares ---------------- */
  let S = { pl: [], h: 0, p: 0, s: [], bx: 0, bz: 0, over: 0 };
  const fresh = () => { S = { pl: S.pl, h: 0, p: 0, s: S.pl.map(() => HOLES.map(() => 0)), bx: HOLES[0].tee[0], bz: HOLES[0].tee[1], over: 0 }; };
  const mine = i => S.pl[i] && S.pl[i].o === me();

  /* ---------------- sound ---------------- */
  const tone = (f, d = .25, type = 'triangle', v = .06, at = 0, slide = 0) => { const a = R.audio && R.audio(); if (!a) return; const { ac, out } = a, t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, t + d); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0004, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d + .05); };
  const putt = k => { tone(180 + k * 120, .09, 'square', .05); tone(900, .05, 'sine', .03); }, plop = () => { tone(520, .18, 'sine', .08, 0, .5); tone(260, .3, 'triangle', .05, .06, .7); }, bump = () => tone(300, .06, 'square', .025);
  const cheer = big => (big ? [523, 659, 784, 1047, 1319] : [523, 659, 784]).forEach((f, i) => tone(f, .35, 'triangle', .06, i * .09));

  /* ---------------- the ball, its glow, the arrow ---------------- */
  const ballM = new THREE.MeshStandardMaterial({ color: '#fff', emissive: COLS[0], emissiveIntensity: .9, roughness: .25 });
  const ball = new THREE.Mesh(new THREE.SphereGeometry(R0, 20, 14), ballM); ball.raycast = () => {}; group.add(ball);
  const haloT = T.tex(64, 64, (g, W) => { const r = g.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, W / 2); r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, W, W); });
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloT, color: COLS[0], transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); halo.scale.setScalar(.34); halo.raycast = () => {}; group.add(halo);
  /* a big soft target round the ball: easy to hit with a finger or a laser */
  const hit = new THREE.Mesh(new THREE.SphereGeometry(.28, 10, 8), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); hit.name = 'glowgolf-ball'; group.add(hit); R.keys.push(hit);
  /* a beacon over the ball whose turn it is */
  const beacon = new THREE.Mesh(new THREE.ConeGeometry(.09, .2, 16).rotateX(P), new THREE.MeshBasicMaterial({ color: COLS[0], toneMapped: false })); beacon.raycast = () => {}; group.add(beacon);
  const dots = Array.from({ length: 10 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(.018, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false, transparent: true })); m.raycast = () => {}; m.visible = false; group.add(m); return m; });
  /* little sparks for a ball in the cup */
  const sparks = Array.from({ length: OLD ? 16 : PHONE ? 24 : 36 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(.025, 6, 4), new THREE.MeshBasicMaterial({ color: '#fff', toneMapped: false, transparent: true })); m.raycast = () => {}; m.visible = false; group.add(m); return { m, v: new THREE.Vector3(), life: 0 }; });
  const burst = (x, z, c) => { sparks.forEach((s, i) => { const a = i / sparks.length * P * 2; s.m.position.set(x, .1, z); s.v.set(Math.cos(a) * (.6 + (i % 3) * .3), 2 + (i % 5) * .35, Math.sin(a) * (.6 + (i % 3) * .3)); s.life = 1.4; s.m.material.color.set(COLS[i % COLS.length]); s.m.visible = true; }); };

  /* ---------------- the scoreboard and its keys, on a stand by the door ---------------- */
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 600; const K = OLD ? .6 : PHONE ? .8 : 1; cv.width = 1024 * K | 0; cv.height = 600 * K | 0; const bt = new THREE.CanvasTexture(cv); bt.colorSpace = THREE.SRGBColorSpace; bt.userData.keep = true;
  const stand = new THREE.Group(); stand.position.set(0, 0, 5.4); group.add(stand);
  const board = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.29), new THREE.MeshBasicMaterial({ map: bt, toneMapped: false })); board.position.set(0, 2.05, .05); board.raycast = () => {}; stand.add(board);
  put('box', 'gloss', 2.34, 1.42, .06, 0, 2.05, 5.37, '#120828'); for (const s of [-1, 1]) put('cyl', 'glow', .03, 2.0, .03, s * 1.17, 1.0, 5.37, '#c8ff3a');
  let msg = 'Appuie sur « Je joue ! » pour commencer', flash = 0;
  const draw = () => { const g = cv.getContext('2d'), W = 1024; g.setTransform(K, 0, 0, K, 0, 0); g.fillStyle = '#0a0418'; g.fillRect(0, 0, W, 600); g.strokeStyle = '#c8ff3a'; g.lineWidth = 6; g.strokeRect(6, 6, W - 12, 588);
    g.shadowColor = '#ff4fd8'; g.shadowBlur = 24; g.fillStyle = '#ff9af0'; g.font = 'bold 66px Arial, sans-serif'; g.textAlign = 'center'; g.fillText('GLOW GOLF', W / 2, 78); g.shadowBlur = 0;
    const H = HOLES, x0 = 250, cw = 112; g.font = 'bold 26px Arial, sans-serif'; g.fillStyle = '#9fe8ff'; H.forEach((h, i) => { g.fillStyle = i === S.h && !S.over ? '#c8ff3a' : '#9fe8ff'; g.fillText(String(i + 1), x0 + cw * i + cw / 2, 128); g.font = '18px Arial, sans-serif'; g.fillText('par ' + h.par, x0 + cw * i + cw / 2, 150); g.font = 'bold 26px Arial, sans-serif'; }); g.fillStyle = '#fff'; g.fillText('TOTAL', x0 + cw * 5 + 70, 128);
    if (!S.pl.length) { g.fillStyle = '#fff'; g.font = '30px Arial, sans-serif'; g.fillText('Personne ne joue encore.', W / 2, 300); }
    const best = S.over ? Math.min(...S.pl.map((_, i) => S.s[i].reduce((a, b) => a + b, 0))) : -1;
    S.pl.forEach((p, i) => { const y = 192 + i * 56, now = i === S.p && !S.over; if (now) { g.fillStyle = 'rgba(200,255,58,.16)'; g.fillRect(18, y - 36, W - 36, 50); } g.textAlign = 'left'; g.fillStyle = p.c; g.font = 'bold 30px Arial, sans-serif'; g.fillText((now ? '▶ ' : '') + p.n.slice(0, 12), 26, y); g.textAlign = 'center'; let tot = 0;
      H.forEach((h, k) => { const v = S.s[i][k]; tot += v; if (!v) return; g.fillStyle = v === 1 ? '#ffe14a' : v < h.par ? '#c8ff3a' : v === h.par ? '#ffffff' : '#ff9a7a'; g.fillText(String(v), x0 + cw * k + cw / 2, y); }); g.fillStyle = S.over && tot === best ? '#ffe14a' : '#fff'; g.fillText(String(tot) + (S.over && tot === best ? ' ★' : ''), x0 + cw * 5 + 70, y); });
    g.textAlign = 'center'; g.fillStyle = flash > 0 ? '#ffe14a' : '#e8d8ff'; g.font = 'bold 32px Arial, sans-serif'; g.fillText(msg, W / 2, 566); bt.needsUpdate = true; };
  const say = (m, f = 0) => { msg = m; flash = f; draw(); };
  /* keys: rounded slabs that rise under the pointer and sink when pressed */
  const key = (label, x, c, fn) => { const t = T.tex(256, 96, (g, W, H2) => { g.fillStyle = c; g.beginPath(); g.roundRect(4, 4, W - 8, H2 - 8, 30); g.fill(); g.fillStyle = '#0a0418'; g.font = 'bold 38px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, W / 2, H2 / 2 + 2); }); const m = new THREE.Mesh(new THREE.BoxGeometry(.6, .22, .07), [0, 0, 0, 0, 1, 0].map(k => k ? new THREE.MeshBasicMaterial({ map: t, toneMapped: false }) : new THREE.MeshStandardMaterial({ color: c, roughness: .4 }))); m.position.set(x, 1.12, .12); m.rotation.x = -.5; m.renderOrder = 4; m.userData = { hover: 0, label, onSelect: () => { R.click && R.click(); m.userData.press = 1; fn(); } }; stand.add(m); R.keys.push(m); return m; };
  const lect = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.0, .3), new THREE.MeshStandardMaterial({ color: '#1a0c3a', roughness: .5 })); lect.position.set(0, .55, 0); lect.raycast = () => {}; stand.add(lect);
  const keys3 = [key('Je joue !', -.68, '#c8ff3a', () => join(false)), key('+ Un ami', 0, '#39e6ff', () => join(true)), key('Nouvelle partie', .68, '#ff4fd8', () => { fresh(); placeBall(); say('Nouvelle partie ! ' + (S.pl[0] ? 'À ' + S.pl[0].n + ' de jouer.' : '')); share(); })];

  /* ---------------- players ---------------- */
  const myName = () => { try { const n = (net && net.name && net.name(me())) || ((document.getElementById('t-name') || {}).value || '').trim(); return n || 'Toi'; } catch (_) { return 'Toi'; } };
  const join = friend => { if (S.pl.length >= 6) return say('Six joueurs, c’est le maximum !'); if (!friend && S.pl.some(p => p.o === me() && !p.f)) return say('Tu joues déjà ! Ta balle brille au départ.'); const n = friend ? 'Ami ' + (S.pl.filter(p => p.f).length + 1) : myName(); S.pl.push({ n, c: COLS[S.pl.length % COLS.length], o: me(), f: friend ? 1 : 0 }); S.s.push(HOLES.map(() => 0)); if (S.pl.length === 1) { S.h = 0; S.p = 0; placeBall(); } say(n + ' entre dans la partie !'); share(); };
  const placeBall = () => { const h = HOLES[S.h]; S.bx = h.tee[0]; S.bz = h.tee[1]; ball.visible = halo.visible = beacon.visible = !!S.pl.length && !S.over; sync(); };
  const sync = () => { const p = S.pl[S.p], c = p ? p.c : COLS[0]; ballM.emissive.set(c); halo.material.color.set(c); beacon.material.color.set(c); ball.position.set(S.bx, Y, S.bz); };
  const share = () => send('gg:st', JSON.stringify(S));

  /* ---------------- rolling: fixed steps, the same on every headset ---------------- */
  let roll = null;   /* { x, z, vx, vz, acc } while the ball moves */
  const strike = (vx, vz) => { const p = S.p, h = S.h; S.s[p][h]++; putt(Math.min(1, Math.hypot(vx, vz) / 5)); roll = { x: S.bx, z: S.bz, vx, vz, acc: 0, who: p, mine: mine(p) }; say(S.pl[p].n + ' : coup ' + S.s[p][h]); };
  const stepBall = () => { const h = HOLES[S.h], b = roll; b.x += b.vx * STEP; b.z += b.vz * STEP; let sp = Math.hypot(b.vx, b.vz); const dec = (.5 + .85 * sp) * STEP; if (sp > 0) { const k = Math.max(0, sp - dec) / sp; b.vx *= k; b.vz *= k; }
    const x0 = h.x - h.w / 2 + .06 + R0, x1 = h.x + h.w / 2 - .06 - R0, z0 = h.z - h.d / 2 + .06 + R0, z1 = h.z + h.d / 2 - .06 - R0;
    if (b.x < x0) { b.x = x0; b.vx = Math.abs(b.vx) * .75; bump(); } if (b.x > x1) { b.x = x1; b.vx = -Math.abs(b.vx) * .75; bump(); } if (b.z < z0) { b.z = z0; b.vz = Math.abs(b.vz) * .75; bump(); } if (b.z > z1) { b.z = z1; b.vz = -Math.abs(b.vz) * .75; bump(); }
    for (const [ox, oz, r] of h.obs) { const dx = b.x - ox, dz = b.z - oz, d = Math.hypot(dx, dz), m = r + R0; if (d < m && d > 1e-6) { const nx = dx / d, nz = dz / d, dot = b.vx * nx + b.vz * nz; b.x = ox + nx * m; b.z = oz + nz * m; if (dot < 0) { b.vx -= 1.75 * dot * nx; b.vz -= 1.75 * dot * nz; bump(); } } }
    const cx = h.cup[0] - b.x, cz = h.cup[1] - b.z, cd = Math.hypot(cx, cz); sp = Math.hypot(b.vx, b.vz);
    if (cd < .07) { if (sp < 1.4) return 'in'; b.vx += cx * 4 * STEP * 60; b.vz += cz * 4 * STEP * 60; } else if (cd < .16 && sp < .5) { b.vx += cx / cd * .9 * STEP; b.vz += cz / cd * .9 * STEP; }   /* a little pull at the lip */
    return sp < .018 ? 'stop' : ''; };
  const settle = res => { const p = roll.who, h = S.h, wasMine = roll.mine; roll = null; const n = S.s[p][h], H = HOLES[h];
    if (res === 'in') { S.bx = H.cup[0]; S.bz = H.cup[1]; plop(); burst(H.cup[0], H.cup[1], S.pl[p].c); cheer(n === 1); say(n === 1 ? 'TROU D’UN COUP ! Bravo ' + S.pl[p].n + ' !' : n < H.par ? 'Sous la normale ! ' + n + ' coups' : n === H.par ? 'Dans le trou : la normale, ' + n + ' coups' : 'Dans le trou en ' + n + ' coups', 1); setTimeout(() => next(wasMine), 1800); }
    else if (n >= MAXS) { say(S.pl[p].n + ' : six coups, on passe au suivant'); setTimeout(() => next(wasMine), 1500); }
    else { S.bx = roll ? S.bx : S.bx; sync(); say('À ' + S.pl[p].n + ' de rejouer'); if (wasMine) share(); } };
  const next = shareIt => { if (S.over) return; if (S.p < S.pl.length - 1) S.p++; else { S.p = 0; S.h++; } if (S.h >= HOLES.length) { S.over = 1; S.h = HOLES.length - 1; const tot = S.pl.map((_, i) => S.s[i].reduce((a, b) => a + b, 0)), best = Math.min(...tot), w = S.pl.filter((_, i) => tot[i] === best).map(p => p.n); ball.visible = halo.visible = beacon.visible = false; cheer(true); say('Partie finie ! ' + (w.length > 1 ? 'Égalité : ' + w.join(' et ') : 'Gagnant : ' + w[0]) + ' (' + best + ')', 1); }
    else { placeBall(); say((S.p === 0 ? 'Trou ' + (S.h + 1) + ', ' + HOLES[S.h].n + ' — ' : '') + 'À ' + S.pl[S.p].n + ' de jouer'); } if (shareIt) share(); };

  /* ---------------- aiming: press once to swing the power, press again to putt ---------------- */
  let charge = -1, t0 = 0; const cam = new THREE.Vector3(), aim = new THREE.Vector2();
  hit.userData = { hover: 0, label: 'Ta balle', onSelect: () => { if (roll || S.over) return; if (!S.pl.length) return say('Appuie d’abord sur « Je joue ! »'); if (!mine(S.p)) return say('C’est au tour de ' + S.pl[S.p].n);
    if (charge < 0) { charge = 0; t0 = performance.now(); return; } charge = .5 - .5 * Math.cos((performance.now() - t0) / 1000 * P * 1.1); const pw = .1 + .9 * charge; charge = -1; dots.forEach(d => { d.visible = false; }); const v = 5 * pw; S.bx = ball.position.x; S.bz = ball.position.z; const vx = aim.x * v, vz = aim.y * v; strike(vx, vz); send('gg:hit', [S.p, S.h, S.bx.toFixed(4), S.bz.toFixed(4), vx.toFixed(4), vz.toFixed(4)].join(',')); } };

  /* ---------------- every frame ---------------- */
  T.ticks.push((t, dt) => { dt = Math.min(dt, .1);
    if (roll) { roll.acc += dt; let r = ''; while (roll.acc >= STEP && !r) { roll.acc -= STEP; r = stepBall(); } if (roll) ball.position.set(roll.x, Y, roll.z); if (r) { if (r === 'stop') { S.bx = roll.x; S.bz = roll.z; } settle(r); } }
    halo.position.copy(ball.position); hit.position.copy(ball.position); beacon.position.set(ball.position.x, .55 + Math.sin(t * 3) * .06, ball.position.z); beacon.rotation.y = t * 2;
    if (charge >= 0) { charge = .5 - .5 * Math.cos((performance.now() - t0) / 1000 * P * 1.1); T.camera.getWorldPosition(cam); group.worldToLocal(cam); let ax = ball.position.x - cam.x, az = ball.position.z - cam.z; const l = Math.hypot(ax, az); if (l < .2) { const h = HOLES[S.h]; ax = h.cup[0] - ball.position.x; az = h.cup[1] - ball.position.z; } const m = Math.hypot(ax, az) || 1; aim.set(ax / m, az / m); const len = .25 + charge * 1.6; dots.forEach((d, i) => { const u = (i + 1) / dots.length; d.visible = true; d.position.set(ball.position.x + aim.x * len * u, Y, ball.position.z + aim.y * len * u); d.scale.setScalar(.7 + u * .8); d.material.color.setHSL(.33 - charge * .33, 1, .6); }); }
    for (const s of sparks) if (s.life > 0) { s.life -= dt; s.v.y -= 6 * dt; s.m.position.addScaledVector(s.v, dt); if (s.m.position.y < .06) { s.m.position.y = .06; s.v.y *= -.4; } s.m.material.opacity = Math.min(1, s.life); if (s.life <= 0) s.m.visible = false; }
    if (flash > 0) flash -= dt; for (const k of keys3) { const u = k.userData; u.press = Math.max(0, (u.press || 0) - dt * 4); k.position.z = .12 + (u.hover || 0) * .03 - u.press * .03; } });

  /* ---------------- the others ---------------- */
  const follow = (what, v, from) => { if (!String(what).startsWith('gg:')) return false;
    if (what === 'gg:st') { try { const n = JSON.parse(v); if (!roll) { S = n; placeBallKeep(); draw(); } } catch (_) {} }
    else if (what === 'gg:hit') { const [p, h, x, z, vx, vz] = String(v).split(',').map(Number); if (p !== S.p || h !== S.h) return true; S.bx = x; S.bz = z; ball.position.set(x, Y, z); strike(vx, vz); roll.mine = false; }
    else if (what === 'gg:hi' && S.pl.length) share();
    return true; };
  const placeBallKeep = () => { ball.visible = halo.visible = beacon.visible = !!S.pl.length && !S.over; sync(); };
  draw(); placeBall(); setTimeout(() => send('gg:hi', 1), 1500);
  return { follow, state: () => S };
}
