/* ---------------------------------------------------------------------------
   THE MAJESTIC — the picture house behind the marquee.

   One big room: red velvet seats in two blocks, a gilded frame round the
   screen, curtains, sconces on the walls, the beam from the booth, and a
   reel of made-up films running on the screen (a countdown leader, then
   short scenes with their title cards). Press a seat to sit. The room is lit
   by the film itself. A counter at the back sells popcorn to nobody.
   --------------------------------------------------------------------------- */
import { roomKit } from './room-kit.js';
const SERIF = 'Georgia, "Times New Roman", serif', BLACK = '"Arial Black", Impact, "Helvetica Neue", Arial, sans-serif';

export function mount(ctx) {
  const R = roomKit(ctx, 53), { THREE, group, low, tex, plane, basic, lit, put, at, world, pool, halo, rnd, pick, ticks } = R;
  const W = 16, D = 24, H = 8, hw = W / 2, hd = D / 2, GOLD = '#c9a24a', VELVET = '#7a1218';
  const carpet = tex(256, 256, (g, S) => { g.fillStyle = '#3a0a10'; g.fillRect(0, 0, S, S); g.strokeStyle = 'rgba(201,162,74,.5)'; g.lineWidth = 3; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const x = i * 128 + 64, y = j * 128 + 64; g.beginPath(); g.moveTo(x, y - 50); g.lineTo(x + 50, y); g.lineTo(x, y + 50); g.lineTo(x - 50, y); g.closePath(); g.stroke(); g.beginPath(); g.arc(x, y, 14, 0, 7); g.stroke(); }
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(0,0,0,${rnd() * .2})`; g.fillRect(rnd() * S, rnd() * S, 2, 2); } }, W / 2, D / 2);
  const drape = tex(512, 512, (g, S) => { for (let x = 0; x < S; x += 2) { const k = .5 + .5 * Math.sin(x / S * Math.PI * 22) * Math.cos(x / S * Math.PI * 3); g.fillStyle = `rgb(${50 + k * 80},${8 + k * 12},${12 + k * 14})`; g.fillRect(x, 0, 2, S); }
    const gr = g.createLinearGradient(0, 0, 0, S); gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(.3, 'rgba(0,0,0,.1)'); gr.addColorStop(1, 'rgba(0,0,0,.5)'); g.fillStyle = gr; g.fillRect(0, 0, S, S); g.fillStyle = GOLD; g.globalAlpha = .7; g.fillRect(0, S - 26, S, 8); g.globalAlpha = 1; }, 3, 1);
  const ceilT = tex(512, 512, (g, S) => { g.fillStyle = '#16080a'; g.fillRect(0, 0, S, S); g.strokeStyle = 'rgba(201,162,74,.45)'; g.lineWidth = 4; for (let r = 60; r < 260; r += 48) { g.beginPath(); g.arc(S / 2, S / 2, r, 0, 7); g.stroke(); } for (let a = 0; a < 16; a++) { g.beginPath(); g.moveTo(S / 2 + Math.cos(a * Math.PI / 8) * 60, S / 2 + Math.sin(a * Math.PI / 8) * 60); g.lineTo(S / 2 + Math.cos(a * Math.PI / 8) * 252, S / 2 + Math.sin(a * Math.PI / 8) * 252); g.stroke(); }
    for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,226,170,${.3 + rnd() * .6})`; g.beginPath(); g.arc(rnd() * S, rnd() * S, 1.6, 0, 7); g.fill(); } });
  const wallM = lit(drape, { roughness: .95, color: '#b8b0b0' });
  R.shell(W, D, H, { floor: lit(carpet, { roughness: .95 }), ceil: basic(ceilT), wall: wallM });
  const sky = new THREE.HemisphereLight(0xffd9b0, 0x3a1010, .32); group.add(sky);
  const glowL = new THREE.PointLight(0xdfe8ff, low ? 0 : 60, 30, 1.4); glowL.position.set(0, 4.2, -hd + 3.5); group.add(glowL);

  /* ---- the screen, its gilded frame, the stage and the curtains ---- */
  const SW = 11.6, SH = 4.94, SY = 4.3, SZ = -hd + .12, film = document.createElement('canvas'); film.width = 512; film.height = 218; const fg = film.getContext('2d'), filmT = new THREE.CanvasTexture(film); filmT.colorSpace = THREE.SRGBColorSpace;
  plane(SW, SH, new THREE.MeshBasicMaterial({ map: filmT, toneMapped: false }), 0, SY, SZ + .06, 0);
  for (const [w, h, x, y] of [[SW + .9, .45, 0, SY + SH / 2 + .22], [SW + .9, .45, 0, SY - SH / 2 - .22], [.45, SH + .9, -SW / 2 - .22, SY], [.45, SH + .9, SW / 2 + .22, SY]]) put('box', 'metal', w, h, .2, x, y, SZ + .04, GOLD);
  put('box', 'gloss', W, 1.1, 2.6, 0, .55, -hd + 1.3, '#2a1a12'); put('box', 'metal', W, .08, .08, 0, 1.12, -hd + 2.6, GOLD);
  const dm = lit(drape.clone(), { roughness: .9 }); dm.map.repeat.set(1, 1); dm.map.needsUpdate = true;
  for (const sx of [-1, 1]) plane(2.2, 6.6, dm, sx * (hw - 1.1), 4.4, -hd + .5, 0); plane(W, 1.5, dm, 0, H - .75, -hd + .55, 0);
  /* sconces down both walls, their light on the drapes */
  for (const sx of [-1, 1]) for (let z = -6; z <= 9; z += 5) { const x = sx * (hw - .08); put('cone', 'metal', .34, .5, .34, x, 3.3, z, GOLD, Math.PI); put('sph', 'glow', .16, .16, .16, x - sx * .02, 3.5, z, '#ffd9a0'); halo(x - sx * .1, 3.5, z, '#ffc878', 'l', .5); pool(x - sx * .01, 4.2, z, 2.6, 3.4, '#ffb060', .3, Math.PI / 2, sx > 0 ? -Math.PI / 2 : Math.PI / 2); }
  /* ---- seats: ten rows, two blocks of six, an aisle up the middle ---- */
  const taken = new Set(); for (let i = 0; i < 16; i++) taken.add(Math.floor(rnd() * 120));
  let n = 0;
  for (let r = 0; r < 10; r++) for (let c = 0; c < 12; c++, n++) { const x = (c < 6 ? -4.55 + c * .68 : 1.15 + (c - 6) * .68) + (r % 2 ? .0 : 0), z = -4.6 + r * 1.34;
    at(x, z, 0, () => { put('box', 'plain', .56, .14, .5, 0, .46, .02, VELVET); put('box', 'plain', .56, .72, .13, 0, .82, .3, VELVET, -.14); put('box', 'gloss', .07, .26, .5, -.31, .56, .04, '#2a1a12'); put('box', 'metal', .06, .4, .4, 0, .2, .06, '#1a1a1c');
      if (c === 5 || c === 11) put('box', 'gloss', .07, .26, .5, .31, .56, .04, '#2a1a12');
      if (taken.has(n)) { const col = pick(['#15171c', '#2a2f4a', '#3a1c1c', '#1c2a22']); put('box', 'plain', .44, .5, .22, 0, .86, .18, col); put('sph', 'plain', .2, .23, .21, 0, 1.24, .16, pick(['#c68642', '#e0ac69', '#8d5524', '#f1c9a5'])); put('sph', 'plain', .21, .16, .21, 0, 1.31, .18, pick(['#17120e', '#5a3a1c', '#7a7a7a'])); }
      else R.seat(0, .05, 0, .36); }); }
  for (const x of [-.55, .55, -5.2, 5.2]) for (let z = -5; z < 9; z += 1.34) { put('box', 'glow', .05, .02, .12, x, .012, z, '#ffb060'); }   /* little lights along the aisles */
  /* ---- the booth: a window high in the back wall, the beam, the dust in it ---- */
  put('box', 'plain', 2.4, 1.2, .2, 0, 6.6, hd - .1, '#1a0c0e'); put('box', 'glow', .5, .3, .05, 0, 6.6, hd - .22, '#eef4ff'); halo(0, 6.6, hd - .4, '#dfe8ff', 'l', .9);
  const beamLen = D - 1, beam = new THREE.Mesh(new THREE.CylinderGeometry(.18, 5.8, beamLen, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#cfdcff', transparent: true, opacity: .05, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  beam.position.set(0, (6.6 + SY) / 2, 0); beam.rotation.x = Math.PI / 2 - Math.atan2(6.6 - SY, beamLen); beam.scale.z = .43; beam.renderOrder = 5; group.add(beam);
  /* ---- the counter at the back: popcorn, drinks, sweets ---- */
  at(-hw + 2.6, hd - 1.5, 0, () => { put('box', 'gloss', 4.2, 1.05, .7, 0, .52, 0, '#3a0a10'); put('box', 'metal', 4.3, .05, .78, 0, 1.07, 0, GOLD);
    put('box', 'metal', .9, .1, .7, -1.3, 1.15, 0, '#b3201c'); put('box', 'glass', .86, .9, .66, -1.3, 1.65, 0, '#fff'); put('box', 'plain', .9, .24, .7, -1.3, 2.2, 0, '#b3201c'); put('box', 'glow', .7, .14, .02, -1.3, 2.2, -.36, '#fff2c0');
    for (let i = 0; i < 70; i++) put('sph', 'plain', .07, .06, .07, -1.3 + (rnd() - .5) * .7, 1.24 + rnd() * rnd() * .4, (rnd() - .5) * .5, pick(['#fff3c0', '#ffe9a0', '#f6d878'])); put('sph', 'glow', .1, .1, .1, -1.3, 2.0, 0, '#ffd070'); const w = world(-1.3, 1.7, -.5); halo(w.x, w.y, w.z, '#ffd070', 'l', .6);
    for (let i = 0; i < 3; i++) { put('cyl', 'metal', .16, .5, .16, .1 + i * .3, 1.35, .1, '#c8cdd2'); put('box', 'plain', .08, .1, .1, .1 + i * .3, 1.2, -.12, ['#b3201c', '#f2c230', '#19a35a'][i]); }
    for (let i = 0; i < 5; i++) { put('box', 'plain', .16, .24, .12, 1.0 + i * .2, 1.22, 0, i % 2 ? '#b3201c' : '#f1eee6'); put('sph', 'plain', .15, .1, .11, 1.0 + i * .2, 1.36, 0, '#ffe9a0'); }
    for (let i = 0; i < 12; i++) put('box', 'plain', .12, .05, .2, -1.9 + (i % 6) * .16, .3 + Math.floor(i / 6) * .3, -.37, `hsl(${rnd() * 360},70%,55%)`); const p = world(0, 0, -1.3); pool(p.x, .012, p.z, 5, 3, '#ffd9a0', .45); });
  const menu = tex(512, 256, (g, w, h) => { g.fillStyle = '#1a0c0e'; g.fillRect(0, 0, w, h); g.strokeStyle = GOLD; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = '#ffd98a'; g.textAlign = 'center'; g.font = `700 44px ${SERIF}`; g.fillText('FRIANDISES', w / 2, 62);
    g.font = `600 26px ${SERIF}`; g.fillStyle = '#f4e6c8'; [['POPCORN', '· · · ·  petit · grand'], ['BOISSONS', '· · · ·  cola · orange · lime'], ['BONBONS', '· · · ·  à la boîte'], ['CHOCOLAT CHAUD', '· · · ·  avec crème']].forEach(([a, b], i) => { g.textAlign = 'left'; g.fillText(a, 40, 112 + i * 36); g.textAlign = 'right'; g.fillText(b, w - 40, 112 + i * 36); }); });
  plane(3.2, 1.6, new THREE.MeshBasicMaterial({ map: menu, toneMapped: false }), -hw + 2.6, 3.1, hd - .06, Math.PI);
  R.exitDoor(3, hd - .04, Math.PI, { color: '#5a1218' });
  R.build();

  /* ---- the reel ---- */
  const card = (g, a, b) => { g.fillStyle = '#0a0806'; g.fillRect(0, 0, 512, 218); g.strokeStyle = '#d8c9a0'; g.lineWidth = 2; g.strokeRect(22, 16, 468, 186); g.fillStyle = '#efe4c4'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `italic 700 44px ${SERIF}`; g.fillText(a, 256, 96, 440); g.font = `400 18px ${SERIF}`; g.fillText(b, 256, 148); };
  const SCENES = [
    [7, (g, u, t) => { g.fillStyle = '#1c1a16'; g.fillRect(0, 0, 512, 218); g.strokeStyle = '#d8d0b8'; g.lineWidth = 3; g.beginPath(); g.arc(256, 109, 92, 0, 7); g.moveTo(256, 0); g.lineTo(256, 218); g.moveTo(0, 109); g.lineTo(512, 109); g.stroke(); const k = (u * 7) % 1; g.fillStyle = 'rgba(216,208,184,.25)'; g.beginPath(); g.moveTo(256, 109); g.arc(256, 109, 92, -Math.PI / 2, -Math.PI / 2 + k * 6.283); g.fill(); g.fillStyle = '#efe8d0'; g.font = `900 110px ${BLACK}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(7 - Math.floor(u * 7)), 256, 116); }],
    [4, (g) => card(g, 'Le Majestic', 'a le plaisir de présenter')],
    [3, (g) => card(g, 'Minuit, rue de l’Érable', 'un film en une bobine')],
    [10, (g, u, t) => { const gr = g.createLinearGradient(0, 0, 0, 218); gr.addColorStop(0, '#06091c'); gr.addColorStop(1, '#2a2444'); g.fillStyle = gr; g.fillRect(0, 0, 512, 218); g.fillStyle = '#f2edd8'; g.beginPath(); g.arc(400 - u * 60, 50, 22, 0, 7); g.fill();
      for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${.3 + (i % 5) * .14})`; g.fillRect((i * 97) % 512, (i * 53) % 110, 2, 2); }
      for (let i = 0; i < 16; i++) { const x = ((i * 70 - u * 300) % 620 + 620) % 620 - 60, h = 60 + (i * 37) % 80; g.fillStyle = '#0a0a14'; g.fillRect(x, 218 - h, 52, h); g.fillStyle = '#ffd98a'; for (let k = 0; k < 6; k++) if ((i + k) % 3) g.fillRect(x + 8 + (k % 3) * 14, 218 - h + 10 + Math.floor(k / 3) * 22, 7, 10); }
      g.fillStyle = '#05050a'; g.fillRect(0, 196, 512, 22); const px = 120 + u * 200; g.fillRect(px - 5, 168, 10, 30); g.beginPath(); g.arc(px, 162, 7, 0, 7); g.fill(); g.fillStyle = 'rgba(255,220,150,.25)'; g.beginPath(); g.moveTo(300, 60); g.lineTo(280, 196); g.lineTo(330, 196); g.fill(); }],
    [3, (g) => card(g, 'Robots amoureux', 'une romance en deux transistors')],
    [9, (g, u, t) => { g.fillStyle = '#10202a'; g.fillRect(0, 0, 512, 218); g.fillStyle = '#1c3644'; g.fillRect(0, 150, 512, 68); const bot = (x, c, s) => { g.fillStyle = c; g.fillRect(x - 22, 96, 44, 54); g.fillRect(x - 16, 60, 32, 30); g.fillRect(x - 2, 46, 4, 14); g.fillStyle = '#ffe14a'; g.fillRect(x - 10, 70, 6, 6); g.fillRect(x + 4, 70, 6, 6); g.fillStyle = c; g.fillRect(x - 14, 150, 10, 22); g.fillRect(x + 4, 150, 10, 22); g.fillRect(x + s * 22, 104, s * (16 + Math.sin(t * 3) * 6), 8); };
      const d = 150 - Math.min(1, u * 1.6) * 80; bot(256 - d, '#7fc8d8', 1); bot(256 + d, '#d88ab0', -1); if (u > .6) { const s = 1 + Math.sin(t * 6) * .12; g.fillStyle = '#ff4a6a'; g.save(); g.translate(256, 60 - (u - .6) * 40); g.scale(s, s); g.beginPath(); g.moveTo(0, 10); g.bezierCurveTo(-22, -8, -10, -22, 0, -8); g.bezierCurveTo(10, -22, 22, -8, 0, 10); g.fill(); g.restore(); } }],
    [3, (g) => card(g, 'Le Dernier Train', 'un voyage')],
    [9, (g, u, t) => { const gr = g.createLinearGradient(0, 0, 0, 218); gr.addColorStop(0, '#f2a65a'); gr.addColorStop(.6, '#c2567a'); gr.addColorStop(1, '#3a2a5a'); g.fillStyle = gr; g.fillRect(0, 0, 512, 218); g.fillStyle = '#ffe9b0'; g.beginPath(); g.arc(380, 120, 30, 0, 7); g.fill();
      g.fillStyle = '#2a1c3a'; g.beginPath(); g.moveTo(0, 150); for (let x = 0; x <= 512; x += 32) g.lineTo(x, 130 + Math.sin(x * .02 + 1) * 18); g.lineTo(512, 218); g.lineTo(0, 218); g.fill(); g.fillStyle = '#120c1c'; g.fillRect(0, 180, 512, 38);
      const x0 = 560 - u * 900; for (let i = 0; i < 5; i++) { const x = x0 + i * 78; g.fillStyle = '#0c0812'; g.fillRect(x, 150, 72, 30); g.fillStyle = '#ffd98a'; for (let k = 0; k < 4; k++) g.fillRect(x + 8 + k * 16, 156, 9, 9); g.fillStyle = '#0c0812'; g.beginPath(); g.arc(x + 14, 182, 6, 0, 7); g.arc(x + 58, 182, 6, 0, 7); g.fill(); }
      g.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(x0 - 10 - i * 16, 140 - i * 9 - Math.sin(t * 2 + i) * 3, 6 + i * 2, 0, 7); g.fill(); } }],
    [3, (g) => card(g, 'Capitaine Nouille', 'aventures dans la soupe')],
    [8, (g, u, t) => { g.fillStyle = '#04061a'; g.fillRect(0, 0, 512, 218); for (let i = 0; i < 60; i++) { const z = ((i * .137 + t * .25) % 1), a = i * 2.4, r = z * z * 300; g.fillStyle = `rgba(255,255,255,${z})`; g.fillRect(256 + Math.cos(a) * r, 109 + Math.sin(a) * r * .5, 1 + z * 3, 1 + z * 3); }
      const y = 109 + Math.sin(t * 1.4) * 18; g.fillStyle = '#f2c230'; g.beginPath(); g.ellipse(256, y, 54, 16, 0, 0, 7); g.fill(); g.fillStyle = '#9fe8ff'; g.beginPath(); g.ellipse(256, y - 12, 24, 16, 0, Math.PI, 0); g.fill(); g.strokeStyle = '#f4e6c8'; g.lineWidth = 3; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(226 + i * 20, y + 14); g.quadraticCurveTo(220 + i * 20 + Math.sin(t * 4 + i) * 8, y + 34, 228 + i * 20, y + 50); g.stroke(); } }],
    [3, (g) => card(g, 'Entracte', 'le comptoir du fond est ouvert')],
  ];
  const TOTAL = SCENES.reduce((a, s) => a + s[0], 0); let acc = 0, bright = .5;
  ticks.push((t, dt) => { if ((acc += dt) < 1 / 15) return; acc = 0; let u = t % TOTAL, i = 0; while (u > SCENES[i][0]) { u -= SCENES[i][0]; i++; }
    SCENES[i][1](fg, u / SCENES[i][0], t); const k = Math.min(1, u * 2, (SCENES[i][0] - u) * 2); if (k < 1) { fg.fillStyle = `rgba(0,0,0,${1 - k})`; fg.fillRect(0, 0, 512, 218); }
    for (let n = 0; n < 60; n++) { fg.fillStyle = `rgba(${rnd() < .5 ? '255,255,255' : '0,0,0'},${rnd() * .1})`; fg.fillRect(rnd() * 512, rnd() * 218, 2, 2); } if (rnd() < .25) { fg.fillStyle = 'rgba(255,255,255,.18)'; fg.fillRect(rnd() * 512, 0, 1, 218); }
    const vg = fg.createRadialGradient(256, 109, 90, 256, 109, 290); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.5)'); fg.fillStyle = vg; fg.fillRect(0, 0, 512, 218); filmT.needsUpdate = true;
    const target = (i === 0 ? .35 : SCENES[i][0] <= 4 ? .22 : [0, 0, 0, .4, 0, .5, 0, .9, 0, .35, 0][i] || .3) * k; bright += (target - bright) * .3; const f = bright * (.92 + rnd() * .16);
    glowL.intensity = low ? 0 : 20 + f * 120; sky.intensity = .22 + f * (low ? .9 : .35); beam.material.opacity = .025 + f * .07; });
  /* the projector's whirr, and slow chords under the picture */
  let live = false, nextChord = 0, ci = 0, whirr = null; R.starts.push(() => { live = true; const a = R.audio(); if (a && !whirr) { const { ac, out } = a, n = ac.sampleRate * 2, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (.6 + .4 * Math.sin(i / ac.sampleRate * 2 * Math.PI * 24));
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; s.loop = true; f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = .8; g.gain.value = .012; s.connect(f).connect(g).connect(out); s.start(); whirr = s; } }); R.stops.push(() => { live = false; });
  const CH = [[196, 247, 294, 370], [165, 208, 247, 330], [175, 220, 262, 349], [147, 185, 220, 294]];
  R.radio('cinema');
  ticks.push((t, dt) => { if (!live || R.streamed || (nextChord -= dt) > 0) return; nextChord = 5; const a = R.audio(); if (!a) return; const { ac, out } = a, now = ac.currentTime, g = ac.createGain(); g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(.03, now + 1.5); g.gain.linearRampToValueAtTime(0, now + 6); g.connect(out);
    for (const fr of CH[ci++ % 4]) for (const dt2 of [0, 3]) { const o = ac.createOscillator(); o.type = 'triangle'; o.frequency.value = fr; o.detune.value = dt2; o.connect(g); o.start(now); o.stop(now + 6.2); } });
  return R.api({ hud: 'Le Majestic · appuie sur un fauteuil pour t’asseoir · la porte du fond ramène à la rue', start: { x: 3, z: hd - 2, yaw: 0 } });
}
