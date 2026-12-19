import { snowy as icy } from './season.js';
import { pigeonFlock } from './pigeons.js';
const hash1 = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
import { adsToday, fit, onGrown } from './ads.js';
/* ---------------------------------------------------------------------------
   DOWNTOWN — what stands on the sidewalks, and the pigeons.

   Trees strung with lights, hydrants, meters, mail and newspaper boxes,
   benches, bike racks, bus shelters, a subway entrance, a hot dog cart, a
   sidewalk shed over the shop being fitted out, fire escapes, roof
   billboards, lit poster stands, steam from the manholes. Almost all of it
   goes through the street's four instanced shapes; every poster and street
   name is a quad cut from one painted sheet.
   --------------------------------------------------------------------------- */
const SANS = '"Avenir Next", "Helvetica Neue", Arial, sans-serif', BLACK = '"Arial Black", Impact, "Helvetica Neue", Arial, sans-serif', SERIF = 'Georgia, "Times New Roman", serif';

import { STOPS } from './metro-line.js';
export function streetThings(K) {
  const { THREE, group, low, tex, rnd, pick, plane, put, at, world, pool, halo, quad, batchTex, ticks, camera, shops, lampAt, spots, C } = K;
  const { RW, HALF, LEN, RY, GF, FL, CX, CH } = C;
  const clear = (x, m = 6) => !CX.some(cx => Math.abs(x - cx) < CH + m);
  const IRON = '#2b2e33', STEEL = '#8d9399';
  const shop = id => shops.find(s => s.id === id);
  const taken = [];   /* stretches of curb already used: [x, side, half-length] */
  const free = (x, side, r = 1.2) => clear(x) && !taken.some(([tx, ts, tr]) => ts === side && Math.abs(tx - x) < tr + r);
  const take = (x, side, r) => taken.push([x, side, r]);

  /* ---- one sheet of posters and street names: 6 wide ones, 6 tall ones, the street blades ---- */
  const SH = low ? 1024 : 2048, U = SH / 2048;
  const WIDE = [['LA MAGIE DE PLUUUME', 'apprends en jouant', '#2a1b5e', '#ffd75a'], ['BASSLINER 303', 'acid · toute la nuit', '#101014', '#c8ff3a'], ['CAFÉ CLAIR DE LUNE', 'ouvert tard, comme toi', '#1d2b2a', '#f1e6d0'],
    ['SHIMMERS', 'des cordes qui résonnent sans fin', '#0b2a3a', '#7fe3ff'], ['RADIO VILLE 99,9', 'le son du centre-ville', '#7a1418', '#fff3d6'], ['RETRO//ARCADE', 'insère une pièce', '#16062a', '#ff4fd8']];
  const TALL = [['NÉBULE', 'granulaire', '#281a4a', '#e6c8ff'], ['CE SOIR', 'musique chez Malone’s', '#0e2a1f', '#e3bd62'], ['GALERIE DU NORD', 'nouvelle expo', '#f4f3ef', '#191919'], ['LA FORGE', 'viens t’entraîner', '#17181b', '#ffd21f'], ['LE MAJESTIC', 'séances du soir', '#2a0d10', '#ffd98a'], ['BUS', 'M8 · M14', '#12408a', '#ffffff']];
  const NAMES = ['AV. DE L’ÉRABLE', '8e RUE', '9e RUE', 'SENS UNIQUE', 'ARRÊT INTERDIT', 'ARRÊT'];
  batchTex.ads = tex(SH, SH, g => { g.scale(U, U);
    WIDE.forEach(([t, sub, bg, fg], i) => { const x = (i % 2) * 1024, y = Math.floor(i / 2) * 512; const gr = g.createLinearGradient(x, y, x + 1024, y + 512); gr.addColorStop(0, bg); gr.addColorStop(1, '#000'); g.fillStyle = bg; g.fillRect(x, y, 1024, 512); g.globalAlpha = .45; g.fillStyle = gr; g.fillRect(x, y, 1024, 512); g.globalAlpha = 1;
      g.fillStyle = fg; g.globalAlpha = .16; for (let k = 0; k < 7; k++) { g.beginPath(); g.arc(x + 820 + rnd() * 160, y + 120 + rnd() * 280, 40 + rnd() * 130, 0, 7); g.fill(); } g.globalAlpha = 1;
      g.textAlign = 'left'; g.textBaseline = 'middle'; g.font = `900 104px ${BLACK}`; g.fillText(t, x + 56, y + 210, 900); g.font = `500 54px ${SANS}`; g.globalAlpha = .9; g.fillText(sub, x + 60, y + 330, 880); g.globalAlpha = 1; g.fillRect(x + 60, y + 400, 180, 10); });
    TALL.forEach(([t, sub, bg, fg], i) => { const x = i * 256, y = 1536; g.fillStyle = bg; g.fillRect(x, y, 256, 512); g.fillStyle = fg; g.globalAlpha = .18; g.beginPath(); g.arc(x + 128, y + 330, 150, 0, 7); g.fill(); g.globalAlpha = 1;
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 46px ${BLACK}`; g.fillText(t, x + 128, y + 120, 232); g.font = `500 30px ${SANS}`; g.fillText(sub, x + 128, y + 190, 228); g.fillRect(x + 88, y + 236, 80, 6); });
    NAMES.forEach((t, i) => { const x = 1536 + (i % 2) * 256, y = 1536 + Math.floor(i / 2) * 64; g.fillStyle = i === 3 ? '#0c0c0e' : i === 4 ? '#f1eee6' : i === 5 ? '#12408a' : '#0f6b3c'; g.fillRect(x, y, 256, 64); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 3; g.strokeRect(4, 0, 0, 0); g.strokeRect(x + 3, y + 3, 250, 58);
      g.fillStyle = i === 4 ? '#b3201c' : '#fff'; g.font = `800 34px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x + 128, y + 34, 236); });
  });
  const uvW = i => { const x = (i % 2) * .5, y = 1 - Math.floor(i / 2) * .25; return Object.assign([x, y - .25, x + .5, y], { ad: 'panneau-' + (i + 1) }); }, uvT = i => Object.assign([i * .125, 0, i * .125 + .125, .25], { ad: 'affiche-' + (i + 1) }), uvN = i => { const x = .75 + (i % 2) * .125, y = .25 - Math.floor(i / 2) * .03125; return [x, y - .03125, x + .125, y]; };
  const placed = {};   /* every wide and tall poster, by its number: where a real brand's picture is laid over ours (ads.js) */
  /* a poster seen from the side its normal (nx,nz) points to; centre (x,y,z) */
  const poster = (uv, x, y, z, w, h, nx, nz) => { const tx = nz, tz = -nx, a = [x - tx * w / 2, y - h / 2, z - tz * w / 2], b = [x + tx * w / 2, y - h / 2, z + tz * w / 2];
    if (uv.ad) (placed[uv.ad] ??= []).push({ a, b, h, nx, nz });
    quad('ads', a, b, [b[0], y + h / 2, b[2]], [a[0], y + h / 2, a[2]], uv[0], uv[1], uv[2], uv[3]); };

  /* ---- trees, strung with small warm lights ---- */
  const tree = (x, side) => { take(x, side, 1.3); (spots.trees ??= []).push({ x, side }); at(x, side * (RW + 1.15), rnd() * 6, () => {
    put('box', 'metal', 1.3, .03, 1.3, 0, .016, 0, '#1c1d20');   /* the tree itself: city-forest.js */
    for (let i = 0; i < (low ? 14 : 30); i++) { const a = rnd() * 6.28, r = .7 + rnd() * 1.1, w = world(Math.cos(a) * r, 3.4 + rnd() * 2.8, Math.sin(a) * r); halo(w.x, w.y, w.z, '#ffdca8', 's', 1); }
  }); };

  /* ---- the bigger pieces first, so the small ones fit round them ---- */
  /* bus shelters: glass, a bench, a lit poster at one end */
  const shelter = (x, side, ad) => { take(x, side, 3); at(x, side * (RW + 1.25), side > 0 ? 0 : Math.PI, () => {
    for (const dx of [-1.8, 1.8]) for (const dz of [-.55, .55]) put('box', 'metal', .07, 2.5, .07, dx, 1.25, dz, IRON);
    put('box', 'metal', 3.9, .08, 1.5, 0, 2.52, 0, IRON); put('box', 'glass', 3.5, 1.9, .03, 0, 1.3, .56, '#9fc4d8'); put('box', 'glass', .03, 1.9, 1.0, -1.8, 1.3, 0, '#9fc4d8');
    put('box', 'plain', 2.2, .06, .4, -.3, .46, .3, '#5a4634'); put('box', 'metal', .06, .46, .06, -1.2, .23, .3, IRON); put('box', 'metal', .06, .46, .06, .6, .23, .3, IRON);
    K.seat(.3, .25, .38, 1.1);   /* beside whoever is waiting */
    put('box', 'metal', .14, 2.1, 1.12, 1.8, 1.25, 0, '#101014'); put('box', 'glow', 3.4, .03, .1, 0, 2.46, 0, '#dfeaff');
    put('cyl', 'metal', .06, 2.9, .06, -2.6, 1.45, -.5, STEEL);
    const p = world(1.8, 1.3, 0), n = side > 0 ? -1 : 1; poster(uvT(ad), p.x + .08, 1.3, p.z, 1.0, 1.9, 1, 0); poster(uvT((ad + 1) % 5), p.x - .08, 1.3, p.z, 1.0, 1.9, -1, 0);
    const q = world(-2.6, 2.7, -.5); poster(uvN(5), q.x, 2.7, q.z + .02 * n, .6, .15, 0, n); poster(uvN(5), q.x, 2.7, q.z - .02 * n, .6, .15, 0, -n);
    const c = world(0, 0, 0); pool(c.x, c.z, 5.5, 3.6, '#cfe0ff', .35); halo(p.x, 1.4, p.z, '#dfe8ff', 'm', .4);
  }); (spots.wait ??= []).push({ x, z: side * (RW + 1.6), side }); };
  shelter(-58, -1, 0); shelter(62, 1, 2);

  /* the subway entrances: their stairs are built in city-metro.js; here, the sidewalk is kept clear for them */
  spots.subways = STOPS.filter(q => q.town).map(q => { take(q.x, q.z, 3.6); pool(q.x + q.town * 2.6, q.z * (RW + 1.5), 4.4, 3, '#ffd9a0', .5); return { x: q.x, side: q.z, z: q.z * (RW + 1.5), out: q.town }; }); spots.subway = { x: spots.subways[0].x - 2.9, z: spots.subways[0].z };

  /* the hot dog cart by the cinema: steel box, striped umbrella, a lit sign, steam off the griddle */
  const steam = [];
  { const x = 5.2, side = -1, z = side * (RW + 1.3); take(x, side, 2);
    at(x, z, 0, () => { put('box', 'metal', 1.6, .8, .8, 0, .85, 0, '#c8cdd2'); put('box', 'metal', 1.7, .05, .9, 0, 1.27, 0, '#9aa0a6'); for (const dx of [-.55, .55]) put('cyl', 'plain', .5, .08, .5, dx, .25, .42, '#151515', Math.PI / 2);
      put('cyl', 'metal', .05, 1.5, .05, 0, 2.0, 0, STEEL); for (let i = 0; i < 8; i++) at(0, 0, i * Math.PI / 4, () => put('box', 'plain', .9, .03, 1.15, 0, 2.6, .56, i % 2 ? '#f2c230' : '#c0281f', .3));
      put('box', 'glow', 1.2, .26, .03, 0, 1.52, -.42, '#ffd75a'); put('box', 'plain', .5, .22, .34, -.45, 1.4, 0, '#7a1418'); put('cyl', 'plain', .09, .22, .09, .5, 1.4, .1, '#f2c230'); put('cyl', 'plain', .09, .22, .09, .64, 1.4, .1, '#c0281f'); });
    const ht = tex(256, 64, (g, w, h) => { g.fillStyle = '#ffd75a'; g.fillRect(0, 0, w, h); g.fillStyle = '#b3201c'; g.font = `900 40px ${BLACK}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('HOT-DOGS', w / 2, h / 2 + 3); });
    plane(1.2, .26, new THREE.MeshBasicMaterial({ map: ht, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }), x, 1.52, z + .44, 0); pool(x, z, 4, 4, '#ffd9a0', .45); halo(x, 1.6, z + .5, '#ffd75a', 'm', .35);
    steam.push([x - .4, 1.35, z, .35, .5]); spots.vendor = { x: x + .1, z: z - .75, yaw: 0 }; (spots.queue ??= []).push({ x: x - .2, z: z + 1.2, yaw: Math.PI }, { x: x + .7, z: z + 1.7, yaw: Math.PI }); }

  /* the sidewalk shed over the shop being fitted out: posts, a deck, hoarding, work lights; cones and a steam stack in the road */
  { const s = shop('soon'); if (s) { const x0 = s.x0 + .4, x1 = s.x1 - .4, zi = s.zf - s.side * .35, zo = s.zf - s.side * 3.3, zc = (zi + zo) / 2;
    for (let x = x0; x <= x1 + .01; x += (x1 - x0) / 5) { for (const z of [zi, zo]) { put('box', 'metal', .07, 3, .07, x, 1.5, z, STEEL); put('box', 'metal', .22, .04, .22, x, .02, z, STEEL); } put('box', 'metal', .05, .05, 2.95, x, 2.2, zc, STEEL, .0); put('sph', 'glow', .12, .12, .12, x, 2.82, zc, '#ffe9c0'); halo(x, 2.8, zc, '#ffe2b0', 'm', .4); }
    put('box', 'plain', x1 - x0 + .5, .1, 3.3, (x0 + x1) / 2, 3.05, zc, '#3a3226'); put('box', 'plain', x1 - x0 + .5, 1.1, .05, (x0 + x1) / 2, 3.65, zo, '#1f4a36'); put('box', 'plain', x1 - x0 + .5, .12, .06, (x0 + x1) / 2, 3.65, zo - s.side * .01, '#e9e6dc');
    for (const z of [zi, zo]) put('box', 'metal', x1 - x0, .05, .05, (x0 + x1) / 2, 2.2, z, STEEL); pool((x0 + x1) / 2, zc, x1 - x0, 4, '#ffe2b0', .4);
    const rz = s.side * (RW - 1); for (let i = 0; i < 5; i++) { const cx = s.x0 + 2 + i * 1.5; put('cone', 'plain', .3, .56, .3, cx, RY + .28, rz, '#ff6a1a'); put('cyl', 'plain', .2, .09, .2, cx, RY + .36, rz, '#f1eee6'); put('box', 'plain', .36, .03, .36, cx, RY + .015, rz, '#ff6a1a'); }
    const sx = s.x0 + 5; for (let i = 0; i < 6; i++) put('cyl', 'plain', .34, .5, .34, sx, RY + .25 + i * .5, rz - s.side * .2, i % 2 ? '#f1eee6' : '#ff6a1a'); steam.push([sx, RY + 3.1, rz - s.side * .2, .5]); take((x0 + x1) / 2, s.side, (x1 - x0) / 2 + .5); } }

  /* a skip and a heap of rubbish bags outside the shuttered shop */
  { const s = shop('later'); if (s) { const x = s.x0 + 2.4, z = s.zf - s.side * 1.0; put('box', 'plain', 1.9, 1.15, 1.1, x, .6, z, '#1f4a36'); put('box', 'plain', 2, .06, 1.2, x, 1.22, z, '#17382a', -s.side * .12); for (const dx of [-.8, .8]) put('cyl', 'plain', .16, .08, .16, x + dx, .08, z - s.side * .5, '#111', Math.PI / 2);
    for (let i = 0; i < 7; i++) put('sph', 'metal', .5 + rnd() * .2, .4 + rnd() * .15, .5 + rnd() * .2, x + 1.6 + rnd() * 1.6, .2 + (i > 4 ? .3 : 0), z + (rnd() - .5) * .7, '#0d0d10');
    for (let i = 0; i < 3; i++) put('box', 'plain', .5, .4, .4, x + 3.6 + i * .2, .2 + i * .4, z + rnd() * .2, '#8a6a44', 0, rnd()); } }

  /* fire escapes on the old brick fronts */
  for (const id of ['laundry', 'pizza', 'pub', 'coffee', 'rent2', 'gallery', 'later', 'barber']) { const s = shop(id); if (!s) continue; const x = (s.x0 + s.x1) / 2 + (rnd() - .5) * 2, z = s.zf - s.side * .55;
    for (let f = 0; f < s.floors; f++) { const y = GF + f * FL + .55, dir = f % 2 ? 1 : -1;
      put('box', 'metal', 3.4, .05, 1.05, x, y, z, '#17181b'); put('box', 'metal', 3.4, .04, .04, x, y + 1, s.zf - s.side * 1.07, '#17181b'); for (let dx = -1.7; dx <= 1.71; dx += .425) put('box', 'metal', .025, 1, .025, x + dx, y + .5, s.zf - s.side * 1.07, '#17181b');
      for (const dx of [-1.7, 1.7]) put('box', 'metal', .04, .04, 1.05, x + dx, y + 1, z, '#17181b');
      if (f < s.floors - 1) put('box', 'metal', 3.9, .07, .5, x, y + FL / 2, z, '#17181b', 0, 0, dir * Math.atan2(FL, 2.2) * .95);
      else put('box', 'metal', .42, FL - .5, .05, x + 1.3, y + (FL - .5) / 2, s.zf - s.side * .18, '#17181b'); }
    put('box', 'metal', .46, 2.2, .05, x - 1.3, GF - .6, s.zf - s.side * .95, '#17181b'); }

  const hang = (L, e) => { const G = new THREE.Group(); for (const ad of L) for (const kind of ['p', 'a']) { const p = [], u = []; for (const { a, b, h, nx, nz } of ad.places.filter(q => q[0] === kind).flatMap(q => placed[q] || [])) { const A = [a[0] + nx * e, a[1], a[2] + nz * e], B = [b[0] + nx * e, b[1], b[2] + nz * e], T = v => [v[0], v[1] + h, v[2]]; p.push(...A, ...B, ...T(B), ...A, ...T(B), ...T(A)); u.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1); }
    if (!p.length) continue; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); const q = low ? .5 : 1, wide = kind === 'p', m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tex((wide ? 1024 : 512) * q, (wide ? 512 : 1024) * q, (c, w, h) => fit(c, ad.img, w, h, ad.fond || '#ffffff')), polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -10, toneMapped: false })); m.name = 'ad-' + ad.name; m.frustumCulled = false; G.add(m); } K.group.add(G); return G; };
  adsToday('rue').then(L => hang(L, .012));
  { let G = null, asked = false, on = false; onGrown(v => { on = v; if (G) G.visible = v; else if (v && !asked) { asked = true; adsToday('rue-adultes').then(L => { G = hang(L, .024); G.name = 'ads-grown'; G.visible = on; }); } }); }

  /* billboards on the low roofs, lit from below */
  const board = (id, ad, turn) => { const s = shop(id); if (!s) return; const x = (s.x0 + s.x1) / 2, y = s.h + 3.6, z = s.zf + s.side * 2.2, ry = (s.side < 0 ? 0 : Math.PI) + turn, nx = Math.sin(ry), nz = Math.cos(ry);
    poster(uvW(ad), x + nx * .06, y, z + nz * .06, 9, 4.5, nx, nz); at(x, z, ry, () => { put('box', 'plain', 9.3, 4.8, .1, 0, y, -.02, '#101014'); for (const dx of [-3, 0, 3]) { put('box', 'metal', .14, 2.2, .14, dx, s.h + 1.1, -.2, IRON); put('box', 'metal', .1, .1, 1.2, dx, y - 2.5, .5, IRON); put('box', 'glow', .5, .08, .2, dx, y - 2.46, 1.1, '#fff2d8'); } });
    halo(x + nx * 1.2, y - 2.3, z + nz * 1.2, '#fff2d8', 'l', .5); };
  board('diner', 0, .25); board('pub', 1, -.2); board('barber', 4, .3); board('books', 3, -.3); board('records', 5, .2); board('rent1', 2, -.25);

  /* keep clear: the cinema's doorstep under its marquee, Pluuume's doorstep, and both ends of the crosswalk that leads to it */
  { const c = shop('cinema'), p = shop('school'), hx = K.crossX ?? -5.5; if (c) take((c.x0 + c.x1) / 2, c.side, 5.6); if (p) take(p.door ? p.door.x : (p.x0 + p.x1) / 2, p.side, 4.2); take(hx, 1, 3.2); take(hx, -1, 3.2); }
  /* lit poster stands on the sidewalk */
  for (const [x, side, ad] of [[-14.5, 1, 0], [9, -1, 2], [-47, -1, 4], [52, 1, 1], [70, -1, 3], [-70, 1, 4]]) { if (!free(x, side, 1)) continue; take(x, side, 1); const z = side * (RW + 1.0);
    put('box', 'metal', 1.0, 2.7, .26, x, 1.35, z, '#101014'); poster(uvT(ad), x, 1.5, z + .135, .84, 1.9, 0, 1); poster(uvT((ad + 2) % 5), x, 1.5, z - .135, .84, 1.9, 0, -1); pool(x, z, 3.4, 3.4, '#dfe8ff', .3); halo(x, 1.6, z, '#dfe8ff', 'm', .3); }

  /* street names at the corners */
  CX.forEach((cx, i) => { for (const sx of [-1, 1]) for (const sd of [-1, 1]) { const x = cx + sx * (CH + .7), z = sd * (RW + .7); put('cyl', 'metal', .07, 3.4, .07, x, 1.7, z, STEEL);
    for (const n of [-1, 1]) { poster(uvN(0), x, 3.25, z + n * .012, .95, .22, 0, n); poster(uvN(1 + i % 2), x + n * .012, 3.02, z, .95, .22, n, 0); } } });

  /* ---- along every curb: trees, hydrants, meters, bins, boxes, benches, bikes ---- */
  for (const [x, side] of lampAt) take(x, side, .6);
  for (const [x, side] of lampAt) { const tx = x + 11; if (Math.abs(tx) < LEN + 24 && free(tx, side, 1.4)) tree(tx, side); }
  const bench = (x, side) => { take(x, side, 1.2); at(x, side * (RW + .95), side > 0 ? Math.PI : 0, () => {   /* at the curb, its back to the road */ for (let i = 0; i < 3; i++) put('box', 'plain', 1.7, .04, .12, 0, .46, -.16 + i * .15, '#6a4a30'); for (let i = 0; i < 2; i++) put('box', 'plain', 1.7, .12, .04, 0, .68 + i * .18, .2, '#6a4a30');
    for (const dx of [-.75, .75]) { put('box', 'metal', .05, .46, .44, dx, .23, 0, IRON); put('box', 'metal', .05, .5, .05, dx, .7, .2, IRON); }
    if ((spots.bench || []).length % 2) for (const dx of [-.4, .4]) K.seat(dx, 0, .38, .8); else K.seat(side > 0 ? -.4 : .4, 0, .38, .9);   /* every other bench has somebody at one end (city-people.js): the other end is yours */ }); (spots.bench ??= []).push({ x, z: side * (RW + .95), side }); };
  const racks = [];   /* where the bike stands are: a bike can be taken from any of them (city-bike.js) */
  const bikeRack = (x, side) => { racks.push({ x, side, z: side * (RW + .9) }); take(x, side, 1.6); at(x, side * (RW + .9), Math.PI / 2, () => { for (let i = 0; i < 3; i++) { const dz = -1 + i; put('cyl', 'metal', .05, .85, .05, -.3, .42, dz, STEEL); put('cyl', 'metal', .05, .85, .05, .3, .42, dz, STEEL); put('cyl', 'metal', .05, .6, .05, 0, .85, dz, STEEL, 0, 0, Math.PI / 2);
      if (i !== 1 || rnd() < .5) { const c = pick(['#b3201c', '#1f6ab3', '#e9e6dc', '#19a35a', '#f2c230']), bz = dz + .16; for (const dx of [-.52, .52]) { put('cyl', 'plain', .68, .035, .68, dx, .34, bz, '#0e0e10', Math.PI / 2); put('cyl', 'metal', .5, .04, .5, dx, .34, bz, '#3a3d42', Math.PI / 2); }
        put('box', 'metal', .62, .035, .035, .0, .78, bz, c); put('box', 'metal', .66, .035, .035, .1, .56, bz, c, 0, 0, -.75); put('box', 'metal', .5, .035, .035, -.3, .58, bz, c, 0, 0, 1.2); put('box', 'metal', .5, .03, .03, .48, .62, bz, c, 0, 0, 1.25); put('box', 'plain', .24, .05, .1, -.34, .92, bz, '#111'); put('box', 'metal', .04, .04, .46, .42, .98, bz, '#222'); } } }); };
  for (const side of [-1, 1]) {
    for (const x0 of [-76, -30 * side - 14, 12, 57, 78]) { const x = [0, 3, -3, 5, -5].map(d => x0 + d).find(x => free(x, side, 1.3)); if (x != null) bench(x, side); }
    { let last = -999; for (let x = -146 + (side > 0 ? 7 : 0); x < 148; x += 6.5) if (x - last > 34 && free(x, side, 1.8)) { bikeRack(x, side); last = x; } }   /* a stand every block or so, wherever the curb is clear */
    for (let x = -84; x < LEN; x += 6) { const z = side * (RW + .38);
      if (free(x, side, .3) && Math.abs(x) < LEN) at(x, z, 0, () => { put('cyl', 'metal', .05, 1.1, .05, 0, .55, 0, '#4a4f55'); put('box', 'metal', .13, .24, .1, 0, 1.22, 0, '#2b2e33'); put('box', 'glow', .07, .05, .005, 0, 1.26, -side * .052, '#7dff9a'); }); }
    for (let x = -80; x < LEN; x += 36) { const hx = x + 3; if (free(hx, side, .5)) { take(hx, side, .5); (spots.hydrants ??= []).push([hx, side * (RW + .55), side]); } }
    for (let x = -72; x < LEN; x += 23) { const bx = x + (side > 0 ? 4 : 9); if (free(bx, side, .6)) { take(bx, side, .6); at(bx, side * (RW + .7), 0, () => { put('cyl', 'plain', .56, .9, .56, 0, .45, 0, '#1d3a2c'); put('cyl', 'metal', .6, .06, .6, 0, .92, 0, '#17181b'); put('sph', 'plain', .44, .16, .44, 0, .93, 0, '#0c0c0e'); }); } }
    for (const cx of CX) { const x = cx - side * (CH + 3); if (free(x, side, 1, 0) || true) { take(x, side, 1.5); at(x, side * (RW + .75), 0, () => {
      put('box', 'plain', .52, .8, .5, -.9, .8, 0, '#1f3f8c'); put('cyl', 'plain', .5, .52, .5, -.9, 1.2, 0, '#1f3f8c', 0, 0, Math.PI / 2); for (const [dx, dz] of [[-.22, -.2], [.22, -.2], [-.22, .2], [.22, .2]]) put('box', 'metal', .05, .4, .05, -.9 + dx, .2, dz, '#17306a');
      ['#b3201c', '#f2c230', '#1f6ab3', '#19a35a'].forEach((c, i) => { put('box', 'plain', .42, .95, .4, -.2 + i * .46, .5, 0, c); put('box', 'glass', .34, .36, .02, -.2 + i * .46, .72, -side * .2, '#cfd8dc'); }); }); } }
  }
  /* planters by the café and the gallery, boards on the sidewalk */
  for (const id of ['coffee', 'gallery', 'flowers', 'hotel']) { const s = shop(id); if (!s || !s.door) continue; for (const dx of [-1.5, 1.5]) at(s.door.x + dx, s.zf - s.side * .55, 0, () => { put('box', 'plain', .7, .6, .7, 0, .3, 0, id === 'gallery' ? '#e6e4de' : '#4a4640'); put('sph', 'plain', .8, .7, .8, 0, .9, 0, '#1f4a2a'); if (id === 'flowers') for (let i = 0; i < 9; i++) put('sph', 'plain', .14, .14, .14, (rnd() - .5) * .6, 1.1 + rnd() * .2, (rnd() - .5) * .6, pick(['#e84a7a', '#f2c230', '#f1eee6', '#b04adf'])); }); }
  /* manholes, and the steam that rises from them */
  for (const [x, z] of [[-9, -1.7], [14, 1.6], [-46, 1.8], [50, -1.6], [-22, 3.9], [70, 1.7]]) { put('cyl', 'metal', .78, .02, .78, x, RY + .012, z, '#232427'); put('cyl', 'plain', .9, .012, .9, x, RY + .007, z, '#2e2f33'); }
  steam.push([-9, RY + .1, -1.7, .6], [50, RY + .1, -1.6, .6], [-46, RY + .1, 1.8, .5]);
  { const per = low ? 9 : 16, n = steam.length * per, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), life = new Float32Array(n), geo = new THREE.BufferGeometry();
    for (let i = 0; i < n; i++) life[i] = rnd();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const puff = tex(64, 64, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(.5, 'rgba(255,255,255,.35)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: puff, size: 3.1, vertexColors: true, transparent: true, depthWrite: false, sizeAttenuation: true })); pts.material.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.a *= vColor.r; diffuseColor.rgb = vec3(.97, .97, .98);'); };   /* the colour carries how thick each puff is: real white steam, by day as by night */
    pts.frustumCulled = false; pts.renderOrder = 4; group.add(pts);
    ticks.push((t, dt) => { for (let i = 0; i < n; i++) { const s = steam[Math.floor(i / per)]; life[i] += dt * (.16 + (i % 5) * .02); if (life[i] > 1) life[i] -= 1; const l = life[i], k = Math.sin(l * Math.PI) * (s[4] || .143) * s[3] / .5;   /* only a little mist, day and night */
      pos[i * 3] = s[0] + Math.sin(i * 1.7 + l * 4 + t * .3) * l * .9 + l * .8; pos[i * 3 + 1] = s[1] + l * 4.2; pos[i * 3 + 2] = s[2] + Math.cos(i * 2.3 + l * 3) * l * .6; col[i * 3] = k; col[i * 3 + 1] = k * .9; col[i * 3 + 2] = k * .8; }
      geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true; }); }

  /* ---- pigeons: they peck about the sidewalk, sit on the lamps and ledges, and fly off when you walk into them ---- */
  { const N = low ? 14 : 30, perches = [], homes = [];
    for (const [x, side] of lampAt) if (Math.abs(x) < LEN) perches.push([x, 9.08, side * (RW + .55 - .9 - rnd() * 1.2)]);
    for (const s of shops) for (let i = 0; i < 2; i++) perches.push([s.x0 + 1 + rnd() * (s.w - 2), GF + (icy() ? .292 : .23), s.zf - s.side * .22]);
    for (const b of spots.bench || []) homes.push([b.x + 1.6, b.z]); homes.push([6.5, -(RW + 2.4)], [-3, RW + 1.6], [-16, -(RW + 1.8)], [26, RW + 2], [-40, RW + 1.6]);
    for (let x = -LEN + 4; x < LEN; x += 7) for (const sd of [-1, 1]) if (!CX.some(cx => Math.abs(x - cx) < CH + 2)) homes.push([x, sd * (RW + 2.1)]);
    /* they keep company: three little flocks, each settling somewhere on the sidewalk not far from you; when you have walked on, they turn up again further along */
    const spots3 = [null, null, null], choose = (k, far) => { const L = homes.map(h => [h, Math.hypot(h[0] - cam.x, h[1] - cam.z)]).filter(([h, d]) => d > (far ? 9 : 4.5) && d < 26 && !spots3.some((s, j) => j !== k && s && Math.hypot(s[0] - h[0], s[1] - h[1]) < 6)); return L.length ? pick(L)[0] : null; };
    const dry = z => Math.sign(z || 1) * Math.max(RW + 1.35, Math.min(HALF - .75, Math.abs(z)));   /* never in the snow bank, nor through the wall */
    const flock = pigeonFlock(THREE, group, N, { env: K.ENV }), TONES = ['#ffffff', '#ffffff', '#e8e6e2', '#c9c2bb', '#a8a4a6', '#f4efe8'];
    const birds = [], col = new THREE.Color();
    for (let i = 0; i < N; i++) { const ground = i < N * .6, h = pick(homes), p = pick(perches), b = { mode: ground ? 'ground' : 'perch', x: ground ? h[0] + (rnd() - .5) * 2 : p[0], y: ground ? 0 : p[1], z: ground ? h[1] + (rnd() - .5) * 1.6 : p[2], yaw: rnd() * 6.28, t: rnd() * 5, home: h, bob: rnd() * 9, tx: 0, tz: 0, walk: 0 };
      birds.push(b); }
    const cam = new THREE.Vector3(); let toned = false;
    const fly = (b, x, y, z, then) => { b.mode = 'fly'; if (then === 'ground') z = dry(z); b.sx = b.x; b.sy = b.y; b.sz = b.z; b.ex = x; b.ey = y; b.ez = z; b.then = then; b.t = 0; b.dur = Math.max(1.1, Math.hypot(x - b.x, y - b.y, z - b.z) / 7); b.yaw = Math.atan2(x - b.x, z - b.z); };
    ticks.push((t, dt) => { camera.getWorldPosition(cam); group.worldToLocal(cam); if (!flock.ready) return;
      if (cam.y < 60) for (let k = 0; k < 3; k++) { const s = spots3[k]; if (!s || Math.hypot(s[0] - cam.x, s[1] - cam.z) > 34) { const h = spots3[k] = choose(k, !!s); if (h) birds.forEach((b, i) => { if (i % 4 === 3 || i % 3 !== k) return; if (Math.hypot(b.x - cam.x, b.z - cam.z) < 26) return; b.mode = 'ground'; b.home = h; b.x = h[0] + (rnd() - .5) * 3; b.z = dry(h[1] + (rnd() - .5) * 1.8); b.y = 0; b.walk = 0; b.t = -rnd() * 3; }); } }
      birds.forEach((b, i) => { b.t += dt; let pitch = 0, flap = 0, bob = 0;
        if (b.mode === 'ground') { if (cam.y < 6 && Math.hypot(cam.x - b.x, cam.z - b.z) < 1.5) { const h = rnd() < .65 && choose(i % 3, true); if (h) { b.home = h; fly(b, h[0] + (rnd() - .5) * 2.4, 0, h[1] + (rnd() - .5) * 1.4, 'ground'); } else { const L = perches.filter(p => Math.hypot(p[0] - cam.x, p[2] - cam.z) < 30), p = pick(L.length ? L : perches); fly(b, p[0], p[1], p[2], 'perch'); } }
          else if (b.walk > 0) { b.walk -= dt; b.x += Math.sin(b.yaw) * dt * .28; b.z += Math.cos(b.yaw) * dt * .28; bob = Math.sin(t * 16 + b.bob) * .02; }
          else if (b.t > 0) { if (rnd() < .6) { const tx = b.home[0] + (rnd() - .5) * 3, tz = b.home[1] + (rnd() - .5) * 2; b.yaw = Math.atan2(tx - b.x, tz - b.z); b.walk = .5 + rnd() * 1.4; b.t = -b.walk - rnd() * 2; } else b.t = -1.2 - rnd() * 2; }
          if (b.walk <= 0 && b.t < -.4 && b.t > -1.1) pitch = .9;   /* a peck at the ground */
        } else if (b.mode === 'perch') { if (b.t > 14 + (i % 7) * 5) { if (rnd() < .7) { const h = spots3[i % 3] || pick(homes); b.home = h; fly(b, h[0] + (rnd() - .5) * 2, 0, h[1] + (rnd() - .5) * 1.4, 'ground'); } else { const p = pick(perches); fly(b, p[0], p[1], p[2], 'perch'); } } }
        else { const k = Math.min(1, b.t / b.dur), s = k * k * (3 - 2 * k); b.x = b.sx + (b.ex - b.sx) * s; b.z = b.sz + (b.ez - b.sz) * s; b.y = b.sy + (b.ey - b.sy) * s + Math.sin(k * Math.PI) * (1.2 + Math.abs(b.ey - b.sy) * .15); flap = Math.sin(t * 34 + b.bob); pitch = -.25;
          if (k >= 1) { b.mode = b.then; b.t = -rnd() * 3; b.y = b.ey; b.walk = 0; } }
        if (b.mode === 'ground') b.z = dry(b.z);
        /* feet on whatever it stands on: the sidewalk, the top of a lamp, a ledge. Walking, the head waits, then catches up */
        const fl = b.mode === 'fly'; if (fl && b.ready !== false) { const k = Math.min(1, b.t / b.dur); b.flap = k > .9 ? .9 + Math.sin(t * 22 + b.bob) * .3 : .25 + Math.sin(t * 46 + b.bob) * .95; } else b.flap = null; const on = !fl && b.mode === 'ground' && b.walk > 0; b.step = (b.step || 0) + (on ? dt * 3.1 : 0); const st = b.step * 2 % 1, want = pitch > 0 ? Math.max(0, Math.sin((b.t + 1.1) / .7 * Math.PI * 3)) * .9 + .1 : 0; b.pk = (b.pk || 0) + (want - (b.pk || 0)) * Math.min(1, dt * 16);
        flock.set(i, { x: b.x, y: b.y + (b.mode === 'ground' ? .004 : 0), z: b.z, yaw: b.yaw, pitch: fl ? (b.t / b.dur > .82 ? -.75 : b.t / b.dur < .15 ? -.5 : -.12) : 0, flap: b.flap, peck: b.pk, step: b.step, walk: on ? 1 : 0, bob: on ? (st < .7 ? .012 - st / .7 * .024 : -.012 + (st - .7) / .3 * .024) : 0, turn: on || b.pk > .1 ? 0 : (hash1(Math.floor(t * 1.1 + i * 3.7) + i * 17) - .5) * 1.9, hide: Math.hypot(cam.x - b.x, cam.z - b.z) > 90 });
      });
      if (flock.ready && !toned) { toned = true; for (let i = 0; i < N; i++) flock.tone(i, TONES[i % TONES.length]); } flock.done(); });
  }
  return { racks };
}
