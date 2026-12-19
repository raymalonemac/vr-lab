/* ---------------------------------------------------------------------------
   DOWNTOWN — Christmas time.

   Snow, the way a city has it a few days after it fell: shovelled off the
   sidewalks into banks along the curb, drifted against the buildings, piled
   at the corners, lying on roofs, ledges, awnings, benches, parked cars and
   trees, and trodden to slush in patches on the road.
   Decorations, the way a city puts them up: a neon snowflake or star on every
   lamp post with a wreath under it, strings of coloured bulbs across the
   avenue and along the shop fronts, wreaths over the doors, a banner over the
   street, a big lit tree with presents on the corner, and a snowman.
   And what people stand by their doors: lit plastic bears, a snowman with his
   broom, a drummer bear, candy canes, felt trees with bows, and pine garland
   on the railings with the snow still on it.

   It comes by itself in December and the first week of January
   (?noel=1 or ?noel=0 in the address forces it on or off).
   --------------------------------------------------------------------------- */
import { snowy, festive } from './season.js';
import { PHONE } from './lean.js';
export function xmas(K) {
  const { tex, rnd, pick, put, at, pool, halo, quad, batchTex, shops, lampAt, spots, C } = K, { RW, HALF, LEN, RY, GF, CX, CH } = C;
  if (!snowy()) return {}; const noel = festive();
  const SNOW = '#eef3fb', SLUSH = ['#dfe4ea', '#c9ced6', '#b4bac2'], BULB = ['#ff3b30', '#34d058', '#ffd23a', '#3aa0ff', '#fff3d6', '#ff7ad8'];
  const near = (x, m = 4.6) => CX.some(cx => Math.abs(x - cx) < CH + m);
  const lump = (x, y, z, sx, sy, sz, c = SNOW) => put('bank', 'snow', sx * 1.12, sy, sz * 1.12, x, y, z, c, 0, rnd() * 3);

  /* ---- snow ---- */
  /* the banks stop where people step off the curb: the corners, the crosswalk in the middle of the block, the cinema's doorstep, the bus shelters, the cart, the subway stairs */
  const crossX = K.crossX ?? -5.5, cin = shops.find(o => o.id === 'cinema'), cinX = cin ? (cin.x0 + cin.x1) / 2 : 1e9, cinSide = cin ? cin.side : 0;
  const gaps = [...(spots.wait || []).map(w => [w.x, w.side, 3.4]), ...(spots.vendor ? [[spots.vendor.x, Math.sign(spots.vendor.z) || -1, 1.7]] : []), ...(spots.subways || []).map(q => [q.x + q.out * .6, q.side, 3.9])];
  const curbGap = (x, side) => near(x) || Math.abs(x - crossX) < 2.6 || (side === cinSide && Math.abs(x - cinX) < 5) || gaps.some(([gx, gs, r]) => gs === side && Math.abs(x - gx) < r);
  /* one long bank along each curb, as a plough and shovels leave it: lower here, higher there, rounded, its ends trodden down */
  const { THREE, group } = K, BP = [], BI = [], soft = v => v - Math.floor(v), hN = (i, j) => { const q = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return q - Math.floor(q); }, nz2 = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), c = v * v * (3 - 2 * v); return (hN(i, j) * (1 - a) + hN(i + 1, j) * a) * (1 - c) + (hN(i, j + 1) * (1 - a) + hN(i + 1, j + 1) * a) * c; }, rough = (x, z) => (nz2(x * 1.3, z * 1.3) - .5) * .55 + (nz2(x * 3.7, z * 3.7) - .5) * .3 + (nz2(x * 9, z * 9) - .5) * .14, sm = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  const FINE = K.low || PHONE, grid = (n, m, at3) => { const o = BP.length / 3; for (let j = 0; j <= n; j++) for (let i = 0; i <= m; i++) BP.push(...at3(j / n, i / m)); for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const p = o + j * (m + 1) + i, q = p + m + 1; BI.push(p, q, p + 1, p + 1, q, q + 1); } };
  /* prof(v, x) → [z from the foot, height]; dir turns the faces outward */
  const ridge = (x0, x1, z, dir, wide, tall, wall) => { const L = x1 - x0; if (L < .7) return; const n = Math.max(3, Math.ceil(L / (FINE ? .5 : .2))), m = FINE ? 6 : 12, flip = dir > 0; grid(n, m, (u, v0) => { const v = flip ? 1 - v0 : v0, x = x0 + L * u, end = sm(0, .9, x - x0) * sm(0, .9, x1 - x), w = wide * (.72 + .5 * nz2(x * .9 + 7, z)) * (.35 + .65 * end), t = tall * (.62 + .75 * nz2(x * .55 + 3, z * 2)) * end, s = wall ? Math.pow(1 - v, 1.7) : Math.pow(Math.sin(Math.PI * v), 1.25), zz = wall ? v * w : (v - .5) * w; return [x + rough(x * 2, v * 3 + z) * .05, -.03 + s * t * (1 + rough(x, v * 2 + z) * .6), z + dir * zz]; }); };
  const runs = (a, b, stop, fn) => { let s = null; for (let x = a; x <= b; x += .25) { if (!stop(x)) { if (s === null) s = x; } else if (s !== null) { fn(s, x - .25); s = null; } } if (s !== null) fn(s, b); };
  const heap = (x, z, r, h) => grid(FINE ? 9 : 18, FINE ? 16 : 34, (u, v) => { const a = v * Math.PI * 2, k = r * u * (1 + .22 * (nz2(Math.cos(a) * 1.6 + x, Math.sin(a) * 1.6 + z) - .5) * 2), px = x + Math.cos(a) * k, pz = z - Math.sin(a) * k; return [px, -.03 + h * Math.pow(Math.cos(Math.min(1, u) * Math.PI / 2), 1.4) * (1 + rough(px, pz) * .7), pz]; });
  for (const side of [-1, 1]) { runs(-LEN - 40, LEN + 40, x => curbGap(x, side), (a, b) => ridge(a, b, side * (RW + .48), side, 1.05, .34, 0));
    for (const cx of CX) for (const sx of [-1, 1]) heap(cx + sx * (CH + 2.7), side * (HALF - 1.0), 1.15 + rnd() * .35, .55 + rnd() * .3); }   /* the corner piles */
  for (const s of shops) { const xc = (s.x0 + s.x1) / 2, doors = s.id === 'cinema' ? [s.x0 + s.w * .29, s.x0 + s.w * .71] : [s.door ? s.door.x : xc];
    runs(s.x0 + .1, s.x1 - .1, x => doors.some(dx => Math.abs(x - dx) < 1.35), (a, b) => ridge(a, b, s.zf - s.side * .02, -s.side, .5, .2, 1));   /* drifted against the wall, the doorways kept clear */
    put('box', 'snow', s.w - .1, .08, .36, xc, GF + .25, s.zf - s.side * .14, SNOW); put('box', 'snow', s.w - .1, .1, .34, xc, s.h + .54, s.zf + s.side * .15, SNOW);                                   /* on the ledge over the shop, and along the roof */
    if (s.S && s.S.awn) put('box', 'snow', s.w - .7, .06, 1.2, xc, 3.56, s.zf - s.side * .62, SNOW, -s.side * .42);
    if (s.id === 'cinema') { put('box', 'snow', 9.3, .12, 3, xc, 5.16, s.zf - s.side * 1.45, SNOW); for (let i = 0; i < 8; i++) lump(xc - 4 + i * 1.1 + rnd() * .4, 5.2, s.zf - s.side * (2.4 + rnd() * .3), 1 + rnd() * .5, .3, .7); }
    if (s.door && noel) quad('xmas', ...sheet(2, s.door.x, 2.78, s.zf - s.side * .1, .62, .62, 0, -s.side)); }
  { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(BP, 3)); g.setIndex(BI); g.computeVertexNormals(); const m = new THREE.Mesh(g, K.MATS.snow); m.name = 'banks'; m.raycast = () => {}; group.add(m); }
  /* (the thin snow and slush on the ground are in the ground itself now: city-walls.js) */
  /* slush on the road: thick in the parking lanes, thinning to streaks between the wheel tracks */
  let lay = 0;   /* each patch of slush lies a hair above the one before it, so where two overlap they do not flicker */
  for (let i = 0; i < 0; i++) { const x = (rnd() * 2 - 1) * (LEN + 40), k = rnd(), az = k < .5 ? 4.5 + rnd() * 1.7 : k < .72 ? 3.3 + rnd() * 1.1 : k < .86 ? rnd() * .55 : 1.2 + rnd() * .9, big = k < .5;
    if (near(x, 0)) continue; put('cyl', 'paint', (big ? 1.2 : .5) + rnd() * (big ? 1.8 : 1.4), .012, (big ? .7 : .22) + rnd() * (big ? .8 : .3), x, RY + .012 + (lay++ % 61) * .0007, (rnd() < .5 ? -1 : 1) * az, pick(big ? [SNOW, SLUSH[0], SLUSH[0]] : SLUSH), 0, (rnd() - .5) * .2); }
  for (const cx of CX) for (let i = 0; i < 0; i++) put('cyl', 'paint', .6 + rnd() * 1.6, .012, .3 + rnd() * .5, cx + (rnd() - .5) * 8, RY + .012 + (lay++ % 61) * .0007, (rnd() < .5 ? -1 : 1) * (RW + 6 + rnd() * 60), pick(SLUSH), 0, Math.PI / 2 + (rnd() - .5) * .3);
  /* on parked cars, benches, shelters, trees */
  for (const p of (K.traffic && K.traffic.parked) || []) at(p.x, p.z, p.yaw, () => { const snow = (l, w, x, y) => put('bank', 'snow', l, .2, w, x, y, 0, SNOW);
    if (p.kind === 'truck') snow(4.7, 2.3, -1, 3.34); else if (p.kind === 'pickup') { snow(1.1, 1.3, .15, 1.87); snow(1.9, 1.5, -1.66, 1.2); snow(.9, 1.5, 2.0, 1.1); } else if (p.kind === 'suv') { snow(2.3, 1.4, -.8, 1.85); snow(.9, 1.5, 1.6, 1.11); } else { snow(1.3, 1.2, -.3, 1.5); snow(.95, 1.4, 1.5, .94); snow(.4, 1.4, -2.1, 1.0); } }, RY);
  for (const b of spots.bench || []) put('box', 'snow', 1.7, .07, .42, b.x, .51, b.z, SNOW); for (const w of spots.wait || []) put('box', 'snow', 3.9, .12, 1.5, w.x, 2.63, w.side * (RW + 1.25), SNOW);
  for (const t of spots.trees || []) { const z = t.side * (RW + 1.15); lump(t.x, .1, z, 1.5, .3, 1.5); }

  if (!noel) return {};   /* plain winter: the snow, and nothing hung up */
  /* ---- the sheet the decorations are cut from: snowflake, star, wreath, candy cane, and the banner's two faces ---- */
  function sheet(i, x, y, z, w, h, nx, nz) { const tx = nz, tz = -nx, a = [x - tx * w / 2, y - h / 2, z - tz * w / 2], b = [x + tx * w / 2, y - h / 2, z + tz * w / 2], uv = i < 4 ? [i * .25, .5, i * .25 + .25, 1] : [0, i === 4 ? .25 : 0, 1, i === 4 ? .5 : .25];
    return [a, b, [b[0], y + h / 2, b[2]], [a[0], y + h / 2, a[2]], uv[0], uv[1], uv[2], uv[3]]; }
  batchTex.xmas = tex(1024, 512, g => { g.clearRect(0, 0, 1024, 512); g.lineCap = 'round'; g.lineJoin = 'round';
    const neon = (col, fn) => { g.save(); g.shadowColor = col; g.shadowBlur = 22; g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 9; fn(); fn(); g.shadowBlur = 0; g.strokeStyle = g.fillStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 3.5; fn(); g.restore(); };
    neon('#8fd8ff', () => { for (let a = 0; a < 6; a++) { g.save(); g.translate(128, 128); g.rotate(a * Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -100); for (const y of [-44, -72]) { g.moveTo(0, y); g.lineTo(-24, y - 22); g.moveTo(0, y); g.lineTo(24, y - 22); } g.stroke(); g.restore(); } });
    neon('#ffd23a', () => { g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 44 : 104, a = -Math.PI / 2 + i * Math.PI / 5; g[i ? 'lineTo' : 'moveTo'](384 + Math.cos(a) * r, 132 + Math.sin(a) * r); } g.closePath(); g.stroke(); });
    g.save(); g.shadowColor = '#34d058'; g.shadowBlur = 14; for (let i = 0; i < 44; i++) { const a = i / 44 * 6.283; g.fillStyle = i % 2 ? '#1f7a3a' : '#2a9a4a'; g.beginPath(); g.ellipse(640 + Math.cos(a) * 78, 128 + Math.sin(a) * 78, 22, 12, a + .8, 0, 7); g.fill(); } g.restore(); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + .3; g.fillStyle = '#ff3b30'; g.beginPath(); g.arc(640 + Math.cos(a) * 78, 128 + Math.sin(a) * 78, 7, 0, 7); g.fill(); }
    g.fillStyle = '#e02020'; g.beginPath(); g.moveTo(640, 196); g.lineTo(606, 176); g.lineTo(606, 226); g.closePath(); g.moveTo(640, 196); g.lineTo(674, 176); g.lineTo(674, 226); g.closePath(); g.fill(); g.beginPath(); g.arc(640, 198, 10, 0, 7); g.fill();
    neon('#ff5a5a', () => { g.beginPath(); g.moveTo(880, 232); g.lineTo(880, 96); g.arc(916, 96, 36, Math.PI, 0); g.lineTo(952, 120); g.stroke(); });
    [['JOYEUX NOËL', 256], ['JOYEUSES FÊTES', 384]].forEach(([t, y]) => { g.fillStyle = 'rgba(120,10,20,.92)'; g.fillRect(0, y + 8, 1024, 112); g.fillStyle = '#c9a24a'; g.fillRect(0, y + 8, 1024, 6); g.fillRect(0, y + 114, 1024, 6); g.save(); g.shadowColor = '#ffd98a'; g.shadowBlur = 16; g.fillStyle = '#fff3d0'; g.font = '900 74px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('❄  ' + t + '  ❄', 512, y + 66, 980); g.restore(); }); });

  /* ---- on every lamp post: a snowflake or a star, a wreath under it ---- */
  lampAt.forEach(([x, side], n) => { if (Math.abs(x) > LEN + 46) return; const z = side * (RW + .55 - 1.0), star = n % 3 === 2;
    for (const nx of [-1, 1]) quad('xmas', ...sheet(star ? 1 : 0, x + nx * .02, 5.7, z, 1.7, 1.7, nx, 0)); put('box', 'metal', .05, .05, 1.0, x, 6.5, side * (RW + .55 - .5), '#3f444b'); put('box', 'metal', .03, .7, .03, x, 6.2, z, '#3f444b');
    halo(x, 5.7, z, star ? '#ffd23a' : '#8fd8ff', 'l', .45); for (const nx of [-1, 1]) quad('xmas', ...sheet(2, x + nx * .13, 3.5, side * (RW + .55), .7, .7, nx, 0)); });
  /* ---- bulbs: strings across the avenue, and along the shop fronts ---- */
  const bulb = (x, y, z, i, s = .13) => { const c = BULB[i % BULB.length]; put('lump', 'glow', s, s * 1.25, s, x, y, z, c); halo(x, y, z, c, 's', 1.5); };
  for (let x = -82.5, k = 0; x <= 83; x += 11, k++) { if (near(x, 2.5)) continue; const N = 26, y0 = 6.4 + (k % 2) * .5, sag = 1.25; let py = y0, pz = -HALF + .1;
    for (let i = 0; i <= N; i++) { const u = i / N * 2 - 1, z = u * (HALF - .1), y = y0 - sag * (1 - u * u); if (i) { const dy = y - py, dz = z - pz, L = Math.hypot(dy, dz); put('box', 'plain', .02, .02, L, x, (y + py) / 2, (z + pz) / 2, '#111', -Math.asin(dy / L)); } bulb(x, y - .09, z, i + k); py = y; pz = z; } }
  for (const s of shops) for (let x = s.x0 + .3, i = 0; x < s.x1 - .2; x += .55, i++) bulb(x, GF + .02 - Math.abs(Math.sin(i * .9)) * .12, s.zf - s.side * .32, i + Math.round(s.x0), .09);
  /* ---- the banner over the street ---- */
  for (const [bx, face] of [[-23.2, 1], [40.2, 1]]) { quad('xmas', ...sheet(4, bx + .03, 7.6, 0, 12.6, 1.5, 1, 0)); quad('xmas', ...sheet(5, bx - .03, 7.6, 0, 12.6, 1.5, -1, 0)); for (const sz of [-1, 1]) put('box', 'plain', .02, .02, HALF - 6.2, bx, 8.2, sz * (HALF + 6.3) / 2, '#111', sz * .25); void face; }
  /* ---- the big tree on the corner, its presents, and a snowman by the school ---- */
  { const x = 25.3, z = -(RW + 2.5); put('cyl', 'plain', .5, 1, .5, x, .5, z, '#4a3220'); [[3.6, 2.6, 1.9], [2.9, 2.4, 3.5], [2.2, 2.2, 5], [1.4, 1.9, 6.4]].forEach(([d, h, y]) => { put('cone', 'plain', d, h, d, x, y, z, '#1f5a34'); put('cone', 'plain', d * .62, h * .3, d * .62, x, y + h * .36, z, SNOW); });
    put('lump', 'glow', .5, .5, .16, x, 7.75, z, '#ffd23a'); halo(x, 7.75, z, '#ffd23a', 'l', 1); pool(x, z, 9, 9, '#ffd9a0', .45);
    for (let i = 0; i < 90; i++) { const t = i / 90, y = 1.2 + t * 6, r = (1.85 - t * 1.55) * (.92 + rnd() * .1), a = i * 2.4; bulb(x + Math.cos(a) * r, y, z + Math.sin(a) * r, i, i % 5 ? .1 : .2); }
    for (let i = 0; i < 9; i++) { const a = i * .7, r = 1.4 + rnd() * .5, s = .34 + rnd() * .3, c = pick(['#d0202a', '#1f6ab3', '#f2c230', '#2a9a4a', '#b04adf']); put('box', 'plain', s, s * .8, s, x + Math.cos(a) * r, s * .4, z + Math.sin(a) * r, c, 0, rnd()); put('box', 'plain', s + .01, s * .81, .06, x + Math.cos(a) * r, s * .4, z + Math.sin(a) * r, '#fff3d0', 0, rnd()); } for (let i = 0; i < 10; i++) lump(x + Math.cos(i * .63) * 2, .05, z + Math.sin(i * .63) * 2, 1.2, .3, 1); }
  { const s = shops.find(o => o.id === 'school'); if (s && s.door) at(Math.max(s.x0 + .9, s.door.x - 5.9), s.zf - s.side * 1.55, s.side < 0 ? .5 : Math.PI - .5, () => { put('sph', 'plain', .9, .8, .9, 0, .38, 0, SNOW); put('sph', 'plain', .66, .6, .66, 0, .98, 0, SNOW); put('sph', 'plain', .46, .44, .46, 0, 1.44, 0, SNOW); put('cone', 'plain', .1, .3, .1, 0, 1.44, .3, '#ff7a1a', Math.PI / 2); for (const dx of [-.09, .09]) put('sph', 'plain', .05, .05, .05, dx, 1.52, .2, '#111'); for (let i = 0; i < 3; i++) put('sph', 'plain', .05, .05, .05, 0, .8 + i * .16, .33 - i * .02, '#111');
      put('cyl', 'plain', .5, .04, .5, 0, 1.64, 0, '#15171c'); put('cyl', 'plain', .32, .3, .32, 0, 1.8, 0, '#15171c'); put('cyl', 'plain', .5, .09, .5, 0, 1.24, 0, '#d0202a'); put('box', 'plain', .1, .4, .04, .16, 1.05, .2, '#d0202a'); for (const dx of [-1, 1]) put('cyl', 'plain', .03, .7, .03, dx * .55, 1.1, 0, '#4a3220', 0, 0, dx * 1.1); }); }

  /* ================= what people stand by their doors =================
     The lit plastic kind (a bulb inside, so they glow of themselves after dark), felt trees, and pine garland.
     Every figure is built facing +z, then stood where it goes and turned to the street. */
  const { GEOS, MATS, ENV, world, ticks, dayBits, low } = K;
  const INK = '#0b0b0d', RED = '#d3222b', GOLD = '#c9a13a';
  /* plastic with a lamp in it: it adds its own colour as light, strongly by night, hardly at all by day */
  const innerU = { value: .5 };
  const litFromInside = m => { m.onBeforeCompile = sh => { sh.uniforms.uInner = innerU; sh.fragmentShader = 'uniform float uInner;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n\ttotalEmissiveRadiance += diffuseColor.rgb * uInner;'); }; m.customProgramCacheKey = () => 'xmas-lit'; return m; };
  MATS.mould = litFromInside(new THREE.MeshStandardMaterial({ roughness: .36, metalness: 0, envMap: ENV, envMapIntensity: .3 }));
  ticks.push(() => { innerU.value = dayBits && dayBits.sky && dayBits.sky.material.map !== dayBits.skyT ? .04 : .5; });

  /* three shapes of their own: a star, a felt skirt with a scalloped hem, a tuft of pine needles */
  { const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .21 : .5, a = Math.PI / 2 + i * Math.PI / 5; sh[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } sh.closePath();
    GEOS.star = new THREE.ExtrudeGeometry(sh, { depth: .2, bevelEnabled: false }).translate(0, 0, -.1); }
  { const N = low ? 36 : 54, p = [], idx = [];
    for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), tab = Math.pow(Math.abs(Math.sin(a * 4.5)), .55); p.push(c * .25, .5, s * .25, c * .5, -.5, s * .5, c * .535, -.5 - .34 * tab, s * .535); }
    for (let i = 0; i < N; i++) { const a = i * 3, b = a + 3; idx.push(a, b, a + 1, b, b + 1, a + 1, a + 1, b + 1, a + 2, b + 1, b + 2, a + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals(); GEOS.tier = g; }
  { const p = [], R = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(), n = low ? 9 : 14, d = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), side = new THREE.Vector3(1, 0, 0);
    for (let i = 0; i < n; i++) { const u = R() * 2 - 1, a = R() * 6.283, q = Math.sqrt(1 - u * u), len = .38 + R() * .12; d.set(q * Math.cos(a), u, q * Math.sin(a)); e1.crossVectors(d, Math.abs(d.y) > .9 ? side : up).normalize(); e2.crossVectors(d, e1);
      const b = [0, 1, 2].map(k => e1.clone().multiplyScalar(Math.cos(k * 2.094) * .045).addScaledVector(e2, Math.sin(k * 2.094) * .045)), tip = d.clone().multiplyScalar(len);
      for (let k = 0; k < 3; k++) { const b0 = b[k], b1 = b[(k + 1) % 3]; p.push(b0.x, b0.y, b0.z, b1.x, b1.y, b1.z, tip.x, tip.y, tip.z); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); GEOS.tuft = g; }
  GEOS.ball = new THREE.SphereGeometry(.5, low ? 8 : 10, low ? 6 : 7);   /* a lighter ball than the street's own: there are a lot of paws, ears and bows */

  const fig = s => (shape, sx, sy, sz, x, y, z, col, rx = 0, ry = 0, rz = 0, mat = 'mould') => put(shape === 'sph' ? 'ball' : shape === 'dot' ? 'lump' : shape, mat, sx * s, sy * s, sz * s, x * s, y * s, z * s, col, rx, ry, rz);
  const snowOn = s => (x, y, z, sx, sy, sz) => put('ball', 'mould', sx * s, sy * 1.7 * s, sz * s, x * s, (y - sy * .25) * s, z * s, '#eaf0f8', 0, rnd() * 3);   /* snow on a lit figure takes its light, so it is drawn in the same plastic: heaped, not a plate */
  const driftAt = s => (x, y, z, sx, sy, sz) => put('ball', 'plain', sx * s, sy * s, sz * s, x * s, y * s, z * s, SNOW, 0, rnd() * 3);   /* the snow it stands in: ordinary snow, lit only by what falls on it */
  const glowAt = (y, col, k = .3, r = 2.6) => { const w = world(0, y, 0); halo(w.x, w.y, w.z, col, 'm', k); pool(w.x, w.z, r, r, col, k * .8); };
  /* a bow: two loops, a knot, two tails */
  const bowOn = (P, x, y, z, s, col, tails = 'sph', mat = 'mould', tilt = 0) => { for (const d of [-1, 1]) { P('sph', .5 * s, .36 * s, .2 * s, x + d * .25 * s, y + .04 * s, z, col, tilt, 0, d * .4, mat); P(tails, .17 * s, .5 * s, .1 * s, x + d * .15 * s, y - .32 * s, z, col, tilt, 0, d * .32, mat); } P('dot', .2 * s, .2 * s, .2 * s, x, y, z + .04 * s, col, 0, 0, 0, mat); };

  /* a sitting teddy bear, a red bow at its neck, snow where it settled */
  const teddy = (c, muz, s) => { const P = fig(s), S = snowOn(s);
    P('sph', .58, .6, .5, 0, .34, 0, c); P('sph', .44, .42, .42, 0, .78, .02, c);
    for (const d of [-1, 1]) { P('sph', .18, .18, .1, d * .17, .98, 0, c); P('sph', .22, .2, .4, d * .21, .13, .25, c, 0, d * .3); P('sph', .16, .17, .06, d * .27, .15, .43, muz, 0, d * .3);
      P('sph', .17, .36, .18, d * .31, .44, .08, c, -.45, 0, d * .5); P('dot', .055, .055, .04, d * .09, .83, .2, INK); }
    P('sph', .22, .17, .16, 0, .73, .17, muz); P('dot', .085, .06, .05, 0, .775, .245, INK); for (let i = -1; i <= 1; i++) P('dot', .04, .011, .016, i * .04, .7 + i * i * .013, .247 - i * i * .005, INK, 0, 0, i * .55);
    bowOn(P, 0, .57, .23, .34, RED);
    S(0, .995, 0, .3, .08, .28); S(-.26, .63, .02, .2, .07, .2); S(.24, .61, 0, .16, .06, .18); S(-.22, .24, .3, .2, .07, .26); S(.21, .235, .3, .18, .06, .22); S(.05, .8, .215, .12, .05, .06); };
  /* the snowman: top hat with its cap of snow, coal eyes, red nose, scarf and buttons, green mittens, his broom over his shoulder */
  const frosty = s => { const P = fig(s), S = snowOn(s), W = '#f6f5f1', GRN = '#2f9a4e';
    P('sph', .7, .86, .62, 0, .42, 0, W); P('sph', .5, .46, .46, 0, 1.0, .02, W);
    P('cyl', .6, .05, .6, 0, 1.2, 0, INK); P('cyl', .4, .34, .4, 0, 1.39, 0, INK); P('cyl', .412, .07, .412, 0, 1.262, 0, RED);
    for (const d of [-1, 1]) P('dot', .06, .07, .04, d * .1, 1.06, .225, INK); P('dot', .09, .09, .09, 0, .99, .255, RED);
    for (let i = -2; i <= 2; i++) P('dot', .024, .024, .02, i * .045, .9 + i * i * .012, .232 - i * i * .005, INK);
    P('cyl', .5, .1, .46, 0, .8, .01, RED); P('sph', .13, .34, .07, .15, .66, .27, RED, 0, 0, .15);
    for (const [y, z] of [[.62, .276], [.46, .31], [.3, .3]]) P('dot', .08, .08, .05, 0, y, z, RED);
    P('sph', .2, .17, .15, -.3, .5, .15, GRN); P('sph', .2, .17, .15, .31, .36, .15, GRN);
    P('cyl', .045, .62, .045, -.335, .64, .16, '#b99658', 0, 0, .12); P('cyl', .2, .2, .12, -.375, .98, .14, '#e9c44f', 0, 0, .12); P('cyl', .32, .26, .13, -.4, 1.17, .14, '#e9c44f', 0, 0, .12); P('cyl', .22, .035, .125, -.365, .9, .14, '#c9772e', 0, 0, .12);
    S(0, 1.585, 0, .42, .11, .4); S(0, 1.25, .2, .46, .09, .24); S(.16, .85, .1, .3, .1, .26); S(-.13, .86, .1, .26, .09, .22); S(.31, .455, .16, .18, .07, .14); S(-.42, 1.28, .12, .26, .08, .15); driftAt(s)(0, .05, .12, .9, .22, .8); };
  /* the drummer: a white bear in a red coat and stocking cap, blue scarf, a drum with gold hoops, a gold stick */
  const drummer = s => { const P = fig(s), S = snowOn(s), W = '#f6f4ee', GRN = '#2f6b45', BLU = '#2f62b8', YEL = '#f2c62e', G = '#d0a53a';
    for (const d of [-1, 1]) P('sph', .34, .22, .4, d * .16, .11, .05, W);
    P('sph', .62, .7, .54, 0, .5, -.02, RED);
    P('cyl', .44, .3, .44, 0, .445, .24, W); P('cyl', .47, .05, .47, 0, .58, .24, G); P('cyl', .47, .05, .47, 0, .31, .24, G); P('cyl', .452, .1, .452, 0, .385, .24, BLU);
    for (const d of [-1, 1]) { P('sph', .2, .36, .2, d * .31, .62, .1, RED, -.7, 0, d * .35); P('sph', .2, .12, .2, d * .3, .5, .26, GRN); P('sph', .16, .15, .16, d * .25, .47, .36, W); }
    P('cyl', .035, .34, .035, .06, .72, .33, G, .25, 0, .5); P('sph', .1, .1, .1, -.02, .865, .367, G);
    P('cyl', .46, .11, .44, 0, .84, 0, BLU); P('cyl', .47, .028, .45, 0, .84, 0, YEL); P('sph', .15, .32, .07, -.13, .69, .25, BLU, 0, 0, -.12); P('sph', .156, .05, .076, -.126, .7, .252, YEL, 0, 0, -.12); P('sph', .156, .04, .076, -.118, .61, .252, YEL, 0, 0, -.12);
    P('sph', .5, .46, .44, 0, 1.06, .02, W); P('sph', .18, .18, .1, -.2, 1.25, 0, W);
    P('sph', .24, .18, .16, 0, .99, .2, W); P('dot', .09, .065, .055, 0, 1.045, .275, INK); P('dot', .09, .05, .04, 0, .935, .245, '#e2474d');
    for (const d of [-1, 1]) { P('dot', .07, .075, .04, d * .105, 1.12, .215, '#3f86d6'); P('dot', .032, .036, .02, d * .105, 1.12, .236, INK); }
    P('cyl', .44, .1, .43, 0, 1.215, .01, GRN, 0, 0, -.1); P('sph', .43, .32, .4, .01, 1.275, 0, RED); P('sph', .2, .46, .2, .27, 1.1, -.04, RED, 0, 0, .25); P('sph', .15, .15, .15, .33, .86, -.03, W);
    S(0, 1.445, 0, .26, .07, .24); S(0, .615, .24, .3, .05, .3); driftAt(s)(0, .05, .1, .8, .2, .7); };
  /* the felt tree: five skirts of two greens, their hems cut in scallops, bows and a snowflake sewn on, beads, a yellow star; on a gold stem */
  const feltTree = turn => { const G2 = ['#62cfa0', '#bff1c8'], R0 = .3, Y0 = .46, H = 1.1, yb = k => Y0 + H * (1 - (k + 1) / 5), rr = k => R0 * (k + 1) / 5 + .015, P = fig(1);
    put('sph', 'metal', .32, .12, .32, 0, .06, 0, GOLD); put('cyl', 'metal', .03, .46, .03, 0, .29, 0, GOLD);
    for (let k = 0; k < 5; k++) { const top = k ? yb(k - 1) + .05 : Y0 + H, bot = yb(k); put('tier', 'plain', rr(k) * 2, top - bot, rr(k) * 2, 0, (top + bot) / 2, 0, G2[k % 2], 0, k * .9 + turn); }
    put('cyl', 'plain', R0 * 1.8, .012, R0 * 1.8, 0, Y0 - .006, 0, '#4fae86'); put('lump', 'plain', .09, .07, .09, 0, Y0 + H, 0, G2[0]);
    put('star', 'plain', .3, .3, .26, 0, Y0 + H + .15, 0, '#f2c81e', 0, turn * .3);
    const on = (k, a, up, fn) => at(0, 0, a, () => fn(rr(k) * (1 - up * .45) + .012), yb(k) + up * (H / 5));   /* a thing sewn to skirt k, round at angle a, part-way up it */
    for (const [k, a, col] of [[1, .35, '#c8202c'], [3, .6, '#f4a9b8'], [4, -1.15, '#d6408a'], [0, -1.25, '#d6408a']]) on(k, a, .42, r => bowOn(P, 0, .02, r, .24 + k * .012, col, 'box', 'plain', -.27));
    on(3, -.5, .4, r => { for (let i = 0; i < 3; i++) put('box', 'plain', .2, .034, .022, 0, 0, r + .004 * i, '#f7f7f2', -.27, 0, i * Math.PI / 3); put('lump', 'plain', .05, .05, .03, 0, 0, r + .012, '#bfe9e2'); });
    for (let i = 0; i < 14; i++) { const k = i % 5, a = (rnd() - .5) * 3.6; on(k, a, .15 + rnd() * .6, r => put('lump', 'plain', .034, .034, .034, 0, 0, r, pick(['#ff4fa3', '#ff4fa3', '#f1e9f4', '#d9b8f0']))); } };
  /* a candy cane: one bent tube, its stripe wound round it */
  const CANE_H = 1.2, CANE_R = .15, CANE_T = .05, canes = [];
  const cane = (x, z, ry, s = 1) => { canes.push([x, z, ry, s]); at(x, z, ry, () => { const P = fig(s), S = snowOn(s);
    P('sph', CANE_T * 2.02, CANE_T * 2.02, CANE_T * 2.02, CANE_R * 2, CANE_H - CANE_R - .1, 0, '#f7f3ea'); S(CANE_R, CANE_H + .035, 0, .3, .09, .17); S(CANE_R * 1.9, CANE_H - .06, 0, .13, .07, .13); driftAt(s)(0, .04, 0, .42, .2, .4);
    const w = world(CANE_R * s, CANE_H * .6 * s, 0); halo(w.x, w.y, w.z, '#ffd9c8', 'm', .12); }); };
  /* pine garland from a to b: tufts of needles, snow lying on it and slipping off, red berries, clear bulbs on a green wire */
  const garland = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz), n = Math.max(2, Math.round(L / (low ? .24 : .18)));
    put('box', 'plain', .018, .018, L, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - .1, (a[2] + b[2]) / 2, '#0f2a1a', 0, Math.atan2(dx, dz));
    for (let i = 0; i <= n; i++) { const t = i / n, x = a[0] + dx * t, y = a[1] + dy * t, z = a[2] + dz * t, j = () => (rnd() - .5) * .07;
      put('tuft', 'plain', .44 + rnd() * .14, .36 + rnd() * .1, .44 + rnd() * .14, x + j(), y + j() * .5, z + j(), pick(['#1c4a2a', '#255a33', '#173d22', '#2c6a3c']), rnd() * 6, rnd() * 6, rnd() * 6);
      if (rnd() < .6) lump(x + j(), y + .09, z + j(), .3 + rnd() * .14, .1 + rnd() * .06, .26 + rnd() * .1);
      if (rnd() < .16) lump(x + j() * 2, y - .03, z + j() * 2, .1, .15 + rnd() * .06, .1);
      if (i % 4 === 1) for (let k = 0; k < 3; k++) put('lump', 'plain', .066, .066, .066, x + (k - 1) * .05 + j() * .4, y - .05 - (k % 2) * .045, z + j(), '#d0161e');
      if (i % 3 === 0) { put('lump', 'glow', .05, .1, .05, x, y - .16, z, '#fff3d2'); halo(x, y - .16, z, '#ffe6b0', 's', 1.2); } } };

  /* ---- where they stand ---- */
  const face = s => s.side < 0 ? 0 : Math.PI;
  const by = (s, dx, out, toward, fn) => at(Math.max(s.x0 + .7, Math.min(s.x1 - .7, s.door.x + dx)), s.zf - s.side * out, face(s) + toward * Math.sign(dx) * s.side, fn);   /* beside shop s's door, turned a little toward it */
  const WHITE = ['#f5f3ee', '#fbfaf6'], TAN = ['#d9a55c', '#e4b873'];
  { const s = shops.find(o => o.id === 'school');   /* Pluuume's door: the two bears on one side, the drummer on the other, a felt tree each side, the snowman and his cane further along */
    if (s && s.door) {
      by(s, -4.1, .75, 0, () => feltTree(-1.3)); by(s, 5.45, .75, 0, () => feltTree(1.3));   /* clear of the posters by the door */
      by(s, -2.4, .95, .3, () => { at(-.24, .14, .12, () => teddy(...WHITE, .86)); at(.3, -.16, -.15, () => teddy(...TAN, .84)); glowAt(.45, '#ffe9c4', .34, 3.2); });
      by(s, 3.8, .9, .25, () => { drummer(.78); glowAt(.6, '#ffe2cc', .3); });
      by(s, 6.45, 1.0, .2, () => { frosty(.82); glowAt(.65, '#eef4ff', .32); });
      cane(Math.min(s.x1 - .6, s.door.x + 7.25), s.zf - s.side * .85, s.side < 0 ? 0 : Math.PI);
      for (const d of [-1, 1]) garland([s.door.x + d * 1.25, .975, s.zf - s.side * .14], [s.door.x + d * 1.25, .975, s.zf - s.side * 1.43]);
    } }
  { const s = shops.find(o => o.id === 'laundry');   /* the Toy Box: canes at the door, a drummer and a felt tree */
    if (s && s.door) { for (const d of [-1, 1]) cane(s.door.x + d * .98, s.zf - s.side * .5, d > 0 ? 0 : Math.PI, .95);
      by(s, 2.25, .85, .25, () => { drummer(.78); glowAt(.6, '#ffe2cc', .3); }); by(s, -2.2, .7, 0, () => feltTree(.4)); } }
  { const s = shops.find(o => o.id === 'pharmacy');   /* Scoops: canes at the door */
    if (s && s.door) for (const d of [-1, 1]) cane(s.door.x + d * 1.42, s.zf - s.side * .5, d > 0 ? 0 : Math.PI); }
  for (const sd of [-1, 1]) for (const d of [-1, 1]) cane(crossX + d * (sd > 0 && d > 0 ? 3.6 : 2.1), sd * (RW + .8), d > 0 ? Math.PI : 0);   /* a pair at each end of the crosswalk, bent over the way across; the one where you arrive stands further along, clear of the warning sign */
  for (const q of spots.subways || []) for (const dz of [-1.12, 1.12]) garland([q.x - 2.3, 1.16, q.z + dz], [q.x + 2.3, 1.16, q.z + dz]);
  { const s = shops.find(o => o.id === 'hotel'); if (s && s.door) garland([s.door.x - 1.6, 2.69, s.zf - s.side * 3.49], [s.door.x + 1.6, 2.69, s.zf - s.side * 3.49]); }

  /* the canes, drawn all at once */
  if (canes.length) { class Bent extends THREE.Curve { getPoint(t, o = new THREE.Vector3()) { const L1 = CANE_H - CANE_R, L2 = Math.PI * CANE_R, s = t * (L1 + L2 + .1); if (s < L1) return o.set(0, s, 0); if (s < L1 + L2) { const a = Math.PI - (s - L1) / CANE_R; return o.set(CANE_R + Math.cos(a) * CANE_R, L1 + Math.sin(a) * CANE_R, 0); } return o.set(CANE_R * 2, L1 - (s - L1 - L2), 0); } }
    const stripe = tex(128, 128, g => { g.fillStyle = '#f7f3ea'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#e4502a'; for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) if (((x + y) & 127) < 54) g.fillRect(x, y, 1, 1); }, 7, 1);
    const im = new THREE.InstancedMesh(new THREE.TubeGeometry(new Bent(), low ? 20 : 28, CANE_T, low ? 6 : 8, false), litFromInside(new THREE.MeshStandardMaterial({ map: stripe, roughness: .34, envMap: ENV, envMapIntensity: .3 })), canes.length), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
    canes.forEach(([x, z, ry, s], i) => im.setMatrixAt(i, M4.compose(new THREE.Vector3(x, 0, z), Q.setFromEuler(E.set(0, ry, 0)), new THREE.Vector3(s, s, s)))); im.instanceMatrix.needsUpdate = true; im.frustumCulled = false; group.add(im); }
  return {};
}
