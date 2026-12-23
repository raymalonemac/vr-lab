/* ---------------------------------------------------------------------------
   THE REAL MAP: the whole land as it is built (heights, lakes, rivers, roads,
   rails, every house), with a name on each place and a dot on each player.
   Only to look at, for everybody but Ray (phone.js gives him a button, then a
   touch on the map takes him there: landing() finds the nearest spot fit to stand on). It keeps the land's
   secrets (the alley's drone and car are not drawn, on purpose).

     const M = cityMap(K, { spotOf });
     M.paint(g, x, y, w, h, { cx, cz, k }, folk)   k: pixels for one metre
     M.doorOf(space) -> { x, z }                    where a room stands
   --------------------------------------------------------------------------- */
import { STOPS } from './metro-line.js';
const F = '"Avenir Next", "SF Pro Display", Inter, system-ui, sans-serif', cl = (v, a, b) => Math.max(a, Math.min(b, v));
const DOT = ['#ff4b6a', '#3aa0ff', '#ffb02e', '#a06bff', '#ff7a2a', '#19b88a', '#e05ad0', '#5a6cff'];
export const dotOf = n => { let k = 0; for (const ch of n || '?') k = (k * 31 + ch.charCodeAt(0)) % 997; return DOT[k % 8]; };
export function cityMap(K, { spotOf, names = new Map() }) {
  const W = K.land, B = K.country, T = K.townRect || K.cityRect, snow = W.snow; let base = null;
  /* the ground, once: colour by height, light from the north-west, water */
  const ground = () => { if (base) return base; const n = 620, w = n, h = Math.round(n * (B.z1 - B.z0) / (B.x1 - B.x0)), cv = document.createElement('canvas'), sx = (B.x1 - B.x0) / w, sz = (B.z1 - B.z0) / h; cv.width = w; cv.height = h; const g = cv.getContext('2d'), im = g.createImageData(w, h), H = new Float32Array(w * h);
    for (let j = 0, i = 0; j < h; j++) for (let q = 0; q < w; q++, i++) H[i] = W.raw(B.x0 + (q + .5) * sx, B.z0 + (j + .5) * sz);
    const lo = snow ? [232, 238, 242] : [176, 210, 142], mid = snow ? [214, 224, 232] : [142, 184, 116], hi = snow ? [250, 252, 255] : [196, 186, 160];
    for (let j = 0, i = 0; j < h; j++) for (let q = 0; q < w; q++, i++) { const v = H[i], x = B.x0 + (q + .5) * sx, z = B.z0 + (j + .5) * sz, s = cl(1 + ((H[i] - H[i - (q ? 1 : 0)]) + (H[i] - H[i - (j ? w : 0)])) * .035, .72, 1.2), a = cl(v / 60, 0, 1), b = cl((v - 60) / 120, 0, 1), lake = W.lakeK(x, z); let c = lo.map((p, e) => (p + (mid[e] - p) * a) + (hi[e] - (p + (mid[e] - p) * a)) * b).map(p => p * s);
      if (lake < 1.06) { const f = cl((1.06 - lake) / .06, 0, 1); c = c.map((p, e) => p + ([112, 186, 226][e] - p) * f); } im.data.set([c[0], c[1], c[2], 255], i * 4); }
    g.putImageData(im, 0, 0); return base = cv; };
  const at = k => { try { const s = spotOf(k); return s && Number.isFinite(s.x) ? s : null; } catch (_) { return null; } };
  const doorOf = id => { if (!id || id === 'ville') return null; const s = K.shops.find(o => o.S && o.S.go === id) || K.shops.find(o => o.id === id); if (s) return { x: s.door ? s.door.x : (s.x0 + s.x1) / 2, z: s.zf + s.side * 5 }; return at({ hopital: 'hopital', manoir: 'manoir', caverne: 'cavernes', grange: 'ferme', fermette: 'ferme', orbite: 'fusee' }[id] || id); };
  let marks = null; const places = () => { if (marks && !(K.pending && K.pending())) return marks;   /* while the far country is still being made (the growing bubble), the names are gathered again each time */ const c = K.coasterAt, p = K.parkAt, L = [];
    const add = (i, n, q, k = 0) => { if (q) L.push({ i, n, x: q.x, z: q.z, k }); };
    add('🎢', 'Montagnes russes', c); add('🚀', 'Base spatiale', K.baseAt); add('✈️', 'Aéroport', K.airport); add('👻', 'Manoir', K.manorAt); add('⛽', 'Relais 55', K.truckStopAt); add('🌲', 'Halte du Grand Pré', K.restStopAt); add('⛪', 'Chapelle', K.chapelAt); add('⛺', 'Camping du lac', K.campAt); add('🗼', 'Phare', K.lighthouseAt); add('🔭', 'Tour de guet', K.lookoutAt); add('🗿', 'Pierres levées', K.stonesAt); add('🌻', 'Tournesols', K.sunflowersAt); add('🍇', 'Vignoble', K.vineyardAt); add('🪻', 'Lavande', K.lavenderAt); add('🌀', 'Labyrinthe', K.mazeAt); add('🛞', 'La balançoire', K.oakAt); add('🏚️', 'Tour en ruine', K.ruinAt); add('🪨', 'Cavernes', K.cavernAt); add('🌳', 'Grand parc', p); add('⛸️', 'Patinoire', K.rinkAt, .2); add('🎆', 'Les Grands feux', K.fireAt); add('🔭', 'Belvédère', at('belvedere')); add('🏥', 'Hôpital', K.hospitalAt, .2); add('🚒', 'Caserne', K.stationAt, .2); add('🏗️', 'Chantier', K.siteAt, .2); add('⛵', 'Embarcadère', at('quai'), .2); add('🎯', 'Anneaux', at('anneaux'), .2);
    (K.docks || []).forEach(d => add('⚓', '', { x: d[0], z: d[1] }, .25)); for (const [id, q] of Object.entries(K.metroSpots || {})) { const s = STOPS.find(o => o.id === id); add('Ⓜ', s ? s.n : '', q, .22); }
    for (const s of K.shops) { const go = s.S && s.S.go, nm = (go && names.get(go)) || null; if (nm) L.push({ i: nm[0], n: nm[1], x: (s.x0 + s.x1) / 2, z: s.zf + s.side * 9, k: 1.5, shop: 1 }); } marks = K.pending && K.pending() ? null : L; return L; };
  function paint(g, X, Y, w, h, v, folk = []) { const k = v.k, px = x => X + w / 2 + (x - v.cx) * k, pz = z => Y + h / 2 + (z - v.cz) * k, seen = (x, z, m = 40) => { const a = px(x), b = pz(z); return a > X - m && a < X + w + m && b > Y - m && b < Y + h + m; };
    g.save(); g.beginPath(); g.roundRect(X, Y, w, h, 30); g.clip(); g.fillStyle = '#8fc6e6'; g.fillRect(X, Y, w, h); g.imageSmoothingEnabled = true; g.drawImage(ground(), px(B.x0), pz(B.z0), (B.x1 - B.x0) * k, (B.z1 - B.z0) * k); g.lineCap = g.lineJoin = 'round';
    const line = (P, col, m, least, gap = 1e9) => { g.strokeStyle = col; g.lineWidth = Math.max(least, m * k); g.beginPath(); let on = false, lx = 0, lz = 0; for (const p of P) { const x = Array.isArray(p) ? p[0] : p.x, z = Array.isArray(p) ? p[1] : p.z; if (on && Math.hypot(x - lx, z - lz) < gap) g.lineTo(px(x), pz(z)); else { g.moveTo(px(x), pz(z)); on = true; } lx = x; lz = z; } g.stroke(); };
    for (const r of W.RV) line(r, '#70bae2', 18, 2.5); if (W.FL) line(W.FL, '#70bae2', 10, 2);
    for (const r of W.ROADS) line(r, snow ? '#a3adb8' : '#b9a98a', 10.5, 3.4); for (const r of W.ROADS) line(r, '#fffdf6', 7.5, 2);
    /* town: its streets, then every house by its height */
    g.fillStyle = '#d9dce2'; g.fillRect(px(T.x0), pz(T.z0), (T.x1 - T.x0) * k, (T.z1 - T.z0) * k);
    for (const [x0, x1, z0, z1, t] of K.solids) { if (!seen((x0 + x1) / 2, (z0 + z1) / 2, 60 + 30 * k)) continue; const q = cl(t / 70, 0, 1); g.fillStyle = `rgb(${186 - q * 74},${176 - q * 66},${172 - q * 40})`; g.fillRect(px(x0), pz(z0), (x1 - x0) * k - .4, (z1 - z0) * k - .4); }
    { const q = K.parkAt; if (q) { g.fillStyle = snow ? 'rgba(150,190,160,.5)' : 'rgba(96,168,84,.75)'; g.beginPath(); g.arc(px(q.x), pz(q.z), q.r * k, 0, 7); g.fill(); } }
    { const q = K.airport; if (q) { g.fillStyle = '#9aa2ad'; g.fillRect(px(q.x - q.len / 2), pz(q.z + (q.run || 0) - 11), q.len * k, 22 * k); g.fillStyle = '#b9c0c8'; g.fillRect(px(q.x - q.w / 2), pz(q.z - q.d / 2), q.w * k, q.d * k); } } { const q = K.baseAt; if (q) { g.fillStyle = '#b4b5b2'; g.fillRect(px(q.x - 220), pz(q.z - 220), 440 * k, 440 * k); } }
    if (K.coasterPts && K.coasterPts.length > 2) line([...K.coasterPts, K.coasterPts[0]], '#e0452e', 2.4, 2.2, 60);
    /* names: the far ones always, the small ones as you come closer; never one on top of another */
    g.textAlign = 'center'; g.textBaseline = 'middle'; const used = folk.map(p => [px(p.x), pz(p.z) + 12, 34, 34]), free = (x, y, hw, hh) => !used.some(u => Math.abs(u[0] - x) < u[2] + hw && Math.abs(u[1] - y) < u[3] + hh);
    for (const m of places()) { if (k < m.k || !seen(m.x, m.z)) continue; const x = px(m.x), y = pz(m.z), s = m.shop ? 30 : 38, show = m.n && (!m.shop || k > 2.4); g.font = `700 ${s * .62}px ${F}`; const hw = Math.max(s * .6, show ? g.measureText(m.n).width / 2 + 6 : 0); if (!free(x, y + (show ? 12 : 0), hw, s * (show ? .95 : .55))) continue; used.push([x, y + (show ? 12 : 0), hw, s * (show ? .95 : .55)]);
      if (m.i === 'Ⓜ') { g.fillStyle = '#1b4fc4'; g.beginPath(); g.arc(x, y, s * .42, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = `900 ${s * .5}px ${F}`; g.fillText('M', x, y + 1); } else { g.font = `${s}px ${F}`; g.fillStyle = '#000'; g.fillText(m.i, x, y); }
      if (show) { g.font = `700 ${s * .62}px ${F}`; g.lineWidth = 6; g.strokeStyle = 'rgba(255,255,255,.92)'; g.strokeText(m.n, x, y + s * .95); g.fillStyle = '#1c2436'; g.fillText(m.n, x, y + s * .95); } }
    /* the players: an arrow the way they look; somebody out of the frame waits on its edge */
    const R = 24, seat = []; for (const p of folk) { let x = px(p.x), y = pz(p.z); const out = x < X + 34 || x > X + w - 34 || y < Y + 34 || y > Y + h - 34; if (out) { const dx = x - X - w / 2, dy = y - Y - h / 2, f = Math.min((w / 2 - 38) / Math.max(1, Math.abs(dx)), (h / 2 - 38) / Math.max(1, Math.abs(dy))); x = X + w / 2 + dx * f; y = Y + h / 2 + dy * f; }
      while (seat.some(q => Math.hypot(q[0] - x, q[1] - y) < 30)) { x += 34; } seat.push([x, y]); const col = p.me ? '#12a150' : dotOf(p.name);
      if (Number.isFinite(p.yaw) && !out) { g.save(); g.translate(x, y); g.rotate(-p.yaw); g.fillStyle = col; g.beginPath(); g.moveTo(0, -R * 1.75); g.lineTo(R * .72, -R * .6); g.lineTo(-R * .72, -R * .6); g.fill(); g.restore(); }
      g.globalAlpha = out ? .8 : 1; g.beginPath(); g.arc(x, y, R, 0, 7); g.fillStyle = col; g.fill(); g.lineWidth = 5; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = '#fff'; g.font = `800 ${R}px ${F}`; g.fillText((p.name || '?').trim()[0].toUpperCase(), x, y + 1); g.font = `800 26px ${F}`; g.lineWidth = 7; const ly = y + R + 20 > Y + h - 14 ? y - R - 20 : y + R + 20, hw = g.measureText(p.me ? 'Toi' : p.name).width / 2 + 8, lx = cl(x, X + hw, X + w - hw); g.strokeText(p.me ? 'Toi' : p.name, lx, ly); g.fillStyle = col; g.fillText(p.me ? 'Toi' : p.name, lx, ly); g.globalAlpha = 1; }
    /* a scale, so a distance means something */
    { const m = [10, 20, 50, 100, 200, 500, 1000].find(q => q * k > 90) || 1000; g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.roundRect(X + 18, Y + h - 62, m * k + 36, 46, 14); g.fill(); g.fillStyle = '#1c2436'; g.fillRect(X + 36, Y + h - 28, m * k, 4); g.font = `700 22px ${F}`; g.fillText(m >= 1000 ? '1 km' : m + ' m', X + 36 + m * k / 2, Y + h - 44); }
    g.restore(); }
  /* the nearest place to a point where a person can stand: not in a house, not in the water, not off the land */
  const landing = (x, z) => { x = cl(x, B.x0 + 30, B.x1 - 30); z = cl(z, B.z0 + 30, B.z1 - 30); const free = (a, b) => a > B.x0 + 20 && a < B.x1 - 20 && b > B.z0 + 20 && b < B.z1 - 20 && ![...K.solids, ...(K.allRoofs || [])].some(([x0, x1, z0, z1]) => a > x0 - .9 && a < x1 + .9 && b > z0 - .9 && b < z1 + .9) && !(K.lakeAt && K.lakeAt(a, b)) && W.lakeK(a, b) > 1.03;
    for (let r = 0; r < 260; r += r < 20 ? 1 : 4) for (let i = 0, n = r ? Math.max(8, Math.ceil(r * 1.6)) : 1; i < n; i++) { const q = i / n * Math.PI * 2, a = x + Math.cos(q) * r, b = z + Math.sin(q) * r; if (free(a, b)) return { x: a, z: b }; } return null; };
  return { paint, doorOf, landing, bounds: B };
}
