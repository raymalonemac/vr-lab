/* ---------------------------------------------------------------------------
   DOWNTOWN — the radio shared by the car and the drone: real stations, one
   player. Each machine shows only a ♪ button; pressing it opens this little
   panel (stations back and forth, on and off, close).
   --------------------------------------------------------------------------- */
import { radioPlayer } from './radio-wake.js';
const SANS = '"Avenir Next", "Helvetica Neue", Arial, sans-serif';
const XMAS = [['Noël · classique', 'https://listen.181fm.com/181-xtraditional_128k.mp3'], ['Noël · rock', 'https://listen.181fm.com/181-xrock_128k.mp3'], ['Noël · soul', 'https://listen.181fm.com/181-xtrue_128k.mp3']];
/* name, address, and other addresses of the same station if the first does not answer */
const REST = [['Rock classique', 'https://listen.181fm.com/181-eagle_128k.mp3'], ['Drum and bass', 'https://bassdrive.radioca.st/stream/1/', 'https://bassdrive.radioca.st/stream', 'https://bassdrive.radioca.st/;'], ['Groove tranquille', 'https://listen.181fm.com/181-chilled_128k.mp3'], ['Années 70', 'https://listen.181fm.com/181-70s_128k.mp3'], ['Radio Paradise', 'https://stream.radioparadise.com/mp3-128'], ['Pop', 'https://listen.181fm.com/181-themix_128k.mp3'], ['Jazz vocal', 'https://listen.181fm.com/181-vocals_128k.mp3']];
export function cityRadio(K) {
  const { THREE, keys, ticks, click } = K, q = new URLSearchParams(location.search).get('noel'), d = new Date(), season = q === '1' || (q !== '0' && (d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() < 8)));
  const STATIONS = season ? [...XMAS, ...REST] : [...REST, ...XMAS], R = { st: 0, on: false, STATIONS, panels: [], onChange: [] }; let el = null, lastRay = null, fails = 0, alt = 1, was = -1;
  const redraw = () => { for (const p of R.panels) if (p.mesh.visible) p.draw(); for (const f of R.onChange) try { f(); } catch (_) {} };
  R.tune = () => { if (!R.on) { if (el) { el.pause(); el.removeAttribute('src'); el.load(); } redraw(); return; }
    if (!el) { el = radioPlayer(); el.addEventListener('error', () => { if (!R.on || !el.getAttribute('src')) return; if (STATIONS[R.st][alt + 1]) { alt++; R.tune(); return; } if (++fails < STATIONS.length) { R.st = (R.st + 1) % STATIONS.length; R.tune(); } }); el.addEventListener('playing', () => { fails = 0; }); }
    if (was !== R.st) { was = R.st; alt = 1; } el.src = STATIONS[R.st][alt]; el.volume = .32; const p = el.play(); if (p && p.catch) p.catch(() => {}); redraw(); };
  R.off = () => { if (R.on) { R.on = false; R.tune(); } for (const p of R.panels) p.close(); };
  R.name = () => (R.on ? '♪ ' + STATIONS[R.st][0] : 'Radio éteinte');
  /* a panel hung on a machine: hidden until its ♪ is pressed */
  R.panel = (parent, x, y, z, rx = 0, w = .46) => { const CW = 512, CH = 300, cv = document.createElement('canvas'); cv.width = CW; cv.height = CH; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, w * CH / CW), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false, transparent: true })); mesh.position.set(x, y, z); mesh.rotation.x = rx; mesh.visible = false; mesh.name = 'city-radio'; mesh.renderOrder = 6; parent.add(mesh); keys.push(mesh);
    const BT = [['◀', 18, 'prev'], ['▶', 140, 'next'], ['⏻', 262, 'pow'], ['✕', 384, 'x']];
    const P = { mesh, draw() { const g = cv.getContext('2d'); g.clearRect(0, 0, CW, CH); g.beginPath(); g.roundRect(4, 4, CW - 8, CH - 8, 30); g.fillStyle = 'rgba(14,10,22,.96)'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#ff9ad0'; g.stroke(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ff9ad0'; g.font = `700 26px ${SANS}`; g.fillText('RADIO', CW / 2, 40); g.fillStyle = '#fff'; g.font = `700 40px ${SANS}`; g.fillText(R.name(), CW / 2, 104, CW - 50);
        for (const [t, bx, id] of BT) { g.beginPath(); g.roundRect(bx, 164, 110, 110, 20); g.fillStyle = id === 'pow' && R.on ? '#2f8f55' : id === 'x' ? '#5a2030' : 'rgba(255,154,208,.2)'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#ff9ad0'; g.stroke(); g.fillStyle = '#fff'; g.font = `800 54px ${SANS}`; g.fillText(t, bx + 55, 222); } tx.needsUpdate = true; },
      open() { mesh.visible = true; P.draw(); }, close() { mesh.visible = false; }, toggle() { if (mesh.visible) P.close(); else P.open(); } };
    mesh.userData = { hover: 0, label: 'Radio', onSelect: () => { const h = lastRay && lastRay.intersectObject(mesh, false)[0]; if (!h || !h.uv) return; const px = h.uv.x * CW, py = (1 - h.uv.y) * CH, b = py > 150 && BT.find(b => px >= b[1] && px <= b[1] + 110); if (!b) return; click();
        if (b[2] === 'x') return P.close(); if (b[2] === 'pow') R.on = !R.on; else { R.st = (R.st + (b[2] === 'next' ? 1 : STATIONS.length - 1)) % STATIONS.length; R.on = true; } fails = 0; R.tune(); } };
    R.panels.push(P); return P; };
  ticks.push((t, dt, hovered, ray) => { lastRay = ray; });
  K.radio = R; return { reset() { R.off(); } };
}
