/* ---------------------------------------------------------------------------
   NORTH GALLERY — the white room on the avenue.

   Polished concrete, white walls, a black ceiling with track lights, a wall
   standing free in the middle. Every picture is painted fresh by the page
   (fields of colour, hard-edged shapes, brush work, grids, night lights), each
   with its label; three pieces stand on plinths, one of them turning.
   A bench to sit on. All of it invented for this room.
   --------------------------------------------------------------------------- */
import { playIn } from './room-games.js';
import { realFloor } from './photo-room.js';
import { roomKit } from './room-kit.js';
const SANS = '"Avenir Next", "Helvetica Neue", Arial, sans-serif';

export function mount(ctx) {
  const R = roomKit(ctx, 97), { THREE, group, low, tex, plane, basic, lit, put, at, world, pool, halo, rnd, pick, ticks } = R;
  const W = 14, D = 17, H = 4.6, hw = W / 2, hd = D / 2;
  const floorT = tex(512, 512, (g, S) => { g.fillStyle = '#8f8d88'; g.fillRect(0, 0, S, S); for (let i = 0; i < 2600; i++) { const v = 110 + rnd() * 70; g.fillStyle = `rgba(${v},${v},${v - 4},${rnd() * .22})`; g.fillRect(rnd() * S, rnd() * S, 2 + rnd() * 10, 2 + rnd() * 6); } g.strokeStyle = 'rgba(40,40,40,.5)'; g.lineWidth = 2; g.strokeRect(0, 0, S, S); }, W / 3.5, D / 3.5);
  const white = new THREE.MeshStandardMaterial({ color: '#efeee9', roughness: .95 });
  R.shell(W, D, H, { floor: realFloor(THREE, { kind: 'wood', c1: '#b89468', w: W, d: D, ENV: R.ENV, aniso: 8 }), ceil: new THREE.MeshStandardMaterial({ color: '#3a3a3e', roughness: 1 }), wall: white });
  { const h = new THREE.HemisphereLight(0xfffaf0, 0x8a8880, low ? 1.25 : .85); group.add(h); R.lamp(h); }
  /* ---- five ways of making a picture ---- */
  const PAL = [['#d8412f', '#f2c230', '#1f5fae', '#f4f1e6', '#15171c'], ['#e8a0b8', '#f6e2c8', '#7fb8c8', '#2a3a5a', '#f1eee6'], ['#1d2b2a', '#c9a24a', '#8a1c1c', '#e9e6dc', '#2c5a6a'], ['#ff7a3a', '#39c6a0', '#3a2a5a', '#f8f0d8', '#e84a7a']];
  const paint = [
    (g, w, h, P) => { g.fillStyle = P[3]; g.fillRect(0, 0, w, h); for (let i = 0; i < 3; i++) { const y = h * (.08 + i * .3), hh = h * (.2 + rnd() * .08); g.fillStyle = P[i]; g.globalAlpha = .9; g.filter = 'blur(6px)'; g.fillRect(w * .1, y, w * .8, hh); } g.filter = 'none'; g.globalAlpha = 1; },
    (g, w, h, P) => { g.fillStyle = P[4]; g.fillRect(0, 0, w, h); for (let i = 0; i < 7; i++) { g.fillStyle = P[i % 4]; g.beginPath(); const k = rnd(); if (k < .4) g.arc(rnd() * w, rnd() * h, w * (.08 + rnd() * .22), 0, 7); else if (k < .7) { g.moveTo(rnd() * w, rnd() * h); g.lineTo(rnd() * w, rnd() * h); g.lineTo(rnd() * w, rnd() * h); } else g.rect(rnd() * w * .7, rnd() * h * .7, w * (.1 + rnd() * .3), h * (.05 + rnd() * .3)); g.fill(); } g.strokeStyle = P[3]; g.lineWidth = 3; g.beginPath(); g.moveTo(0, rnd() * h); g.lineTo(w, rnd() * h); g.stroke(); },
    (g, w, h, P) => { g.fillStyle = P[3]; g.fillRect(0, 0, w, h); g.lineCap = 'round'; for (let i = 0; i < 26; i++) { g.strokeStyle = P[Math.floor(rnd() * 5)]; g.globalAlpha = .5 + rnd() * .5; g.lineWidth = 4 + rnd() * 22; g.beginPath(); const x = rnd() * w, y = rnd() * h; g.moveTo(x, y); g.bezierCurveTo(x + (rnd() - .5) * w, y + (rnd() - .5) * h * .6, x + (rnd() - .5) * w, y + (rnd() - .5) * h * .6, rnd() * w, rnd() * h); g.stroke(); } g.globalAlpha = 1; },
    (g, w, h, P) => { const n = 6 + Math.floor(rnd() * 4), c = w / n; g.fillStyle = P[3]; g.fillRect(0, 0, w, h); for (let y = 0; y < h / c; y++) for (let x = 0; x < n; x++) { g.fillStyle = P[Math.floor(rnd() * 5)]; if (rnd() < .82) g.fillRect(x * c + 3, y * c + 3, c - 6, c - 6); else { g.beginPath(); g.arc(x * c + c / 2, y * c + c / 2, c / 2 - 4, 0, 7); g.fill(); } } },
    (g, w, h, P) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#05070f'); gr.addColorStop(1, '#2a1c3a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 120; i++) { const x = rnd() * w, y = h * (.25 + rnd() * .75), r = 2 + rnd() * 16, rg = g.createRadialGradient(x, y, 0, x, y, r); const c = pick(['255,190,110', '255,90,120', '120,200,255', '255,236,200']); rg.addColorStop(0, `rgba(${c},.9)`); rg.addColorStop(1, `rgba(${c},0)`); g.fillStyle = rg; g.fillRect(x - r, y - r, r * 2, r * 2); } },
  ];
  const TITLES = ['L’avenue, 2 h du matin', 'Trois champs', 'Érable nº 4', 'Signal', 'Machine tranquille', 'Salem à la fenêtre', 'Étincelle', 'Résonance', 'Grille pour un jour lent', 'L’heure bleue', 'Ligne de basse', 'Nébuleuse', 'Sports d’hiver', 'La grande table'];
  let ti = 0;
  /* a picture on a wall: centre (x,y,z), facing ry, w by h metres */
  const picture = (x, y, z, ry, w, h, style) => { const nx = Math.sin(ry), nz = Math.cos(ry), P = pick(PAL), title = TITLES[ti++ % TITLES.length];
    const t = tex(low ? 256 : 512, Math.round((low ? 256 : 512) * h / w), (g, cw, chh) => { paint[style](g, cw, chh, P); for (let i = 0; i < cw * 2; i++) { g.fillStyle = `rgba(${rnd() < .5 ? '255,255,255' : '0,0,0'},${rnd() * .05})`; g.fillRect(rnd() * cw, rnd() * chh, 2, 2); } });
    plane(w, h, new THREE.MeshStandardMaterial({ map: t, roughness: .7, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }), x + nx * .045, y, z + nz * .045, ry);
    at(x, z, ry, () => { const f = pick(['#111', '#111', '#8a6a44', '#c9a24a', '#f4f1e6']); put('box', 'plain', w + .08, h + .08, .04, 0, y, .02, f); put('box', 'metal', .08, .1, .08, 0, H - .3, 1.5, '#111'); put('cyl', 'metal', .09, .22, .09, 0, H - .42, 1.45, '#1a1a1a', -.6); put('sph', 'glow', .07, .07, .07, 0, H - .5, 1.38, '#fff6e0'); });
    R.bulb(x + nx * 1.1, H - .55, z + nz * 1.1, '#fff0d4', .9, false); R.beam(x + nx * 1.4, H - .5, z + nz * 1.4, .75, H - y - .3, '#fff0d4', .10, .62, ry + Math.PI);
    pool(x + nx * .05, y + .1, z + nz * .05, w * 1.9, h * 1.6, '#fff2dc', low ? .3 : .16, Math.PI / 2, ry); pool(x + nx * 1.2, .012, z + nz * 1.2, 2.6, 2.2, '#fff2dc', .16);
    const lt = tex(256, 96, (g, cw, chh) => { g.fillStyle = '#f7f6f2'; g.fillRect(0, 0, cw, chh); g.fillStyle = '#1a1a1a'; g.textAlign = 'left'; g.font = `700 22px ${SANS}`; g.fillText(title, 12, 30, 232); g.font = `400 15px ${SANS}`; g.fillText('R. Malone, 2026', 12, 54); g.fillStyle = '#666'; g.fillText(['acrylique sur toile', 'huile sur lin', 'techniques mixtes', 'pigment sur papier'][style % 4], 12, 76); if (rnd() < .3) { g.fillStyle = '#d8412f'; g.beginPath(); g.arc(232, 74, 8, 0, 7); g.fill(); } });
    const tx = nz, tz = -nx; plane(.3, .11, new THREE.MeshBasicMaterial({ map: lt, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }), x + tx * (w / 2 + .32) + nx * .01, 1.25, z + tz * (w / 2 + .32) + nz * .01, ry); };
  let st = 0; const hang = (x, z, ry, w, h, y = 1.75) => picture(x, y, z, ry, w, h, st++ % 5);
  for (const [z, w, h] of [[-5.4, 1.8, 1.3], [-2.2, 1.2, 1.6], [.8, 2.2, 1.5], [4.4, 1.3, 1.3]]) { hang(-hw + .01, z, Math.PI / 2, w, h); hang(hw - .01, z + .6, -Math.PI / 2, h * 1.1, w * .9); }
  hang(-3.4, -hd + .01, 0, 2.6, 1.7, 1.9); hang(3.2, -hd + .01, 0, 1.5, 1.9, 1.9); hang(-4.6, hd - .01, Math.PI, 1.4, 1.4);
  /* the wall standing free in the middle, a big canvas each side */
  put('box', 'plain', 5.2, 3.3, .3, 0, 1.65, -1.2, '#efeee9'); hang(0, -1.2 + .151, 0, 3.4, 2.0, 1.8); hang(0, -1.2 - .151, Math.PI, 2.2, 2.2, 1.8);
  /* ---- three pieces on plinths ---- */
  const plinth = (x, z, h = 1) => { put('box', 'gloss', .7, h, .7, x, h / 2, z, '#f4f3ef'); put('box', 'plain', .62, .05, .62, x, .02, z, '#1a1a1a'); R.bulb(x, H - .45, z, '#fff2dc', 1.3, true, .7); pool(x, .012, z, 3, 3, '#fff2dc', .3); put('sph', 'glow', .07, .07, .07, x, H - .4, z, '#fff6e0'); };
  plinth(-3, 3.2); for (let i = 0; i < 5; i++) put('sph', 'metal', .46 - i * .07, .46 - i * .07, .46 - i * .07, -3 + Math.sin(i * 1.3) * .06, 1.22 + i * .36 - i * i * .025, 3.2 + Math.cos(i * 1.7) * .06, i % 2 ? '#c9a24a' : '#d8d8dc');
  plinth(3.4, 2.4, .8); for (let i = 0; i < 44; i++) put('box', 'metal', .52 - i * .006, .026, .12, 3.4, .815 + i * .028, 2.4, '#d8a24a', 0, i * .11);
  plinth(0, 4.6, 1.1); const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(.3, .09, low ? 64 : 140, low ? 8 : 16, 2, 3), new THREE.MeshStandardMaterial({ color: '#15171c', roughness: .15, metalness: .9, envMap: R.ENV, envMapIntensity: 2 })); knot.position.set(0, 1.62, 4.6); group.add(knot); ticks.push((t) => { knot.rotation.y = t * .3; knot.rotation.x = Math.sin(t * .2) * .3; });
  /* a bench, the desk by the door, the name on the wall */
  at(0, 1.6, 0, () => { put('box', 'gloss', 2.2, .1, .5, 0, .45, 0, '#1a1a1a'); for (const dx of [-.95, .95]) put('box', 'metal', .06, .4, .46, dx, .2, 0, '#b9bcc0'); for (const dx of [-.6, 0, .6]) R.seat(dx, 0, 0, .38); });
  at(4.6, hd - 1.4, Math.PI, () => { put('box', 'plain', 2.4, 1.05, .6, 0, .52, 0, '#f4f3ef'); put('box', 'gloss', 2.5, .04, .7, 0, 1.07, 0, '#1a1a1a'); for (let i = 0; i < 4; i++) put('box', 'plain', .22, .02, .3, -.8, 1.1 + i * .022, 0, '#e9e6dc'); put('cyl', 'glass', .12, .3, .12, .7, 1.24, 0, '#cfe'); for (let i = 0; i < 7; i++) put('sph', 'plain', .09, .09, .09, .7 + (rnd() - .5) * .2, 1.5 + rnd() * .16, (rnd() - .5) * .2, pick(['#e84a7a', '#f4f1e6', '#f2c230'])); put('box', 'metal', .34, .22, .02, 0, 1.22, .1, '#222', .25); });
  plane(4.2, 1.05, new THREE.MeshBasicMaterial({ transparent: true, map: tex(1024, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#191919'; g.textAlign = 'left'; g.font = `300 92px ${SANS}`; try { g.letterSpacing = '10px'; } catch (_) {} g.fillText('GALERIE DU NORD', 20, 100); g.font = `400 34px ${SANS}`; try { g.letterSpacing = '3px'; } catch (_) {} g.fillText('Nouvelles œuvres  ·  R. Malone  ·  tout l’hiver', 24, 170); }), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }), 1.6, 3.0, hd - .02, Math.PI);
  for (const x of [-4.5, -1.5, 1.5, 4.5]) put('box', 'metal', .05, .05, D - 1, x, H - .28, 0, '#1a1a1a');
  R.trim('#e4e2da', false); for (const x of [-5.6, 0, 5.6]) { put('cyl', 'metal', .42, D - .6, .42, x, H - .36, 0, '#8a8d92', Math.PI / 2); for (let z = -7; z <= 7; z += 1.4) put('cyl', 'metal', .44, .035, .44, x, H - .36, z, '#a8abb0', Math.PI / 2); }   /* ducts under the dark ceiling */
  R.exitDoor(0, hd - .04, Math.PI, { color: '#e8e7e2' });
  playIn(R, 'gallery'); R.build();
  R.radio('gallery');
  return R.api({ hud: 'Galerie du Nord · chaque tableau est peint par la page · le banc est là pour s’asseoir · la porte derrière toi ramène à la rue', start: { x: 0, z: hd - 1.7, yaw: 0 } });
}
