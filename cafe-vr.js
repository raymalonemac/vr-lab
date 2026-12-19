/* ---------------------------------------------------------------------------
   MOONBEAN COFFEE — the café on the avenue.

   Wood floor, a brick wall behind the bar, the espresso machine, grinders, a
   case of pastries, chalk menus, pendant lamps, round tables, a long table,
   a sofa corner with books, plants, and the street through the front glass.
   Press a chair, a stool or the sofa to sit. Invented house, invented menu.
   --------------------------------------------------------------------------- */
import { roomKit } from './room-kit.js';
const SERIF = 'Georgia, "Times New Roman", serif', SANS = '"Avenir Next", "Helvetica Neue", Arial, sans-serif';

export function mount(ctx) {
  const R = roomKit(ctx, 71), { THREE, group, low, tex, plane, basic, lit, put, at, world, pool, halo, rnd, pick, ticks } = R;
  const W = 12, D = 13, H = 3.6, hw = W / 2, hd = D / 2, WOOD = '#6a4628', DARK = '#2a1c12', STEEL = '#c8cdd2';
  const floorT = tex(512, 512, (g, S) => { for (let i = 0; i < 8; i++) { const v = 96 + rnd() * 40; g.fillStyle = `rgb(${v + 30},${v - 8},${v - 46})`; g.fillRect(i * 64, 0, 64, S); for (let k = 0; k < 40; k++) { g.strokeStyle = `rgba(40,20,8,${.06 + rnd() * .12})`; g.beginPath(); const x = i * 64 + rnd() * 64; g.moveTo(x, 0); g.bezierCurveTo(x + 6, S * .3, x - 6, S * .6, x + 3, S); g.stroke(); } g.fillStyle = 'rgba(20,10,4,.6)'; g.fillRect(i * 64, 0, 2, S); g.fillRect(i * 64, (i * 197) % S, 64, 2); } }, W / 2.4, D / 2.4);
  const brick = tex(512, 512, (g, S) => { g.fillStyle = '#3a2a24'; g.fillRect(0, 0, S, S); for (let y = 0, r = 0; y < S; y += 22, r++) for (let x = -(r % 2) * 32; x < S; x += 64) { g.fillStyle = `rgb(${120 + rnd() * 50},${58 + rnd() * 24},${44 + rnd() * 18})`; g.fillRect(x + 2, y + 2, 60, 18); } }, 4, 1.4);
  const plaster = tex(256, 256, (g, S) => { g.fillStyle = '#d8ccb8'; g.fillRect(0, 0, S, S); for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(${rnd() < .5 ? '255,250,240' : '90,70,50'},${rnd() * .06})`; g.fillRect(rnd() * S, rnd() * S, 6 + rnd() * 20, 2 + rnd() * 8); } const gr = g.createLinearGradient(0, 0, 0, S); gr.addColorStop(0, 'rgba(60,40,20,.35)'); gr.addColorStop(.5, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(40,24,10,.3)'); g.fillStyle = gr; g.fillRect(0, 0, S, S); }, 3, 1);
  const street = tex(1024, 512, (g, w, h) => { g.fillStyle = '#0a0e1c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { const x = rnd() * w, y = h * (.2 + rnd() * .6), r = 6 + rnd() * 26, c = pick(['255,190,110', '255,90,120', '120,200,255', '255,236,200', '160,255,190']), rg = g.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, `rgba(${c},.75)`); rg.addColorStop(1, `rgba(${c},0)`); g.fillStyle = rg; g.fillRect(x - r, y - r, r * 2, r * 2); }
    g.fillStyle = '#1c140e'; g.fillRect(0, 0, w, 44); g.fillRect(0, h - 70, w, 70); for (let x = 0; x <= w; x += w / 5) g.fillRect(x - 9, 0, 18, h); g.fillRect(w * .44, 0, w * .12, h);
    g.save(); g.translate(w * .22, h * .34); g.scale(-1, 1); g.fillStyle = 'rgba(241,230,208,.5)'; g.font = `700 46px ${SANS}`; g.textAlign = 'center'; g.fillText('CLAIR DE LUNE', 0, 0); g.restore(); });
  R.shell(W, D, H, { floor: lit(floorT, { roughness: .55, envMap: R.ENV, envMapIntensity: .3 }), ceil: new THREE.MeshStandardMaterial({ color: '#1a1512', roughness: 1 }), wall: lit(plaster), walls: { n: lit(brick, { roughness: .95 }), s: basic(street) } });
  group.add(new THREE.HemisphereLight(0xffe2b8, 0x4a3020, low ? 1.0 : .75)); if (!low) for (const [x, z] of [[-1, -4.2], [3, 1.5], [-3.5, 3]]) { const l = new THREE.PointLight(0xffc27a, 16, 9, 1.6); l.position.set(x, 2.5, z); group.add(l); }
  const pendant = (x, z, y = 2.35, c = '#1c1a18') => { put('cyl', 'plain', .012, H - y, .012, x, (H + y) / 2, z, '#111'); put('cone', 'metal', .5, .3, .5, x, y, z, c); put('sph', 'glow', .11, .11, .11, x, y - .1, z, '#ffd9a0'); halo(x, y - .12, z, '#ffc878', 'l', .45); pool(x, .012, z, 3, 3, '#ffb868', .4); };

  /* ---- the bar along the brick wall ---- */
  const BZ = -hd + 1.9;
  put('box', 'plain', 7.4, 1.0, .7, -1.4, .5, BZ, WOOD); put('box', 'gloss', 7.6, .05, .82, -1.4, 1.03, BZ, '#e8e2d6'); for (let x = -4.9; x < 2.2; x += .46) put('box', 'plain', .02, .96, .02, x, .5, BZ + .36, DARK);
  at(-3.4, BZ, 0, () => { put('box', 'metal', 1.1, .5, .55, 0, 1.36, -.02, STEEL); put('box', 'metal', 1.14, .08, .6, 0, 1.64, -.02, '#8a1c1c'); for (const dx of [-.3, .3]) { put('cyl', 'metal', .09, .1, .09, dx, 1.16, .2, '#555'); put('cyl', 'plain', .08, .08, .08, dx, 1.09, .2, '#f4f1e6'); } put('cyl', 'metal', .02, .3, .02, .5, 1.22, .22, STEEL, .3); for (let i = 0; i < 6; i++) put('cyl', 'plain', .08, .07, .08, -.4 + i * .16, 1.71, -.05, '#f4f1e6'); put('box', 'glow', .1, .04, .01, 0, 1.45, .26, '#7dff9a'); });   /* the espresso machine */
  for (const x of [-4.4, -2.3]) { put('box', 'plain', .2, .34, .24, x, 1.22, BZ - .05, '#18181a'); put('cone', 'glass', .26, .26, .26, x, 1.52, BZ - .05, '#c9a070', Math.PI); put('sph', 'plain', .16, .1, .16, x, 1.46, BZ - .05, '#3a2414'); }                                                    /* grinders */
  at(-.6, BZ, 0, () => { put('box', 'glass', 1.6, .55, .6, 0, 1.33, 0, '#fff'); put('box', 'plain', 1.6, .03, .58, 0, 1.28, 0, '#f4f1e6'); put('box', 'glow', 1.5, .02, .04, 0, 1.59, 0, '#fff2d8');
    for (let i = 0; i < 7; i++) { put('sph', 'plain', .13, .07, .09, -.65 + i * .1, 1.1, .12, '#c98a3a', 0, .5); put('cyl', 'plain', .08, .07, .08, -.65 + i * .2, 1.34, -.05, pick(['#7a4a24', '#d9a441', '#5a2a14'])); put('sph', 'plain', .1, .06, .1, -.65 + i * .2, 1.39, -.05, pick(['#8a5a2a', '#e8c070'])); } for (let i = 0; i < 5; i++) put('cyl', 'plain', .1, .015, .1, .15 + i * .13, 1.09 + i * .003, .1, '#b8854a'); });                 /* pastries */
  put('box', 'metal', .26, .2, .02, 1.3, 1.2, BZ + .1, '#222', -.3); put('cyl', 'glass', .1, .14, .1, 1.75, 1.12, BZ + .1, '#cfe'); for (let i = 0; i < 4; i++) put('cyl', 'plain', .085, .5 - i * .0, .085, .8 + (i % 2) * .09, 1.3, BZ - .2 - Math.floor(i / 2) * .09, '#f4f1e6');
  for (let r = 0; r < 2; r++) { put('box', 'plain', 5.6, .05, .3, -2, 1.75 + r * .55, -hd + .2, DARK); for (let i = 0; i < 16; i++) { const x = -4.6 + i * .34; if (r) put('box', 'plain', .2, .3, .12, x, 2.47, -hd + .2, pick(['#8a5a2a', '#2c5a6a', '#1d2b2a', '#b3201c', '#c9a24a'])); else { put('cyl', 'plain', .09, .1, .09, x, 1.83, -hd + .2, pick(['#f4f1e6', '#1d2b2a', '#c9a24a'])); } } }
  const menu = (lines, title) => tex(512, 512, (g, w, h) => { g.fillStyle = '#141614'; g.fillRect(0, 0, w, h); g.fillStyle = '#f1e6d0'; g.textAlign = 'left'; g.font = `700 50px ${SERIF}`; g.fillText(title, 34, 70); g.fillRect(34, 88, 180, 3); g.font = `400 30px ${SANS}`; lines.forEach(([a, b], i) => { g.textAlign = 'left'; g.fillText(a, 34, 146 + i * 52); g.textAlign = 'right'; g.fillText(b, w - 34, 146 + i * 52); }); });
  [[[['Espresso', '3'], ['Americano', '3.5'], ['Cortado', '4'], ['Cappuccino', '4.5'], ['Latte', '5'], ['Mocha', '5.5'], ['Le Clair de lune', '5']], 'Cafés'], [[['Infusé à froid', '4.5'], ['Latte glacé', '5.5'], ['Chai', '4.5'], ['Matcha', '5.5'], ['Chocolat chaud', '4'], ['Limonade', '4'], ['Lait chaud des petits', '3']], 'Sans café'], [[['Croissant', '3.5'], ['Pain au chocolat', '4'], ['Muffin', '3.5'], ['Biscuit', '2.5'], ['Pain aux bananes', '4'], ['Sandwich au fromage fondant', '7'], ['Soupe du jour', '6']], 'À manger']].forEach(([l, t], i) => { plane(1.5, 1.5, new THREE.MeshBasicMaterial({ map: menu(l, t) }), 1.9 + i * 1.6, 2.45, -hd + .04, 0); });
  for (const x of [-4, -2.2, -.4, 1.4]) pendant(x, BZ + .2, 2.3, '#8a5a2a');
  /* the barista */
  R.guy(-2.2, BZ - .75, Math.PI, { apron: 1, talk: 0 });

  /* ---- tables and chairs ---- */
  const chair = (x, z, ry) => at(x, z, ry, () => { put('box', 'plain', .4, .04, .4, 0, .46, 0, WOOD); put('box', 'plain', .4, .34, .03, 0, .78, .19, WOOD); for (const [dx, dz] of [[-.17, -.17], [.17, -.17], [-.17, .17], [.17, .17]]) put('box', 'metal', .03, dz > 0 ? .95 : .46, .03, dx, dz > 0 ? .475 : .23, dz, '#1c1c1e'); R.seat(0, 0, 0, .36); });
  const person = (x, z, ry, sit = .46) => R.guy(x, z, ry, { sit });
  const table = (x, z, n, who = []) => { put('cyl', 'gloss', .8, .04, .8, x, .74, z, '#3a2a1c'); put('cyl', 'metal', .06, .72, .06, x, .37, z, '#1c1c1e'); put('cyl', 'metal', .46, .03, .46, x, .015, z, '#1c1c1e');
    for (let i = 0; i < n; i++) { const a = i * Math.PI * 2 / n + .4, cx = x + Math.sin(a) * .68, cz = z + Math.cos(a) * .68; if (who.includes(i)) { at(cx, cz, a, () => { put('box', 'plain', .4, .04, .4, 0, .46, 0, WOOD); put('box', 'plain', .4, .34, .03, 0, .78, .19, WOOD); }); person(cx, cz, a); } else chair(cx, cz, a);
      put('cyl', 'plain', .085, .09, .085, x + Math.sin(a) * .22, .805, z + Math.cos(a) * .22, '#f4f1e6'); }
    if (who.length) { put('box', 'metal', .3, .015, .2, x, .77, z, '#b8bcc0'); put('box', 'glow', .28, .18, .008, x - .0, .87, z + .1, '#cfe2ff', -.25); halo(x, .9, z, '#cfe2ff', 'm', .3); } pendant(x, z); };
  table(-3.6, 1.2, 2, [0]); table(-.8, 2.2, 3, []); table(2.4, .1, 2, [1]); table(-3.4, 4.2, 2, []); table(1.5, 2.9, 3, [2]);
  /* the long table by the window, with stools */
  put('box', 'gloss', 3.6, .06, .6, 3.4, 1.04, hd - 1.0, '#4a3220'); for (const dx of [-1.6, 1.6]) put('box', 'metal', .06, 1.02, .5, 3.4 + dx, .51, hd - 1.0, '#1c1c1e');
  for (let i = 0; i < 4; i++) at(2.2 + i * .82, hd - 1.65, Math.PI, () => { put('cyl', 'plain', .34, .05, .34, 0, .76, 0, WOOD); put('cyl', 'metal', .04, .74, .04, 0, .37, 0, '#1c1c1e'); put('cyl', 'metal', .3, .02, .3, 0, .012, 0, '#1c1c1e'); R.seat(0, 0, 0, .08); });
  /* the sofa corner: a rug, a low table, books, big leaves */
  at(4.9, -2.6, Math.PI / 2, () => { put('box', 'plain', 2.3, .42, .9, 0, .25, .2, '#2c5a6a'); put('box', 'plain', 2.3, .55, .24, 0, .68, .56, '#2c5a6a'); for (const dx of [-1.06, 1.06]) put('box', 'plain', .2, .3, .9, dx, .58, .2, '#254c5a'); for (const dx of [-.6, .1, .7]) put('box', 'plain', .44, .4, .14, dx, .66, .36, pick(['#e9a81c', '#b3201c', '#f1e6d0']), -.3); for (const dx of [-.6, .6]) R.seat(dx, .15, 0, .44, 0, .7);
    put('box', 'gloss', 1.1, .05, .6, 0, .4, -.9, '#3a2a1c'); for (const [dx, dz] of [[-.5, -1.15], [.5, -1.15], [-.5, -.65], [.5, -.65]]) put('box', 'metal', .03, .4, .03, dx, .2, dz, '#1c1c1e'); for (let i = 0; i < 3; i++) put('box', 'plain', .26, .03, .18, -.2, .44 + i * .032, -.9, pick(['#b3201c', '#1f5fae', '#f1e6d0'])); put('cyl', 'plain', .085, .09, .085, .3, .47, -.85, '#f4f1e6'); });
  put('box', 'plain', 3.2, .012, 2.4, 3.6, .008, -2.6, '#7a3a2a');
  at(hw - .2, 1.0, Math.PI / 2, () => { put('box', 'plain', 1.6, 2.2, .3, 0, 1.1, 0, DARK); for (let r = 0; r < 5; r++) { put('box', 'plain', 1.5, .03, .28, 0, .3 + r * .42, -.02, WOOD); for (let x = -.7; x < .66;) { const w = .03 + rnd() * .05, h = .22 + rnd() * .1; put('box', 'plain', w, h, .2, x + w / 2, .32 + r * .42 + h / 2, -.04, `hsl(${rnd() * 360},${30 + rnd() * 40}%,${30 + rnd() * 35}%)`); x += w + .004; } } });
  for (const [x, z, s] of [[-hw + .6, hd - .9, 1.2], [hw - .6, -hd + 1, 1], [-hw + .6, -1.2, .9], [1.0, hd - .6, .8]]) R.greenery(x, z, s);
  /* chalk board by the door */
  plane(1.2, 1.6, new THREE.MeshBasicMaterial({ map: tex(256, 340, (g, w, h) => { g.fillStyle = '#16181a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a5a2a'; g.lineWidth = 12; g.strokeRect(0, 0, w, h); g.fillStyle = '#f4f1e6'; g.textAlign = 'center'; g.font = `italic 700 34px ${SERIF}`; g.fillText('Aujourd’hui', w / 2, 70); g.font = `400 24px ${SERIF}`; ['latte à l’érable', 'pain à la citrouille', 'ouvert tard', '— wifi : clairdelune —'].forEach((l, i) => g.fillText(l, w / 2, 130 + i * 48)); }) }), -hw + .04, 1.6, 4.6, Math.PI / 2);
  R.exitDoor(-.0, hd - .04, Math.PI, { color: '#2a231c' });
  R.build();
  /* steam off the machine, rising and thinning */
  { const n = 10, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: .3, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, map: tex(32, 32, (g, w) => { const r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, '#fff'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); }) })); pts.frustumCulled = false; group.add(pts);
    ticks.push(t => { for (let i = 0; i < n; i++) { const l = (t * .3 + i / n) % 1, k = Math.sin(l * Math.PI) * .12; pos[i * 3] = -2.9 + Math.sin(i * 2 + l * 5) * .08; pos[i * 3 + 1] = 1.25 + l * .8; pos[i * 3 + 2] = BZ + .22; col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = k; } geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true; }); }
  /* slow warm chords, if ever the room has no radio */
  let live = false, next = 0, ci = 0; R.starts.push(() => { live = true; }); R.stops.push(() => { live = false; });   /* no made-up murmur: it was only hiss. The room has its radio */
  const CH = [[220, 277, 330, 415], [196, 247, 294, 370], [175, 220, 262, 330], [165, 208, 247, 311]];
  R.radio('cafe');
  ticks.push((t, dt) => { if (!live || R.streamed || (next -= dt) > 0) return; next = 3.2; const a = R.audio(); if (!a) return; const { ac, out } = a, now = ac.currentTime; CH[ci++ % 4].forEach((fr, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = fr; g.gain.setValueAtTime(0, now + i * .06); g.gain.linearRampToValueAtTime(.022, now + i * .06 + .03); g.gain.exponentialRampToValueAtTime(.0004, now + 3); o.connect(g).connect(out); o.start(now); o.stop(now + 3.1); }); });
  return R.api({ hud: 'Café Clair de lune · appuie sur une chaise ou le canapé pour t’asseoir · la porte derrière toi ramène à la rue', start: { x: 0, z: hd - 1.8, yaw: 0 } });
}
