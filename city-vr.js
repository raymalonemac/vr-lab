/* ---------------------------------------------------------------------------
   DOWNTOWN — a city street at night, under a clear sky.

   Three blocks of an avenue running east–west, two cross streets with their
   lights, and the town going on beyond in every direction. Shop fronts line
   both sidewalks: a pub, a recording studio, an arcade, a dance school, a
   gym, a cinema, a school, and more doors kept for later or up for rent.
   Cars, cabs, trucks and bikes go by, people walk the sidewalks.

   Built to be cheap: every upper wall in town is one of six drawn tiles,
   batched into one mesh per tile; street furniture is four shapes drawn as
   instances; walls and shop fronts are painted already lit (it is night, they
   make their own light), so only the road, the furniture, the cars and the
   people need real lighting, from one sky light and the moon.

   Names and signs are invented: no real brands.
   --------------------------------------------------------------------------- */
import { shopFronts } from './city-shops.js';
import { streetThings } from './city-props.js';
import { traffic } from './city-traffic.js';
import { people } from './city-people.js';
import { xmas } from './city-xmas.js';
import { cityNoise } from './city-sound.js';

export const CITY = { RW: 6.4, HALF: 11, LEN: 88, FAR: 250, RY: -0.14, GF: 4.8, FL: 3.4, BAY: 2.6, CX: [-32, 32], CH: 5, DEPTH: 16 };
const FONT = '"Avenir Next", "Helvetica Neue", Arial, sans-serif';

/* the shops, west to east, on each side of each block: [id, width m, floors above the shop, wall tile] */
const BLOCKS = [-88, -23.5, 40.5];
const LOTS = {
  N: [[['gym', 13, 5, 4], ['rent1', 10, 4, 0], ['laundry', 10.5, 6, 1], ['cinema', 14, 2, 5]],
      [['diner', 10, 3, 0], ['school', 16, 3, 0], ['arcade', 11, 5, 4], ['gallery', 10, 7, 1]],
      [['hotel', 13, 14, 2], ['rent2', 10, 5, 0], ['books', 11.5, 4, 1], ['bank', 13, 10, 2]]],
  S: [[['dance', 13, 4, 5], ['pizza', 10, 6, 0], ['soon', 11, 5, 1], ['barber', 13.5, 4, 0]],
      [['studio', 12, 6, 4], ['pub', 12, 4, 0], ['clothes', 11, 8, 2], ['coffee', 12, 5, 1]],
      [['records', 12, 4, 0], ['pharmacy', 12.5, 9, 3], ['later', 10, 5, 1], ['flowers', 13, 6, 5]]],
};
/* where you arrive: on the south sidewalk, straight across from the door of La Magie de Pluuume (the 'school' lot), a crosswalk between the two */
const HOME_X = (() => { for (let b = 0; b < 3; b++) { let x = BLOCKS[b]; for (const [id, w] of LOTS.N[b]) { if (id === 'school') return x + w / 2; x += w; } } return -5.5; })();

