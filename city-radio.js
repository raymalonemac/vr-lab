/* ---------------------------------------------------------------------------
   DOWNTOWN — the radio shared by the car and the drone: real stations, one
   player. Each machine shows only a ♪ button; pressing it opens this little
   panel (stations back and forth, on and off, close).
   --------------------------------------------------------------------------- */
import { festive } from './season.js';
import { radioPlayerFor } from './radio-wake.js';
import { NOEL, DIAL } from './stations.js';
const SANS = '"Avenir Next", "Helvetica Neue", Arial, sans-serif';
const XMAS = NOEL, REST = DIAL;   /* name, address, and other addresses of the same station if the first does not answer */
export function cityRadio(K) {
  const { THREE, keys, ticks, click } = K, season = festive();
  const STATIONS = season ? [...XMAS, ...REST] : [...REST, ...XMAS], R = { st: 0, on: false, STATIONS, panels: [], onChange: [] }; let el = null, lastRay = null, fails = 0, alt = 1, was = -1;
  const redraw = () => { for (const p of R.panels) if (p.mesh.visible) p.draw(); for (const f of R.onChange) try { f(); } catch (_) {} };
  R.tune = () => { if (!R.on) { if (el) { el.pause(); el.removeAttribute('src'); el.load(); } redraw(); return; }
    if (!el) { el = radioPlayerFor(K.group); el.addEventListener('error', () => { if (!R.on || !el.getAttribute('src')) return; if (STATIONS[R.st][alt + 1]) { alt++; R.tune(); return; } if (++fails < STATIONS.length) { R.st = (R.st + 1) % STATIONS.length; R.tune(); } }); el.addEventListener('playing', () => { fails = 0; }); }
    if (was !== R.st) { was = R.st; alt = 1; } el.src = STATIONS[R.st][alt]; el.volume = .32; const p = el.play(); if (p && p.catch) p.catch(() => {}); redraw(); };
  R.off = () => { if (R.on) { R.on = false; R.tune(); } for (const p of R.panels) p.close(); };
  R.name = () => (R.on ? '♪ ' + STATIONS[R.st][0] : 'Radio éteinte');
  /* a panel hung on a machine: hidden until its ♪ is pressed */
  /* a panel hung on a machine: hidden until its ♪ is pressed. Dec 2026: the very same sheet as on the iPhone (Musique, on/off, close, a tile per station) */
  R.panel = (parent, x, y, z, rx = 0, w = .46) => { w = Math.max(w * 1.45, .6); const CW = 1024, COLS = 3, PAD = 34, GAP = 16, TH = 92, TW = (CW - PAD * 2 - GAP * (COLS - 1)) / COLS, TOP = 172, rows = Math.ceil(STATIONS.length / COLS), CH = TOP + rows * TH + (rows - 1) * GAP + PAD, cv = document.createElement('canvas'); cv.width = cv.height = 2;   /* Dec 2026: no canvas until the board is opened, none once it is closed (three megabytes each, for the drone's and the car's) */ const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, w * CH / CW), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false, transparent: true })); mesh.position.set(x, y + (w * CH / CW - .26) / 2, z); mesh.rotation.x = rx; mesh.visible = false; mesh.name = 'city-radio'; mesh.renderOrder = 6; parent.add(mesh); keys.push(mesh);
    const POW = [CW - PAD - 196, 30, 84], X = [CW - PAD - 88, 30, 84], tile = i => [PAD + (i % COLS) * (TW + GAP), TOP + Math.floor(i / COLS) * (TH + GAP)];
    const round = (g, cx, cy, r, fill) => { g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fillStyle = fill; g.fill(); };
    const P = { mesh, draw() { if (cv.width !== CW) { cv.width = CW; cv.height = CH; } const g = cv.getContext('2d'); g.clearRect(0, 0, CW, CH); g.beginPath(); g.roundRect(4, 4, CW - 8, CH - 8, 52); g.fillStyle = 'rgba(18,16,34,.94)'; g.fill(); g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.16)'; g.stroke();
        g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = '#fff'; g.font = `700 44px ${SANS}`; g.fillText('Musique', PAD + 6, 72);
        { const cx = POW[0] + 42, cy = POW[1] + 42; round(g, cx, cy, 42, R.on ? '#1fbf6c' : 'rgba(255,255,255,.12)'); g.strokeStyle = '#fff'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.arc(cx, cy + 2, 17, -Math.PI / 2 + .75, Math.PI * 1.5 - .75); g.stroke(); g.beginPath(); g.moveTo(cx, cy - 20); g.lineTo(cx, cy - 2); g.stroke(); }
        { const cx = X[0] + 42, cy = X[1] + 42; round(g, cx, cy, 42, 'rgba(255,255,255,.12)'); g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = `600 38px ${SANS}`; g.fillText('✕', cx, cy + 2); }
        g.textAlign = 'left'; g.fillStyle = 'rgba(255,255,255,.72)'; g.font = `500 30px ${SANS}`; g.fillText(R.on ? 'En écoute : ' + STATIONS[R.st][0] : 'Radio éteinte : choisis une station', PAD + 8, 136, CW - PAD * 2);
        STATIONS.forEach((st, i) => { const [tx0, ty0] = tile(i), on = R.on && i === R.st; g.beginPath(); g.roundRect(tx0, ty0, TW, TH, 30); if (on) { const l = g.createLinearGradient(tx0, ty0, tx0 + TW, ty0 + TH); l.addColorStop(0, 'rgba(255,64,160,.9)'); l.addColorStop(1, 'rgba(124,77,255,.9)'); g.fillStyle = l; } else g.fillStyle = 'rgba(255,255,255,.08)'; g.fill(); if (!on) { g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,.1)'; g.stroke(); }
          g.fillStyle = '#fff'; g.font = `600 30px ${SANS}`; g.fillText(st[0], tx0 + 24, ty0 + TH / 2 + 1, TW - 40); });
        tx.needsUpdate = true; },
      open() { mesh.visible = true; P.draw(); }, close() { mesh.visible = false; if (cv.width > 2) { cv.width = cv.height = 2; tx.dispose(); } }, toggle() { if (mesh.visible) P.close(); else P.open(); } };
    mesh.userData = { hover: 0, label: 'Musique', onSelect: () => { const h = lastRay && lastRay.intersectObject(mesh, false)[0]; if (!h || !h.uv) return; const px = h.uv.x * CW, py = (1 - h.uv.y) * CH, inB = b => px >= b[0] && px <= b[0] + b[2] && py >= b[1] && py <= b[1] + b[2];
        if (inB(X)) { click(); return P.close(); } if (inB(POW)) { click(); R.on = !R.on; fails = 0; R.tune(); return; }
        const i = STATIONS.findIndex((_, k) => { const [a, b] = tile(k); return px >= a && px <= a + TW && py >= b && py <= b + TH; }); if (i < 0) return; click(); R.st = i; R.on = true; fails = 0; R.tune(); } };
    R.panels.push(P); return P; };
  ticks.push((t, dt, hovered, ray) => { lastRay = ray; });
  K.radio = R; return { reset() { R.off(); } };
}
