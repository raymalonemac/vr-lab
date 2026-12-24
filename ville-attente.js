/* ---------------------------------------------------------------------------
   WHILE THE TOWN IS BEING MADE, you watch it being made: the whole land, the
   very map of the phone (land/plan.json and its picture), lies tilted in the
   dark, and fills with colour from the middle outwards as the work goes on:
   the houses of downtown rise first, then the park, the roller coaster, the
   airport, the rocket and all that the map shows. How far it has come is how
   far the work has really come (ville-vite.js, progress).
   One drawing, used as the page's own picture on a screen and as a board that
   stands before you in a headset.

   Dec 24, 2026, redrawn: a slab of earth with its strata, lakes with a shore
   and a shine, rivers, roads with an edge, woods in clumps, peaks, fields, a
   runway, a little roller coaster built for the picture (lift hill, drop,
   loop, camelback, its supports and its shadow) and the places as pins drawn
   here by hand, the same on every machine (no emoji: each machine has its own).
   Everything that does not change is painted once, in load(), on two layers
   (the land asleep, the land in colour) and one small sheet of cut-outs;
   draw() lays the layers, opens the colour as far as the work has come and
   lets the things rise as the colour reaches them.
   --------------------------------------------------------------------------- */
import { snowy } from './season.js';
const W = 1200, H = 760, X0 = -1700, X1 = 1700, Z0 = -1600, Z1 = 1450, A = .3, TILT = .54, S = .262, CA = Math.cos(A), SA = Math.sin(A), here = u => new URL(u, import.meta.url).href;
const FACE = '"Avenir Next", "Helvetica Neue", Arial, sans-serif', CX = W / 2 + 8, CY = 366, FAR = 640, TAU = Math.PI * 2;
const px = (x, z) => CX + (x * CA - z * SA) * S, py = (x, z, y = 0) => CY + (x * SA + z * CA) * S * TILT - y * S, reach = (x, z) => Math.hypot(px(x, z) - CX, (py(x, z) - CY) / TILT), depth = (x, z) => x * SA + z * CA;
const clamp = v => Math.max(0, Math.min(1, v)), pop = t => t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, gone = c => { if (c) c.width = c.height = 1; };
const dice = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const h2 = (i, j) => { let n = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (h2(i, j) * (1 - a) + h2(i + 1, j) * a) * (1 - b) + (h2(i, j + 1) * (1 - a) + h2(i + 1, j + 1) * a) * b; };
const shade = (h, k) => { const n = parseInt(h.slice(1), 16); return `rgb(${[n >> 16, n >> 8 & 255, n & 255].map(v => Math.max(0, Math.min(255, v * k | 0))).join()})`; };
const slab = q => { const r = 120, P = [[X0 + r, Z0], [X1 - r, Z0], [X1, Z0 + r], [X1, Z1 - r], [X1 - r, Z1], [X0 + r, Z1], [X0, Z1 - r], [X0, Z0 + r]], C = [[X1, Z0], [X1, Z1], [X0, Z1], [X0, Z0]]; q.beginPath(); q.moveTo(px(...P[0]), py(...P[0])); for (let i = 0; i < 4; i++) { q.lineTo(px(...P[i * 2 + 1]), py(...P[i * 2 + 1])); q.quadraticCurveTo(px(...C[i]), py(...C[i]), px(...P[(i * 2 + 2) % 8]), py(...P[(i * 2 + 2) % 8])); } q.closePath(); };
const flat = q => q.setTransform(CA * S, SA * S * TILT, -SA * S, CA * S * TILT, CX, CY), plain = q => q.setTransform(1, 0, 0, 1, 0, 0);
const line = (q, P) => { q.beginPath(); for (let i = 0; i < P.length; i += 2) q.lineTo(P[i], P[i + 1]); };
const rr = (q, x, z, w, d, r) => { q.beginPath(); q.moveTo(x + r, z); q.lineTo(x + w - r, z); q.quadraticCurveTo(x + w, z, x + w, z + r); q.lineTo(x + w, z + d - r); q.quadraticCurveTo(x + w, z + d, x + w - r, z + d); q.lineTo(x + r, z + d); q.quadraticCurveTo(x, z + d, x, z + d - r); q.lineTo(x, z + r); q.quadraticCurveTo(x, z, x + r, z); q.closePath(); };

