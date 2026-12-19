/* ---------------------------------------------------------------------------
   PIXEL PALACE — the arcade behind the purple front on the avenue.

   A dark room lit by its own machines: rows of cabinets with their screens
   running, pinball tables, claw machines full of plush, air hockey, three
   skee-ball lanes, a prize counter, neon on the walls and that carpet.
   The games on the screens are little made-up attract loops, not real titles.
   It is décor for now: nothing takes a coin.
   --------------------------------------------------------------------------- */
import { block } from './soft.js';
import { roomKit } from './room-kit.js';
import { roomRadio } from './room-radio.js';
import { arcadePlay } from './arcade-play.js';
const BLACK = '"Arial Black", Impact, "Helvetica Neue", Arial, sans-serif';

export function mount(ctx) {
  const R = roomKit(ctx, 31), { THREE, group, low, tex, plane, basic, lit, put, at, world, pool, halo, rnd, pick, ticks } = R;
  const W = 14, D = 18, H = 3.8, hw = W / 2, hd = D / 2, NEON = ['#ff4fd8', '#39e6ff', '#ffe14a', '#6dff7a', '#ff7a3a', '#b98cff'];

  /* the carpet every arcade has: dark, with bright confetti woven in */
  const carpet = tex(512, 512, (g, S) => { g.fillStyle = '#0e0a22'; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 150; i++) { g.strokeStyle = g.fillStyle = pick(NEON); g.globalAlpha = .55 + rnd() * .4; g.lineWidth = 3; const x = rnd() * S, y = rnd() * S, k = rnd();
      g.beginPath(); if (k < .3) { g.arc(x, y, 5 + rnd() * 9, 0, 7); g.stroke(); } else if (k < .55) { g.moveTo(x, y); g.lineTo(x + 16, y - 12); g.lineTo(x + 28, y + 4); g.stroke(); } else if (k < .8) { g.moveTo(x, y); g.quadraticCurveTo(x + 14, y - 20, x + 30, y); g.stroke(); } else { g.rect(x, y, 9, 9); g.fill(); } }
    g.globalAlpha = 1; }, W / 3, D / 3);
  const wallT = tex(1024, 256, (g, w, h) => { g.fillStyle = '#0b0714'; g.fillRect(0, 0, w, h); const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(90,40,160,.35)'); gr.addColorStop(.6, 'rgba(20,8,40,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (const [y, c] of [[h * .3, '#ff4fd8'], [h * .36, '#39e6ff']]) { g.shadowColor = c; g.shadowBlur = 14; g.fillStyle = c; g.fillRect(0, y, w, 4); g.fillRect(0, y, w, 4); } g.shadowBlur = 0;
    for (let i = 0; i < 46; i++) { g.fillStyle = pick(NEON); g.globalAlpha = .3 + rnd() * .5; const x = rnd() * w, y = rnd() * h * .25, s = 2 + rnd() * 4; g.beginPath(); g.moveTo(x, y - s * 2); g.lineTo(x + s * .6, y - s * .6); g.lineTo(x + s * 2, y); g.lineTo(x + s * .6, y + s * .6); g.lineTo(x, y + s * 2); g.lineTo(x - s * .6, y + s * .6); g.lineTo(x - s * 2, y); g.lineTo(x - s * .6, y - s * .6); g.fill(); } g.globalAlpha = 1; }, 2, 1);
  const ceilT = tex(256, 256, (g, S) => { g.fillStyle = '#07060c'; g.fillRect(0, 0, S, S); g.strokeStyle = '#15121f'; g.lineWidth = 3; g.strokeRect(0, 0, S, S); for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(200,180,255,${rnd() * .5})`; g.fillRect(rnd() * S, rnd() * S, 1.5, 1.5); } }, W / 1.2, D / 1.2);
  R.shell(W, D, H, { floor: lit(carpet, { roughness: .95 }), ceil: basic(ceilT), wall: basic(wallT) });
  group.add(new THREE.HemisphereLight(0x8a6cff, 0x2a1040, low ? .9 : .7));
  if (!low) for (const [x, z, c] of [[-3.5, -3, 0xff4fd8], [3.5, 3, 0x39e6ff]]) { const l = new THREE.PointLight(c, 14, 14, 1.6); l.position.set(x, 3.2, z); group.add(l); }
  for (let z = -hd + 1.5; z < hd; z += 3) for (const x of [-3.5, 3.5]) { put('box', 'glow', .08, .05, 1.6, x, H - .06, z, z % 2 ? '#b98cff' : '#7a5cff'); halo(x, H - .1, z, '#8a6cff', 'l', .35); }
  for (const [x, z, sx, sz] of [[0, -hd + .03, W, .04], [0, hd - .03, W, .04], [-hw + .03, 0, .04, D], [hw - .03, 0, .04, D]]) put('box', 'glow', sx, .04, sz, x, .05, z, '#ff4fd8');

  /* ---- the screens: four made-up games, each drawn a dozen times a second ---- */
  const games = [0, 1, 2, 3].map(() => { const cv = document.createElement('canvas'); cv.width = 128; cv.height = 96; const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return { cv, g: cv.getContext('2d'), t, m: [], s: {} }; });
  const draws = [
    (g, t, s) => { g.fillStyle = '#04121a'; g.fillRect(0, 0, 128, 96); const bx = 64 + Math.sin(t * 1.9) * 54, by = 48 + Math.sin(t * 2.7 + 1) * 38; g.fillStyle = '#39e6ff'; g.fillRect(6, by - 12 + Math.sin(t * 3) * 6, 5, 24); g.fillRect(117, by - 12 + Math.cos(t * 2.2) * 8, 5, 24); g.fillRect(bx - 3, by - 3, 6, 6); for (let y = 2; y < 96; y += 10) g.fillRect(63, y, 2, 5); g.font = '700 14px monospace'; g.fillText(String(Math.floor(t / 7) % 10), 40, 16); g.fillText(String(Math.floor(t / 11) % 10), 80, 16); },
    (g, t, s) => { g.fillStyle = '#120618'; g.fillRect(0, 0, 128, 96); s.c ??= Array.from({ length: 10 }, () => 0); const k = Math.floor(t * 5); if (k !== s.k) { s.k = k; const i = Math.floor(Math.random() * 10); s.c[i]++; if (Math.max(...s.c) > 9) s.c.fill(0); }
      for (let i = 0; i < 10; i++) for (let j = 0; j < s.c[i]; j++) { g.fillStyle = NEON[(i + j) % 6]; g.fillRect(14 + i * 10, 86 - j * 9, 9, 8); } g.fillStyle = '#fff'; g.fillRect(14 + (k % 10) * 10, 8 + ((t * 5) % 1) * 30, 9, 8); g.strokeStyle = '#b98cff'; g.strokeRect(12, 2, 104, 93); },
    (g, t, s) => { g.fillStyle = '#1a1030'; g.fillRect(0, 0, 128, 44); g.fillStyle = '#ff7a3a'; g.beginPath(); g.arc(64, 44, 20, Math.PI, 0); g.fill(); g.fillStyle = '#1b1b22'; g.fillRect(0, 44, 128, 52); const c = Math.sin(t * .7) * 26;
      g.fillStyle = '#2c2c36'; g.beginPath(); g.moveTo(60 + c, 44); g.lineTo(68 + c, 44); g.lineTo(124, 96); g.lineTo(4, 96); g.fill(); g.fillStyle = '#ffe14a'; for (let i = 0; i < 6; i++) { const p = ((i / 6 + t * .9) % 1), y = 44 + p * p * 52; g.fillRect(64 + c * (1 - p) - 1 - p * 2, y, 2 + p * 4, 2 + p * 6); }
      g.fillStyle = '#ff4fd8'; g.fillRect(52 + Math.sin(t * 1.3) * 16, 76, 24, 12); g.fillStyle = '#39e6ff'; g.fillRect(56 + Math.sin(t * 1.3) * 16, 72, 16, 6); },
    (g, t, s) => { g.fillStyle = '#02030a'; g.fillRect(0, 0, 128, 96); for (let i = 0; i < 30; i++) { g.fillStyle = i % 3 ? '#8892c8' : '#fff'; g.fillRect((i * 53) % 128, ((i * 37) + t * (20 + i % 3 * 18)) % 96, 1.5, 1.5); }
      const x = 64 + Math.sin(t * 1.1) * 40; g.fillStyle = '#6dff7a'; g.beginPath(); g.moveTo(x, 78); g.lineTo(x - 7, 90); g.lineTo(x + 7, 90); g.fill(); g.fillStyle = '#ffe14a'; g.fillRect(x - 1, 78 - ((t * 90) % 70), 2, 6);
      for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) { g.fillStyle = NEON[(r * 2 + 0) % 6]; g.fillRect(14 + i * 15 + Math.sin(t + r) * 8, 10 + r * 12 + (Math.floor(t * 2) % 2) * 2, 9, 6); } },
  ];
  const _M = new THREE.Matrix4(), _Q = new THREE.Quaternion(), _E = new THREE.Euler(), _P = new THREE.Vector3(), _S = new THREE.Vector3();
  /* where a flat thing (a screen) sits, in the frame of the machine being built */
  const local = (x, y, z, rx, ry, sx, sy) => R.frameNow().multiply(_M.compose(_P.set(x, y, z), _Q.setFromEuler(_E.set(rx, ry, 0, 'YXZ')), _S.set(sx, sy, 1)));

  /* ---- machines (each is built facing its player, who stands on its -z side) ---- */
  const retroBits = [];   /* the seven machines of RETRO//ARCADE: each carries a game's name and opens the real games */
  const cab = (x, z, ry, n, name) => at(x, z, ry, () => { const c = NEON[n % 6], c2 = NEON[(n + 2) % 6], gi = n % 4;
    if (name) retroBits.push({ name, c, m: local(0, 1.68, -.396, 0, Math.PI, .62, .17), p: world(0, .95, -.1), ry });
    put('box', 'plain', .72, 1.78, .82, 0, .89, .06, '#0d0a14'); for (const sx of [-.37, .37]) { put('box', 'plain', .02, 1.5, .7, sx, .95, .06, c); put('box', 'plain', .025, .5, .3, sx, 1.2, .0, c2); }
    put('box', 'plain', .7, .5, .3, 0, 1.3, -.42, '#08060c', -.25); put('box', 'plain', .7, .08, .42, 0, .98, -.5, '#1c1626', .22); put('box', 'glow', .64, .2, .04, 0, 1.68, -.37, c); put('box', 'plain', .7, .26, .16, 0, 1.68, -.3, '#0d0a14');
    put('cyl', 'metal', .03, .1, .03, -.16, 1.04, -.54, '#aaa', .22); put('sph', 'plain', .07, .07, .07, -.16, 1.11, -.55, '#d0202a'); for (let i = 0; i < 3; i++) put('cyl', 'glow', .05, .02, .05, .06 + i * .09, 1.0 + (i % 2) * .012, -.52 - (i % 2) * .04, pick(NEON), .22);
    put('box', 'metal', .2, .26, .02, 0, .5, -.36, '#33303a'); put('box', 'glow', .03, .07, .01, 0, .54, -.372, '#ff9a2a');
    games[gi].m.push(local(0, 1.3, -.585, -.25, Math.PI, .54, .42)); const w = world(0, 0, -.9); pool(w.x, .012, w.z, 1.6, 1.6, c, .35); const h = world(0, 1.7, -.45); halo(h.x, h.y, h.z, c, 'm', .5); });
  const pin = (x, z, ry, n) => at(x, z, ry, () => { const c = NEON[n % 6];
    for (const [dx, dz] of [[-.3, -.6], [.3, -.6], [-.3, .6], [.3, .6]]) put('cyl', 'metal', .05, .8, .05, dx, .4, dz, '#b9bcc0'); put('box', 'plain', .72, .34, 1.4, 0, .95, 0, '#16101e', -.1); put('box', 'glow', .64, .01, 1.3, 0, 1.125, 0, c, -.1); put('box', 'glass', .66, .02, 1.32, 0, 1.15, 0, '#cfe', -.1);
    for (let i = 0; i < 7; i++) put('cyl', 'glow', .07, .05, .07, (rnd() - .5) * .5, 1.16 + rnd() * .02, (rnd() - .7) * .9, pick(NEON), -.1); put('box', 'plain', .76, .8, .22, 0, 1.75, .72, '#16101e'); put('box', 'glow', .68, .7, .02, 0, 1.75, .6, NEON[(n + 3) % 6]); put('box', 'plain', .5, .16, .02, 0, 1.9, .585, '#0a0a10');
    const w = world(0, 0, -.9); pool(w.x, .012, w.z, 1.8, 1.8, c, .3); });
  const claw = (x, z, ry, n) => at(x, z, ry, () => { const c = NEON[n % 6]; put('box', 'plain', .95, .85, .95, 0, .43, 0, c); put('box', 'glass', .9, 1.15, .9, 0, 1.43, 0, '#dff'); put('box', 'plain', .95, .22, .95, 0, 2.1, 0, c); put('box', 'glow', .8, .12, .02, 0, 2.1, -.485, '#fff6c8');
    for (const [dx, dz] of [[-.44, -.44], [.44, -.44], [-.44, .44], [.44, .44]]) put('box', 'metal', .05, 1.15, .05, dx, 1.43, dz, '#ddd');
    for (let i = 0; i < 26; i++) { const px = (rnd() - .5) * .7, pz = (rnd() - .5) * .7, py = .93 + rnd() * .25, col = pick(['#ff7ab8', '#7ad0ff', '#ffe07a', '#9aff9a', '#c9a0ff', '#ffffff', '#ff9a5a']); put('sph', 'plain', .17, .16, .17, px, py, pz, col); put('sph', 'plain', .11, .11, .11, px, py + .11, pz, col); }
    put('cyl', 'metal', .02, .5, .02, .1, 1.75, .05, '#aaa'); put('cone', 'metal', .16, .14, .16, .1, 1.46, .05, '#ccc'); put('box', 'plain', .3, .1, .2, 0, .9, -.52, '#111', .3); put('sph', 'plain', .06, .06, .06, 0, 1.0, -.54, '#d0202a');
    const w = world(0, 0, -1); pool(w.x, .012, w.z, 2, 2, '#fff2c8', .3); halo(w.x, 1.5, world(0, 0, 0).z, '#fff2c8', 'l', .25); });
  /* the island down the middle, back to back; a row along the west wall; pinball along the east */
  for (let i = 0; i < 5; i++) { cab(-.47, -6.4 + i * 1.05, Math.PI / 2, i); cab(.47, -6.4 + i * 1.05, -Math.PI / 2, i + 3); }
  const RETRO = (ctx.retro && ctx.retro.chips) || ['Tether', 'Volt Rider', 'Deepline', 'Shardfield', 'Hivestorm', 'Steel Horizon', 'Starhold'];
  for (let i = 0; i < 7; i++) cab(-hw + .5, -7.2 + i * 1.08, -Math.PI / 2, i + 1, RETRO[i % RETRO.length]);
  for (let i = 0; i < 5; i++) pin(hw - .95, -7 + i * 1.25, Math.PI / 2, i);
  claw(hw - .8, .6, Math.PI / 2, 0); claw(hw - .8, 1.8, Math.PI / 2, 3); claw(-hw + .8, 1.3, -Math.PI / 2, 1);
  /* air hockey */
  at(-2.6, 4.6, 0, () => { put('box', 'plain', 2.3, .7, 1.25, 0, .45, 0, '#1a2a6a'); put('box', 'glow', 2.1, .02, 1.05, 0, .81, 0, '#bfefff'); for (const sz of [-.58, .58]) put('box', 'plain', 2.3, .1, .08, 0, .86, sz, '#e9e6dc'); for (const sx of [-1.12, 1.12]) put('box', 'plain', .08, .1, 1.25, sx, .86, 0, '#e9e6dc');
    put('cyl', 'plain', .09, .02, .09, .2, .83, .1, '#ff3a3a'); for (const sx of [-.8, .8]) { put('cyl', 'plain', .14, .04, .14, sx, .84, 0, sx < 0 ? '#ff4fd8' : '#39e6ff'); put('cyl', 'plain', .06, .08, .06, sx, .9, 0, sx < 0 ? '#ff4fd8' : '#39e6ff'); }
    put('box', 'metal', .06, 1.3, .06, 0, 1.5, .7, '#888'); put('box', 'plain', 1.0, .2, .1, 0, 2.2, .7, '#111'); put('box', 'glow', .9, .12, .02, 0, 2.2, .64, '#ff3a3a'); const w = world(0, 0, 0); pool(w.x, .012, w.z, 4, 3, '#9fe8ff', .4); });
  /* skee-ball: three lanes running up to their rings */
  for (let i = 0; i < 3; i++) at(2.2 + i * 1.05, 6.2, Math.PI, () => { put('box', 'plain', .9, .5, 2.6, 0, .35, 0, '#2a1650'); put('box', 'plain', .7, .04, 2.6, 0, .66, 0, '#b88a4a', .08); for (const sx of [-.42, .42]) put('box', 'plain', .06, .4, 2.6, sx, .8, 0, '#ff4fd8');
    put('box', 'plain', .9, 1.3, .5, 0, 1.25, 1.5, '#1a0e36'); [['#ffe14a', .62, 1.05], ['#39e6ff', .44, 1.2], ['#6dff7a', .28, 1.36], ['#ff4fd8', .16, 1.52]].forEach(([c, d, y]) => put('cyl', 'glow', d, .03, d, 0, y, 1.24 - (y - 1) * .2, c, 1.1));
    put('box', 'glow', .5, .16, .02, 0, 2.0, 1.24, '#ff3a3a'); for (let k = 0; k < 4; k++) put('sph', 'plain', .08, .08, .08, -.25 + k * .12, .74, -1.15, '#8a5a34'); const w = world(0, 0, -1.7); pool(w.x, .012, w.z, 1.4, 1.6, '#ff4fd8', .25); });
  /* the prize counter along the north wall */
  at(0, -hd + 1.1, 0, () => { put('box', 'glass', 6, .7, .6, 0, .75, 0, '#dff'); put('box', 'plain', 6, .4, .62, 0, .2, 0, '#2a1650'); put('box', 'plain', 6.1, .05, .66, 0, 1.12, 0, '#16101e'); put('box', 'glow', 5.8, .02, .5, 0, 1.08, 0, '#fff2d8');
    for (let i = 0; i < 40; i++) put(rnd() < .5 ? 'box' : 'sph', 'plain', .1 + rnd() * .08, .08 + rnd() * .1, .1 + rnd() * .08, -2.8 + rnd() * 5.6, .5 + rnd() * .2, (rnd() - .5) * .4, `hsl(${rnd() * 360},80%,60%)`);
    for (let r = 0; r < 3; r++) { put('box', 'plain', 6.4, .05, .4, 0, 1.5 + r * .62, -.85, '#2a1650'); for (let i = 0; i < 15; i++) { const px = -3 + i * .43 + rnd() * .1, col = `hsl(${rnd() * 360},75%,${55 + rnd() * 20}%)`, s = .2 + rnd() * .12; put('sph', 'plain', s, s, s, px, 1.53 + r * .62 + s / 2, -.85, col); put('sph', 'plain', s * .7, s * .7, s * .7, px, 1.53 + r * .62 + s * 1.15, -.85, col); for (const e of [-1, 1]) put('sph', 'plain', s * .3, s * .3, s * .2, px + e * s * .3, 1.53 + r * .62 + s * 1.5, -.85, col); } }
    pool(0, .012, -hd + 2.4, 7, 3, '#fff2d8', .35); });
  put('box', 'plain', .8, 1.6, .5, -5.2, .8, -hd + .4, '#1a2a6a'); put('box', 'glow', .5, .3, .02, -5.2, 1.25, -hd + .66, '#ffe14a'); put('box', 'metal', .3, .12, .02, -5.2, .7, -hd + .66, '#999');   /* the change machine */
  /* neon on the walls */
  const sign = (text, col, w, x, y, z, ry) => { const t = tex(512, 128, (g, W2, H2) => { g.clearRect(0, 0, W2, H2); g.font = `900 78px ${BLACK}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = col; g.shadowBlur = 26; g.fillStyle = col; g.fillText(text, W2 / 2, H2 / 2 + 4, W2 - 30); g.fillText(text, W2 / 2, H2 / 2 + 4, W2 - 30); g.shadowBlur = 0; g.fillStyle = 'rgba(255,255,255,.85)'; g.fillText(text, W2 / 2, H2 / 2 + 4, W2 - 30); });
    const m = plane(w, w / 4, new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, depthWrite: false }), x, y, z, ry); m.renderOrder = 4; halo(x + Math.sin(ry) * .1, y, z + Math.cos(ry) * .1, col, 'l', .4); };
  sign('PRIX', '#ffe14a', 3.2, 0, 3.35, -hd + .05, 0); sign('PALAIS DES PIXELS', '#ff4fd8', 4.4, 0, 3.2, hd - .05, Math.PI); sign('RETRO//ARCADE', '#39e6ff', 4.6, -hw + .05, 3.28, -3.96, Math.PI / 2); sign('7 JEUX ORIGINAUX', '#ffe14a', 2.6, -hw + .05, 2.66, -3.96, Math.PI / 2); sign('INSÈRE UNE PIÈCE', '#6dff7a', 3, hw - .05, 3.2, -3, -Math.PI / 2); sign('FLIPPERS', '#ff7a3a', 2.4, hw - .05, 3.2, 4.5, -Math.PI / 2); sign('JETONS', '#b98cff', 2, -5.2, 2.2, -hd + .05, 0);
  R.exitDoor(0, hd - .04, Math.PI, { color: '#2a1740' });
  R.build();
  /* a press on one of them, and its game plays on a giant screen, all round you (arcade-play.js) */
  const big = arcadePlay(R, { renderer: ctx.renderer, camera: ctx.camera, low, touch: ctx.touch, onPlay: on => { if (on) roomRadio.stop(); else roomRadio.start('arcade'); } }); ticks.push(big.update); R.stops.push(() => big.stop());
  /* the seven RETRO//ARCADE machines: a name over each screen, and a press on any of them opens the games */
  { const hitM = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), live = ctx.retro && ctx.retro.live;
    for (const b of retroBits) { const t = tex(256, 72, (g, w, h) => { g.fillStyle = '#07060c'; g.fillRect(0, 0, w, h); g.font = `900 40px ${BLACK}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = b.c; g.shadowBlur = 14; g.fillStyle = b.c; g.fillText(b.name.toUpperCase(), w / 2, h / 2 + 2, w - 16); g.shadowBlur = 0; g.fillStyle = 'rgba(255,255,255,.85)'; g.fillText(b.name.toUpperCase(), w / 2, h / 2 + 2, w - 16); });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); m.matrixAutoUpdate = false; m.matrix.copy(b.m); group.add(m);
      const k = new THREE.Mesh(block(THREE, .86, 1.9, 1.1), hitM); k.position.copy(b.p); k.rotation.y = b.ry; k.name = 'retro-' + b.name; k.userData = { hover: 0, label: 'Jouer · ' + b.name, onSelect: () => { R.click(); big.play(b.name); } }; group.add(k); R.keys.push(k); } }
  /* the screens: one instanced mesh per game */
  for (const G of games) { if (!G.m.length) continue; const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: G.t, toneMapped: false }), G.m.length); G.m.forEach((m, i) => im.setMatrixAt(i, m)); im.frustumCulled = false; group.add(im); }
  let turn = 0, acc = 0; ticks.push((t, dt) => { if ((acc += dt) < .04) return; acc = 0; const i = turn++ % 4; draws[i](games[i].g, t, games[i].s); games[i].t.needsUpdate = true; });
  /* bleeps and blips, quietly, all the time */
  let live = false, next = 0; R.starts.push(() => { live = true; R.audio(); }); R.stops.push(() => { live = false; });
  const SCALE = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880];
  R.radio('arcade');
  ticks.push((t, dt) => { if (!live || big.on) return; const a = R.audio(); if (!a || (next -= dt) > 0) return; next = .12 + rnd() * .5; const { ac, out } = a, now = ac.currentTime, n = 1 + Math.floor(rnd() * 4), g = ac.createGain(), o = ac.createOscillator(); o.type = pick(['square', 'triangle', 'square']);
    const base = Math.floor(rnd() * 6); for (let i = 0; i < n; i++) o.frequency.setValueAtTime(SCALE[(base + i * (rnd() < .5 ? 1 : 2)) % 10] * (rnd() < .2 ? 2 : 1), now + i * .07); g.gain.setValueAtTime(.012 + rnd() * .012, now); g.gain.exponentialRampToValueAtTime(.0005, now + n * .07 + .12); o.connect(g).connect(out); o.start(now); o.stop(now + n * .07 + .15); });
  const A = R.api({ hud: 'Palais des Pixels · les sept bornes RETRO//ARCADE, à gauche : vise-en une et appuie, son jeu s’ouvre sur l’écran géant · la porte derrière toi ramène à la rue', start: { x: 0, z: hd - 1.6, yaw: 0 } });
  Object.defineProperties(A, { sticks: { get: () => big.sticks }, noTeleport: { get: () => big.sticks }, big: { value: big } }); return A;
}
