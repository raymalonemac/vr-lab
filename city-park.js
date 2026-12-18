/* ---------------------------------------------------------------------------
   DOWNTOWN — the country round the town.

   A kilometre of land on every side, to fly over: rolling hills, three
   mountains, lakes, a cascade down a mountainside, a river with a bridge,
   woods, a farm, a windmill, a lighthouse, a campsite, hot-air balloons. The
   avenue and the cross streets run on out of town as country roads, a ring
   road goes round it, and more roads wind off between the hills (one of them,
   for whoever finds it, ends at the roller coaster's clearing).
   Animals everywhere, at their ease: deer, moose, horses, cows, sheep,
   rabbits, foxes, swans and ducks; birds wheeling, geese in a V. People fly
   kites on a hill, and a few small drones buzz about over the park (never
   over the town). Under snow in the Christmas season.

   One ground mesh with real height (K.heightAt), one painted map with a fine
   grain over it; everything else is instances.
   --------------------------------------------------------------------------- */
const SANS = '"Avenir Next", "Helvetica Neue", Arial, sans-serif';
import { PHONE } from './lean.js';
import { soften } from './soft.js';
import { metroGround } from './city-metro.js';
export function cityPark(K) {
  const { THREE, group, low, put, at, ticks, camera, ENV, GEOS, C, cityRect: IN, view, floorAlso, dayBits, halo } = K, { RY, CX, RW } = C;
  const OUT = 1000, X0 = IN.x0 - OUT, X1 = IN.x1 + OUT, Z0 = IN.z0 - OUT, Z1 = IN.z1 + OUT, SX = X1 - X0, SZ = Z1 - Z0;
  const q = new URLSearchParams(location.search).get('noel'), dd = new Date(), snow = q === '1' || (q !== '0' && (dd.getMonth() === 11 || (dd.getMonth() === 0 && dd.getDate() < 8)));
  const r = (() => { let s = 777123; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(), pk = a => a[Math.floor(r() * a.length)];
  const ss = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  const CO = { x: 820, z: -760, r: 340 };   /* the clearing kept for the roller coaster: flat grass, a belt of tall trees round it */
  const LAKES = [[-700, -500, 220, 140], [500, 700, 260, 160], [-900, 600, 180, 220], [-420, -950, 200, 130], [1000, 300, 160, 200], [300, -560, 120, 90], [-350, 420, 110, 80]];
  const lakeK = (x, z) => { let m = 9; for (const [lx, lz, rx, rz] of LAKES) { const k = Math.hypot((x - lx) / rx, (z - lz) / rz); if (k < m) m = k; } return m; };
  const RIVER = [[-560, -620], [-520, -740], [-470, -830]], FALL = [[-930, -860], [-890, -800], [-840, -720], [-790, -650], [-760, -610]];
  const segD = (x, z, P) => { let m = 1e9; for (let i = 0; i < P.length - 1; i++) { const ax = P[i][0], az = P[i][1], bx = P[i + 1][0] - ax, bz = P[i + 1][1] - az, t = Math.max(0, Math.min(1, ((x - ax) * bx + (z - az) * bz) / (bx * bx + bz * bz))); m = Math.min(m, Math.hypot(x - ax - bx * t, z - az - bz * t)); } return m; };
  const PARK = K.parkAt = { x: -150, z: -260, r: 92 };   /* the great park (city-scenery.js): level ground, its own trees */
  const SUM = { x: -950, z: -900, h: 264 };
  const PEAKS = [[-950, -900, 240, 220], [1000, 950, 180, 200], [-1050, 900, 150, 190], [330, -1180, 110, 170]];
  /* the land's height before it is put on the grid */
  const h0 = (x, z) => { const dTown = Math.max(IN.x0 - x, x - IN.x1, IN.z0 - z, z - IN.z1); if (dTown < 30) return 0;
    let h = 9 * Math.sin(x * .011 + 1) * Math.cos(z * .009) + 7 * Math.sin(x * .023 + z * .017) + 12 * Math.sin((x + z) * .0045 + 2) * Math.sin((x - z) * .006) + 14;
    for (const [px, pz, ph, ps] of PEAKS) { const d2 = (x - px) ** 2 + (z - pz) ** 2; h += ph * Math.exp(-d2 / (2 * ps * ps)) * (1 + .12 * Math.sin(x * .05) * Math.sin(z * .043)); }
    { const dS = Math.hypot(x - SUM.x, z - SUM.z); if (dS < 64) h += (SUM.h - h) * (1 - ss(30, 64, dS)); }   /* the top of the highest mountain is levelled for the lookout */
    { const dP = Math.hypot(x - PARK.x, z - PARK.z); if (dP < 190) h += (5 - h) * (1 - ss(PARK.r, 190, dP)); }
    h = Math.max(0, h) * ss(30, 260, dTown) * ss(1.02, 1.5, lakeK(x, z)) * ss(CO.r + 15, CO.r + 130, Math.hypot(x - CO.x, z - CO.z)) * ss(14, 70, segD(x, z, RIVER));
    return h; };
  const N = low ? 96 : 144, cx = SX / N, cz = SZ / N, HG = new Float32Array((N + 1) * (N + 1));
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) HG[j * (N + 1) + i] = h0(X0 + i * cx, Z0 + j * cz);
  /* the height of the ground at (x, z), above the road's level: exactly what the mesh shows */
  const heightAt = (x, z) => { const fx = (x - X0) / cx, fz = (z - Z0) / cz; if (fx < 0 || fz < 0 || fx >= N || fz >= N) return 0; const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, a = HG[j * (N + 1) + i], b = HG[j * (N + 1) + i + 1], c = HG[(j + 1) * (N + 1) + i], d = HG[(j + 1) * (N + 1) + i + 1];
    return u + v < 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v); };
  const Y = (x, z) => RY + .02 + heightAt(x, z), inTown = (x, z, m = 0) => x > IN.x0 - m && x < IN.x1 + m && z > IN.z0 - m && z < IN.z1 + m;
  const lakeAt = (x, z) => lakeK(x, z) < 1;
  Object.assign(K, { country: { x0: X0, x1: X1, z0: Z0, z1: Z1 }, townRect: IN, heightAt, lakeAt, coasterAt: CO });

  /* ---------------- roads ---------------- */
  const ROADS = [];   /* each: points [[x, z]…], sampled every 4 m */
  const road = (pts, straight) => { const out = []; if (straight) { for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], n = Math.ceil(Math.hypot(bx - ax, bz - az) / 4); for (let k = 0; k < n; k++) out.push([ax + (bx - ax) * k / n, az + (bz - az) * k / n]); } out.push(pts[pts.length - 1]); }
    else { const cv = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], 0, p[1]))), n = Math.ceil(cv.getLength() / 4); for (let k = 0; k <= n; k++) { const p = cv.getPointAt(k / n); out.push([p.x, p.z]); } }
    ROADS.push(out); return out; };
  road([[IN.x1 - 4, 0], [X1, 0]], 1); road([[IN.x0 + 4, 0], [X0, 0]], 1);
  for (const x of CX) { road([[x, IN.z0 + 4], [x, Z0]], 1); road([[x, IN.z1 - 4], [x, Z1]], 1); }
  road([[IN.x0 - 22, IN.z0 - 28], [IN.x1 + 22, IN.z0 - 28], [IN.x1 + 22, IN.z1 + 28], [IN.x0 - 22, IN.z1 + 28], [IN.x0 - 22, IN.z0 - 28]], 1);
  const R9 = [[-1200, -700], [-900, -760], [-600, -800], [-300, -740], [CX[CX.length - 1], -780], [300, -900], [500, -1000], [440, -1150]];
  for (const p of [[[820, 0], [790, -120], [860, -250], [800, -350], [820, -430]], [[560, 0], [540, -150], [620, -300], [560, -420], [420, -470]], [[1000, 0], [1040, -140], [980, -280], [1100, -360]], [[700, 0], [720, 160], [640, 330], [700, 520], [560, 540]],
    [[CX[CX.length - 1], -520], [180, -600], [330, -700], [420, -860], [380, -1050]], [[-600, 0], [-640, -180], [-560, -330], [-600, -340]], [[-900, 0], [-940, 200], [-860, 360]], [[CX[0], 700], [-200, 760], [-330, 900], [-250, 1080]], R9,
    [[1220, 600], [1230, 300], [1200, 0], [1190, -300]], [[860, -250], [960, -300], [1010, -420]], [[CX[CX.length - 1], 400], [120, 480], [150, 620], [120, 720]], [[-600, 0], [-560, 200], [-420, 300]], [[1000, 0], [960, 120], [1040, 260]], [[330, -700], [480, -680], [600, -760]], [[-300, -740], [-240, -560], [-320, -420]]]) road(p);
  const hash = new Map(), hk = (x, z) => Math.floor(x / 24) + ':' + Math.floor(z / 24);
  for (const R of ROADS) for (const [x, z] of R) { const k = hk(x, z); if (!hash.has(k)) hash.set(k, []); hash.get(k).push(x, z); }
  const nearRoad = (x, z, d) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const a = hash.get((Math.floor(x / 24) + i) + ':' + (Math.floor(z / 24) + j)); if (a) for (let k = 0; k < a.length; k += 2) if (Math.hypot(a[k] - x, a[k + 1] - z) < d) return true; } return false; };
  K.nearRoad = nearRoad; K.roads = ROADS;
  /* the subway's stops out here: a free spot for each, and the land made level under it before anything is laid on it */
  metroGround(K, { height: heightAt, ok: (x, z) => !inTown(x, z, 26) && lakeK(x, z) > 1.12 && !nearRoad(x, z, 12) && segD(x, z, RIVER) > 24 && segD(x, z, FALL) > 20,
    flatten: (x, z) => { const h = heightAt(x, z); for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) if (Math.hypot(X0 + i * cx - x, Z0 + j * cz - z) < Math.hypot(cx, cz) + 7) HG[j * (N + 1) + i] = h; } });
  const byMetro = (x, z, d) => Object.values(K.metroSpots).some(p => Math.hypot(p.x - x, p.z - z) < d);
  const strip = (lines, w, lift, mat, vLen) => { const P = [], U = [], I = []; let n = 0;
    for (const L of lines) for (let i = 0; i < L.length; i++) { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, nx = -dz / l * w / 2, nz = dx / l * w / 2, [x, z] = L[i];
      P.push(x - nx, Y(x - nx, z - nz) + lift, z - nz, x + nx, Y(x + nx, z + nz) + lift, z + nz); U.push(0, i * 4 / vLen, 1, i * 4 / vLen); if (i) I.push(n - 2, n - 1, n, n - 1, n + 1, n); n += 2; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.frustumCulled = false; group.add(m); return m; };
  const cvT = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = K.aniso || 4; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  const roadT = cvT(128, 256, (g, w, h) => { g.fillStyle = snow ? '#5a5d63' : '#3a3b40'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const v = 40 + r() * 60; g.fillStyle = `rgba(${v},${v},${v},.35)`; g.fillRect(r() * w, r() * h, 2, 2); } g.fillStyle = '#e6e4da'; g.fillRect(5, 0, 4, h); g.fillRect(w - 9, 0, 4, h); g.fillStyle = '#d8b21f'; g.fillRect(w / 2 - 2, 0, 4, h * .55); if (snow) { g.fillStyle = 'rgba(240,245,252,.85)'; g.fillRect(0, 0, 4, h); g.fillRect(w - 4, 0, 4, h); } }, 1);
  strip(ROADS, 7.4, .1, new THREE.MeshStandardMaterial({ map: roadT, roughness: .8, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }), 8);

  /* ---------------- the ground ---------------- */
  const forest = (x, z) => .5 + .5 * Math.sin(x * .0068 + 2 * Math.sin(z * .004)) * Math.cos(z * .0073 + 1.3) + .25 * Math.sin((x + z) * .019);
  const px = x => (x - X0) / SX, pz = z => (z - Z0) / SZ;
  const mapT = cvT(2048, 2048, (g, S) => { g.fillStyle = snow ? '#eef2f8' : '#5d9a48'; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 9000; i++) { const x = X0 + r() * SX, z = Z0 + r() * SZ, f = forest(x, z), h = heightAt(x, z), rad = (10 + r() * 46) / SX * S, c = snow ? (h > 90 ? '250,252,255' : f > .62 ? '214,224,232' : r() < .5 ? '236,241,248' : '226,234,244') : h > 120 ? '150,146,138' : h > 70 ? '104,128,84' : f > .62 ? '52,104,52' : r() < .3 ? '148,176,84' : r() < .5 ? '86,150,70' : '112,166,82';
      const rg = g.createRadialGradient(px(x) * S, pz(z) * S, 0, px(x) * S, pz(z) * S, rad); rg.addColorStop(0, `rgba(${c},.5)`); rg.addColorStop(1, `rgba(${c},0)`); g.fillStyle = rg; g.fillRect(px(x) * S - rad, pz(z) * S - rad, rad * 2, rad * 2); }
    if (!snow) for (let i = 0; i < 2600; i++) { const x = X0 + r() * SX, z = Z0 + r() * SZ; if (forest(x, z) > .5 || heightAt(x, z) > 60) continue; g.fillStyle = pk(['#f2d24a', '#e86aa0', '#f4f1e8', '#c86ae0', '#ff8a3a']); g.globalAlpha = .7; g.beginPath(); g.arc(px(x) * S, pz(z) * S, 1 + r() * 2.2, 0, 7); g.fill(); g.globalAlpha = 1; }   /* flower fields */
    for (const [lx, lz, rx, rz] of LAKES) { g.fillStyle = snow ? '#dfe8f0' : '#cdbf94'; g.beginPath(); g.ellipse(px(lx) * S, pz(lz) * S, rx * 1.07 / SX * S, rz * 1.07 / SZ * S, 0, 0, 7); g.fill(); }   /* shores */
    g.fillStyle = snow ? '#e4eaf2' : '#6aa052'; g.beginPath(); g.arc(px(CO.x) * S, pz(CO.z) * S, CO.r / SX * S, 0, 7); g.fill();
    if (!snow) { g.fillStyle = '#c9a84a'; for (const [fx, fz, w, d] of [[40, 820, 90, 60], [150, 880, 80, 50], [30, 900, 70, 40]]) { g.fillRect(px(fx) * S, pz(fz) * S, w / SX * S, d / SZ * S); } g.strokeStyle = 'rgba(120,90,30,.5)'; g.lineWidth = 1; for (let y = pz(820) * S; y < pz(940) * S; y += 2.4) { g.beginPath(); g.moveTo(px(30) * S, y); g.lineTo(px(230) * S, y); g.stroke(); } } });
  const grainT = cvT(256, 256, (g, S) => { g.fillStyle = '#808080'; g.fillRect(0, 0, S, S); for (let i = 0; i < 5000; i++) { const v = 96 + r() * 70; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(r() * S, r() * S, 1 + r() * 2, 1 + r() * 3); } }, 1); grainT.colorSpace = THREE.NoColorSpace;
  { const P = new Float32Array((N + 1) * (N + 1) * 3), U = new Float32Array((N + 1) * (N + 1) * 2), I = [];
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const k = j * (N + 1) + i, x = X0 + i * cx, z = Z0 + j * cz; P[k * 3] = x; P[k * 3 + 1] = inTown(x, z, -cx) ? RY - 1.5 : RY + .02 + HG[k]; P[k * 3 + 2] = z; U[k * 2] = i / N; U[k * 2 + 1] = 1 - j / N; }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + 1, c = a + N + 1, d = c + 1; I.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
    const m = new THREE.MeshStandardMaterial({ map: mapT, roughness: .95 }); m.onBeforeCompile = sh => { sh.uniforms.uGrain = { value: grainT };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vGp;').replace('#include <uv_vertex>', '#include <uv_vertex>\n\tvGp = position.xz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vGp;\nuniform sampler2D uGrain;').replace('#include <map_fragment>', '#include <map_fragment>\n\tdiffuseColor.rgb *= texture2D( uGrain, vGp * 0.16 ).rgb * 1.2 + 0.4 * texture2D( uGrain, vGp * 0.011 ).rgb;'); };
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; group.add(mesh); }

  { const far = new THREE.Mesh(new THREE.CircleGeometry(4300, 48).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: snow ? '#e6ecf4' : '#5f9a4c', roughness: 1 })); far.position.y = RY - 1.2; far.frustumCulled = false; group.add(far); }   /* the land goes on to the mountains */
  /* ---------------- water: the lakes, the river between two of them, the cascade down the mountain ---------------- */
  const waterM = new THREE.MeshStandardMaterial({ color: snow ? '#cfe2ee' : '#2f78a8', roughness: snow ? .25 : .08, metalness: .45, envMap: ENV, envMapIntensity: 1.5, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  { const im = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2), waterM, LAKES.length), M = new THREE.Matrix4(); LAKES.forEach(([x, z, rx, rz], i) => im.setMatrixAt(i, M.makeScale(rx, 1, rz).setPosition(x, RY + .07, z))); im.frustumCulled = false; group.add(im); }
  const flowT = cvT(64, 256, (g, w, h) => { g.fillStyle = '#4a9ad0'; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,255,255,${.25 + r() * .6})`; g.fillRect(r() * w, r() * h, 2 + r() * 5, 8 + r() * 30); } }, 1);
  const samp = P => { const cv = new THREE.CatmullRomCurve3(P.map(p => new THREE.Vector3(p[0], 0, p[1]))), n = Math.ceil(cv.getLength() / 4), o = []; for (let k = 0; k <= n; k++) { const p = cv.getPointAt(k / n); o.push([p.x, p.z]); } return o; };
  const flowM = new THREE.MeshBasicMaterial({ map: flowT, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }); strip([samp(FALL)], 16, .3, flowM, 30); strip([samp(RIVER)], 22, .09, flowM, 60);
  ticks.push((t, dt) => { flowT.offset.y -= dt * .5; });   /* downhill */
  /* the bridge where the north road crosses the river: a long steel cantilever, green, two tall peaks over stone piers and a hung span between them, the way the big one in Montréal is built */
  { let bx = -505, bz = -785, best = 1e9, bi = 0, bR = null; for (const R of ROADS) R.forEach(([x, z], i) => { const d = segD(x, z, RIVER); if (d < best) { best = d; bx = x; bz = z; bi = i; bR = R; } });
    const pa = bR[Math.max(0, bi - 3)], pb = bR[Math.min(bR.length - 1, bi + 3)], ry = Math.atan2(pb[0] - pa[0], pb[1] - pa[1]), ST = snow ? '#6f8f80' : '#5f8a74', DK = '#4a6c5a', HL = 62, top = u => { const a = Math.abs(u); return a <= 22 ? 7.5 + 10.5 * (a / 22) ** 2 : 2.4 + 15.6 * ((HL - a) / (HL - 22)) ** 1.6; };
    at(bx, bz, ry, () => { const bar = (s, y0, z0, y1, z1, t = .28, c = ST) => { const L = Math.hypot(y1 - y0, z1 - z0); put('box', 'metal', t, t, L, s, (y0 + y1) / 2, (z0 + z1) / 2, c, -Math.atan2(y1 - y0, z1 - z0)); };
      for (const s of [-5.2, 5.2]) { bar(s, 1.3, -HL, 1.3, HL, .36, DK);                                                    /* the bottom chord, along the deck */
        for (let u = -HL; u < HL; u += 4) { const y0 = top(u), y1 = top(u + 4); bar(s, y0, u, y1, u + 4, .34);                 /* the top chord */
          put('box', 'metal', .2, y0 - 1.3, .2, s, (y0 + 1.3) / 2, u, ST);                                                    /* a post */
          if (((u + HL) / 4) % 2 < 1) bar(s, 1.3, u, y1, u + 4, .18); else bar(s, y0, u, 1.3, u + 4, .18); }                   /* and its diagonal */
        put('box', 'metal', .2, top(HL) - 1.3, .2, s, (top(HL) + 1.3) / 2, HL, ST);
        for (const u of [-22, 22]) { put('box', 'metal', .5, top(u) - 1, .5, s, (top(u) + 1.3) / 2, u, DK); put('cone', 'metal', .5, 2.6, .5, s, top(u) + 1.5, u, DK); put('sph', 'metal', .3, .3, .3, s, top(u) + 2.9, u, '#c9a227'); } }
      for (let u = -HL + 4; u < HL; u += 4) { const y = top(u); if (y > 7.2) { put('box', 'metal', 10.4, .22, .22, 0, y, u, ST); put('box', 'metal', 10.4, .16, .16, 0, y - 1, u, ST); } put('box', 'metal', 10.6, .2, .3, 0, 1.0, u, DK); }   /* the bracing overhead, the beams under the road */
      put('box', 'plain', 9.6, .3, HL * 2, 0, .95, 0, '#4a4c52');                                                               /* the deck */
      for (const u of [-22, 22]) { put('box', 'plain', 13, 9, 4.6, 0, -3.6, u, snow ? '#c9c6c0' : '#b3ab9c'); put('box', 'plain', 14, .7, 5.4, 0, .6, u, '#9a9488'); }   /* stone piers */
      for (const u of [-HL, HL]) put('box', 'plain', 12, 5, 3, 0, -1.6, u, '#b3ab9c');
      if (snow) for (let u = -HL; u <= HL; u += 4) for (const s of [-5.2, 5.2]) put('sph', 'glow', .22, .22, .22, s, top(u) + .25, u, ['#ff3b30', '#ffd23a', '#3aa0ff', '#34d058'][((u + HL) / 4) % 4 | 0]); }, Y(bx, bz)); }

  /* ---------------- trees ---------------- */
  GEOS.pine6 = new THREE.ConeGeometry(.5, 1, 6); GEOS.ico = new THREE.IcosahedronGeometry(.5, low ? 0 : 1); GEOS.trunk5 = new THREE.CylinderGeometry(.5, .5, 1, 5);
  const PINE = snow ? ['#2f5a44', '#356650', '#284c3a'] : ['#24573a', '#2c6a44', '#1f4a30', '#35744a'], LEAF = snow ? ['#8a8f94', '#9aa0a6'] : ['#4a9a3c', '#5aa844', '#3f8a36', '#78b048', '#6a9a2c'];
  /* at Christmas every fir in the park wears its own string of lights, no two alike */
  const XL = [], XC = [], XCOL = ['#ff3b30', '#ffd23a', '#3aa0ff', '#34d058', '#ff7ad8', '#ff8a2a', '#b98cff', '#ffffff', '#3ae0e0'], xc = new THREE.Color();
  const lights = (x, y, z, s) => { const n = low ? 5 : 9, a0 = r() * 6.28, one = r() < .3 ? pk(XCOL) : null; for (let i = 0; i < n; i++) { const f = (i + .5) / n, h = 1.5 + f * 5.6, rad = (h < 5.2 ? 1.7 * (1 - (h - 1.3) / 4.6) : 1.2 * (1 - (h - 4.2) / 3.6)) * s + .06, a = a0 + i * 2.4; XL.push(x + Math.cos(a) * rad, y + h * s, z + Math.sin(a) * rad); xc.set(one || pk(XCOL)); XC.push(xc.r, xc.g, xc.b); } XL.push(x, y + 7.9 * s, z); xc.set('#ffe98a'); XC.push(xc.r, xc.g, xc.b); };
  const TREES = K.trees = [], tree = (x, z, s, pine) => { if (pine && snow) lights(x, Y(x, z) - .1, z, s); TREES.push([x, Y(x, z) - .1, z, s, pine ? 0 : 1, r() * 6.28]); };   /* drawn by city-forest.js: fine near you, light far off */
  K.lay = { Y, snow, strip, samp: P => { const cv = new THREE.CatmullRomCurve3(P.map(p => new THREE.Vector3(p[0], 0, p[1]))), n = Math.ceil(cv.getLength() / 1.6), o = []; for (let k = 0; k <= n; k++) { const p = cv.getPointAt(k / n); o.push([p.x, p.z]); } return o; } };
  /* three woods to walk into, each beside a stop of the subway: the best piece of ground near it, off the roads and the water */
  const WOODS = K.woods = []; for (const [id, name, what] of [['camping', 'Bois de la Source', 'spring'], ['moulin', 'Bois de l’Orignal', 'moose'], ['phare', 'Bois du Guetteur', 'lookout']]) { const S = K.metroSpots[id]; if (!S) continue; let best = null, bv = 1e9;
    for (const d of [84, 98, 114, 132]) for (let k = 0; k < 20; k++) { const a = k / 20 * Math.PI * 2, x = S.x + Math.cos(a) * d, z = S.z + Math.sin(a) * d; let v = d * .04, h0 = heightAt(x, z); for (let q = 0; q < 30; q++) { const R = 14 + (q % 5) * 14, b = q * 1.9, px = x + Math.cos(b) * R, pz = z + Math.sin(b) * R; if (inTown(px, pz, 20) || lakeK(px, pz) < 1.08 || segD(px, pz, RIVER) < 18) v += 6; if (nearRoad(px, pz, 8)) v += R < 45 ? 4 : 1.2; v += Math.abs(heightAt(px, pz) - h0) * .07; } if (Math.hypot(x - PARK.x, z - PARK.z) < 180 || Math.hypot(x - CO.x, z - CO.z) < CO.r + 90) v += 99; if (v < bv) { bv = v; best = [x, z]; } }
    WOODS.push({ id, name, what, x: best[0], z: best[1], R: 74, from: [S.x, S.z] }); }
  const inWood = (x, z, m = 0) => WOODS.some(w => Math.hypot(x - w.x, z - w.z) < w.R + m);
  const free = (x, z, m = 6) => !inWood(x, z) && Math.hypot(x - PARK.x, z - PARK.z) > PARK.r && !byMetro(x, z, 11) && !inTown(x, z, 26) && lakeK(x, z) > 1.1 && !nearRoad(x, z, m + 4) && Math.hypot(x - CO.x, z - CO.z) > CO.r + 6 && segD(x, z, RIVER) > 16 && segD(x, z, FALL) > 12;
  for (let i = 0, n = 0; i < 60000 && n < (low ? 1500 : 3800); i++) { const x = X0 + 10 + r() * (SX - 20), z = Z0 + 10 + r() * (SZ - 20), f = forest(x, z), h = heightAt(x, z); if (r() > (f - .42) * 2.4 || h > 150 || !free(x, z)) continue; tree(x, z, .8 + r() * .9, h > 40 || r() < .45); n++; }
  for (const w of WOODS) { const A0 = Math.atan2(w.from[1] - w.z, w.from[0] - w.x); w.ring = a => 36 + 6 * Math.sin(a * 3 + 1) + 3 * Math.sin(a * 5); w.loop = Array.from({ length: 48 }, (_, i) => { const a = A0 + i / 48 * Math.PI * 2, R = w.ring(a); return [w.x + Math.cos(a) * R, w.z + Math.sin(a) * R]; }); w.loop.push(w.loop[0]);
    const q = w.loop[0], mid = [(q[0] + w.from[0]) / 2 - (q[1] - w.from[1]) * .09, (q[1] + w.from[1]) / 2 + (q[0] - w.from[0]) * .09], dl = Math.hypot(q[0] - w.from[0], q[1] - w.from[1]) || 1, st = [w.from[0] + (q[0] - w.from[0]) / dl * 5, w.from[1] + (q[1] - w.from[1]) / dl * 5]; w.way = K.lay.samp([st, mid, q]); const o = w.loop[24]; w.spokes = [K.lay.samp([q, [w.x + (q[0] - w.x) * .6 + 2, w.z + (q[1] - w.z) * .6], [w.x + (q[0] - w.x) * .26, w.z + (q[1] - w.z) * .26]]), K.lay.samp([o, [w.x + (o[0] - w.x) * .6, w.z + (o[1] - w.z) * .6 - 2], [w.x + (o[0] - w.x) * .26, w.z + (o[1] - w.z) * .26]])];
    const paths = [w.loop, w.way, ...w.spokes], put0 = []; w.off = (x, z) => Math.min(...paths.map(p => segD(x, z, p)));
    for (let i = 0, n = 0, want = low ? 130 : PHONE ? 340 : 560; i < 9000 && n < want; i++) { const a = r() * 6.283, d = 11.5 + Math.sqrt(r()) * (w.R + 12 - 11.5), x = w.x + Math.cos(a) * d, z = w.z + Math.sin(a) * d; if (w.off(x, z) < 2.6 || byMetro(x, z, 9) || nearRoad(x, z, 7) || lakeK(x, z) < 1.06 || inTown(x, z, 16) || put0.some(p => Math.hypot(p[0] - x, p[1] - z) < 2.3)) continue; put0.push([x, z]); tree(x, z, .85 + r() * .85, r() < .72); n++; } }
  K.xmasLights = () => { if (!XL.length) return; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(XL, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(XC, 3)); const dot = cvT(64, 64, (c, w) => { const q = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.35, 'rgba(255,255,255,.85)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.clearRect(0, 0, w, w); c.fillStyle = q; c.fillRect(0, 0, w, w); });
    const p = new THREE.Points(g, new THREE.PointsMaterial({ size: 1.5, sizeAttenuation: true, map: dot, vertexColors: true, transparent: true, depthWrite: false, toneMapped: false, fog: false })); p.frustumCulled = false; p.renderOrder = 3; group.add(p); };
  for (let a = 0; a < 6.283; a += low ? .05 : .028) for (const rr of [CO.r + 14, CO.r + 34]) { const x = CO.x + Math.cos(a + rr) * (rr + r() * 12), z = CO.z + Math.sin(a + rr) * (rr + r() * 12); if (!nearRoad(x, z, 9)) tree(x, z, 1.7 + r() * .8, true); }   /* the belt that hides the clearing */
  for (const R of ROADS.slice(0, 2 + CX.length * 2)) for (let i = 8; i < R.length; i += 9) for (const s of [-1, 1]) { const a = R[i], b = R[i - 1], dx = a[0] - b[0], dz = a[1] - b[1], l = Math.hypot(dx, dz), x = a[0] - dz / l * 9 * s, z = a[1] + dx / l * 9 * s; if (lakeK(x, z) > 1.1 && !inTown(x, z, 10)) tree(x, z, 1.2, false); }   /* an avenue of trees along the roads into town */

  /* ---------------- places to fly to ---------------- */
  const Yat = (x, z, ry, fn) => at(x, z, ry, fn, Y(x, z));
  Yat(120, 770, .3, () => { put('box', 'plain', 12, 6, 18, 0, 3, 0, '#9a2a22'); put('box', 'plain', 9.4, .3, 19, -3.2, 7.6, 0, '#4a4a4e', 0, 0, .7); put('box', 'plain', 9.4, .3, 19, 3.2, 7.6, 0, '#4a4a4e', 0, 0, -.7); put('box', 'plain', 4, 4.4, .2, 0, 2.2, -9.06, '#f1ece0'); put('cyl', 'metal', 5, 13, 5, 11, 6.5, 4, '#c9ced6'); put('sph', 'metal', 5, 3, 5, 11, 13, 4, '#aab0b8');
    put('box', 'plain', 8, 3.4, 6, -14, 1.7, 6, '#f1ece0'); put('box', 'plain', 9, .3, 4.4, -14, 4.2, 4.6, '#7a3a2a', -.6); put('box', 'plain', 9, .3, 4.4, -14, 4.2, 7.4, '#7a3a2a', .6); for (let i = 0; i < 26; i++) { put('box', 'plain', .14, 1.1, .14, -24 + i * 2, .55, -22, '#e8e2d0'); put('box', 'plain', 2, .1, .08, -23 + i * 2, .8, -22, '#e8e2d0'); } for (let i = 0; i < 8; i++) put('cyl', 'plain', 1.5, 1.2, 1.5, 22 + (i % 4) * 2.2, .6 + Math.floor(i / 4) * 1.2, -8, '#d8b84a', Math.PI / 2); });
  Yat(-140, 620, 0, () => { put('cone', 'plain', 7, 14, 7, 0, 7, 0, '#f1ece0'); put('cone', 'plain', 5, 3, 5, 0, 15.2, 0, '#7a3a2a'); put('box', 'plain', 1.2, 2.2, .2, 0, 1.1, -3.3, '#5a3a22'); });
  Yat(500, 700, 0, () => { put('cyl', 'plain', 26, 1.6, 26, 0, .5, 0, '#8a8478'); put('cone', 'plain', 5, 18, 5, 0, 10, 0, '#f4f1e8'); put('cyl', 'plain', 3.4, 2.4, 3.4, 0, 8, 0, '#b3201c'); put('cyl', 'glass', 2.6, 2.2, 2.6, 0, 20, 0, '#fff6c8'); put('sph', 'glow', 1.4, 1.4, 1.4, 0, 20, 0, '#fff2b0'); put('cone', 'plain', 3.2, 1.6, 3.2, 0, 21.9, 0, '#b3201c'); }); halo(500, Y(500, 700) + 20, 700, '#fff2b0', 'l', 2.5);
  Yat(300, -440, 0, () => { for (const [x, z, c, ry] of [[-6, 0, '#e8552a', .3], [5, -4, '#2a7ad8', -.5], [2, 6, '#f2c230', 1.2], [-3, -8, '#3f9a5a', 2]]) at(x, z, ry, () => { put('box', 'plain', 2.6, .05, 3.4, -.9, 1.1, 0, c, 0, 0, 1.0); put('box', 'plain', 2.6, .05, 3.4, .9, 1.1, 0, c, 0, 0, -1.0); }); for (let i = 0; i < 6; i++) put('cyl', 'plain', .16, 1, .16, Math.cos(i) * .4, .2, Math.sin(i) * .4, '#4a3020', 1.2, i); put('sph', 'glow', .8, 1, .8, 0, .6, 0, '#ff9a2a'); for (let i = 0; i < 5; i++) put('cyl', 'plain', .7, .5, .7, Math.cos(i * 1.25) * 2.4, .25, Math.sin(i * 1.25) * 2.4, '#6a4a30'); }); halo(300, Y(300, -440) + 1, -440, '#ff8a2a', 'l', 1.6);
  Yat(-150, -260, 0, () => { put('cyl', 'plain', 9, 1, 9, 0, .5, 0, '#e8e2d0'); for (let i = 0; i < 8; i++) put('cyl', 'plain', .3, 4, .3, Math.cos(i * .785) * 4, 3, Math.sin(i * .785) * 4, '#f4f1e8'); put('cone', 'plain', 10.5, 3, 10.5, 0, 6.5, 0, '#2f6a5a'); put('sph', 'metal', .6, .6, .6, 0, 8.2, 0, '#c9a227');
    at(22, 6, 0, () => { put('box', 'metal', .16, 3, .16, -2, 1.5, 0, '#d8442a'); put('box', 'metal', .16, 3, .16, 2, 1.5, 0, '#d8442a'); put('box', 'metal', 4.2, .16, .16, 0, 3, 0, '#d8442a'); for (const x of [-1, 1]) { put('box', 'metal', .04, 2, .04, x, 2, 0, '#888'); put('box', 'plain', .6, .06, .3, x, 1, 0, '#2a7ad8'); } put('box', 'plain', 1.2, .1, 5, 7, 1.6, 0, '#f2c230', .5); put('box', 'metal', .16, 3.2, .16, 7, 1.6, 2, '#2a7ad8'); put('cyl', 'plain', 5, .3, 5, -9, .5, 2, '#e84a8a'); put('cyl', 'metal', .3, 1.2, .3, -9, .6, 2, '#888'); });
    for (let i = 0; i < 7; i++) at(-18 + i * 5, -14 - (i % 2) * 4, i, () => { put('box', 'plain', 2.4, .1, 1, 0, .8, 0, '#8a6a44'); put('box', 'plain', 2.4, .08, .4, 0, .45, -.8, '#8a6a44'); put('box', 'plain', 2.4, .08, .4, 0, .45, .8, '#8a6a44'); put('box', 'plain', 1.6, .02, 1.6, 4, .03, 1, pk(['#d8442a', '#2a7ad8', '#f4f1e8'])); }); });
  for (const [x, z, c] of [[-520, 250, '#e8442a'], [640, -160, '#f2c230'], [200, 980, '#7a5cff'], [-240, -1000, '#2aa87a'], [1050, -160, '#ff7ad8']]) { const y = Y(x, z) + 60 + r() * 60; put('sph', 'plain', 16, 19, 16, x, y, z, c); put('cone', 'plain', 9, 9, 9, x, y - 12, z, c, Math.PI); put('box', 'plain', 2, 1.6, 2, x, y - 19, z, '#8a6a44'); }   /* hot-air balloons */
  for (const [lx, lz, rx] of LAKES.slice(0, 5)) { const x = lx + rx * .96, z = lz; at(x, z, Math.PI / 2, () => { put('box', 'plain', 2.4, .2, 16, 0, .5, -6, '#8a6a44'); for (let i = 0; i < 5; i++) for (const s of [-1.1, 1.1]) put('cyl', 'plain', .26, 1.6, .26, s, 0, -i * 3.5, '#5a4430'); if (!snow) for (const [bx, bz, c] of [[3, -10, '#d8442a'], [-3.4, -13, '#2a7ad8']]) { put('box', 'plain', 1.4, .5, 3.6, bx, .25, bz, c); put('box', 'plain', 1.2, .08, .3, bx, .45, bz, '#e8e2d0'); } }, RY); }   /* docks and rowing boats */
  /* welcome at each town limit */
  { const t = cvT(512, 256, (g, w, h) => { g.fillStyle = '#0f6b3c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `600 40px ${SANS}`; g.fillText('Bienvenue au', w / 2, 76); g.font = `800 64px ${SANS}`; g.fillText('CENTRE-VILLE', w / 2, 150); g.font = `500 26px ${SANS}`; g.fillText('roulez doucement · souriez', w / 2, 214); }), m = new THREE.MeshBasicMaterial({ map: t, side: THREE.FrontSide }); if (K.dayLift) K.dayLift(m);
    const sign = (x, z, ry) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(5, 2.5), m); p.position.set(x, Y(x, z) + 3.4, z); p.rotation.y = ry; group.add(p); { const bk = new THREE.Mesh(p.geometry, new THREE.MeshStandardMaterial({ color: '#0f6b3c', roughness: .8 })); bk.rotation.y = Math.PI; bk.position.z = -.01; p.add(bk); } at(x, z, ry, () => { for (const s of [-2, 2]) put('cyl', 'metal', .16, 4.6, .16, s, 2.3, .06, '#8d9399'); }, Y(x, z)); };
    sign(IN.x1 + 60, -7, Math.PI / 2 * -1 + Math.PI); sign(IN.x0 - 60, 7, -Math.PI / 2 + Math.PI); for (const x of [CX[0], CX[CX.length - 1]]) { sign(x + 7, IN.z0 - 70, Math.PI); sign(x - 7, IN.z1 + 70, 0); } }

  /* ---------------- animals, at their ease ---------------- */
  const beast = (kind, x, z, ry, s = 1, graze = r() < .5) => { if (!free(x, z, 2) && kind !== 'swan') return; const B = { deer: ['#9a6a3c', 1.0, .46, .34, .62], moose: ['#4a3626', 1.7, .8, .56, 1.1], horse: ['#6a4428', 1.5, .62, .44, .9], cow: ['#f1ece0', 1.5, .74, .6, .6], sheep: ['#f4f1e8', .8, .5, .5, .34], fox: ['#d8642a', .6, .22, .18, .22], rabbit: ['#b9a58c', .26, .16, .14, .08] }[kind];
    if (kind === 'swan') return at(x, z, ry, () => { put('lump', 'plain', .5, .3, .8, 0, .12, 0, '#fff'); put('cyl', 'plain', .08, .5, .08, 0, .42, -.3, '#fff', .3); put('lump', 'plain', .14, .12, .2, 0, .66, -.42, snow ? '#3a6a3a' : '#fff'); }, RY + .08);
    Yat(x, z, ry, () => { const [c, L, H, Wd, leg] = B, y = leg * s + H * s / 2; put(kind === 'sheep' ? 'lump' : 'pill', 'plain', Wd * s * (kind === 'sheep' ? 1.5 : 1), H * s * (kind === 'sheep' ? 1.4 : 1), L * s * (kind === 'sheep' ? 1.3 : 1), 0, y, 0, c);
      for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put('pill', 'plain', .09 * s * L, leg * s, .09 * s * L, dx * Wd * s * .36, leg * s / 2, dz * L * s * .4, kind === 'cow' ? '#f1ece0' : kind === 'sheep' ? '#2a2420' : c);
      const hy = graze ? y - H * s * .3 : y + H * s * .9, hz = -L * s * (graze ? .78 : .62); put('pill', 'plain', .14 * s * L, H * s * (graze ? .9 : 1.1), .14 * s * L, 0, (y + hy) / 2, -L * s * .5, c, graze ? 1.0 : .35); put('pill', 'plain', .2 * s * L, .2 * s * L, .34 * s * L, 0, hy, hz, kind === 'sheep' ? '#2a2420' : c);
      if (kind === 'cow') { put('pill', 'plain', Wd * s * 1.02, H * s * .6, L * s * .4, 0, y + .06, .1, '#1c1a18'); } if (kind === 'deer') { put('pill', 'plain', .12, .14, .06, 0, y + .1, L * s * .52, '#fff'); if (s > .95) for (const sx of [-1, 1]) { put('pill', 'plain', .04, .5, .04, sx * .12, hy + .32, hz + .1, '#e8dcc0', 0, 0, sx * -.5); put('pill', 'plain', .04, .3, .04, sx * .26, hy + .5, hz + .1, '#e8dcc0', .4, 0, sx * .3); } }
      if (kind === 'moose') for (const sx of [-1, 1]) put('pill', 'plain', .8, .08, .5, sx * .6, hy + .4, hz + .2, '#c9b890', 0, 0, sx * .3); if (kind === 'fox' || kind === 'horse') put('pill', 'plain', .1 * s * L, .1 * s * L, .5 * s * L, 0, y, L * s * .7, kind === 'fox' ? '#f4f1e8' : '#2a1c12', -.5);
      if (kind === 'rabbit') for (const sx of [-1, 1]) put('pill', 'plain', .03, .16, .05, sx * .04, hy + .14, hz + .04, c); }); };
  for (let i = 0; i < (low ? 26 : 60); i++) { const x = X0 + 80 + r() * (SX - 160), z = Z0 + 80 + r() * (SZ - 160); if (forest(x, z) > .6 || heightAt(x, z) > 90 || !free(x, z, 10)) continue; const kind = pk(['deer', 'deer', 'deer', 'deer', 'moose', 'rabbit', 'rabbit', 'fox', 'deer']), n = kind === 'deer' ? 4 + Math.floor(r() * 6) : kind === 'rabbit' ? 5 : 1 + Math.floor(r() * 2);
    for (let k = 0; k < n; k++) beast(kind, x + (r() - .5) * 26, z + (r() - .5) * 26, r() * 6.3, kind === 'deer' && k > n * .6 ? .6 : .85 + r() * .3); }
  for (let i = 0; i < 16; i++) beast(i < 9 ? 'cow' : 'sheep', 60 + r() * 90, 800 + r() * 60 - (i < 9 ? 0 : 110), r() * 6.3);
  if (!snow) LAKES.forEach(([x, z, rx, rz], i) => { for (let k = 0; k < 5; k++) { const a = r() * 6.3, d = .3 + r() * .5; beast('swan', x + Math.cos(a) * rx * d, z + Math.sin(a) * rz * d, r() * 6.3); } });
  /* people on the kite hill, and by the pond when it is frozen */
  const KH = [-420, 120], person = (x, z, ry, c) => Yat(x, z, ry, () => { put('pill', 'plain', .34, .7, .22, 0, 1.15, 0, c); put('pill', 'plain', .14, .8, .16, -.1, .4, 0, '#2a2f3a'); put('pill', 'plain', .14, .8, .16, .1, .4, 0, '#2a2f3a'); put('sph', 'plain', .26, .28, .26, 0, 1.68, 0, '#e8b890'); put('pill', 'plain', .1, .6, .1, .24, 1.5, -.16, c, -1.0); });
  const KITES = []; for (let i = 0; i < 6; i++) { const x = KH[0] + (r() - .5) * 60, z = KH[1] + (r() - .5) * 60; person(x, z, Math.atan2(-1, -.3), pk(['#d8442a', '#2a7ad8', '#f2c230', '#7a5cff', '#2aa87a'])); if (i % 2) person(x + 1, z + .6, 2, '#ff7ad8'); KITES.push([x, Y(x, z) + 1.7, z, pk(['#ff3b30', '#ffd23a', '#3aa0ff', '#ff7ad8', '#34d058']), r() * 6]); }

  /* ---------------- what moves: herds on the run, birds, kites, the windmill, small drones ---------------- */
  const DN = 520, dyn = new THREE.InstancedMesh(GEOS.pill, soften([new THREE.MeshStandardMaterial({ roughness: .8 })])[0], DN); dyn.frustumCulled = false; group.add(dyn); dyn.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const F = new THREE.Matrix4(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(), col = new THREE.Color(); let di = 0, first = true;
  const frame = (x, y, z, ry, rx = 0, rz = 0) => F.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), S.set(1, 1, 1));
  const B = (sx, sy, sz, x, y, z, c, rx = 0, ry = 0, rz = 0) => { if (di >= DN) return; M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S.set(sx, sy, sz)).premultiply(F); dyn.setMatrixAt(di, M); if (first) dyn.setColorAt(di, col.set(c)); di++; };
  const runner = (x, z, ry, t, c, s, antler) => { const y = Y(x, z), g = Math.sin(t), hop = Math.abs(Math.sin(t)) * .35 * s; frame(x, y + hop, z, ry, -g * .12); B(.36 * s, .5 * s, 1.1 * s, 0, 1.0 * s, 0, c); for (const [dx, dz, ph] of [[-1, -1, 0], [1, -1, .5], [-1, 1, 3.1], [1, 1, 3.6]]) B(.09 * s, .7 * s, .09 * s, dx * .13 * s, .4 * s, dz * .42 * s + Math.sin(t + ph) * .25 * s, c, Math.sin(t + ph) * .8); B(.14 * s, .6 * s, .14 * s, 0, 1.45 * s, -.55 * s, c, .5); B(.2 * s, .2 * s, .36 * s, 0, 1.75 * s, -.78 * s, c); if (antler) B(.5 * s, .3 * s, .05, 0, 2 * s, -.7 * s, '#e8dcc0'); };
  const flocks = [0, 1, 2, 3].map(i => ({ x: [-600, 500, 100, -200][i], z: [-200, -500, 600, 900][i], rad: 90 + i * 30, h: 50 + i * 14, sp: .12 + i * .03 }));
  const NPC = [[-650, 300, 140, 46, .25], [600, 380, 190, 70, -.18], [350, -620, 120, 38, .3], [-300, -700, 170, 58, -.22]];   /* small drones over the park: circles that never reach the town */
  ticks.push((t, dt) => { di = 0;
    for (let i = 0; i < 9; i++) { const a = t * .16 + i * .5, R = 150 + (i % 3) * 14, cxx = -250, czz = 250; runner(cxx + Math.cos(a) * R, czz + Math.sin(a) * R * .7, Math.atan2(Math.sin(a), -Math.cos(a) * .7), t * 7 + i, '#9a6a3c', i % 3 ? 1 : .7, i % 3 === 1); }   /* deer bounding across the west meadow */
    for (let i = 0; i < 6; i++) { const a = -t * .3 + i * 1.05, R = 34; runner(210 + Math.cos(a) * R, 840 + Math.sin(a) * R, Math.atan2(-Math.sin(a), Math.cos(a)), t * 9 + i, pk2[i % 3], 1.45, false); }   /* horses in the paddock */
    for (let i = 0; i < 8; i++) { const x0 = -150 + 30 * Math.sin(i * 2.4), z0 = -330 + 24 * Math.cos(i * 1.7), ph = (t * 1.3 + i * .7) % 3, hop = ph < 1 ? Math.sin(ph * Math.PI) : 0, x = x0 + Math.floor((t * 1.3 + i * .7) / 3) % 5 * 1.2 + (ph < 1 ? ph * 1.2 : 1.2), y = Y(x, z0); frame(x, y + hop * .3, z0, -Math.PI / 2); B(.16, .18, .3, 0, .14, 0, '#b9a58c'); B(.12, .12, .14, 0, .26, -.18, '#b9a58c'); B(.03, .18, .05, .04, .4, -.16, '#b9a58c'); B(.03, .18, .05, -.04, .4, -.16, '#b9a58c'); }   /* rabbits hopping by the bandstand */
    for (const f of flocks) for (let i = 0; i < (low ? 7 : 11); i++) { const a = t * f.sp + i * .21 + Math.sin(i * 7) * .2, R = f.rad + Math.sin(i * 3.3 + t * .3) * 22, x = f.x + Math.cos(a) * R, z = f.z + Math.sin(a) * R, y = RY + f.h + Math.sin(i * 1.9 + t * .5) * 9 + heightAt(f.x, f.z), fl = Math.sin(t * 9 + i) * .7; frame(x, y, z, -a + Math.PI, 0, .3); B(.12, .1, .44, 0, 0, 0, '#2a2a2e'); B(.5, .03, .2, -.28, 0, 0, '#3a3a40', 0, 0, fl); B(.5, .03, .2, .28, 0, 0, '#3a3a40', 0, 0, -fl); }
    for (let i = 0; i < 9; i++) { const k = Math.ceil(i / 2), sd = i % 2 ? 1 : -1, x0 = ((t * 9 + 600) % 2600) + X0 - 100, x = x0 - k * 3, z = -340 + sd * k * 2.6 + Math.sin(t * .1) * 80, fl = Math.sin(t * 5 + i) * .5; frame(x, RY + 95, z, -Math.PI / 2); B(.2, .16, .8, 0, 0, 0, '#8a7a66'); B(.1, .1, .4, 0, .05, -.55, '#1c1a18'); B(.9, .04, .3, -.5, 0, 0, '#6a5c4c', 0, 0, fl); B(.9, .04, .3, .5, 0, 0, '#6a5c4c', 0, 0, -fl); }   /* geese in a V */
    for (const [x, y, z, c, ph] of KITES) { const kx = x + 14 + Math.sin(t * .7 + ph) * 5, ky = y + 16 + Math.sin(t * 1.1 + ph) * 3, kz = z + 5 + Math.cos(t * .5 + ph) * 6, dx = kx - x, dy = ky - y, dz = kz - z, L = Math.hypot(dx, dy, dz); frame((x + kx) / 2, (y + ky) / 2, (z + kz) / 2, Math.atan2(dx, dz), -Math.asin(dy / L)); B(.02, .02, L, 0, 0, 0, '#f4f1e8'); frame(kx, ky, kz, Math.atan2(dx, dz), -.6, Math.sin(t * 2 + ph) * .3); B(1.1, 1.1, .03, 0, 0, 0, c, 0, 0, .785); for (let k = 1; k < 4; k++) B(.14, .3, .02, Math.sin(t * 4 + k + ph) * .16, -.7 - k * .42, 0, k % 2 ? '#fff' : c); }
    { frame(-140, Y(-140, 620) + 11, 620 - 3.9, 0, 0, t * .7); for (let i = 0; i < 4; i++) B(1.1, 8, .08, Math.sin(i * 1.5708) * 4, Math.cos(i * 1.5708) * 4, 0, '#f4f1e8', 0, 0, -i * 1.5708); }   /* the windmill's sails */
    for (const [cxx, czz, R, h, sp] of NPC) { const a = t * sp, x = cxx + Math.cos(a) * R, z = czz + Math.sin(a * 1.0) * R * .8, y = Math.max(Y(x, z) + 14, RY + h + Math.sin(t * .4 + R) * 8); frame(x, y, z, -a + (sp > 0 ? Math.PI : 0), -.14); B(.5, .16, .7, 0, 0, 0, '#f1f1f4'); B(.2, .1, .2, 0, -.1, -.3, '#1c1c20'); for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { B(.06, .04, .6, dx * .3, .04, dz * .3, '#2a2c30', 0, dx * dz * .785); B(.56, .01, .56, dx * .52, .1, dz * .52, '#9aa3a8', 0, t * 30); } B(.08, .08, .08, 0, -.02, .36, Math.sin(t * 6) > 0 ? '#ff2a1c' : '#3a0a08'); }
    for (let i = di; i < DN && first; i++) { dyn.setMatrixAt(i, M.makeScale(0, 0, 0)); dyn.setColorAt(i, col.set('#000')); }
    dyn.count = di; dyn.instanceMatrix.needsUpdate = true; if (first) { dyn.instanceColor.needsUpdate = true; first = false; } });
  const pk2 = ['#6a4428', '#2a1c12', '#c9a878'];

  /* ---------------- the horizon, the long view ---------------- */
  if (dayBits.ring) dayBits.ring.visible = false; if (dayBits.sky) dayBits.sky.scale.setScalar(5.2); for (const s of dayBits.stars || []) s.scale.setScalar(5.2);
  const mtT = cvT(2048, 256, (g, w, h) => { g.clearRect(0, 0, w, h); for (let L = 0; L < 3; L++) { g.beginPath(); g.moveTo(0, h); let y = h * (.45 + L * .16); for (let x = 0; x <= w; x += 8) { y += (r() - .5) * 16; y = Math.max(h * (.12 + L * .18), Math.min(h * (.7 + L * .08), y)); g.lineTo(x, x > w - 60 ? h * (.45 + L * .16) : y); } g.lineTo(w, h); g.closePath(); const v = 118 + L * 26; g.fillStyle = snow ? `rgb(${v + 70},${v + 78},${v + 90})` : `rgb(${v - 30},${v - 4},${v + 10})`; g.fill(); } });
  mtT.wrapS = THREE.RepeatWrapping; mtT.repeat.set(2, 1); const mtM = new THREE.MeshBasicMaterial({ map: mtT, transparent: true, side: THREE.BackSide, fog: false, depthWrite: false }), mt = new THREE.Mesh(new THREE.CylinderGeometry(4200, 4200, 620, 64, 1, true), mtM); mt.position.y = 250; mt.renderOrder = -8; mt.frustumCulled = false; group.add(mt);
  ticks.push(() => { mtM.color.setScalar(K.isDay && K.isDay() ? 1 : .16); });
  view.far = 6500;   /* the sky and the mountains must stay inside the view from the far corner of the country */ view.fogDay = [600, 4600]; view.fogNight = [300, 3000];
  floorAlso.push({ x0: X0, x1: X1, z0: Z0, z1: IN.z0 - 2 }, { x0: X0, x1: X1, z0: IN.z1 + 2, z1: Z1 }, { x0: X0, x1: IN.x0 - 2, z0: IN.z0, z1: IN.z1 }, { x0: IN.x1 + 2, x1: X1, z0: IN.z0, z1: IN.z1 });
  /* on foot out here you stand on the land, whatever its height */
  const hp = new THREE.Vector3(); ticks.push((t, dt) => { if ((K.flightOn && K.flightOn()) || K.seated) return; const rig = camera.parent; camera.getWorldPosition(hp); const y = inTown(hp.x, hp.z) ? (K.roofAt ? K.roofAt(hp.x, hp.z, Math.min(dt || .016, .1)) : 0) : heightAt(hp.x, hp.z);   /* in town: the street, or the roof a drone set you on */ if (Math.abs(rig.position.y - y) > .001 && (y > 0 || rig.position.y > 0)) rig.position.y = y; });
  /* ---- the lookout: a painted landing pad on the highest summit, and a little timber house with a great window ---- */
  { const sx = SUM.x, sz = SUM.z, sy = Y(sx, sz), W1 = '#8a5a34', W2 = '#6a4424', RF = snow ? '#eef2f8' : '#7a2a22';
    at(sx - 12, sz + 4, 0, () => { put('cyl', 'plain', 13, .14, 13, 0, .08, 0, '#3a3d44'); put('cyl', 'glow', 11.4, .02, 11.4, 0, .16, 0, '#f2c81f'); put('cyl', 'plain', 10.6, .03, 10.6, 0, .17, 0, '#3a3d44'); put('box', 'glow', .9, .03, 5, -1.6, .2, 0, '#fff'); put('box', 'glow', .9, .03, 5, 1.6, .2, 0, '#fff'); put('box', 'glow', 3.2, .03, .9, 0, .2, 0, '#fff');
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; put('cyl', 'glow', .3, .14, .3, Math.cos(a) * 6.3, .2, Math.sin(a) * 6.3, '#4aa8ff'); } }, sy);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; halo(sx - 12 + Math.cos(a) * 6.3, sy + .4, sz + 4 + Math.sin(a) * 6.3, '#3a98ff', 'm', .5); }
    at(sx + 9, sz - 2, -Math.PI / 2, () => {   /* its open side faces the pad; the great window looks out the other way, over the whole country */
      put('box', 'plain', 9, .3, 7.4, 0, .15, 0, W2); for (const [x, z, w, d] of [[-4.4, 0, .22, 7.2], [4.4, 0, .22, 7.2]]) put('box', 'plain', w, 3, d, x, 1.8, z, W1);
      put('box', 'plain', 9, .9, .22, 0, .75, -3.6, W1); put('box', 'plain', 9, .5, .22, 0, 3.05, -3.6, W1); for (const x of [-4.4, -1.5, 1.5, 4.4]) put('box', 'plain', .22, 3, .22, x, 1.8, -3.6, W2); put('box', 'glass', 8.6, 1.7, .05, 0, 2.05, -3.6, '#cfe6f4');
      for (const x of [-3.2, 3.2]) put('box', 'plain', 2.6, 3, .22, x, 1.8, 3.6, W1); put('box', 'plain', 9, .5, .22, 0, 3.05, 3.6, W1);
      for (const s of [-1, 1]) put('box', 'plain', 9.8, .2, 4.6, 0, 4.2, s * 1.95, RF, s * .52); put('box', 'plain', 9.8, .24, .3, 0, 5.32, 0, W2);
      for (const s of [-1, 1]) for (let k = 0; k < 6; k++) put('box', 'plain', .2, .3 + k * .32, .7, s * 4.4, 3.45 + k * .16, -3.2 + k * .58 + .0, W1), put('box', 'plain', .2, .3 + k * .32, .7, s * 4.4, 3.45 + k * .16, 3.2 - k * .58, W1);
      put('box', 'plain', 3.4, .12, .7, 0, .5, -2.9, W2); put('box', 'plain', 3.4, .5, .12, 0, .3, -2.9, W2); for (const bx of [-1.1, 0, 1.1]) K.seat(bx, -2.9, .28, 1);                                       /* the bench under the window */
      put('cyl', 'metal', .16, 1.1, .16, 3.2, 1.1, -2.4, '#c9a227', 1.2); put('cyl', 'metal', .06, 1.3, .06, 3.2, .65, -2.2, '#3a3d44');           /* a brass telescope */
      put('cyl', 'metal', .7, .9, .7, -3.3, .75, 2.2, '#1c1c1e'); put('cyl', 'metal', .2, 3.6, .2, -3.3, 3, 2.2, '#1c1c1e'); put('box', 'glow', .34, .26, .04, -3.3, .7, 1.84, '#ff7a2a');   /* the stove */
      put('box', 'plain', 2.2, .1, 1.2, -1.2, .8, 1.2, W1); for (const [x, z] of [[-2.1, .7], [-.3, .7], [-2.1, 1.7], [-.3, 1.7]]) put('box', 'plain', .1, .5, .1, x, .55, z, W2);
      put('cyl', 'metal', .08, 6, .08, 5.4, 3, 3.9, '#b9bcc0'); put('box', 'plain', 1.4, .8, .04, 6.15, 5.5, 3.9, '#2a6ad8'); put('box', 'plain', 9.4, .1, 2.4, 0, .2, 4.9, W2); for (const x of [-4.6, 4.6]) put('box', 'plain', .12, 1, 2.4, x, .7, 4.9, W2);
    }, sy);
    halo(sx + 9 - 1.8, sy + .9, sz - 2 - 3.3, '#ff8a2a', 'l', .7);
    const t = cvT(512, 160, (g, w, h) => { g.fillStyle = '#3a2412'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e8c88a'; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = '#ffe9c0'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 58px Georgia, serif'; g.fillText('Le Belvédère', w / 2, 60); g.font = '600 30px Georgia, serif'; g.fillText('le plus haut sommet · entre voir la vue', w / 2, 118, w - 40); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1), new THREE.MeshBasicMaterial({ map: t })); m.position.set(sx + 9 - 3.75, sy + 4.1, sz - 2); m.rotation.y = -Math.PI / 2; group.add(m); }
  K.xmasLights();
  return { heightAt, reset() { camera.parent.position.y = 0; } };
}
