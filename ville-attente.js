/* ---------------------------------------------------------------------------
   WHILE THE TOWN IS BEING MADE, you watch it being made: the whole land, the
   very map of the phone (land/plan.json and its picture), lies tilted in the
   dark, and fills with colour from the middle outwards as the work goes on:
   the houses of downtown rise first, then the park, the roller coaster, the
   airport, the rocket and all that the map shows. How far it has come is how
   far the work has really come (ville-vite.js, progress).
   One drawing, used as the page's own picture on a screen and as a board that
   stands before you in a headset.
   --------------------------------------------------------------------------- */
import { snowy } from './season.js';
const W = 1200, X0 = -1700, X1 = 1700, Z0 = -1600, Z1 = 1450, A = .3, TILT = .54, S = .262, CA = Math.cos(A), SA = Math.sin(A), here = u => new URL(u, import.meta.url).href;
const EMOJI = '"Apple Color Emoji", "Noto Color Emoji", "Segoe UI Emoji", sans-serif', FACE = '"Avenir Next", "Helvetica Neue", Arial, sans-serif';
export function makeWait() {
  const canvas = document.createElement('canvas'), out = { canvas, draw, get ready() { if (made && !busy && snowy() !== snow) load(); return made; } }; canvas.width = W; canvas.height = 780; canvas.setAttribute('aria-hidden', 'true');
  const g = canvas.getContext('2d'), CX = W / 2 + 8, CY = 366, px = (x, z) => CX + (x * CA - z * SA) * S, py = (x, z, y = 0) => CY + (x * SA + z * CA) * S * TILT - y * S;
  let dim = null, lit = null, veil = null, D = null, H = [], M = [], T = [], snow = false, made = false, busy = false;
  const layer = () => { const c = document.createElement('canvas'); c.width = W; c.height = 760; return c; }, clamp = v => Math.max(0, Math.min(1, v)), pop = t => t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
  const slab = q => { const r = 120, P = [[X0 + r, Z0], [X1 - r, Z0], [X1, Z0 + r], [X1, Z1 - r], [X1 - r, Z1], [X0 + r, Z1], [X0, Z1 - r], [X0, Z0 + r]], C = [[X1, Z0], [X1, Z1], [X0, Z1], [X0, Z0]]; q.beginPath(); q.moveTo(px(...P[0]), py(...P[0])); for (let i = 0; i < 4; i++) { q.lineTo(px(...P[i * 2 + 1]), py(...P[i * 2 + 1])); q.quadraticCurveTo(px(...C[i]), py(...C[i]), px(...P[(i * 2 + 2) % 8]), py(...P[(i * 2 + 2) % 8])); } q.closePath(); };
  /* the land once in colour and once asleep */
  const ground = (img, b, on) => { const c = layer(), q = c.getContext('2d'); for (let i = 26; i > 0; i--) { q.save(); q.translate(0, i); slab(q); q.fillStyle = on ? (i > 20 ? '#3f2f22' : i > 7 ? '#6b4e35' : '#8a6a45') : i > 7 ? '#0b1422' : '#12203a'; q.fill(); q.restore(); }
    q.save(); slab(q); q.clip(); q.transform(CA * S, SA * S * TILT, -SA * S, CA * S * TILT, CX, CY); q.drawImage(img, b.x0, b.z0, b.x1 - b.x0, b.z1 - b.z0); q.lineCap = q.lineJoin = 'round'; for (const R of D.ROADS) { q.beginPath(); for (let i = 0; i < R.length; i += 2) q.lineTo(R[i], R[i + 1]); q.lineWidth = 15; q.strokeStyle = snow ? '#7d8794' : '#f6eedb'; q.stroke(); } q.fillStyle = '#77797d'; const t = D.townRect; q.fillRect(t.x0, t.z0, t.x1 - t.x0, t.z1 - t.z0); q.restore();
    if (!on) { q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(8,16,32,.86)'; q.fillRect(0, 0, W, 760); q.globalCompositeOperation = 'source-over'; slab(q); q.strokeStyle = 'rgba(110,170,230,.35)'; q.lineWidth = 1.5; q.stroke(); } return c; };
  const reach = (x, z) => Math.hypot(px(x, z) - CX, (py(x, z) - CY) / TILT);
  /* Ray may choose the season after the page has opened: the picture follows */
  const load = async () => { busy = true; snow = snowy(); T = []; try { const bmp = fetch(here(snow ? 'land/plan-neige.webp' : 'land/plan-ete.webp')).then(r => r.blob()).then(b => createImageBitmap(b)); D = await (await fetch(here('land/plan.json'))).json(); const img = await bmp;
    const wall = ['#c96a4a', '#e2c08a', '#8fa9c4', '#d9d3c6', '#b5533f', '#6f9a8d', '#e0a45c', '#9b86b8'], K = 1.12; const shade = (h, k) => { const n = parseInt(h.slice(1), 16); return `rgb(${[n >> 16, n >> 8 & 255, n & 255].map(v => Math.min(255, v * k | 0)).join()})`; };
    H = D.solids.filter(q => q[4] > 4 && Math.abs(q[0]) < 380 && Math.abs(q[2]) < 150).map((q, i) => { const c = wall[(i * 7 + (q[4] * 10 | 0)) % 8]; return { x0: q[0] * K, x1: q[1] * K, z0: q[2] * K, z1: q[3] * K, h: q[4] * 2.1, d: reach((q[0] + q[1]) / 2, (q[2] + q[3]) / 2), roof: snow ? '#f3f7fb' : shade(c, 1.18), front: shade(c, .92), side: shade(c, .66) }; }).sort((a, b) => (a.x0 + a.x1) * SA + (a.z0 + a.z1) * CA - (b.x0 + b.x1) * SA - (b.z0 + b.z1) * CA);
    M = D.marks.filter(m => m.i !== '⚓' && m.x > X0 && m.x < X1 && m.z > Z0 && m.z < Z1).map(m => ({ i: m.i, x: m.x, z: m.z, r: m.i === 'Ⓜ' ? 0 : m.k ? .72 : 1, d: reach(m.x, m.z) })).sort((a, b) => a.x * SA + a.z * CA - b.x * SA - b.z * CA);
    const c = D.coasterPts || []; for (let i = 0; i < c.length; i += 6) if (Math.hypot(c[i] - 820, c[i + 1] + 760) < 345) T.push([c[i], c[i + 1], 46 + 38 * Math.sin(i * .021) + 24 * Math.sin(i * .053 + 1)]);
    dim = ground(img, D.country, false); lit = ground(img, D.country, true); veil = layer(); made = true; } catch (e) { console.warn('attente', e); } busy = false; }; load();
  const FAR = 640;
  function draw(p, text, tall) { if (!made) return; const hh = tall ? 960 : 780; if (canvas.height !== hh) canvas.height = hh; g.clearRect(0, 0, W, hh); g.drawImage(dim, 0, 0); const R = 14 + FAR * Math.pow(clamp(p), 1.15);
    { const q = veil.getContext('2d'); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, W, 760); q.drawImage(lit, 0, 0); if (p < 1) { q.globalCompositeOperation = 'destination-in'; q.save(); q.translate(CX, CY); q.scale(1, TILT); const r = q.createRadialGradient(0, 0, Math.max(0, R - 46), 0, 0, R); r.addColorStop(0, '#000'); r.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = r; q.fillRect(-W, -W, W * 2, W * 2); q.restore(); } g.drawImage(veil, 0, 0); }
    if (p < .995) { g.save(); slab(g); g.clip(); g.beginPath(); g.ellipse(CX, CY, R - 8, (R - 8) * TILT, 0, 0, 7); g.strokeStyle = 'rgba(90,235,215,.75)'; g.lineWidth = 3; g.shadowColor = '#3ff0d8'; g.shadowBlur = 16; g.stroke(); g.restore(); }
    const poly = (c, ...P) => { g.beginPath(); for (let i = 0; i < P.length; i += 2) g.lineTo(P[i], P[i + 1]); g.closePath(); g.fillStyle = c; g.fill(); };
    for (const b of H) { const k = pop((R - b.d) / 46); if (k <= 0) continue; const y = b.h * k, ax = px(b.x0, b.z1), ay = py(b.x0, b.z1), bx = px(b.x1, b.z1), by = py(b.x1, b.z1), cx = px(b.x1, b.z0), cy = py(b.x1, b.z0), dx = px(b.x0, b.z0), dy = py(b.x0, b.z0), u = y * S; poly(b.front, ax, ay, bx, by, bx, by - u, ax, ay - u); poly(b.side, bx, by, cx, cy, cx, cy - u, bx, by - u); poly(b.roof, ax, ay - u, bx, by - u, cx, cy - u, dx, dy - u); }
    { g.lineWidth = 1.4; g.strokeStyle = 'rgba(255,255,255,.75)'; g.beginPath(); T.forEach(([x, z, y], i) => { if (i % 3 || reach(x, z) > R) return; g.moveTo(px(x, z), py(x, z)); g.lineTo(px(x, z), py(x, z, y)); }); g.stroke(); g.lineWidth = 4; g.strokeStyle = '#ff3b4e'; g.beginPath(); let on = false, wx = 0, wz = 0; for (const [x, z, y] of T) { if (Math.hypot(x - wx, z - wz) > 40) on = false; wx = x; wz = z; if (reach(x, z) > R) { on = false; continue; } if (on) g.lineTo(px(x, z), py(x, z, y)); else g.moveTo(px(x, z), py(x, z, y)); on = true; } g.stroke(); }
    g.textAlign = 'center'; g.textBaseline = 'middle'; const big = tall ? 66 : 48; for (const m of M) { const k = pop((R - m.d) / 60); if (k <= 0) continue; const x = px(m.x, m.z), y = py(m.x, m.z); if (!m.r) { g.beginPath(); g.arc(x, y, 5 * k, 0, 7); g.fillStyle = '#2b7bff'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#fff'; g.stroke(); continue; } const s = big * m.r * k; g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(x, y + 2, s * .36, s * .13, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = `${s}px ${EMOJI}`; g.fillText(m.i, x, y - s * .5); }
    const n = Math.round(clamp(p) * 100) + ' %'; g.fillStyle = '#e9f2ff'; if (tall) { g.font = `600 58px ${FACE}`; g.fillText(text, W / 2, 800, W - 40); g.font = `700 84px ${FACE}`; g.fillText(n, W / 2, 896); } else { g.font = `600 36px ${FACE}`; g.fillText(text + '   ' + n, W / 2, 744, W - 40); } }
  return out;
}