export function mount({ THREE, scene, camera, renderer, low = false, click = () => {}, leave = () => {}, go = () => {}, can = () => false, locked = () => false, unlock = async () => false, heads = () => [] }) {
  const { RW, HALF, LEN, FAR, RY, GF, FL, BAY, CX, CH, DEPTH } = CITY;
  const group = new THREE.Group(); group.visible = false; scene.add(group);
  const keys = [], ticks = [];
  const dayBits = { night: [], tint: [] };   /* what only shows at night, and what is painted dark and must be brightened by day: [material, how much] */
  const rnd = (() => { let s = 20261217; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const pick = a => a[Math.floor(rnd() * a.length)];
  const aniso = Math.min(low ? 2 : 8, renderer ? renderer.capabilities.getMaxAnisotropy() : 4);
  const tex = (w, h, draw, rx = 0, ry = 0) => {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso;
    if (rx) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry || rx); }
    return t;
  };
  const plane = (w, h, mat, x, y, z, ry = 0, rx = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); group.add(m); return m; };

  /* ---------------- the sky: clear, deep, full of stars, a moon over the cinema ---------------- */
  {
    const W = low ? 1024 : 2048, H = W / 2;
    const skyT = tex(W, H, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h / 2);
      gr.addColorStop(0, '#02040b'); gr.addColorStop(.5, '#070d1f'); gr.addColorStop(.82, '#131c38'); gr.addColorStop(.94, '#2a2a48'); gr.addColorStop(1, '#4a3644');
      g.fillStyle = gr; g.fillRect(0, 0, w, h / 2); g.fillStyle = '#0a0b12'; g.fillRect(0, h / 2, w, h / 2);
      /* a faint band of the Milky Way */
      g.save(); g.translate(w * .5, h * .2); g.rotate(-.18); const mw = g.createLinearGradient(0, -h * .09, 0, h * .09);
      mw.addColorStop(0, 'rgba(120,140,200,0)'); mw.addColorStop(.5, 'rgba(120,140,200,.07)'); mw.addColorStop(1, 'rgba(120,140,200,0)'); g.fillStyle = mw; g.fillRect(-w, -h * .09, w * 2, h * .18); g.restore();
      g.globalAlpha = 1;
      /* the moon, a little north-east, high enough to clear the roofs */
      const el = 44 * Math.PI / 180, mx = w * .685, my = h / 2 * (1 - el / (Math.PI / 2)), r = 13 * w / 2048, st = 1 / Math.cos(el);
      const halo = g.createRadialGradient(mx, my, 0, mx, my, r * 9); halo.addColorStop(0, 'rgba(190,205,255,.42)'); halo.addColorStop(.25, 'rgba(150,170,240,.14)'); halo.addColorStop(1, 'rgba(120,140,220,0)');
      g.fillStyle = halo; g.fillRect(mx - r * 12, my - r * 9, r * 24, r * 18);
      g.save(); g.translate(mx, my); g.scale(st, 1); g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = '#f4f1e4'; g.fill(); g.clip();
      g.fillStyle = 'rgba(150,150,160,.35)'; for (const [x, y, q] of [[-.3, -.25, .36], [.25, -.4, .22], [.1, .3, .3], [-.45, .3, .18], [.5, .1, .16]]) { g.beginPath(); g.arc(x * r, y * r, q * r, 0, 7); g.fill(); }
      g.restore();
    });
    const sky = new THREE.Mesh(new THREE.SphereGeometry(800, 48, 24), new THREE.MeshBasicMaterial({ map: skyT, side: THREE.BackSide, fog: false, depthWrite: false }));
    sky.renderOrder = -10; sky.frustumCulled = false; group.add(sky); dayBits.sky = sky; dayBits.skyT = skyT;
    /* the stars are points of light, sharp at any distance: many faint, a few bright */
    for (const [n, size] of [[low ? 1300 : 2400, 1.5], [170, 2.7]]) { const p = [], c = [];
      for (let i = 0; i < n; i++) { const el = Math.asin(.05 + rnd() * .95), az = rnd() * Math.PI * 2, b = (size > 2 ? .7 + rnd() * .3 : .2 + Math.pow(rnd(), 2) * .7) * Math.min(1, el / .3), k = rnd();
        p.push(Math.cos(el) * Math.cos(az) * 780, Math.sin(el) * 780, Math.cos(el) * Math.sin(az) * 780); c.push(b * (k < .15 ? 1 : k < .3 ? .75 : .95), b * (k < .15 ? .85 : .9), b * (k < .15 ? .68 : 1)); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
      const st = new THREE.Points(geo, new THREE.PointsMaterial({ size, sizeAttenuation: false, vertexColors: true, fog: false, depthWrite: false, transparent: true, toneMapped: false })); st.renderOrder = -9.5; st.frustumCulled = false; group.add(st); dayBits.night.push(st); }
    /* the rest of the town, far off: towers against the sky, their windows lit */
    const lineT = tex(low ? 1024 : 2048, 512, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      for (let pass = 0; pass < 2; pass++) for (let i = 0; i < 44; i++) {
        const bw = 22 + rnd() * 60, bh = (pass ? 60 + rnd() * 210 : 120 + rnd() * 330) * (rnd() < .12 ? 1.25 : 1), x = rnd() * w, top = h - bh;
        const sh = pass ? 16 + rnd() * 10 : 9 + rnd() * 8; g.fillStyle = `rgb(${sh},${sh + 3},${sh + 12})`; g.fillRect(x, top, bw, bh); if (x + bw > w) g.fillRect(x - w, top, bw, bh);
        if (rnd() < .3) { g.fillRect(x + bw * .3, top - 14, bw * .4, 14); if (rnd() < .5) { g.fillRect(x + bw / 2 - 1, top - 44, 2, 30); g.fillStyle = '#ff3528'; g.fillRect(x + bw / 2 - 2, top - 47, 4, 4); } }
        const lit = .12 + rnd() * .3, warm = rnd() < .5;
        for (let yy = top + 5; yy < h - 4; yy += 7) for (let xx = x + 3; xx < x + bw - 4; xx += 5) if (rnd() < lit) {
          g.fillStyle = warm ? `rgba(255,${200 + rnd() * 40},${130 + rnd() * 60},${.5 + rnd() * .5})` : `rgba(${190 + rnd() * 40},${220 + rnd() * 30},255,${.5 + rnd() * .5})`; g.fillRect(xx % w, yy, 3, 4); }
      }
      const hz = g.createLinearGradient(0, h * .55, 0, h); hz.addColorStop(0, 'rgba(70,50,70,0)'); hz.addColorStop(1, 'rgba(90,62,70,.55)'); g.globalCompositeOperation = 'source-atop'; g.fillStyle = hz; g.fillRect(0, 0, w, h);
    });
    lineT.wrapS = THREE.RepeatWrapping; lineT.repeat.set(3, 1);
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(520, 520, 190, 64, 1, true), new THREE.MeshBasicMaterial({ map: lineT, side: THREE.BackSide, transparent: true, fog: false, depthWrite: false }));
    ring.position.y = 80; ring.renderOrder = -9; ring.frustumCulled = false; group.add(ring); dayBits.ring = ring;
  }

  /* ---------------- light: the sky's own glow and the moon; the lamps are painted pools ---------------- */
  const hemi = new THREE.HemisphereLight(0x9fb2e6, 0x6a4f38, low ? 1.25 : 1.1); group.add(hemi);
  const moon = new THREE.DirectionalLight(0xb9cdff, .55); moon.position.set(40, 90, -70); group.add(moon);   /* the moon by night, the sun by day */

  /* ---------------- four shapes, drawn as instances ---------------- */
  const ENV = (() => { const t = tex(512, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#060a18'); gr.addColorStop(.48, '#1a2038'); gr.addColorStop(.52, '#3a2c30'); gr.addColorStop(1, '#0c0c10'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { const x = rnd() * w, y = h * (.42 + rnd() * .2), r = 3 + rnd() * 9, c = pick(['255,190,110', '255,236,200', '120,200,255', '255,90,120', '255,150,60']);
      const rg = g.createRadialGradient(x, y, 0, x, y, r * 2); rg.addColorStop(0, `rgba(${c},1)`); rg.addColorStop(1, `rgba(${c},0)`); g.fillStyle = rg; g.fillRect(x - r * 2, y - r * 2, r * 4, r * 4); }
  }); t.mapping = THREE.EquirectangularReflectionMapping; return t; })();
  const MATS = {
    plain: new THREE.MeshStandardMaterial({ roughness: .82 }),
    metal: new THREE.MeshStandardMaterial({ roughness: .34, metalness: .85, envMap: ENV, envMapIntensity: 1.2 }),
    glass: new THREE.MeshStandardMaterial({ roughness: .06, metalness: .3, transparent: true, opacity: .45, envMap: ENV, envMapIntensity: 1.6 }),
    glow: new THREE.MeshBasicMaterial({ toneMapped: false }),
    paint: new THREE.MeshStandardMaterial({ roughness: .7, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }),   /* lines on the road: always drawn over the asphalt, never flickering into it */
  };
  const GEOS = {
    box: new THREE.BoxGeometry(1, 1, 1),
    cyl: new THREE.CylinderGeometry(.5, .5, 1, low ? 10 : 16),
    cone: new THREE.CylinderGeometry(.2, .5, 1, low ? 10 : 16),
    sph: new THREE.SphereGeometry(.5, low ? 10 : 14, low ? 7 : 10),
    lump: new THREE.SphereGeometry(.5, 7, 4),   /* a ball with few faces: snow, bulbs, anything there is a lot of */
  };
  const lists = {};
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
  let frame = new THREE.Matrix4();
  const put = (shape, mat, sx, sy, sz, x, y, z, color = '#ffffff', rx = 0, ry = 0, rz = 0) => {
    _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz)).premultiply(frame);
    (lists[mat + '|' + shape] ??= []).push({ m: _m.clone(), c: new THREE.Color(color) });
  };
  /* at(x, z, ry, fn): build a thing in its own frame; local -z looks the way ry turns it */
  const at = (x, z, ry, fn, y = 0) => { const keep = frame; frame = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(1, 1, 1)).premultiply(keep); fn(); frame = keep; };
  const world = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(frame);

  /* light on the ground (pools) and round the lamps (halos): painted, no real lights */
  const pools = [], halos = { s: [], m: [], l: [] };
  const pool = (x, z, sx, sz, color, k = 1, y = .012) => pools.push([x, y, z, sx, sz, new THREE.Color(color).multiplyScalar(k)]);
  const halo = (x, y, z, color, size = 'm', k = 1) => halos[size].push([x, y, z, new THREE.Color(color).multiplyScalar(k)]);

  /* walls: every upper wall in town is a quad in one of a few batches (one mesh per tile) */
  const batches = {}, batchTex = {};   /* batchTex: other files may bring a sheet of their own (signs, posters) and draw quads from it */
  const quad = (key, a, b, c, d, u0, v0, u1, v1) => { const B = batches[key] ??= { p: [], u: [] };
    B.p.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], a[0], a[1], a[2], c[0], c[1], c[2], d[0], d[1], d[2]); B.u.push(u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1); };
  /* a standing wall from (x0,z0) to (x1,z1), y0..y1, its windows fitted to whole bays */
  const wall = (key, x0, z0, x1, z1, y0, y1, tw = BAY * 4, th = FL * 4) => {
    const len = Math.hypot(x1 - x0, z1 - z0), bays = Math.max(1, Math.round(len / (tw / 4))), u0 = Math.floor(rnd() * 4) / 4, v0 = key === 'gshop' ? 0 : Math.floor(rnd() * 4) / 4;
    quad(key, [x0, y0, z0], [x1, y0, z1], [x1, y1, z1], [x0, y1, z0], u0, v0, u0 + bays / 4, v0 + (y1 - y0) / th);
  };

  /* ---------------- the wall tiles: 4 bays by 4 floors each, some windows lit ---------------- */
  const TS = low ? 512 : 1024;
  const litWindow = (g, x, y, w, h, kind) => {
    const c = rnd(), hue = c < .5 ? [255, 214, 150] : c < .72 ? [255, 184, 105] : c < .88 ? [200, 226, 255] : [255, 170, 190];
    const gr = g.createLinearGradient(x, y, x, y + h); gr.addColorStop(0, `rgb(${hue})`); gr.addColorStop(1, `rgb(${hue.map(v => Math.round(v * .62))})`);
    g.save(); g.shadowColor = `rgba(${hue},.55)`; g.shadowBlur = w * .28; g.fillStyle = gr; g.fillRect(x, y, w, h); g.restore();
    const what = rnd();
    if (kind === 'office') { g.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 1; i < 4; i++) g.fillRect(x + w * i / 4 - w * .08, y + h * .08, w * .16, h * .04); g.fillStyle = 'rgba(20,24,34,.55)'; g.fillRect(x, y + h * .72, w, h * .28); }
    else if (what < .3) { g.fillStyle = 'rgba(60,40,30,.5)'; for (let yy = y; yy < y + h * (.3 + rnd() * .5); yy += Math.max(2, h * .07)) g.fillRect(x, yy, w, Math.max(1, h * .03)); }                   /* blinds, part down */
    else if (what < .55) { g.fillStyle = `rgba(${pick(['120,40,40', '40,60,110', '110,90,50', '60,90,60'])},.65)`; g.fillRect(x, y, w * .26, h); g.fillRect(x + w * .74, y, w * .26, h); }                 /* curtains */
    else if (what < .7) { g.fillStyle = 'rgba(20,16,14,.8)'; g.beginPath(); g.arc(x + w * (.3 + rnd() * .4), y + h * .52, w * .11, 0, 7); g.fill(); g.fillRect(x + w * .3, y + h * .6, w * .34, h * .4); } /* somebody home */
    else if (what < .82) { g.fillStyle = 'rgba(30,70,30,.85)'; g.beginPath(); g.ellipse(x + w * .25, y + h * .8, w * .16, h * .2, 0, 0, 7); g.fill(); }                                                /* a plant */
  };
  const TILES = [
    { wall: '#4a2a22', trim: '#77705f', kind: 'sash', lit: .36 },       /* 0 red brick */
    { wall: '#3d3027', trim: '#5c5246', kind: 'arch', lit: .32 },       /* 1 brownstone */
    { wall: '#66625a', trim: '#8a8478', kind: 'tall', lit: .4 },        /* 2 limestone */
    { wall: '#141c26', trim: '#2a3644', kind: 'office', lit: .46 },     /* 3 glass tower */
    { wall: '#25272b', trim: '#3a3d42', kind: 'loft', lit: .42 },       /* 4 iron loft */
    { wall: '#7d786d', trim: '#a39c8c', kind: 'sash', lit: .3 },        /* 5 pale terracotta */
  ];
  const tileTex = TILES.map((T, ti) => tex(TS, TS, (g, S) => {
    const c = S / 4; g.fillStyle = T.wall; g.fillRect(0, 0, S, S);
    if (T.kind !== 'office') {   /* courses of brick or stone */
      const ch = S / (T.kind === 'tall' ? 48 : 128), bw = ch * (T.kind === 'tall' ? 4 : 2.6);
      for (let y = 0, r = 0; y < S; y += ch, r++) for (let x = -(r % 2) * bw / 2; x < S; x += bw) { const d = rnd() * .22 - .11; g.fillStyle = d > 0 ? `rgba(255,220,190,${d})` : `rgba(0,0,0,${-d * 1.6})`; g.fillRect(x + .5, y + .5, bw - 1, ch - 1); }
      g.fillStyle = 'rgba(0,0,0,.16)'; for (let y = 0; y < S; y += ch) g.fillRect(0, y, S, Math.max(1, ch * .12));
    }
    g.fillStyle = 'rgba(4,7,20,.46)'; g.fillRect(0, 0, S, S);   /* night */
    for (let fy = 0; fy < 4; fy++) for (let bx = 0; bx < 4; bx++) {
      const X = bx * c, Y = fy * c; let x, y, w, h;
      if (T.kind === 'office') { x = X + c * .04; y = Y + c * .1; w = c * .92; h = c * .8; }
      else if (T.kind === 'loft') { x = X + c * .1; y = Y + c * .16; w = c * .8; h = c * .66; }
      else if (T.kind === 'tall') { x = X + c * .27; y = Y + c * .14; w = c * .46; h = c * .7; }
      else { x = X + c * .26; y = Y + c * .2; w = c * .48; h = c * .6; }
      if (T.kind !== 'office') {   /* sill, lintel */
        g.fillStyle = T.trim; g.globalAlpha = .5; g.fillRect(x - c * .04, y + h, w + c * .08, c * .045); g.fillRect(x - c * .03, y - c * .06, w + c * .06, c * .05);
        if (T.kind === 'arch') { g.beginPath(); g.ellipse(x + w / 2, y, w / 2 + c * .03, c * .1, 0, Math.PI, 0); g.fill(); }
        g.globalAlpha = 1; if (fy === 0 && (ti === 2 || ti === 5)) { g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(X, Y, c, c * .05); }
      }
      g.fillStyle = '#04060b'; g.fillRect(x, y, w, h);
      const sk = g.createLinearGradient(x, y, x + w, y + h); sk.addColorStop(0, 'rgba(70,90,140,.30)'); sk.addColorStop(.5, 'rgba(30,40,70,.10)'); sk.addColorStop(1, 'rgba(90,70,60,.16)'); g.fillStyle = sk; g.fillRect(x, y, w, h);
      if (rnd() < T.lit) litWindow(g, x, y, w, h, T.kind);
      g.strokeStyle = T.kind === 'office' ? '#0b0f15' : '#17130f'; g.lineWidth = Math.max(1, c * .018); g.strokeRect(x, y, w, h);   /* frame and glazing bars */
      g.beginPath();
      if (T.kind === 'loft') { for (let i = 1; i < 4; i++) { g.moveTo(x + w * i / 4, y); g.lineTo(x + w * i / 4, y + h); } for (let i = 1; i < 3; i++) { g.moveTo(x, y + h * i / 3); g.lineTo(x + w, y + h * i / 3); } }
      else if (T.kind === 'office') { g.moveTo(x + w / 2, y); g.lineTo(x + w / 2, y + h); }
      else { g.moveTo(x, y + h / 2); g.lineTo(x + w, y + h / 2); if (T.kind === 'sash') { g.moveTo(x + w / 2, y); g.lineTo(x + w / 2, y + h); } }
      g.stroke();
      if (T.kind === 'sash' && rnd() < .16) { g.fillStyle = '#6f7378'; g.fillRect(x + w * .14, y + h * .62, w * .72, h * .36); g.fillStyle = 'rgba(0,0,0,.4)'; for (let i = 0; i < 5; i++) g.fillRect(x + w * .18, y + h * (.66 + i * .06), w * .64, h * .02); }   /* an air conditioner in the window */
    }
    if (T.kind === 'office') { g.fillStyle = '#0a0d12'; for (let i = 0; i <= 4; i++) g.fillRect(0, i * c - c * .05, S, c * .1); }
  }));
  /* the shop floor of the far streets: lit glass, a sign band, seen only from a distance */
  const gshopT = tex(TS, TS / 2, (g, W, H) => {
    g.fillStyle = '#16171c'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 4; i++) { const x = i * W / 4, w = W / 4, col = pick(['255,206,140', '255,170,110', '170,220,255', '255,120,150', '190,255,200']);
      g.fillStyle = pick(['#2a1c1c', '#1c2430', '#26221a', '#101418']); g.fillRect(x + 4, 0, w - 8, H * .2);
      g.save(); g.shadowColor = `rgba(${col},.9)`; g.shadowBlur = 14; g.fillStyle = `rgba(${col},.95)`; g.fillRect(x + w * .18, H * .07, w * .64, H * .05); g.restore();
      if (rnd() < .82) { const gr = g.createLinearGradient(0, H * .24, 0, H); gr.addColorStop(0, `rgba(${col},.95)`); gr.addColorStop(1, `rgba(${col},.45)`); g.fillStyle = gr; g.fillRect(x + w * .08, H * .26, w * .84, H * .62);
        g.fillStyle = 'rgba(20,14,10,.6)'; for (let k = 0; k < 5; k++) g.fillRect(x + w * (.12 + k * .16), H * (.55 + rnd() * .2), w * .1, H * .34); }
      else { g.fillStyle = '#0a0c10'; g.fillRect(x + w * .08, H * .26, w * .84, H * .62); g.fillStyle = 'rgba(150,150,160,.35)'; for (let yy = H * .28; yy < H * .88; yy += H * .03) g.fillRect(x + w * .08, yy, w * .84, 1); }
      g.fillStyle = '#0c0d10'; g.fillRect(x + w * .44, H * .34, w * .13, H * .58); g.fillRect(x, H * .9, w, H * .1);
    }
  });

  /* ---------------- the ground ---------------- */
  const asphaltT = tex(TS, TS, (g, S) => {
    g.fillStyle = '#1d1e21'; g.fillRect(0, 0, S, S);
    for (let i = 0; i < S * 22; i++) { const v = 20 + rnd() * 70; g.fillStyle = `rgba(${v},${v},${v + 4},${.12 + rnd() * .3})`; g.fillRect(rnd() * S, rnd() * S, 1 + rnd() * 1.6, 1 + rnd() * 1.6); }
    for (let i = 0; i < 9; i++) { g.fillStyle = `rgba(${rnd() < .5 ? '8,8,10' : '52,52,56'},${.12 + rnd() * .16})`; const w = S * (.1 + rnd() * .3), h = S * (.06 + rnd() * .2); g.fillRect(rnd() * S, rnd() * S, w, h); }   /* patches */
    g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = S / 512;
    for (let i = 0; i < 10; i++) { let x = rnd() * S, y = rnd() * S; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) { x += (rnd() - .5) * S * .12; y += (rnd() - .3) * S * .09; g.lineTo(x, y); } g.stroke(); }   /* cracks */
    for (let i = 0; i < 6; i++) { const x = rnd() * S, y = rnd() * S, r = S * (.02 + rnd() * .05), rg = g.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, 'rgba(0,0,0,.5)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.fillRect(x - r, y - r, r * 2, r * 2); }   /* oil */
  }, 1, 1);
  const walkT = tex(TS, TS, (g, S) => {
    g.fillStyle = '#5f5d59'; g.fillRect(0, 0, S, S);
    for (let i = 0; i < S * 16; i++) { const v = 60 + rnd() * 80; g.fillStyle = `rgba(${v},${v},${v - 4},${.08 + rnd() * .2})`; g.fillRect(rnd() * S, rnd() * S, 1 + rnd() * 2, 1 + rnd() * 2); }
    for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) if (rnd() < .3) { g.fillStyle = `rgba(${rnd() < .5 ? '0,0,0' : '255,255,255'},${.03 + rnd() * .05})`; g.fillRect(i * S / 4, k * S / 4, S / 4, S / 4); }   /* odd slabs */
    g.fillStyle = 'rgba(18,17,16,.8)'; for (let i = 0; i < 4; i++) { g.fillRect(i * S / 4 - 1, 0, Math.max(2, S / 256), S); g.fillRect(0, i * S / 4 - 1, S, Math.max(2, S / 256)); }
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(14,13,12,${.25 + rnd() * .35})`; g.beginPath(); g.arc(rnd() * S, rnd() * S, S * (.002 + rnd() * .005), 0, 7); g.fill(); }   /* old gum */
    for (let i = 0; i < 5; i++) { const x = rnd() * S, y = rnd() * S, r = S * (.03 + rnd() * .07), rg = g.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, 'rgba(0,0,0,.22)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.fillRect(x - r, y - r, r * 2, r * 2); }
  }, 1, 1);
  const flat = (t, x0, x1, z0, z1, y, per, rough) => { const m = t.clone(); m.needsUpdate = true; m.repeat.set((x1 - x0) / per, (z1 - z0) / per);
    plane(x1 - x0, z1 - z0, new THREE.MeshStandardMaterial({ map: m, roughness: rough, metalness: 0, envMap: rough < .7 ? ENV : null, envMapIntensity: .35 }), (x0 + x1) / 2, y, (z0 + z1) / 2, 0, -Math.PI / 2); };
  const ZFAR = 96;
  flat(asphaltT, -FAR, FAR, -ZFAR, ZFAR, RY, 8, .62);
  const SLABS = [[-FAR, CX[0] - CH], [CX[0] + CH, CX[1] - CH], [CX[1] + CH, FAR]];
  for (const [x0, x1] of SLABS) for (const sd of [-1, 1]) {
    flat(walkT, x0 + (Math.abs(x0) < FAR ? .2 : 0), x1 - (Math.abs(x1) < FAR ? .2 : 0), sd < 0 ? -ZFAR : RW + .2, sd < 0 ? -RW - .2 : ZFAR, 0, 6, .9);   /* up to the curb stone, not under it */
    put('box', 'plain', x1 - x0, .15, .2, (x0 + x1) / 2, -.074, sd * (RW + .1), '#8b8a85');                                                   /* the curb along the avenue */
    for (const xe of [x0, x1]) if (Math.abs(xe) < FAR) put('box', 'plain', .2, .15, ZFAR - RW, xe + (xe === x0 ? .1 : -.1), -.074, sd * (RW + ZFAR) / 2, '#8b8a85');   /* and round the corner */
  }
  /* paint on the road */
  const paint = (x0, x1, z0, z1, c = '#c9c7bd') => put('box', 'paint', x1 - x0, .006, z1 - z0, (x0 + x1) / 2, RY + .005, (z0 + z1) / 2, c);
  const RUNS = [[-FAR, CX[0] - CH - 4.4], [CX[0] + CH + 4.4, HOME_X - 2.7], [HOME_X + 2.7, CX[1] - CH - 4.4], [CX[1] + CH + 4.4, FAR]];
  for (const [x0, x1] of RUNS) {
    paint(x0, x1, -.16, -.06, '#c9a227'); paint(x0, x1, .06, .16, '#c9a227');                 /* double yellow */
    for (const sd of [-1, 1]) { paint(x0, x1, sd * 3.3 - .05, sd * 3.3 + .05); paint(x0, x1, sd * 4.4 - .05, sd * 4.4 + .05);   /* the bike lane */
      for (let x = x0 + 3; x < x1 - 3; x += 6) if (Math.abs(x) < LEN + 30) paint(x - .05, x + .05, sd > 0 ? 4.4 : -6.3, sd > 0 ? 6.3 : -4.4); }   /* parking bays */
  }
  /* the crosswalk from where you land to Pluuume's door: stripes, a stop line each way, and lights set in the road along its edges */
  for (let z = -RW + .5; z < RW - .2; z += 1.1) paint(HOME_X - 1.6, HOME_X + 1.6, z, z + .55, '#e4e2d8');
  paint(HOME_X - 2.5, HOME_X - 2.1, .2, RW - .2, '#d8d6cc'); paint(HOME_X + 2.1, HOME_X + 2.5, -RW + .2, -.2, '#d8d6cc');
  for (const sx of [-1, 1]) { for (let z = -RW + .7; z < RW; z += 1.4) { put('cyl', 'glow', .13, .02, .13, HOME_X + sx * 1.85, RY + .012, z, '#ffd23a'); halo(HOME_X + sx * 1.85, RY + .06, z, '#ffc21f', 's', .9); }
    for (const sd of [-1, 1]) at(HOME_X + sx * 2.5, sd * (RW + .5), Math.PI / 2, () => {   /* a walking-person sign on a post at each corner, facing the traffic, two amber lamps over it */
      put('cyl', 'metal', .07, 3.1, .07, 0, 1.55, 0, '#8d9399'); put('box', 'plain', .62, .62, .03, 0, 2.55, 0, '#f2c81f', 0, 0, Math.PI / 4); put('box', 'plain', .5, .2, .03, 0, 1.95, 0, '#f2c81f');
      put('sph', 'plain', .1, .1, .05, 0, 2.72, 0, '#15120c'); put('box', 'plain', .07, .22, .05, 0, 2.56, 0, '#15120c'); put('box', 'plain', .05, .2, .05, -.05, 2.38, 0, '#15120c', 0, 0, -.3); put('box', 'plain', .05, .2, .05, .05, 2.38, 0, '#15120c', 0, 0, .3);
      for (const dx of [-.2, .2]) { put('sph', 'glow', .13, .13, .09, dx, 3.02, 0, '#ffb21f'); const w = world(dx, 3.02, 0); halo(w.x, w.y, w.z, '#ffa81f', 'm', .22); } }); }
  for (const cx of CX) {
    for (const s of [-1, 1]) { const xa = cx + s * (CH + .9), xb = cx + s * (CH + 3.9);                   /* zebra across the avenue, and the stop line before it */
      for (let z = -RW + .5; z < RW - .2; z += 1.1) paint(Math.min(xa, xb), Math.max(xa, xb), z, z + .55, '#d8d6cc');
      paint(cx + s * (CH + 4.3) - .2, cx + s * (CH + 4.3) + .2, s < 0 ? .2 : -RW + .2, s < 0 ? RW - .2 : -.2, '#d8d6cc'); }
    for (const sd of [-1, 1]) { for (let x = cx - CH + .4; x < cx + CH - .3; x += 1.1) paint(x, x + .55, sd > 0 ? RW + .9 : -RW - 3.9, sd > 0 ? RW + 3.9 : -RW - .9, '#d8d6cc');   /* zebra across the side street */
      paint(cx - .16, cx - .06, sd > 0 ? RW + 5 : -ZFAR, sd > 0 ? ZFAR : -RW - 5, '#c9a227'); paint(cx + .06, cx + .16, sd > 0 ? RW + 5 : -ZFAR, sd > 0 ? ZFAR : -RW - 5, '#c9a227');
      paint(sd > 0 ? cx + .2 : cx - CH + .2, sd > 0 ? cx + CH - .2 : cx - .2, sd * (RW + 4.3) - .2, sd * (RW + 4.3) + .2, '#d8d6cc'); }
  }

  /* ---------------- buildings ---------------- */
  /* a building is its front and a wall down each side: nothing solid behind the front for it to flicker against */
  const sides = (key, x0, x1, zf, side, h) => { for (const x of [x0 + .06, x1 - .06]) wall(key, x, zf, x, zf + side * DEPTH, 0, h); };
  const roofBits = (x0, x1, zf, side, h) => {   /* what stands on a roof: a parapet, a water tank, vents, an aerial */
    const xc = (x0 + x1) / 2, w = x1 - x0, zc = zf + side * DEPTH / 2;
    put('box', 'plain', w, .5, .3, xc, h + .25, zf + side * .15, '#2a2522');
    const r = rnd();
    if (r < .4 && h < 40) at(xc + (rnd() - .5) * w * .4, zc - side * 3, 0, () => {   /* a wooden water tank on legs */
      for (const [dx, dz] of [[-.9, -.9], [.9, -.9], [-.9, .9], [.9, .9]]) put('box', 'metal', .1, 2.4, .1, dx, h + 1.2, dz, '#3a3d42');
      put('cyl', 'plain', 2.6, 2.8, 2.6, 0, h + 3.8, 0, '#4a3828'); put('cone', 'plain', 2.9, .9, 2.9, 0, h + 5.65, 0, '#2c241e'); for (const y of [2.9, 3.8, 4.7]) put('cyl', 'metal', 2.66, .06, 2.66, 0, h + y, 0, '#2b2d30'); });
    else if (r < .75) for (let i = 0; i < 3; i++) put('box', 'metal', 1.2 + rnd() * 1.6, .9 + rnd() * .8, 1.2 + rnd(), xc + (rnd() - .5) * w * .6, h + .6, zc + (rnd() - .5) * 6, '#4b4f55');
    if (h > 30) { put('cyl', 'metal', .12, 9, .12, xc, h + 4.5, zc, '#4a4d52'); halo(xc, h + 9.1, zc, '#ff2a1c', 'm', 1); put('sph', 'glow', .3, .3, .3, xc, h + 9.1, zc, '#ff3a2a'); }
  };
  /* a named lot on the walkable blocks */
  const shops = [];
  for (const side of [-1, 1]) LOTS[side < 0 ? 'N' : 'S'].forEach((row, bi) => { let x = BLOCKS[bi];
    for (const [id, w, floors, tile] of row) { const zf = side * HALF, h = GF + floors * FL, x0 = x, x1 = x + w; x = x1;
      sides('t' + tile, x0, x1, zf, side, h);
      if (side < 0) wall('t' + tile, x0, zf, x1, zf, GF, h); else wall('t' + tile, x1, zf, x0, zf, GF, h);
      put('box', 'plain', w + .1, .34, .5, (x0 + x1) / 2, h - .2, zf - side * .2, '#3b342e'); put('box', 'plain', w, .22, .3, (x0 + x1) / 2, GF + .1, zf - side * .12, '#2e2925');   /* cornice, and the band over the shop */
      roofBits(x0, x1, zf, side, h);
      shops.push({ id, x0, x1, w, side, zf, h, floors, tile });
    }
    /* the block's two ends look onto the side streets */
    const first = BLOCKS[bi], last = x, hA = GF + row[0][2] * FL, hB = GF + row[row.length - 1][2] * FL;
    if (bi > 0) { wall('gshop', first - .03, side * (HALF + DEPTH), first - .03, side * HALF, 0, GF, BAY * 4, GF); wall('t' + row[0][3], first - .03, side * (HALF + DEPTH), first - .03, side * HALF, GF, hA); }
    if (bi < 2) { wall('gshop', last + .03, side * HALF, last + .03, side * (HALF + DEPTH), 0, GF, BAY * 4, GF); wall('t' + row[row.length - 1][3], last + .03, side * HALF, last + .03, side * (HALF + DEPTH), GF, hB); }
  });
  /* the avenue going on, either way, as far as you can see */
  for (const side of [-1, 1]) for (const dir of [-1, 1]) { let x = LEN;
    while (x < FAR) { const w = 10 + rnd() * 10, fl = 3 + Math.floor(rnd() * (x > 150 ? 22 : 11)), tile = Math.floor(rnd() * 6), h = GF + fl * FL, zf = side * HALF, xa = dir * x, xb = dir * (x + w), x0 = Math.min(xa, xb), x1 = Math.max(xa, xb);
      sides('t' + tile, x0, x1, zf, side, h);
      if (side < 0) { wall('gshop', x0, zf, x1, zf, 0, GF, BAY * 4, GF); wall('t' + tile, x0, zf, x1, zf, GF, h); } else { wall('gshop', x1, zf, x0, zf, 0, GF, BAY * 4, GF); wall('t' + tile, x1, zf, x0, zf, GF, h); }
      if (x < 150) roofBits(x0, x1, zf, side, h); x += w; } }
  /* the side streets, lined both sides */
  for (const cx of CX) for (const sx of [-1, 1]) for (const sd of [-1, 1]) { let z = HALF + DEPTH; const xf = cx + sx * (CH + 3.5);
    while (z < ZFAR + 30) { const d = 11 + rnd() * 10, fl = 4 + Math.floor(rnd() * 12), tile = Math.floor(rnd() * 6), h = GF + fl * FL, za = sd * z, zb = sd * (z + d);
      for (const zz of [za + sd * .06, zb - sd * .06]) wall('t' + tile, xf, zz, xf + sx * DEPTH, zz, 0, h);
      wall('gshop', xf, za, xf, zb, 0, GF, BAY * 4, GF); wall('t' + tile, xf, za, xf, zb, GF, h); z += d; } }
  /* towers further back, over the roofs */
  for (let i = 0; i < (low ? 26 : 44); i++) {
    const x = (rnd() - .5) * 560, z = (rnd() < .5 ? -1 : 1) * (60 + rnd() * 190); if (CX.some(cx => Math.abs(x - cx) < 26) && Math.abs(z) < 140) continue;
    const w = 16 + rnd() * 22, d = 16 + rnd() * 22, h = 46 + rnd() * rnd() * 190, tile = rnd() < .6 ? 3 : pick([2, 4, 5, 0]), k = 't' + tile;
    wall(k, x - w / 2, z + d / 2, x + w / 2, z + d / 2, 0, h); wall(k, x + w / 2, z - d / 2, x - w / 2, z - d / 2, 0, h); wall(k, x - w / 2, z - d / 2, x - w / 2, z + d / 2, 0, h); wall(k, x + w / 2, z + d / 2, x + w / 2, z - d / 2, 0, h);
    put('box', 'plain', w, 1.2, d, x, h + .62, z, '#15171c');
    if (h > 90) { put('cyl', 'metal', .3, 16, .3, x, h + 8, z, '#3a3d42'); halo(x, h + 16.2, z, '#ff2a1c', 'l', 1); }
  }

  /* ---------------- street lamps: tall posts, an arm over the road, a warm pool under each ---------------- */
  const LAMP = '#ffb872';
  const lampAt = [];
  for (const side of [-1, 1]) for (let x = -FAR + 12 + (side > 0 ? 11 : 0); x < FAR; x += 22) {
    if (CX.some(cx => Math.abs(x - cx) < CH + 5)) continue;
    const z = side * (RW + .55); lampAt.push([x, side]);
    at(x, z, side > 0 ? 0 : Math.PI, () => {
      put('cyl', 'metal', .36, .6, .36, 0, .3, 0, '#3f444b'); put('cone', 'metal', .22, 8.4, .22, 0, 4.8, 0, '#4a5058');
      put('box', 'metal', .09, .09, 2.5, 0, 8.95, -1.2, '#4a5058', .1); put('box', 'metal', .34, .13, .78, 0, 9.02, -2.6, '#3f444b'); put('box', 'glow', .26, .03, .58, 0, 8.945, -2.6, '#ffe2b4');
    });
    halo(x, 8.9, side * (RW - 2.05), LAMP, 'l', .9);
    if (Math.abs(x) < LEN + 40) { pool(x, side * (RW - 2.4), 17, 9.5, LAMP, .5, RY + .014); pool(x, side * (RW + 2.3), 11, 4.4, LAMP, .42); }
  }

  /* ---------------- the rest of the street, each in its own file ---------------- */
  const K = { THREE, group, scene, camera, low, tex, rnd, pick, plane, put, at, world, pool, halo, wall, quad, batchTex, dayBits, spots: {}, crossX: HOME_X, MATS, GEOS, ENV, keys, ticks, click, go, can, locked, unlock, leave, heads, shops, lampAt, FONT, C: CITY, TS, aniso };
  const parts = {};
  for (const [name, make] of [['shops', shopFronts], ['props', streetThings], ['traffic', traffic], ['xmas', xmas], ['people', people], ['noise', cityNoise]]) {
    try { parts[name] = make(K) || {}; } catch (e) { console.warn('city: ' + name + ' did not build', e); parts[name] = {}; }
  }

  /* ---------------- make the batches and the instances ---------------- */
  for (const [key, B] of Object.entries(batches)) {
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(B.p, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(B.u, 2));
    const t = batchTex[key] || (key === 'gshop' ? gshopT : tileTex[+key.slice(1)]); if (!batchTex[key]) t.wrapS = t.wrapT = THREE.RepeatWrapping;
    const lit = key === 'xmas';   /* the decorations glow of themselves, with clear glass between their tubes */
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide, polygonOffset: key === 'ads', polygonOffsetFactor: -2, polygonOffsetUnits: -8, transparent: lit, depthWrite: !lit, toneMapped: !lit })); m.frustumCulled = false; if (lit) m.renderOrder = 4; group.add(m); if (key !== 'ads' && !lit) dayBits.tint.push([m.material, 2.3]);
  }
  for (const [key, arr] of Object.entries(lists)) {
    const [mat, shape] = key.split('|'), im = new THREE.InstancedMesh(GEOS[shape], MATS[mat], arr.length);
    arr.forEach((o, i) => { im.setMatrixAt(i, o.m); im.setColorAt(i, o.c); });
    im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; im.frustumCulled = false; if (mat === 'glass') im.renderOrder = 2; group.add(im);
  }
  const glowT = tex(128, 128, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
  if (pools.length) { const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: glowT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -12 }), pools.length);
    pools.forEach(([x, y, z, sx, sz, c], i) => { im.setMatrixAt(i, _m.compose(_p.set(x, y, z), _q.identity(), _s.set(sx, 1, sz))); im.setColorAt(i, c); }); im.frustumCulled = false; im.renderOrder = 1; group.add(im); dayBits.night.push(im); }
  for (const [size, arr] of Object.entries(halos)) { if (!arr.length) continue;
    const geo = new THREE.BufferGeometry(), p = [], c = []; arr.forEach(([x, y, z, col]) => { p.push(x, y, z); c.push(col.r, col.g, col.b); });
    geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: glowT, size: { s: .26, m: 2.2, l: 5.5 }[size], vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, sizeAttenuation: true }));
    pts.frustumCulled = false; pts.renderOrder = 3; group.add(pts); dayBits.night.push(pts); }

  /* ---------------- coming and going ---------------- */
  /* ---------------- day and night ---------------- */
  /* By day: a blue sky and a sun where the moon was, real light on the road, the cars and the people, the painted walls
     brightened, and everything that is only light (pools, halos, stars, headlight beams) put away. The choice is kept on
     this device ('vrlab.ville.light'), so the sun/moon key in the dressing room sets it for those without a controller.
     It is day unless you chose the night. */
  const DAY_KEY = 'vrlab.ville.light'; let day = true, dayT = null;
  const readDay = () => { try { return localStorage.getItem(DAY_KEY) !== '0'; } catch (_) { return true; } };
  const fogFor = on => { if (!scene.fog) return; scene.fog.color.set(on ? 0xbcd6f0 : 0x0c1020); scene.fog.near = on ? 160 : 90; scene.fog.far = on ? 1100 : 620; };
  const setDay = on => { day = !!on;
    if (on && !dayT) dayT = tex(1024, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h / 2); gr.addColorStop(0, '#1b56c0'); gr.addColorStop(.55, '#4d93e6'); gr.addColorStop(.9, '#a9d2f8'); gr.addColorStop(1, '#dcefff'); g.fillStyle = gr; g.fillRect(0, 0, w, h / 2); g.fillStyle = '#9aa8b4'; g.fillRect(0, h / 2, w, h / 2);
      const el = 44 * Math.PI / 180, sx = w * .685, sy = h / 2 * (1 - el / (Math.PI / 2)), st = 1 / Math.cos(el), gl = g.createRadialGradient(sx, sy, 0, sx, sy, 90); gl.addColorStop(0, 'rgba(255,250,225,1)'); gl.addColorStop(.12, 'rgba(255,244,200,.9)'); gl.addColorStop(.3, 'rgba(255,240,200,.3)'); gl.addColorStop(1, 'rgba(255,240,200,0)');
      g.save(); g.translate(sx, sy); g.scale(st, 1); g.translate(-sx, -sy); g.fillStyle = gl; g.fillRect(sx - 90, sy - 90, 180, 180); g.restore(); });
    for (const o of dayBits.night) o.visible = !on; for (const [m, k] of dayBits.tint) m.color.setScalar(on ? k : 1);
    dayBits.sky.material.map = on ? dayT : dayBits.skyT; dayBits.sky.material.needsUpdate = true; dayBits.ring.material.color.setRGB(...(on ? [3, 3.3, 3.8] : [1, 1, 1]));
    hemi.color.set(on ? 0xdcebff : 0x9fb2e6); hemi.groundColor.set(on ? 0xa09a8e : 0x6a4f38); hemi.intensity = on ? 2.6 : (low ? 1.25 : 1.1); moon.color.set(on ? 0xfff1d6 : 0xb9cdff); moon.intensity = on ? 2.6 : .55;
    if (live) fogFor(on); };
  let live = false, keep = null, backAt = null;
  const settle = () => {   /* the night air and a long view, put back when you leave */
    keep = { far: camera.far, cnear: camera.near, near: scene.fog ? scene.fog.near : 0, color: scene.fog ? scene.fog.color.getHex() : 0 };
    camera.far = 1300; camera.near = .16;   /* a long view needs the near plane further out, or far walls shimmer */ camera.updateProjectionMatrix(); setDay(readDay()); fogFor(day);
  };
  const unsettle = () => { if (!keep) return; camera.far = keep.far; camera.near = keep.cnear; camera.updateProjectionMatrix(); if (scene.fog) { scene.fog.color.setHex(keep.color); scene.fog.near = keep.near; } keep = null; };
  function update(t, dt, hovered, ray, held) {
    if (!live) { live = true; settle(); }
    for (const f of ticks) f(t, dt, hovered, ray, held);
  }
  return {
    group, console: keys, update,
    arm: async () => { if (parts.noise.start) parts.noise.start(); },
    allOff: () => { live = false; unsettle(); if (parts.noise.stop) parts.noise.stop(); },
    hud: 'Centre-ville · vise une porte et appuie pour entrer · Y (manette gauche ou clavier) : jour / nuit',
    toggleDay() { setDay(!day); try { localStorage.setItem(DAY_KEY, day ? '1' : '0'); } catch (_) {} click(); return day; },
    get start() { return backAt || { x: HOME_X, z: 8.3, yaw: 0 }; },
    /* back out of a door: you stand on the sidewalk in front of it, for the next few seconds' worth of arriving */
    comingBack(from) { const s = shops.find(o => o.id === from || (o.S && o.S.go === from)); if (s && s.door) { backAt = { x: s.door.x, z: s.zf - s.side * 2.2, yaw: s.side > 0 ? 0 : Math.PI }; setTimeout(() => { backAt = null; }, 4000); } },
    floor: { w: LEN * 2, d: HALF * 2, margin: .5 },
    _shops: shops, _parts: parts,
  };
}