/* ---- the places' pins: a white glyph in a 24 by 24 box on a coloured drop. Drawn here, so that they are the same on a Quest, an iPhone and a computer ---- */
const F = (q, d, c = '#fff') => { q.fillStyle = c; q.fill(new Path2D(d)); }, K = (q, d, w = 2, c = '#fff') => { q.strokeStyle = c; q.lineWidth = w; q.lineCap = q.lineJoin = 'round'; q.stroke(new Path2D(d)); }, O = (q, x, y, r, c = '#fff') => { q.fillStyle = c; q.beginPath(); q.arc(x, y, r, 0, TAU); q.fill(); };
const PINS = {
  '🚀': ['#6a7bff', '#2a2c9a', (q, c) => { F(q, 'M12 1.8C15.2 4.6 16.4 8.6 16.4 12.6V17H7.6V12.6C7.6 8.6 8.8 4.6 12 1.8Z'); F(q, 'M7.6 12.4L4.2 18.6L7.6 17ZM16.4 12.4L19.8 18.6L16.4 17Z'); F(q, 'M9.8 18.2H14.2L12 22.6Z', '#ffd23f'); O(q, 12, 9.4, 2, c); }],
  '✈': ['#56bdf7', '#1c74cf', q => { q.translate(12, 12); q.rotate(.7); q.translate(-12, -12); F(q, 'M12 1.6C13 1.6 13.7 3.2 13.7 5V9.4L21.6 14.2V16.3L13.7 13.9V18.4L16.2 20.4V22L12 21L7.8 22V20.4L10.3 18.4V13.9L2.4 16.3V14.2L10.3 9.4V5C10.3 3.2 11 1.6 12 1.6Z'); }],
  '👻': ['#a57af4', '#5a32b4', (q, c) => { F(q, 'M12 2.6C7.4 2.6 4.8 6.2 4.8 10.6V21.4L7.2 19.4L9.6 21.4L12 19.4L14.4 21.4L16.8 19.4L19.2 21.4V10.6C19.2 6.2 16.6 2.6 12 2.6Z'); O(q, 9.4, 10.4, 1.7, c); O(q, 14.6, 10.4, 1.7, c); }],
  '⛽': ['#ff7272', '#cf2b3d', (q, c) => { F(q, 'M6 3.6H13.4C14.3 3.6 15 4.3 15 5.2V21.4H4.4V5.2C4.4 4.3 5.1 3.6 6 3.6Z'); F(q, 'M6.6 6H12.8V10.4H6.6Z', c); K(q, 'M15 9.4L17.8 11.8V17.2C17.8 19.2 20.8 19.2 20.8 17.2V9.6L18.4 6.8', 1.7); }],
  '🌲': ['#44c57a', '#1a854a', q => F(q, 'M12 1.8L16.6 8.4H14.4L18.6 14H15.6L20.2 19.6H13.4V22.2H10.6V19.6H3.8L8.4 14H5.4L9.6 8.4H7.4Z')],
  '⛺': ['#ffae57', '#e36c17', (q, c) => { F(q, 'M12 3.8L21.8 20.4H2.2Z'); F(q, 'M12 10.8L15.6 20.4H8.4Z', c); K(q, 'M10.6 2.2L12 3.8L13.4 2.2', 1.5); }],
  '🗼': ['#3acdcd', '#147c8c', (q, c) => { F(q, 'M9.6 9H14.4L16.6 21.4H7.4Z'); F(q, 'M9.2 12.4H14.8L15.3 15.2H8.7Z', c); F(q, 'M9.4 5.2H14.6V8.4H9.4Z'); F(q, 'M8.4 5.2L12 2L15.6 5.2Z'); q.globalAlpha = .75; F(q, 'M15.4 6.8L22 4V9.6ZM8.6 6.8L2 4V9.6Z', '#ffe98a'); q.globalAlpha = 1; }],
  '🗿': ['#97a3b1', '#566271', q => F(q, 'M5 21.4V10.4C5 9.6 5.6 9 6.4 9H8.6C9.4 9 10 9.6 10 10.4V21.4ZM14 21.4V10.4C14 9.6 14.6 9 15.4 9H17.6C18.4 9 19 9.6 19 10.4V21.4ZM3.6 4.2H20.4C21.2 4.2 21.8 4.8 21.8 5.6V7.8H2.2V5.6C2.2 4.8 2.8 4.2 3.6 4.2Z')],
  '🌻': ['#63c96f', '#2b8c43', q => { q.fillStyle = '#ffd23f'; for (let i = 0; i < 12; i++) { q.save(); q.translate(12, 12); q.rotate(i * TAU / 12); q.beginPath(); q.ellipse(0, -6.8, 2.1, 3.9, 0, 0, TAU); q.fill(); q.restore(); } O(q, 12, 12, 4.1, '#6b3d17'); O(q, 11, 11, 1.2, '#8a5524'); }],
  '🍇': ['#b874e6', '#7430b0', q => { for (const [x, y] of [[8.2, 10.2], [12, 10.2], [15.8, 10.2], [10.1, 13.9], [13.9, 13.9], [12, 17.6]]) O(q, x, y, 2.5); K(q, 'M12 8V4.6', 1.5); F(q, 'M12 5.2C13.8 2.8 17.4 3 18.2 5.4C16.2 7 13.6 6.8 12 5.2Z', '#9be37f'); }],
  '🪻': ['#ad95f4', '#6a50c6', q => { for (const [x, t] of [[7, 5], [12, 2.6], [17, 5]]) { K(q, `M${x} ${t + 8}Q${(x + 12) / 2} 19 12 21.6`, 1.3, '#c9f0b4'); for (let i = 0; i < 4; i++) { q.fillStyle = '#fff'; q.beginPath(); q.ellipse(x - 1.4, t + 1.2 + i * 2.1, 1.5, 1.1, -.5, 0, TAU); q.ellipse(x + 1.4, t + 1.2 + i * 2.1, 1.5, 1.1, .5, 0, TAU); q.fill(); } O(q, x, t - .2, 1.2); } }],
  '🌀': ['#35cba0', '#0f8367', q => { q.lineCap = 'butt'; q.lineJoin = 'miter'; q.strokeStyle = '#fff'; q.lineWidth = 2.1; q.stroke(new Path2D('M12 12.2H14.2V8.9H8.9V15.4H17.4V5.6H5.6V18.6H20.6')); }],
  '🏚': ['#c79162', '#875630', (q, c) => { F(q, 'M6.6 21.4V8.6H8.4V5.4H11V7.8H13.2V4.2H15.6V8.4L17.6 10.4V21.4Z'); F(q, 'M10.4 21.4V16.8C10.4 14.6 13.6 14.6 13.6 16.8V21.4Z', c); F(q, 'M9 10.4H10.8V12.8H9ZM13.4 11.4H15.2V13.8H13.4Z', c); }],
  '🪨': ['#ab9783', '#6a5947', (q, c) => { F(q, 'M2.6 20.4L7.4 8.8L10.8 12.6L14.6 4.4L21.4 20.4Z'); F(q, 'M9.2 20.4C9.2 15.2 14.8 15.2 14.8 20.4Z', c); }],
  '🌳': ['#55c967', '#1f8536', q => { F(q, 'M10.7 13.6H13.3V21.8H10.7Z', '#e9d3b0'); O(q, 12, 8.4, 5.6); O(q, 7.8, 11.8, 4.1); O(q, 16.2, 11.8, 4.1); }],
  '⛸': ['#66cff8', '#1d8ccb', q => { F(q, 'M7 2.8H12.2V9.4C15.2 10 18.8 11 18.8 14.4V16.2H7Z'); K(q, 'M8.8 16.2V19M16.6 16.2V19M4.8 19.2H19.2C20.6 19.2 21.4 18.2 21.4 17.2', 1.7); }],
  '🎆': ['#7458e8', '#281c78', q => { for (let i = 0; i < 10; i++) { const a = i * TAU / 10, c = Math.cos(a), s = Math.sin(a), y = i % 2; K(q, `M${12 + c * 3.2} ${11.6 + s * 3.2}L${12 + c * (y ? 7.4 : 9)} ${11.6 + s * (y ? 7.4 : 9)}`, 1.5, y ? '#ffd23f' : '#fff'); O(q, 12 + c * (y ? 9.2 : 10.6), 11.6 + s * (y ? 9.2 : 10.6), .9, y ? '#ffd23f' : '#fff'); } O(q, 12, 11.6, 1.3); }],
  '🔭': ['#6487ee', '#2745a4', q => { q.save(); q.translate(11.6, 9.6); q.rotate(-.5); F(q, 'M-8.6 -2.9H3.4V2.9H-8.6ZM3.4 -3.9H8.4V3.9H3.4ZM-10.8 -1.7H-8.6V1.7H-10.8Z'); q.restore(); K(q, 'M11.6 12.2V16M11.6 15L7 21.6M11.6 15L16.2 21.6', 1.7); }],
  '🏥': ['#ff6a78', '#d52541', q => F(q, 'M9.4 4.4H14.6V9.4H19.6V14.6H14.6V19.6H9.4V14.6H4.4V9.4H9.4Z')],
  '🚒': ['#ff9247', '#dd4318', (q, c) => { F(q, 'M12.4 2C13.2 6 18 8.6 18 14.2A6 6 0 0 1 6 14.2C6 11.6 7.4 9.8 8.8 8.2C9 10 9.8 11 10.8 11.2C10.4 7.6 11.2 4.6 12.4 2Z'); F(q, 'M12 12.2C12.6 14.2 14.8 14.8 14.8 17A2.8 2.8 0 0 1 9.2 17C9.2 15.2 11.2 14.4 12 12.2Z', c); }],
  '🏗': ['#ffc850', '#e48f10', q => { F(q, 'M7.6 21V4.2H10V21ZM3 5.4H21.4V7.2H3ZM3 7.2H6.4V10.4H3ZM5 21H12.6V22.6H5Z'); K(q, 'M7.6 8.4L10 11.2M10 11.2L7.6 14M7.6 14L10 16.8M17.6 7.2V12.6', 1.1); F(q, 'M16.2 12.4H19V14.8H16.2Z'); }],
  '⛵': ['#57a3f7', '#1c5ecd', q => { F(q, 'M3.2 16.4H20.8L18.2 20.6H5.8Z'); F(q, 'M11.4 2.6V14.8H4.2Z'); F(q, 'M13 5.8L19.4 14.8H13Z'); }],
  '🎯': ['#ffd35c', '#e39510', q => { q.strokeStyle = '#fff'; q.lineWidth = 3.1; q.beginPath(); q.arc(12, 12, 6.6, 0, TAU); q.stroke(); q.strokeStyle = 'rgba(160,95,0,.5)'; q.lineWidth = .8; q.beginPath(); q.arc(12, 12, 8.2, 0, TAU); q.stroke(); q.beginPath(); q.arc(12, 12, 5, 0, TAU); q.stroke(); }],
  '': ['#7fb3ff', '#3b6fd0', q => O(q, 12, 12, 4.2)]
};
/* one pin, its point on the spot (x, y); r is the radius of its head. It may lean (to stand clear of a neighbour): the point stays, the picture in it stays upright */
const pin = (q, x, y, r, P, lean = 0) => { const f = .66, hx = x + r * 1.62 * Math.sin(lean), hy = y - r * 1.62 * Math.cos(lean), lw = Math.max(1.6, r * .15);
  q.fillStyle = 'rgba(8,14,30,.3)'; q.beginPath(); q.ellipse(x + r * .12, y + .5, r * .56, r * .2, 0, 0, TAU); q.fill();
  const drop = () => { q.beginPath(); q.moveTo(x, y); q.arc(hx, hy, r, Math.PI / 2 + f + lean, Math.PI / 2 - f + lean + TAU); q.closePath(); };
  q.save(); q.shadowColor = 'rgba(6,14,34,.5)'; q.shadowBlur = r * .4; q.shadowOffsetY = r * .12; drop(); q.fillStyle = '#fff'; q.fill(); q.restore();
  const gr = q.createLinearGradient(0, hy - r, 0, y); gr.addColorStop(0, P[0]); gr.addColorStop(.75, P[1]); drop(); q.fillStyle = gr; q.fill(); q.lineJoin = 'round'; q.strokeStyle = '#fff'; q.lineWidth = lw; q.stroke();
  const gl = q.createRadialGradient(hx - r * .35, hy - r * .45, 0, hx - r * .35, hy - r * .45, r * 1.1); gl.addColorStop(0, 'rgba(255,255,255,.42)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = gl; q.beginPath(); q.arc(hx, hy, r - lw * .5, 0, TAU); q.fill();
  q.save(); const s = r * .062; q.translate(hx, hy); q.scale(s, s); q.translate(-12, -12); P[2](q, P[1]); q.restore(); };

/* ---- the roller coaster, built for this picture: an oval with a lift hill at the back, a curving drop, a loop and a camelback in front ---- */
const coaster = (cx, cz) => { const P = [], Q = 1.55, add = (u, v, y, post = 0) => P.push({ x: cx + u * Q, z: cz + v * Q, y: y * Q, post }), sm = t => t * t * (3 - 2 * t), HP = Math.PI / 2;
  for (let i = 0; i <= 12; i++) { const a = Math.PI + i / 12 * HP; add(-150 + 70 * Math.cos(a), 70 * Math.sin(a), 14 - 4 * i / 12); }                                  /* the far half of the west turn, from its west end round to the back */
  for (let i = 1; i <= 6; i++) add(-150 + i * 6.6, -70, 10);                                                                                                   /* the station */
  for (let i = 1; i <= 30; i++) { const t = i / 30, f = t < .12 ? t * t / .24 : t > .9 ? .84 + (t - .9) - (t - .9) ** 2 / .2 : t - .06; add(-110 + t * 220, -70, 10 + 122 * f / .89, i % 3 === 0 ? 2 : 0); }   /* the lift hill */
  for (let i = 1; i <= 26; i++) { const t = i / 26, a = -HP + t * Math.PI; add(110 + 70 * Math.cos(a), 70 * Math.sin(a), 14 + 118 * (1 - sm(clamp((t - .1) / .9))), i % 3 === 0 ? 1 : 0); }   /* over the top, and down round the east end */
  for (let i = 1; i <= 9; i++) { const t = i / 9; add(110 - t * 110, 70 - 7 * t, 14 - 6 * sm(t)); }                                                              /* the run to the loop */
  for (let i = 1; i <= 40; i++) { const a = i / 40 * TAU; add(-50 * Math.sin(a), 63 + 14 * i / 40, 8 + 50 * (1 - Math.cos(a)), i === 10 || i === 30 ? 1 : 0); }   /* the loop */
  for (let i = 1; i <= 22; i++) { const t = i / 22, u = -t * 150, k = clamp((-u - 18) / 114); add(u, 77 - 7 * t, 8 + 66 * Math.sin(k * Math.PI) ** 2, i % 3 === 0 ? 1 : 0); }   /* the camelback */
  for (let i = 1; i <= 12; i++) { const a = HP + i / 12 * HP; add(-150 + 70 * Math.cos(a), 70 * Math.sin(a), 8 + 6 * i / 12); }                                   /* the near half of the west turn */
  return P; };

export function makeWait() {
  const canvas = document.createElement('canvas'), out = { canvas, draw, want() { if (!made && !busy) load(); }, free() { if (!made || busy) return; made = false; for (const c of [dim, lit, sheet, townC, canvas]) gone(c); dim = lit = sheet = townC = null; D = null; B = []; M = []; N = []; cut = null; snow = null; }, get ready() { if (!busy && (!made || snowy() !== snow)) load(); return made; } }; canvas.width = canvas.height = 1; canvas.setAttribute('aria-hidden', 'true');
  const g = canvas.getContext('2d');
  let dim = null, lit = null, sheet = null, townC = null, D = null, B = [], M = [], N = [], cut = null, snow = false, made = false, busy = false, big = 0, townR = 0, townBox = null, ride = null;

  /* what the plan's picture holds: where the water is, and where the land is roughest (its peaks) */
  const scan = (img, b) => { const w = img.width >> 1, h = img.height >> 1, c = mk(w, h), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data, od = x.createImageData(w, h), o = od.data, CW = Math.ceil(w / 4), CH = Math.ceil(h / 4), rough = new Float32Array(CW * CH), wet = new Uint8Array(CW * CH);
    for (let j = 0, i = 0; j < h; j++) for (let k = 0; k < w; k++, i += 4) { const r = d[i], bl = d[i + 2], ci = (j >> 2) * CW + (k >> 2);
      if (bl > 165 && bl - r > 55) { wet[ci] = 1; o[i] = o[i + 1] = o[i + 2] = o[i + 3] = 255; } else if (k && j) { const l = r + d[i + 1] + bl, a = i - 4, u = i - w * 4; rough[ci] += Math.abs(l - d[a] - d[a + 1] - d[a + 2]) + Math.abs(l - d[u] - d[u + 1] - d[u + 2]); } }
    x.putImageData(od, 0, 0);
    const sx = (b.x1 - b.x0) / w, sz = (b.z1 - b.z0) / h, wetAt = (X, Z) => { const k = Math.floor((X - b.x0) / sx) >> 2, j = Math.floor((Z - b.z0) / sz) >> 2; return k < 0 || j < 0 || k >= CW || j >= CH ? 0 : wet[j * CW + k]; };
    /* the peaks: the roughest spots, away from the water, from downtown and from each other */
    const cand = []; for (let j = 2; j < CH - 2; j++) for (let k = 2; k < CW - 2; k++) { let s = 0, dry = true; for (let a = -2; a <= 2; a++) for (let e = -2; e <= 2; e++) { const q = (j + a) * CW + k + e; s += rough[q]; if (wet[q]) dry = false; } const X = b.x0 + (k + .5) * 4 * sx, Z = b.z0 + (j + .5) * 4 * sz; if (dry && X > X0 + 220 && X < X1 - 220 && Z > Z0 + 260 && Z < Z1 - 200 && Math.hypot(X, Z * 1.6) > 620) cand.push([s, X, Z]); }
    cand.sort((p, q) => q[0] - p[0]); const peaks = []; if (cand.length) for (const c of cand) { if (peaks.length >= 7 || c[0] < cand[0][0] * .42) break; if (peaks.every(p => Math.hypot(p[1] - c[1], p[2] - c[2]) > 330)) peaks.push(c); }
    return { mask: c, wetAt, peaks: peaks.map(p => ({ x: p[1], z: p[2], s: .72 + .5 * Math.sqrt(p[0] / cand[0][0]) })) }; };

  /* the land in colour: everything that lies on it and never moves */
  const paint = (img, sc) => { const WET = [...(D.RV || []), ...(D.FL ? [D.FL] : [])], PK = D.parkAt || { x: 1e7, z: 1e7, r: 0 }, AP = D.airport, BA = D.baseAt; const c = mk(W, H), q = c.getContext('2d'), b = D.country, rnd = dice(20261224), put = () => q.drawImage(img, b.x0, b.z0, b.x1 - b.x0, b.z1 - b.z0), DEEP = 30;
    const side = snow ? ['#f7fafe', '#a8adb9', '#8a8f9c', '#6b6f7d', '#4c4f5c'] : ['#7cc05c', '#a07a4e', '#8a6841', '#6f5233', '#4f3a25'];
    for (let i = DEEP; i > 0; i--) { q.save(); q.translate(0, i); slab(q); q.fillStyle = side[i <= 3 ? 0 : i <= 9 ? 1 : i <= 17 ? 2 : i <= 24 ? 3 : 4]; q.fill(); q.restore(); }
    q.globalCompositeOperation = 'source-atop'; { const s = q.createLinearGradient(60, 0, W - 40, 0); s.addColorStop(0, 'rgba(255,244,214,.20)'); s.addColorStop(.5, 'rgba(0,0,0,0)'); s.addColorStop(1, 'rgba(6,8,30,.36)'); q.fillStyle = s; q.fillRect(0, 0, W, H); } q.globalCompositeOperation = 'source-over';
    q.save(); slab(q); q.clip(); flat(q); put(); q.globalCompositeOperation = snow ? 'multiply' : 'overlay'; q.globalAlpha = snow ? .6 : .42; put(); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over';
    if (snow) { q.globalCompositeOperation = 'multiply'; q.fillStyle = '#eaf2ff'; q.fillRect(X0 - 400, Z0 - 400, X1 - X0 + 800, Z1 - Z0 + 800); q.globalCompositeOperation = 'source-over'; }
    /* the lakes: a shore round them, deeper towards the near bank, and a little shine */
    { const w = sc.mask.width, h = sc.mask.height, rim = mk(w, h), r = rim.getContext('2d'), wat = mk(w, h), a = wat.getContext('2d'), on = k => q.drawImage(k, b.x0, b.z0, b.x1 - b.x0, b.z1 - b.z0);
      for (let i = 0; i < 10; i++) { const t = i / 10 * TAU; r.drawImage(sc.mask, Math.cos(t) * 1.4, Math.sin(t) * 1.4); } r.globalCompositeOperation = 'source-in'; r.fillStyle = snow ? '#ffffff' : '#efe2b4'; r.fillRect(0, 0, w, h); q.globalAlpha = snow ? .95 : .9; on(rim); q.globalAlpha = 1;
      a.drawImage(sc.mask, 0, 0); a.globalCompositeOperation = 'source-in'; const wg = a.createLinearGradient(0, h * .12, 0, h * .9); wg.addColorStop(0, snow ? '#8fd3f2' : '#86d6f4'); wg.addColorStop(1, snow ? '#3f93d6' : '#3893dd'); a.fillStyle = wg; a.fillRect(0, 0, w, h);
      a.globalCompositeOperation = 'source-atop'; a.lineCap = 'round'; a.strokeStyle = 'rgba(255,255,255,.36)'; a.lineWidth = .9; a.beginPath(); for (let i = 0; i < 520; i++) { const x = rnd() * w, y = rnd() * h, l = 3.5 + rnd() * 6; a.moveTo(x, y); a.quadraticCurveTo(x + l / 2, y - 1.2, x + l, y); } a.stroke();
      on(wat);
      /* asleep, the shores are drawn as a thin light line */
      r.globalCompositeOperation = 'destination-out'; r.drawImage(sc.mask, 0, 0); r.globalCompositeOperation = 'source-in'; r.fillStyle = '#9fd8ff'; r.fillRect(0, 0, w, h); cut = rim; gone(wat); }
    /* the rivers */
    q.lineCap = q.lineJoin = 'round'; for (const [w, k] of [[23, snow ? '#ffffff' : '#e9dcae'], [14, '#58a8e6']]) { q.strokeStyle = k; q.lineWidth = w; for (const R of WET) { line(q, R); q.stroke(); } }
    /* the fields, the park, the rink, the runway, the launch pad, the fairground */
    const rows = (x, z, w, d, a, base, stripe, n) => { q.save(); q.translate(x, z); q.rotate(a); rr(q, -w / 2, -d / 2, w, d, 16); q.fillStyle = base; q.fill(); q.clip(); q.strokeStyle = stripe; q.lineWidth = d / n * .5; q.beginPath(); for (let i = 0; i < n; i++) { const y = -d / 2 + (i + .5) * d / n; q.moveTo(-w / 2, y); q.lineTo(w / 2, y); } q.stroke(); q.restore(); q.save(); q.translate(x, z); q.rotate(a); rr(q, -w / 2, -d / 2, w, d, 16); q.strokeStyle = 'rgba(40,50,30,.28)'; q.lineWidth = 3; q.stroke(); q.restore(); };
    const at = n => D.marks.find(m => m.n === n);
    { let m = at('Tournesols'); if (m) rows(m.x, m.z + 70, 250, 150, -.12, snow ? '#f1ead2' : '#f2c531', snow ? '#d9c98f' : '#d89a12', 9);
      m = at('Vignoble'); if (m) rows(m.x + 20, m.z + 78, 250, 160, .1, snow ? '#e6ecdf' : '#8fc063', snow ? '#a9b79b' : '#4f8f3a', 11);
      m = at('Lavande'); if (m) rows(m.x, m.z + 72, 240, 150, -.08, snow ? '#e9e4f6' : '#b79cf0', snow ? '#b9a8e0' : '#7b5bd0', 10);
      m = at('Labyrinthe'); if (m) { q.save(); q.translate(m.x, m.z + 86); rr(q, -90, -90, 180, 180, 10); q.fillStyle = snow ? '#dfeadf' : '#3f8f4c'; q.fill(); q.strokeStyle = snow ? '#7fa387' : '#cfe8b8'; q.lineWidth = 9; q.lineCap = 'butt'; for (let i = 0; i < 4; i++) { const r = 74 - i * 20; q.beginPath(); q.moveTo(-r + (i % 2 ? 0 : 26), -r); q.lineTo(r, -r); q.lineTo(r, r); q.lineTo(-r, r); q.lineTo(-r, -r + (i % 2 ? 26 : 0)); q.stroke(); } q.restore(); q.lineCap = 'round'; } }
    { const P = PK; q.fillStyle = snow ? '#e3efe2' : '#6fbf5a'; q.beginPath(); q.arc(P.x, P.z, P.r + 26, 0, TAU); q.fill(); q.strokeStyle = snow ? '#b9c9c4' : '#f3ead0'; q.lineWidth = 7; q.beginPath(); q.arc(P.x, P.z, P.r * .62, 0, TAU); q.moveTo(P.x - P.r - 20, P.z); q.lineTo(P.x + P.r + 20, P.z); q.moveTo(P.x, P.z - P.r - 20); q.lineTo(P.x, P.z + P.r + 20); q.stroke(); q.fillStyle = '#5fb6ea'; q.beginPath(); q.arc(P.x, P.z, 20, 0, TAU); q.fill();
      const k = at('Patinoire'); if (k) { rr(q, k.x - 44, k.z + 18, 88, 54, 22); q.fillStyle = '#d9f1fb'; q.fill(); q.strokeStyle = '#ffffff'; q.lineWidth = 6; q.stroke(); q.strokeStyle = 'rgba(90,160,210,.6)'; q.lineWidth = 2; q.beginPath(); q.moveTo(k.x, k.z + 20); q.lineTo(k.x, k.z + 70); q.stroke(); } }
    if (AP) { const P = AP, z = P.z + P.run, w = 30; rr(q, P.x - P.len / 2 - 14, z - w / 2 - 8, P.len + 28, w + 16, 12); q.fillStyle = snow ? '#dfe6ee' : '#9fca7c'; q.fill(); q.fillStyle = '#4d535c'; q.fillRect(P.x - P.len / 2, z - w / 2, P.len, w); q.strokeStyle = '#f4f4f0'; q.lineWidth = 3.4; q.setLineDash([20, 16]); q.beginPath(); q.moveTo(P.x - P.len / 2 + 26, z); q.lineTo(P.x + P.len / 2 - 26, z); q.stroke(); q.setLineDash([]); q.fillStyle = '#f4f4f0'; for (const e of [-1, 1]) for (let i = 0; i < 4; i++) q.fillRect(P.x + e * (P.len / 2 - 14) - 5, z - w / 2 + 3.5 + i * 6.4, 10, 3.6); rr(q, P.x - 70, P.z - 44, 150, 100, 10); q.fillStyle = snow ? '#c9d2dc' : '#b9bcc0'; q.fill(); q.fillStyle = '#4d535c'; q.fillRect(P.x - 8, P.z + 40, 16, P.run - 50); }
    if (BA) { const P = BA; q.fillStyle = snow ? '#d5dde6' : '#c9c4b4'; q.beginPath(); q.arc(P.x, P.z, 96, 0, TAU); q.fill(); q.strokeStyle = '#f0b429'; q.lineWidth = 9; q.setLineDash([16, 12]); q.beginPath(); q.arc(P.x, P.z, 74, 0, TAU); q.stroke(); q.setLineDash([]); q.fillStyle = '#5a606a'; q.beginPath(); q.arc(P.x, P.z, 42, 0, TAU); q.fill(); }
    if (ride) { rr(q, ride.cx - 400, ride.cz - 172, 760, 332, 130); q.fillStyle = snow ? 'rgba(203,214,229,.72)' : 'rgba(228,215,174,.82)'; q.fill(); }
    { const x = 1330, z = 1130, r = 118, far = snow ? 'rgba(70,90,120,.34)' : 'rgba(30,70,40,.3)', near = snow ? 'rgba(255,255,255,.7)' : 'rgba(250,246,220,.62)'; q.strokeStyle = far; q.lineWidth = 4; q.beginPath(); q.arc(x, z, r * .78, 0, TAU); q.stroke(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8, l = i % 2 ? r * .58 : r, w = i % 2 ? .22 : .2; for (const e of [-1, 1]) { q.fillStyle = e < 0 ? near : far; q.beginPath(); q.moveTo(x + Math.cos(a) * l, z + Math.sin(a) * l); q.lineTo(x + Math.cos(a + e * Math.PI / 2) * l * w * .9, z + Math.sin(a + e * Math.PI / 2) * l * w * .9); q.lineTo(x, z); q.fill(); } } }
    /* the roads: a darker edge, a pale middle; the two highways and the ring a little wider */
    q.lineCap = q.lineJoin = 'round'; for (const [add, k] of [[9, snow ? '#5f6b7c' : '#a8946a'], [0, snow ? '#9aa6b6' : '#fdf6e3']]) { q.strokeStyle = k; D.ROADS.forEach((R, i) => { q.lineWidth = (i < 2 || i === 15 ? 18 : 13) + add; line(q, R); q.stroke(); }); }
    /* downtown: its ground, its avenue and streets, and the shade its houses throw */
    { const t = D.townRect, K = 1.12, x = t.x0 * K, z = t.z0 * K, w = (t.x1 - t.x0) * K, d = (t.z1 - t.z0) * K; rr(q, x - 10, z - 10, w + 20, d + 20, 22); q.fillStyle = snow ? '#c3ccd8' : '#8e9296'; q.fill(); rr(q, x, z, w, d, 14); q.fillStyle = snow ? '#aab4c2' : '#6f7479'; q.fill();
      q.strokeStyle = snow ? '#e9eef5' : '#565b61'; q.lineWidth = 15; q.beginPath(); q.moveTo(x, 0); q.lineTo(x + w, 0); for (const s of [-161, -96, -32, 32, 96, 161]) { q.moveTo(s * K, z); q.lineTo(s * K, z + d); } q.stroke(); q.strokeStyle = snow ? 'rgba(120,135,155,.7)' : '#f6d95a'; q.lineWidth = 1.6; q.setLineDash([9, 8]); q.beginPath(); q.moveTo(x, 0); q.lineTo(x + w, 0); q.stroke(); q.setLineDash([]);
      q.fillStyle = 'rgba(14,20,40,.26)'; q.beginPath(); for (const o of B) if (o.town) q.rect(o.x0 + 2, o.z0 + 2, o.x1 - o.x0 + o.h * .42, o.z1 - o.z0 + o.h * .26); q.fill(); q.beginPath(); for (const o of B) if (!o.town) q.rect(o.x0 + 2, o.z0 + 2, o.x1 - o.x0 + o.h * .5, o.z1 - o.z0 + o.h * .3); q.fill(); }
    q.restore(); plain(q);
    /* what stands on the land without ever rising: the coaster's shadow, the peaks, the woods */
    if (ride) { q.lineCap = q.lineJoin = 'round'; for (const [w, k] of [[9, 'rgba(20,26,48,.06)'], [5, 'rgba(20,26,48,.11)']]) { q.strokeStyle = k; q.lineWidth = w; q.beginPath(); for (const p of ride.P) q.lineTo(px(p.x + p.y * .5, p.z + p.y * .32), py(p.x + p.y * .5, p.z + p.y * .32)); q.closePath(); q.stroke(); } }
    const things = [];
    for (const p of sc.peaks) things.push({ y: py(p.x, p.z), f: () => peak(q, px(p.x, p.z), py(p.x, p.z), p.s, rnd) });
    { /* the woods: clumps, kept off the water, the roads, the town and the places */ const G = 20, GW = Math.ceil((X1 - X0) / G), GH = Math.ceil((Z1 - Z0) / G), full = new Uint8Array(GW * GH), stamp = (x, z, r) => { const a = Math.max(0, (x - r - X0) / G | 0), e = Math.min(GW - 1, (x + r - X0) / G | 0), u = Math.max(0, (z - r - Z0) / G | 0), v = Math.min(GH - 1, (z + r - Z0) / G | 0); for (let j = u; j <= v; j++) for (let i = a; i <= e; i++) full[j * GW + i] = 1; };
      for (const R of [...D.ROADS, ...WET]) for (let i = 0; i + 3 < R.length; i += 2) { const n = Math.max(1, Math.hypot(R[i + 2] - R[i], R[i + 3] - R[i + 1]) / 14 | 0); for (let k = 0; k <= n; k++) stamp(R[i] + (R[i + 2] - R[i]) * k / n, R[i + 1] + (R[i + 3] - R[i + 1]) * k / n, 22); }
      for (const m of D.marks) if (m.i !== 'Ⓜ' && m.i !== '⚓') stamp(m.x, m.z + 40, 120); else stamp(m.x, m.z, 40); stamp(0, 0, 10); for (let x = -420; x <= 420; x += 40) stamp(x, 0, 200); if (AP) for (let x = -220; x <= 220; x += 40) stamp(AP.x + x, AP.z + 50, 90); if (BA) stamp(BA.x, BA.z, 170); stamp(PK.x, PK.z, 60); if (ride) for (let x = -360; x <= 360; x += 60) stamp(ride.cx + x, ride.cz, 215); stamp(1330, 1130, 150); for (const p of sc.peaks) stamp(p.x, p.z - 10, 70);
      const kinds = trees(snow), ST = 36; for (let z = Z0 + 50; z < Z1 - 30; z += ST) for (let x = X0 + 50; x < X1 - 50; x += ST) { const X = x + (rnd() - .5) * 26, Z = z + (rnd() - .5) * 26, n = vn(X / 330 + 11, Z / 330 + 5) * .62 + vn(X / 110 + 3, Z / 110 + 9) * .38, in0 = Math.hypot(X - PK.x, Z - PK.z) < PK.r + 14; if (n < (in0 ? .3 : .565) && !(rnd() < .035)) continue; if (full[((Z - Z0) / G | 0) * GW + ((X - X0) / G | 0)] && !in0) continue; if (sc.wetAt(X, Z) || sc.wetAt(X + 22, Z) || sc.wetAt(X - 22, Z) || sc.wetAt(X, Z + 22) || sc.wetAt(X, Z - 22)) continue; if (in0 && (Math.hypot(X - PK.x, Z - PK.z) < 30 || Math.abs(X - PK.x) < 12 || Math.abs(Z - PK.z) < 12)) continue; const k = kinds.n * rnd() | 0, s = .78 + rnd() * .5; things.push({ y: py(X, Z), f: () => q.drawImage(kinds.c, k * 16, 0, 16, 22, px(X, Z) - 8 * s, py(X, Z) - 19.5 * s, 16 * s, 22 * s) }); }
      things.sort((a, e) => a.y - e.y); for (const t of things) t.f(); gone(kinds.c); }
    /* the light of the day over it all, and the lip of the slab */
    q.save(); slab(q); q.clip(); q.globalCompositeOperation = 'soft-light'; { const l = q.createLinearGradient(240, 60, 960, 640); l.addColorStop(0, 'rgba(255,250,224,.55)'); l.addColorStop(.5, 'rgba(255,255,255,0)'); l.addColorStop(1, 'rgba(20,30,90,.45)'); q.fillStyle = l; q.fillRect(0, 0, W, H); } q.globalCompositeOperation = 'source-over';
    if (snow) { q.fillStyle = 'rgba(255,255,255,.95)'; for (let i = 0; i < 150; i++) { const x = 80 + rnd() * 1040, y = 70 + rnd() * 560, s = .5 + rnd() * 1.1; q.beginPath(); q.moveTo(x - 2.4 * s, y); q.lineTo(x, y - .5 * s); q.lineTo(x + 2.4 * s, y); q.lineTo(x, y + .5 * s); q.moveTo(x, y - 2.4 * s); q.lineTo(x + .5 * s, y); q.lineTo(x, y + 2.4 * s); q.lineTo(x - .5 * s, y); q.fill(); } }
    q.restore(); slab(q); q.strokeStyle = snow ? 'rgba(255,255,255,.95)' : 'rgba(214,244,170,.85)'; q.lineWidth = 1.6; q.stroke(); gone(sc.mask); return c; };

  /* a peak: three rocky heads, the day on their left, a little snow on top */
  const peak = (q, x, y, s, rnd) => { const one = (x, y, w, h) => { const rock = snow ? ['#eef3f9', '#b9c6d8', '#94a5bd'] : ['#cfc3aa', '#9a8d78', '#776b59'], rx = x + w * .09, jag = (a, e, n, k) => { for (let i = 1; i < n; i++) { const t = i / n; q.lineTo(a[0] + (e[0] - a[0]) * t + (rnd() - .5) * k, a[1] + (e[1] - a[1]) * t + (rnd() - .5) * k); } q.lineTo(e[0], e[1]); };
      q.fillStyle = 'rgba(16,24,44,.22)'; q.beginPath(); q.ellipse(x + w * .2, y + h * .03, w * .62, h * .2, 0, 0, TAU); q.fill();
      q.fillStyle = rock[0]; q.beginPath(); q.moveTo(x, y - h); jag([x, y - h], [x - w / 2, y], 4, w * .05); q.quadraticCurveTo(x - w * .2, y + h * .12, rx, y + h * .1); q.closePath(); q.fill();
      q.fillStyle = rock[1]; q.beginPath(); q.moveTo(x, y - h); jag([x, y - h], [x + w / 2, y], 4, w * .05); q.quadraticCurveTo(x + w * .28, y + h * .12, rx, y + h * .1); q.closePath(); q.fill();
      q.fillStyle = rock[2]; q.globalAlpha = .55; q.beginPath(); q.moveTo(x, y - h); q.lineTo(x + w * .2, y - h * .42); q.lineTo(x + w * .08, y - h * .3); q.lineTo(x + w * .3, y - h * .02); q.lineTo(rx, y + h * .1); q.closePath(); q.fill(); q.globalAlpha = 1;
      q.fillStyle = '#ffffff'; q.beginPath(); q.moveTo(x, y - h); q.lineTo(x - w * .17, y - h * .62); q.lineTo(x - w * .08, y - h * .68); q.lineTo(x - w * .03, y - h * .55); q.lineTo(x + w * .05, y - h * .66); q.lineTo(x + w * .11, y - h * .58); q.lineTo(x + w * .16, y - h * .66); q.closePath(); q.fill();
      q.fillStyle = snow ? 'rgba(150,170,200,.5)' : 'rgba(170,185,205,.6)'; q.beginPath(); q.moveTo(x, y - h); q.lineTo(x + w * .05, y - h * .66); q.lineTo(x + w * .11, y - h * .58); q.lineTo(x + w * .16, y - h * .66); q.closePath(); q.fill(); };
    one(x - 30 * s, y - 7 * s, 58 * s, 36 * s); one(x + 34 * s, y - 3 * s, 50 * s, 30 * s); one(x, y + 4 * s, 84 * s, 56 * s); };

  /* four little trees on a strip, to be stamped all over the woods */
  const trees = snow => { const c = mk(64, 22), q = c.getContext('2d'), fir = (x, a, e, cap) => { q.fillStyle = 'rgba(14,24,40,.26)'; q.beginPath(); q.ellipse(x + 9.5, 19.6, 5.4, 1.9, 0, 0, TAU); q.fill(); q.fillStyle = e; q.beginPath(); q.moveTo(x + 8, 1.5); q.lineTo(x + 13.4, 18.8); q.lineTo(x + 2.6, 18.8); q.fill(); q.fillStyle = a; q.beginPath(); q.moveTo(x + 8, 1.5); q.lineTo(x + 8.6, 18.8); q.lineTo(x + 2.6, 18.8); q.fill(); if (cap) { q.fillStyle = '#ffffff'; q.beginPath(); q.moveTo(x + 8, 1.2); q.lineTo(x + 10.4, 8.6); q.lineTo(x + 8.6, 7.4); q.lineTo(x + 7.4, 9.4); q.lineTo(x + 5.5, 8.2); q.fill(); q.beginPath(); q.moveTo(x + 4.6, 13); q.lineTo(x + 7.4, 12); q.lineTo(x + 6.6, 14.6); q.lineTo(x + 3.9, 15.4); q.fill(); } },
      leaf = (x, a, e, hi) => { q.fillStyle = 'rgba(14,24,40,.26)'; q.beginPath(); q.ellipse(x + 9.5, 19.6, 5.6, 2, 0, 0, TAU); q.fill(); q.fillStyle = '#6b4a2c'; q.fillRect(x + 7.2, 13, 1.7, 6.2); q.fillStyle = e; q.beginPath(); q.arc(x + 8, 9.6, 6.3, 0, TAU); q.fill(); q.fillStyle = a; q.beginPath(); q.arc(x + 7, 8.6, 5, 0, TAU); q.fill(); q.fillStyle = hi; q.beginPath(); q.arc(x + 5.8, 7, 2.5, 0, TAU); q.fill(); };
    if (snow) { fir(0, '#3f7d5f', '#2a5c48', true); fir(16, '#4a8a68', '#2f6650', true); fir(32, '#356f58', '#234f40', true); fir(48, '#44826a', '#2c5f4c', true); }
    else { leaf(0, '#58b257', '#34883f', '#8fd67c'); leaf(16, '#69bf5c', '#3d9146', '#a4e08a'); fir(32, '#3f9a58', '#27703f', false); leaf(48, '#4aa650', '#2b7a3a', '#7fcb72'); }
    return { c, n: 4 }; };

  /* a house: its front, its side in shade, its roof; fine adds its floors and its edge of light */
  const box = (q, o, k, fine) => { const y = o.h * k * S, ax = px(o.x0, o.z1), ay = py(o.x0, o.z1), bx = px(o.x1, o.z1), by = py(o.x1, o.z1), cx = px(o.x1, o.z0), cy = py(o.x1, o.z0), dx = px(o.x0, o.z0), dy = py(o.x0, o.z0);
    q.fillStyle = o.front; q.beginPath(); q.moveTo(ax, ay); q.lineTo(bx, by); q.lineTo(bx, by - y); q.lineTo(ax, ay - y); q.fill();
    q.fillStyle = o.side; q.beginPath(); q.moveTo(bx, by); q.lineTo(cx, cy); q.lineTo(cx, cy - y); q.lineTo(bx, by - y); q.fill();
    if (fine && y > 9 && bx - ax > 2.6) { q.strokeStyle = o.glass; q.lineWidth = .9; q.beginPath(); for (let h = 3.2; h < y - 1.5; h += 3.1) { q.moveTo(ax + .7, ay - h + (by - ay) * .06); q.lineTo(bx - .5, by - h); } q.stroke(); }
    q.fillStyle = o.roof; q.beginPath(); q.moveTo(ax, ay - y); q.lineTo(bx, by - y); q.lineTo(cx, cy - y); q.lineTo(dx, dy - y); q.fill();
    if (fine) { q.strokeStyle = 'rgba(255,255,255,.5)'; q.lineWidth = .7; q.beginPath(); q.moveTo(ax, ay - y); q.lineTo(bx, by - y); q.stroke(); if (o.mark) o.mark(q, { ax, ay, bx, by, cx, cy, y }); } };

  /* the sheet of cut-outs: the coaster once, the pins at the size the screen wants */
  const pins = u => { big = u; const q = sheet.getContext('2d'); q.clearRect(0, 260, sheet.width, sheet.height - 260); let i = 0; for (const m of M) { if (!m.pin) continue; const r = (m.k ? 12 : 16.5) * u, w = Math.ceil(r * 3.3 + 16), h = Math.ceil(r * 2.62 + 16), col = i % 6, row = i / 6 | 0; m.s = [col * 96 + 2, 262 + row * 86, w, h, w / 2, h - 7]; pin(q, m.s[0] + w / 2, m.s[1] + h - 7, r, m.pin, m.lean || 0); i++; } };
  const build = () => { sheet = mk(580, 262 + 86 * Math.ceil(M.filter(m => m.pin).length / 6)); const q = sheet.getContext('2d'); if (!ride) return; const P = ride.P, x0 = Math.min(...P.map(p => px(p.x, p.z))) - 14, y0 = Math.min(...P.map(p => py(p.x, p.z, p.y))) - 14, X = p => px(p.x, p.z) - x0, Y = p => py(p.x, p.z, p.y) - y0, G = p => py(p.x, p.z) - y0;
    const steel = snow ? ['#8493a8', '#dfe7f0'] : ['#8a94a3', '#f2f4f7'], post = p => { q.strokeStyle = steel[0]; q.lineWidth = 2.4; q.beginPath(); q.moveTo(X(p), Y(p)); q.lineTo(X(p), G(p)); q.stroke(); q.strokeStyle = steel[1]; q.lineWidth = 1; q.beginPath(); q.moveTo(X(p) - .5, Y(p)); q.lineTo(X(p) - .5, G(p)); q.stroke(); };
    q.lineCap = 'butt'; q.lineJoin = 'round';
    /* the station, at the foot of the lift */
    { const a = P[13], e = P[19], o = { x0: a.x - 6, x1: e.x + 4, z0: a.z - 22, z1: a.z + 14, h: 30, front: '#f3ead7', side: '#cbbfa5', roof: '#2fb8a6', glass: 'rgba(40,60,90,.35)' }, sh = (x, z, y) => [px(x, z) - x0, py(x, z, y) - y0]; const y = o.h * S, pts = [[o.x0, o.z1], [o.x1, o.z1], [o.x1, o.z0], [o.x0, o.z0]].map(p => sh(p[0], p[1], 0)); q.fillStyle = o.front; q.beginPath(); q.moveTo(...pts[0]); q.lineTo(...pts[1]); q.lineTo(pts[1][0], pts[1][1] - y); q.lineTo(pts[0][0], pts[0][1] - y); q.fill(); q.fillStyle = o.side; q.beginPath(); q.moveTo(...pts[1]); q.lineTo(...pts[2]); q.lineTo(pts[2][0], pts[2][1] - y); q.lineTo(pts[1][0], pts[1][1] - y); q.fill(); q.fillStyle = o.roof; q.beginPath(); q.moveTo(pts[0][0] - 2, pts[0][1] - y + 1); q.lineTo(pts[1][0] + 2, pts[1][1] - y + 1); q.lineTo(pts[2][0] + 2, pts[2][1] - y - 1); q.lineTo(pts[3][0] - 2, pts[3][1] - y - 1); q.fill(); }
    /* the track, a stretch at a time from the far side to the near one: its posts first, then its dark edge, its red, its light */
    { const L = P.filter(p => p.post === 2 && p.y > 30); q.strokeStyle = steel[0]; q.lineWidth = .8; q.beginPath(); for (let i = 0; i + 1 < L.length; i++) { const a = L[i], e = L[i + 1]; q.moveTo(X(a), Y(a) + 2); q.lineTo(X(e), G(e)); q.moveTo(X(e), Y(e) + 2); q.lineTo(X(a), G(a)); } q.stroke(); }
    for (let i = 0; i < P.length; i += 4) { const n = Math.min(P.length - 1, i + 4), seg = P.slice(i, n + 1); if (n === P.length - 1) seg.push(P[0]); for (const p of seg.slice(0, -1)) if (p.post && p.y > 12) post(p);
      for (const [w, k, dy] of [[5.8, '#7c1224', 0], [3.7, '#ef3b53', -.2], [1.2, '#ffa0ad', -1.1]]) { q.strokeStyle = k; q.lineWidth = w; q.beginPath(); for (const p of seg) q.lineTo(X(p), Y(p) + dy); q.stroke(); }
      /* the train, on its way up */
      if (i === 48) for (let c = 0; c < 4; c++) { const a = P[35 + c * 2], e = P[36 + c * 2], t = Math.atan2(Y(e) - Y(a), X(e) - X(a)); q.save(); q.translate((X(a) + X(e)) / 2, (Y(a) + Y(e)) / 2 - 3.1); q.rotate(t); q.fillStyle = '#1d2a44'; q.fillRect(-3.9, -1.4, 7.8, 3.6); q.fillStyle = c ? '#ffd23f' : '#ffb01f'; q.fillRect(-3.5, -3.4, 7, 3.6); q.fillStyle = '#fff6c8'; q.fillRect(-3.5, -3.4, 7, 1); q.restore(); } }
    ride.s = [0, 0, Math.ceil(Math.max(...P.map(p => X(p))) + 14), Math.ceil(Math.max(...P.map(p => G(p))) + 12), px(ride.cx, ride.cz) - x0, py(ride.cx, ride.cz + 100) - y0]; };

  /* Ray may choose the season after the page has opened: the picture follows */
  const load = async () => { busy = true; snow = snowy(); try { const bmp = fetch(here(snow ? 'land/plan-neige.webp' : 'land/plan-ete.webp')).then(r => r.blob()).then(b => createImageBitmap(b)); D = await (await fetch(here('land/plan.json'))).json(); const img = await bmp;
    const wall = snow ? ['#c9725a', '#e6c79a', '#9db4cc', '#e2dbd0', '#b9604f', '#7fa598', '#e3ad6e', '#a591c0', '#d7907a', '#c2ccd6'] : ['#d2694a', '#ecc98f', '#8fb0d0', '#e6dfd2', '#bd5843', '#72a594', '#e8a85a', '#a48cc4', '#de8f72', '#b9c4cf'], glass = ['#7fa9d6', '#6fb7c9', '#93a6c4'], K = 1.12;
    const dress = (q, i, town) => { const tall = q[4] > 42, c = tall ? glass[i % 3] : wall[(i * 7 + (q[4] * 10 | 0)) % wall.length], k = town ? K : 1, lift = town ? 2.1 : q[4] > 100 ? 1 : 1.7; return { town, x0: q[0] * k, x1: q[1] * k, z0: q[2] * k, z1: q[3] * k, h: q[4] * lift, d: reach((q[0] + q[1]) / 2 * k, (q[2] + q[3]) / 2 * k), key: depth((q[0] + q[1]) / 2, (q[2] + q[3]) / 2), roof: snow ? '#f6f9fd' : shade(c, tall ? 1.3 : 1.2), front: shade(c, tall ? 1 : .95), side: shade(c, .64), glass: tall ? 'rgba(255,255,255,.4)' : 'rgba(40,30,30,.22)' }; };
    B = D.solids.map((q, i) => { const town = q[4] > 4 && Math.abs(q[0]) < 380 && Math.abs(q[2]) < 150; return dress(q, i, town); }).filter(o => o.town || (o.x0 > X0 && o.x1 < X1 && o.z0 > Z0 && o.z1 < Z1));
    if (D.airport) { const P = D.airport; B.push(dress([P.x - 60, P.x + 50, P.z - 34, P.z + 30, 11], 3, false), dress([P.x + 58, P.x + 72, P.z + 6, P.z + 20, 30], 9, false)); }
    for (const o of B) if (!o.town) { if (o.h > 100) Object.assign(o, { front: '#eef2f6', side: '#b3bdc9', roof: '#f8fafc', mark: (q, m) => { q.fillStyle = '#2d5fd0'; q.fillRect((m.ax + m.bx) / 2 - 1.6, (m.ay + m.by) / 2 - m.y + 3, 3.2, m.y - 6); } }); else if (o.x0 > 400 && o.z0 > 40) Object.assign(o, { front: '#f4f6f8', side: '#bcc6d0', roof: snow ? '#f6f9fd' : '#dfe7ee', mark: (q, m) => { const x = (m.ax + m.cx) / 2, y = (m.ay + m.cy) / 2 - m.y; q.fillStyle = '#e23d4b'; q.fillRect(x - 1, y - 2.6, 2, 5.2); q.fillRect(x - 3.2, y - .9, 6.4, 1.8); } }); else if (o.x0 > 400) Object.assign(o, { front: '#d8413a', side: '#93261f', roof: snow ? '#f6f9fd' : '#5b2a26' }); }
    B.sort((a, b) => a.key - b.key); townR = Math.max(...B.filter(o => o.town).map(o => o.d)) + 50;
    const co = D.marks.find(m => m.i === '🎢'); ride = co ? { cx: co.x + 10, cz: co.z + 96, P: coaster(co.x + 10, co.z + 96), d: reach(co.x + 10, co.z + 96) + 34, key: depth(co.x + 10, co.z + 196) } : null;
    M = D.marks.filter(m => m.i !== '⚓' && m.i !== '🎢' && m.x > X0 && m.x < X1 && m.z > Z0 && m.z < Z1).map(m => { const town = Math.abs(m.x) < 350 && Math.abs(m.z) < 135, k = town ? K : 1, i = m.i.replace(/\uFE0F/g, ''); return { x: m.x * k, z: m.z * k, k: m.k, pin: i === 'Ⓜ' ? null : PINS[i] || PINS[''], d: reach(m.x * k, m.z * k), key: depth(m.x * k, m.z * k) }; });
    { const L = M.filter(m => m.pin).map(m => ({ m, r: m.k ? 12 : 16.5, x: px(m.x, m.z), y: py(m.x, m.z) })), hx = o => o.x + 1.62 * o.r * Math.sin(o.m.lean), hy = o => o.y - 1.62 * o.r * Math.cos(o.m.lean), lim = v => Math.max(-.36, Math.min(.36, v)); for (const o of L) o.m.lean = 0;
      for (let n = 0; n < 30; n++) for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], e = L[j], dx = hx(e) - hx(a), gap = a.r + e.r + 3 - Math.hypot(dx, hy(e) - hy(a)); if (gap <= 0) continue; const s = dx >= 0 ? 1 : -1, t = Math.min(.1, gap / 70); a.m.lean = lim(a.m.lean - s * t); e.m.lean = lim(e.m.lean + s * t); } }
    N = [...M.filter(m => m.pin), ...(ride ? [ride] : [])].sort((a, b) => a.key - b.key);
    const sc = scan(img, D.country); lit = paint(img, sc); if (img.close) img.close();
    /* the land asleep: the same, in the dark, its roads and shores drawn as on a plan, and a faint light beneath the slab */
    dim = mk(W, H); { const q = dim.getContext('2d'); q.drawImage(lit, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(7,14,32,.9)'; q.fillRect(0, 0, W, H); q.globalCompositeOperation = 'source-over';
      q.save(); slab(q); q.clip(); flat(q); const b = D.country; q.globalAlpha = .5; q.drawImage(cut, b.x0, b.z0, b.x1 - b.x0, b.z1 - b.z0); q.globalAlpha = 1; q.lineCap = q.lineJoin = 'round'; q.strokeStyle = 'rgba(120,196,255,.3)'; q.lineWidth = 5; for (const R of D.ROADS) { line(q, R); q.stroke(); } q.strokeStyle = 'rgba(120,196,255,.2)'; q.lineWidth = 9; for (const R of [...(D.RV || []), ...(D.FL ? [D.FL] : [])]) { line(q, R); q.stroke(); } { const t = D.townRect; q.strokeStyle = 'rgba(120,196,255,.45)'; q.lineWidth = 5; rr(q, t.x0 * K, t.z0 * K, (t.x1 - t.x0) * K, (t.z1 - t.z0) * K, 14); q.stroke(); }
      q.restore(); plain(q); slab(q); q.strokeStyle = 'rgba(130,190,250,.5)'; q.lineWidth = 1.5; q.stroke();
      { const s = mk(W / 4, H / 4), k = s.getContext('2d'); k.scale(.25, .25); k.translate(0, 36); k.shadowColor = 'rgba(40,150,235,.62)'; k.shadowBlur = 12; k.shadowOffsetY = 2; slab(k); k.fillStyle = 'rgba(20,70,140,.55)'; k.fill(); q.globalCompositeOperation = 'destination-over'; q.imageSmoothingQuality = 'high'; q.drawImage(s, 0, 0, W, H); q.globalCompositeOperation = 'source-over'; gone(s); } }
    gone(cut); cut = null; build(); big = 0; gone(townC); townC = null; townBox = null; made = true; } catch (e) { console.warn('attente', e); } busy = false; };   /* Dec 2026: fetched and drawn only when a town is being made (it used to hold 15 MB from the first page on) */

  /* downtown once all its houses stand: one picture of it, with its floors and its edges of light */
  const town = () => { const T = B.filter(o => o.town); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const o of T) { x0 = Math.min(x0, px(o.x0, o.z1)); x1 = Math.max(x1, px(o.x1, o.z0)); y0 = Math.min(y0, py(o.x0, o.z0) - o.h * S); y1 = Math.max(y1, py(o.x1, o.z1)); } x0 = Math.floor(x0) - 2; y0 = Math.floor(y0) - 2; townC = mk(Math.ceil(x1 - x0) + 4, Math.ceil(y1 - y0) + 4); const q = townC.getContext('2d'); q.translate(-x0, -y0); for (const o of T) box(q, o, 1, true); townBox = [x0, y0]; };

  function draw(p, text, tall) { if (!made) return; if (canvas.width !== W) canvas.width = W; const hh = tall ? 960 : 780; if (canvas.height !== hh) canvas.height = hh; const u = tall ? 1.375 : 1; if (big !== u) pins(u);
    p = clamp(p); g.clearRect(0, 0, W, hh); g.drawImage(dim, 0, 0); const R = 14 + FAR * Math.pow(p, 1.15), oval = r => { g.beginPath(); g.ellipse(CX, CY, r, r * TILT, 0, 0, TAU); };
    if (p >= 1) g.drawImage(lit, 0, 0); else { g.save(); oval(R + 16); g.clip(); g.globalAlpha = .4; g.drawImage(lit, 0, 0); g.restore(); g.save(); oval(R); g.clip(); g.drawImage(lit, 0, 0); g.restore();
      /* where the colour is arriving: a band of light, and its bright edge */
      g.save(); slab(g); g.clip(); g.globalCompositeOperation = 'lighter'; g.translate(CX, CY); g.scale(1, TILT); const a = Math.max(0, R - 110), e = R + 30, at = (R - a) / (e - a), gr = g.createRadialGradient(0, 0, a, 0, 0, e); const v = snow ? .5 : 1; gr.addColorStop(0, 'rgba(60,235,205,0)'); gr.addColorStop(at * .86, `rgba(60,235,205,${.13 * v})`); gr.addColorStop(at, `rgba(110,245,226,${.5 * v})`); gr.addColorStop(Math.min(1, at + .06), 'rgba(90,235,255,.16)'); gr.addColorStop(1, 'rgba(90,235,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, e, 0, TAU); g.arc(0, 0, a, 0, TAU, true); g.fill(); g.restore();
      g.save(); slab(g); g.clip(); oval(R); g.strokeStyle = 'rgba(214,255,246,.95)'; g.lineWidth = 2; g.stroke(); oval(R); g.strokeStyle = 'rgba(90,240,220,.35)'; g.lineWidth = 6; g.stroke(); g.restore(); }
    /* downtown rises house by house; once it all stands it is one picture */
    if (R > townR) { if (!townC) town(); g.drawImage(townC, townBox[0], townBox[1]); for (const o of B) if (!o.town) { const k = pop((R - o.d) / 46); if (k > 0) box(g, o, k, true); } }
    else for (const o of B) { const k = pop((R - o.d) / 46); if (k > 0) box(g, o, k, false); }
    /* the metro's stops */
    for (const m of M) { if (m.pin) continue; const k = pop((R - m.d) / 60); if (k <= 0) continue; const x = px(m.x, m.z), y = py(m.x, m.z); g.beginPath(); g.arc(x, y, 5.4 * k * u, 0, TAU); g.fillStyle = '#ffffff'; g.fill(); g.beginPath(); g.arc(x, y, 3.5 * k * u, 0, TAU); g.fillStyle = '#2b7bff'; g.fill(); }
    /* the places and the coaster, from the far side to the near one */
    for (const n of N) { const k = pop((R - n.d) / 60); if (k <= 0 || !n.s) continue; const s = n.s; if (n === ride) g.drawImage(sheet, s[0], s[1], s[2], s[3], px(n.cx, n.cz) - s[4] * (.6 + .4 * k), py(n.cx, n.cz + 100) - s[5] * k, s[2] * (.6 + .4 * k), s[3] * k); else g.drawImage(sheet, s[0], s[1], s[2], s[3], px(n.x, n.z) - s[4] * k, py(n.x, n.z) - s[5] * k, s[2] * k, s[3] * k); }
    const n = Math.round(p * 100) + ' %'; g.textBaseline = 'middle';
    if (tall) { g.textAlign = 'center'; g.fillStyle = '#e9f2ff'; g.font = `600 58px ${FACE}`; g.fillText(text, W / 2, 800, W - 40); g.fillStyle = '#8ff5e2'; g.font = `700 84px ${FACE}`; g.fillText(n, W / 2, 896); }
    else { g.font = `600 36px ${FACE}`; const a = Math.min(W - 220, g.measureText(text).width), e = 118, x = (W - a - e - 28) / 2; g.textAlign = 'left'; g.fillStyle = '#e9f2ff'; g.fillText(text, x, 744, W - 220); g.fillStyle = '#8ff5e2'; g.font = `700 38px ${FACE}`; g.fillText(n, x + a + 28, 744); } }
  return out;
}
