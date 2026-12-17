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

   It comes by itself in December and the first week of January
   (?noel=1 or ?noel=0 in the address forces it on or off).
   --------------------------------------------------------------------------- */
export function xmas(K) {
  const { tex, rnd, pick, put, at, pool, halo, quad, batchTex, shops, lampAt, spots, C } = K, { RW, HALF, LEN, RY, GF, CX, CH } = C;
  const q = new URLSearchParams(location.search).get('noel'), d = new Date(), season = d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() < 8);
  if (q === '0' || (q !== '1' && !season)) return {};
  const SNOW = '#eef3fb', SLUSH = ['#dfe4ea', '#c9ced6', '#b4bac2'], BULB = ['#ff3b30', '#34d058', '#ffd23a', '#3aa0ff', '#fff3d6', '#ff7ad8'];
  const near = (x, m = 4.6) => CX.some(cx => Math.abs(x - cx) < CH + m);
  const lump = (x, y, z, sx, sy, sz, c = SNOW) => put('lump', 'plain', sx, sy, sz, x, y, z, c, 0, rnd() * 3);

  /* ---- snow ---- */
  const curbGap = (x, side) => near(x) || (side < 0 && ((x > -11 && x < 0) || Math.abs(x + 58) < 3.4 || (x > 3.6 && x < 6.8))) || (side > 0 && (Math.abs(x - 62) < 3.4 || (x > 14.4 && x < 20.4)));
  for (const side of [-1, 1]) {
    for (let x = -LEN - 40; x < LEN + 40; x += .95 + rnd() * .4) { if (curbGap(x, side)) continue; const h = .34 + rnd() * .3;
      lump(x, .06, side * (RW + .42 + rnd() * .12), 1.5 + rnd() * .7, h, .8 + rnd() * .35); if (rnd() < .5) lump(x + .3, RY + .04, side * (RW - .3 - rnd() * .2), 1.3 + rnd(), .16 + rnd() * .12, .6 + rnd() * .3, pick(SLUSH)); }   /* the bank the shovels made, and what the plough left in the gutter */
    for (const cx of CX) for (const sx of [-1, 1]) { const x = cx + sx * (CH + 2.6), z = side * (HALF - 1.0); for (let i = 0; i < 6; i++) lump(x + (rnd() - .5) * 1.2, .1 + (i < 2 ? .3 : 0), z + (rnd() - .5) * .9, 1.3 + rnd() * .8, .6 + rnd() * .6, 1.2 + rnd() * .7); }   /* the corner piles */
  }
  for (const s of shops) { const xc = (s.x0 + s.x1) / 2, doors = s.id === 'cinema' ? [s.x0 + s.w * .29, s.x0 + s.w * .71] : [s.door ? s.door.x : xc];
    for (let x = s.x0 + .4; x < s.x1 - .3; x += .9 + rnd() * .5) if (!doors.some(dx => Math.abs(x - dx) < 1.5)) lump(x, .03, s.zf - s.side * (.22 + rnd() * .1), 1.2 + rnd() * .6, .2 + rnd() * .22, .46 + rnd() * .2);   /* drifted against the wall, the doorways kept clear */
    put('box', 'plain', s.w - .1, .08, .36, xc, GF + .25, s.zf - s.side * .14, SNOW); put('box', 'plain', s.w - .1, .1, .34, xc, s.h + .54, s.zf + s.side * .15, SNOW);                                   /* on the ledge over the shop, and along the roof */
    if (s.S && s.S.awn) put('box', 'plain', s.w - .7, .06, 1.2, xc, 3.56, s.zf - s.side * .62, SNOW, -s.side * .42);
    if (s.id === 'cinema') { put('box', 'plain', 9.3, .12, 3, xc, 5.16, s.zf - s.side * 1.45, SNOW); for (let i = 0; i < 8; i++) lump(xc - 4 + i * 1.1 + rnd() * .4, 5.2, s.zf - s.side * (2.4 + rnd() * .3), 1 + rnd() * .5, .3, .7); }
    if (s.door) quad('xmas', ...sheet(2, s.door.x, 2.78, s.zf - s.side * .1, .62, .62, 0, -s.side)); }
  /* slush on the road: thick in the parking lanes, thinning to streaks between the wheel tracks */
  for (let i = 0; i < (K.low ? 260 : 520); i++) { const x = (rnd() * 2 - 1) * (LEN + 40), k = rnd(), az = k < .5 ? 4.5 + rnd() * 1.7 : k < .72 ? 3.3 + rnd() * 1.1 : k < .86 ? rnd() * .55 : 1.2 + rnd() * .9, big = k < .5;
    if (near(x, 0)) continue; put('cyl', 'paint', (big ? 1.2 : .5) + rnd() * (big ? 1.8 : 1.4), .012, (big ? .7 : .22) + rnd() * (big ? .8 : .3), x, RY + .012, (rnd() < .5 ? -1 : 1) * az, pick(big ? [SNOW, SLUSH[0], SLUSH[0]] : SLUSH), 0, (rnd() - .5) * .2); }
  for (const cx of CX) for (let i = 0; i < 26; i++) put('cyl', 'paint', .6 + rnd() * 1.6, .012, .3 + rnd() * .5, cx + (rnd() - .5) * 8, RY + .012, (rnd() < .5 ? -1 : 1) * (RW + 6 + rnd() * 60), pick(SLUSH), 0, Math.PI / 2 + (rnd() - .5) * .3);
  /* on parked cars, benches, shelters, trees */
  for (const p of (K.traffic && K.traffic.parked) || []) at(p.x, p.z, p.yaw, () => { const snow = (l, w, x, y) => put('box', 'plain', l, .07, w, x, y, 0, SNOW);
    if (p.kind === 'truck') snow(4.7, 2.3, -1, 3.34); else if (p.kind === 'pickup') { snow(1.2, 1.6, .45, 1.93); snow(2.1, 1.6, -1.5, 1.2); snow(.9, 1.7, 2.15, 1.12); } else if (p.kind === 'suv') { snow(2.7, 1.6, -.8, 1.87); snow(1, 1.7, 1.75, 1.14); } else { snow(1.7, 1.5, -.35, 1.53); snow(1.1, 1.6, 1.65, 1.0); snow(.6, 1.6, -2, 1.0); } }, RY);
  for (const b of spots.bench || []) put('box', 'plain', 1.7, .07, .42, b.x, .51, b.z, SNOW); for (const w of spots.wait || []) put('box', 'plain', 3.9, .12, 1.5, w.x, 2.63, w.side * (RW + 1.25), SNOW);
  for (const t of spots.trees || []) { const z = t.side * (RW + 1.15); lump(t.x, 5.85, z, 2.2, .5, 2.2); lump(t.x + .8, 5.0, z + .3, 1.5, .4, 1.5); lump(t.x - .7, 5.15, z - .4, 1.6, .4, 1.6); lump(t.x, .1, z, 1.5, .3, 1.5); }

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
    [['HAPPY HOLIDAYS', 256], ['JOYEUSES FÊTES', 384]].forEach(([t, y]) => { g.fillStyle = 'rgba(120,10,20,.92)'; g.fillRect(0, y + 8, 1024, 112); g.fillStyle = '#c9a24a'; g.fillRect(0, y + 8, 1024, 6); g.fillRect(0, y + 114, 1024, 6); g.save(); g.shadowColor = '#ffd98a'; g.shadowBlur = 16; g.fillStyle = '#fff3d0'; g.font = '900 74px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('❄  ' + t + '  ❄', 512, y + 66, 980); g.restore(); }); });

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
  { const s = shops.find(o => o.id === 'school'); if (s && s.door) at(s.door.x - 3.4, s.zf - s.side * 1.5, .5, () => { put('sph', 'plain', .9, .8, .9, 0, .38, 0, SNOW); put('sph', 'plain', .66, .6, .66, 0, .98, 0, SNOW); put('sph', 'plain', .46, .44, .46, 0, 1.44, 0, SNOW); put('cone', 'plain', .1, .3, .1, 0, 1.44, .3, '#ff7a1a', Math.PI / 2); for (const dx of [-.09, .09]) put('sph', 'plain', .05, .05, .05, dx, 1.52, .2, '#111'); for (let i = 0; i < 3; i++) put('sph', 'plain', .05, .05, .05, 0, .8 + i * .16, .33 - i * .02, '#111');
      put('cyl', 'plain', .5, .04, .5, 0, 1.64, 0, '#15171c'); put('cyl', 'plain', .32, .3, .32, 0, 1.8, 0, '#15171c'); put('cyl', 'plain', .5, .09, .5, 0, 1.24, 0, '#d0202a'); put('box', 'plain', .1, .4, .04, .16, 1.05, .2, '#d0202a'); for (const dx of [-1, 1]) put('cyl', 'plain', .03, .7, .03, dx * .55, 1.1, 0, '#4a3220', 0, 0, dx * 1.1); }); }
  return {};
}
