/* BASSLINER303 — the machine.

   The main way to play is a real bass line box on a stand in front of you:
   brushed silver on top, black below, the six knobs every acid record was
   made on (TUNING, CUT OFF FREQ, RESONANCE, ENV MOD, DECAY, ACCENT), a big
   TEMPO and a VOLUME, the thirteen keys, RUN/STOP, the eight PATTERN keys
   that keep and recall your presets, and a GENERATOR strip bolted under the
   knobs with this app's own dice: NOTES, GLIDE, OCTAVE, VARIATION, the bar
   count, the waveform switch, the scale and the effects.

   The panel's print (the silkscreen, the scales round the knobs, the little
   screen) is one canvas laid on the face of a real box; the knobs, keys,
   buttons and lights stand up out of it as real 3D parts, turned and pressed
   by what the instrument is doing. Hit-testing stays on the flat print (the
   room's own surface code), so a knob is pressed exactly where it is drawn.

   No brand: the name on the box is BASSLINER. */

export const PX = 2048, PY = 860;

/* where everything sits on the print, in canvas pixels */
export const KNOBS = [
  /* the six */
  { id: 'tune',     p: 'root',     label: 'TUNING',        x: 140,  y: 205, r: 60 },
  { id: 'cutoff',   p: 'cutoff',   label: 'CUT OFF FREQ',  x: 310,  y: 205, r: 60 },
  { id: 'reso',     p: 'reso',     label: 'RESONANCE',     x: 480,  y: 205, r: 60 },
  { id: 'envmod',   p: 'envmod',   label: 'ENV MOD',       x: 650,  y: 205, r: 60 },
  { id: 'decay',    p: 'decay',    label: 'DECAY',         x: 820,  y: 205, r: 60 },
  { id: 'accent',   p: 'accents',  label: 'ACCENT',        x: 990,  y: 205, r: 60 },
  { id: 'tempo',    p: 'tempo',    label: 'TEMPO',         x: 1190, y: 205, r: 80, big: true },
  { id: 'volume',   p: 'volume',   label: 'VOLUME',        x: 1375, y: 205, r: 60 },
  /* the generator strip */
  { id: 'notes',    p: 'notes',    label: 'NOTES',         x: 140,  y: 410, r: 46, gen: true },
  { id: 'glide',    p: 'slides',   label: 'GLIDE',         x: 290,  y: 410, r: 46, gen: true },
  { id: 'octave',   p: 'octave',   label: 'OCTAVE',        x: 440,  y: 410, r: 46, gen: true },
  { id: 'vari',     p: 'variation',label: 'VARIATION',     x: 590,  y: 410, r: 46, gen: true },
  { id: 'dist',     p: 'distlevel',label: 'DIST',          x: 1560, y: 410, r: 46, gen: true },
  { id: 'delay',    p: 'delsend',  label: 'DELAY',         x: 1725, y: 410, r: 46, gen: true },
  { id: 'reverb',   p: 'revsend',  label: 'REVERB',        x: 1890, y: 410, r: 46, gen: true },
];
export const BARS = [1, 4, 8, 16];
/* a lock on TUNING and on TEMPO: locked, the knob stays where it is, and the keys and presets leave it alone */
export const LOCKS = { tune: { x: 196, y: 112 }, tempo: { x: 1276, y: 104 } };
export const SPOTS = {
  bars:   { x: 690,  y: 382, w: 360, h: 60 },     /* four keys */
  wave:   { x: 1090, y: 370, w: 170, h: 84 },     /* the slide switch */
  scale:  { x: 1290, y: 370, w: 220, h: 84 },     /* ◀ ▶ */
  lcd:    { x: 1480, y: 100, w: 510, h: 210 },
  pats:   { x: 60,   y: 560, w: 640, h: 84 },     /* eight keys */
  write:  { x: 60,   y: 690, w: 120, h: 96 },
  pages:  { x: 200,  y: 690, w: 500, h: 96 },     /* MIX DRUMS SETUP LIGHTS */
  keys:   { x: 760,  y: 548, w: 680, h: 268 },
  back:   { x: 1480, y: 548, w: 110, h: 84 },
  next:   { x: 1600, y: 548, w: 110, h: 84 },
  run:    { x: 1480, y: 660, w: 230, h: 140 },
  gen:    { x: 1740, y: 548, w: 250, h: 252 },
};
export const PAGE_KEYS = [['MIXER', 'MIX'], ['DRUMS', 'DRUMS'], ['SETUP', 'SETUP'], ['LIGHTS', 'LIGHTS']];
const WHITE_OF = [0, 2, 4, 5, 7, 9, 11, 12], BLACK_OF = [1, 3, 6, 8, 10], BLACK_AT = [1, 2, 4, 5, 6];   /* black key n sits after white key BLACK_AT */

/* the keyboard's thirteen keys as rectangles, white first */
export function keyRects() {
  const k = SPOTS.keys, ww = k.w / 8, out = [];
  WHITE_OF.forEach((n, i) => out.push({ n, x: k.x + i * ww + 3, y: k.y, w: ww - 6, h: k.h, black: false }));
  BLACK_OF.forEach((n, i) => out.push({ n, x: k.x + BLACK_AT[i] * ww - ww * .3, y: k.y, w: ww * .6, h: k.h * .58, black: true }));
  return out;
}

const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export function make303({ THREE, face, W, H, lite = false }) {
  const grp = face.grp;
  const toL = (x, y) => [(x / PX - .5) * W, (.5 - y / PY) * H];
  const S = W / PX;                                   /* metres per pixel */

  /* ---- the box under the print ---- */
  const body = new THREE.Group(); grp.add(body);
  const Std = o => lite ? new THREE.MeshLambertMaterial(o) : new THREE.MeshStandardMaterial(o);
  const brushed = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#c9ccd0'; g.fillRect(0, 0, 512, 64); for (let i = 0; i < 900; i++) { const v = 170 + Math.random() * 70; g.fillStyle = `rgba(${v},${v + 2},${v + 6},.35)`; g.fillRect(0, Math.random() * 64, 512, .6 + Math.random()); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const silver = Std({ color: '#d6d9dd', map: brushed, metalness: lite ? 0 : .55, roughness: .38 });
  const black = Std({ color: '#141518', roughness: .62, metalness: lite ? 0 : .1 });
  const D = .07;
  const shell = new THREE.Mesh(new THREE.BoxGeometry(W + .03, H + .03, D), [black, black, silver, black, black, black]);
  shell.position.z = -D / 2 - .002; body.add(shell);
  /* rubber feet and a lip along the front edge */
  const lip = new THREE.Mesh(new THREE.BoxGeometry(W + .04, .018, D + .012), black); lip.position.set(0, -H / 2 - .012, -D / 2); body.add(lip);
  for (const sx of [-1, 1]) { const end = new THREE.Mesh(new THREE.BoxGeometry(.016, H + .04, D + .014), black); end.position.set(sx * (W / 2 + .02), 0, -D / 2); body.add(end); }
  /* the stand it rests on */
  const legM = Std({ color: '#2a2c31', metalness: lite ? 0 : .7, roughness: .3 });
  for (const sx of [-.42, .42]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(.018, .022, 1.0, 12), legM); leg.position.set(sx * W, -H / 2 - .45, -.18); leg.rotation.x = .32; body.add(leg); }

  /* ---- knobs: lathe-turned, black, a white line, a metal ring at the skirt ---- */
  const knobMat = Std({ color: '#0c0d0f', roughness: .35, metalness: lite ? 0 : .05 });
  const knobTop = Std({ color: '#1b1c20', roughness: .22, metalness: lite ? 0 : .1 });
  const ringMat = Std({ color: '#b8bcc4', roughness: .25, metalness: lite ? 0 : .9 });
  const lineMat = new THREE.MeshBasicMaterial({ color: '#f4f4ee' });
  const glowMat = new THREE.MeshBasicMaterial({ color: '#ff5a2a', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const knobGeo = r => { const p = [[0, 0], [r * 1.0, 0], [r * 1.0, r * .14], [r * .86, r * .2], [r * .8, r * .62], [r * .74, r * .7], [0, r * .72]].map(([a, b]) => new THREE.Vector2(a, b)); return new THREE.LatheGeometry(p, lite ? 20 : 36).rotateX(Math.PI / 2); };
  const knobs = {};
  for (const k of KNOBS) {
    const r = k.r * S * .92, [x, y] = toL(k.x, k.y), g = new THREE.Group(); g.position.set(x, y, 0); grp.add(g);
    const spin = new THREE.Group(); g.add(spin);
    const m = new THREE.Mesh(knobGeo(r), knobMat); spin.add(m);
    const top = new THREE.Mesh(new THREE.CircleGeometry(r * .74, lite ? 20 : 32), knobTop); top.position.z = r * .72 + .0005; spin.add(top);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r * .97, r * .035, 6, lite ? 20 : 36), ringMat); ring.position.z = r * .07; spin.add(ring);
    const line = new THREE.Mesh(new THREE.PlaneGeometry(r * .09, r * .6), lineMat); line.position.set(0, r * .38, r * .72 + .001); spin.add(line);
    const side = new THREE.Mesh(new THREE.BoxGeometry(r * .07, r * .02, r * .5), lineMat); side.position.set(0, r * .83, r * .42); spin.add(side);
    const halo = new THREE.Mesh(new THREE.RingGeometry(r * 1.08, r * 1.32, 32), glowMat.clone()); halo.position.z = .001; g.add(halo);
    knobs[k.id] = { g, spin, halo, n: .5, show: .5, lift: 0 };
  }

  /* ---- buttons and keys: real blocks that go down when pressed ---- */
  const rbox = (w, h, d, r) => { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; r = Math.min(r, w / 2, h / 2); s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: !lite, bevelThickness: d * .25, bevelSize: Math.min(w, h) * .06, bevelSegments: 2, curveSegments: 4 }); };
  const btnMats = {
    grey: Std({ color: '#c5c8cc', roughness: .4, metalness: lite ? 0 : .1 }),
    white: Std({ color: '#f2f1ea', roughness: .35 }),
    black: Std({ color: '#151619', roughness: .35 }),
    orange: Std({ color: '#ff7a1a', roughness: .3, emissive: '#3a1000' }),
    red: Std({ color: '#e8322a', roughness: .3, emissive: '#2a0000' }),
  };
  const buttons = {};
  const addBtn = (id, x, y, w, h, mat, d = .012) => { const [lx, ly] = toL(x + w / 2, y + h / 2), g = new THREE.Group(); g.position.set(lx, ly, 0); grp.add(g); const m = new THREE.Mesh(rbox(w * S, h * S, d, .006), mat); m.position.z = 0; g.add(m); buttons[id] = { g, m, d, down: 0, hot: 0 }; return buttons[id]; };
  /* little red LEDs: a dot that lights */
  const ledOff = new THREE.MeshBasicMaterial({ color: '#3a0c0c' });
  const leds = {};
  const addLed = (id, x, y, col = '#ff3020') => { const [lx, ly] = toL(x, y); const on = new THREE.MeshBasicMaterial({ color: col, toneMapped: false }); const m = new THREE.Mesh(new THREE.SphereGeometry(.0055, 10, 6), ledOff); m.position.set(lx, ly, .003); grp.add(m); const glow = new THREE.Mesh(new THREE.CircleGeometry(.016, 16), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); glow.position.set(lx, ly, .004); grp.add(glow); leds[id] = { m, on, glow, v: 0 }; };

  /* pattern keys, write, pages */
  const P8 = SPOTS.pats, pw = (P8.w - 7 * 10) / 8;
  for (let i = 0; i < 8; i++) { addBtn('pat:' + i, P8.x + i * (pw + 10), P8.y, pw, P8.h, btnMats.white); addLed('pat:' + i, P8.x + i * (pw + 10) + pw / 2, P8.y - 22); }
  addBtn('write', SPOTS.write.x, SPOTS.write.y, SPOTS.write.w, SPOTS.write.h, btnMats.red); addLed('write', SPOTS.write.x + SPOTS.write.w / 2, SPOTS.write.y - 18);
  const pgw = (SPOTS.pages.w - 3 * 12) / 4;
  PAGE_KEYS.forEach(([n], i) => { addBtn('page:' + n, SPOTS.pages.x + i * (pgw + 12), SPOTS.pages.y, pgw, SPOTS.pages.h, btnMats.grey); addLed('page:' + n, SPOTS.pages.x + i * (pgw + 12) + pgw / 2, SPOTS.pages.y - 18, '#ffb020'); });
  /* bars */
  const bw = (SPOTS.bars.w - 3 * 10) / 4;
  BARS.forEach((b, i) => { addBtn('bars:' + b, SPOTS.bars.x + i * (bw + 10), SPOTS.bars.y, bw, SPOTS.bars.h, btnMats.grey, .008); addLed('bars:' + b, SPOTS.bars.x + i * (bw + 10) + bw / 2, SPOTS.bars.y - 16); });
  /* the keyboard */
  for (const k of keyRects()) { const b = addBtn('key:' + k.n, k.x, k.y, k.w, k.h, k.black ? btnMats.black : btnMats.white, k.black ? .022 : .012); if (k.black) b.g.position.z = .004; addLed('key:' + k.n, k.x + k.w / 2, k.y + k.h - 20, '#ff3020'); }
  addBtn('back', SPOTS.back.x, SPOTS.back.y, SPOTS.back.w, SPOTS.back.h, btnMats.grey);
  addBtn('next', SPOTS.next.x, SPOTS.next.y, SPOTS.next.w, SPOTS.next.h, btnMats.grey);
  addBtn('run', SPOTS.run.x, SPOTS.run.y, SPOTS.run.w, SPOTS.run.h, btnMats.white, .016); addLed('run', SPOTS.run.x + SPOTS.run.w - 26, SPOTS.run.y + 24, '#30ff60');
  addBtn('gen', SPOTS.gen.x, SPOTS.gen.y, SPOTS.gen.w, SPOTS.gen.h, btnMats.orange, .02);
  addBtn('scale:dn', SPOTS.scale.x, SPOTS.scale.y + 6, 70, 72, btnMats.grey, .008); addBtn('scale:up', SPOTS.scale.x + SPOTS.scale.w - 70, SPOTS.scale.y + 6, 70, 72, btnMats.grey, .008);
  /* the waveform switch: a lever in a slot */
  const lever = new THREE.Mesh(rbox(.024, .03, .016, .005), btnMats.black); { const [lx, ly] = toL(SPOTS.wave.x + 40, SPOTS.wave.y + 42); lever.position.set(lx, ly, 0); } grp.add(lever);
  const leverX = [toL(SPOTS.wave.x + 40, 0)[0], toL(SPOTS.wave.x + SPOTS.wave.w - 40, 0)[0]];
  /* the power light */
  addLed('power', 1985, 56, '#ff2a1a');

  /* ---- the print ---- */
  const print = document.createElement('canvas'); print.width = PX; print.height = PY;
  (function silkscreen() {
    const g = print.getContext('2d');
    /* brushed silver above, black below */
    const sg = g.createLinearGradient(0, 0, 0, 500); sg.addColorStop(0, '#dfe2e5'); sg.addColorStop(1, '#c2c5c9'); g.fillStyle = sg; g.fillRect(0, 0, PX, 500);
    for (let i = 0; i < 2600; i++) { const v = 175 + Math.random() * 60; g.fillStyle = `rgba(${v},${v + 2},${v + 5},.22)`; g.fillRect(0, Math.random() * 500, PX, .5 + Math.random() * 1.2); }
    g.fillStyle = '#121316'; g.fillRect(0, 500, PX, PY - 500);
    for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * .025})`; g.fillRect(Math.random() * PX, 500 + Math.random() * (PY - 500), 2, 2); }
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 496, PX, 6);
    /* the name */
    g.fillStyle = '#16171a'; g.font = '900 64px "Helvetica Neue", Arial, sans-serif'; g.textBaseline = 'alphabetic'; g.fillText('BASSLINER', 60, 82);
    g.font = '500 30px "Helvetica Neue", Arial, sans-serif'; g.fillText('Bass Line 303', 440, 80);
    g.font = 'italic 400 22px "Helvetica Neue", Arial, sans-serif'; g.fillStyle = '#3a3c42'; g.fillText('Computer Controlled', 650, 80);
    g.fillStyle = '#ff6a1a'; g.fillRect(60, 96, 1380, 5);
    g.font = '600 20px "Helvetica Neue", Arial, sans-serif'; g.fillStyle = '#16171a'; g.textAlign = 'right'; g.fillText('POWER', 1965, 64); g.textAlign = 'left';
    /* the scale round each knob: eleven ticks, 0 to 10 */
    for (const k of KNOBS) {
      const R = k.r * 1.32;
      g.strokeStyle = '#16171a'; g.lineWidth = 3;
      for (let i = 0; i <= 10; i++) { const a = (-150 + i * 30 - 90) * Math.PI / 180, r0 = R, r1 = R + (i % 5 ? 9 : 16); g.beginPath(); g.moveTo(k.x + Math.cos(a) * r0, k.y + Math.sin(a) * r0); g.lineTo(k.x + Math.cos(a) * r1, k.y + Math.sin(a) * r1); g.stroke(); }
      g.fillStyle = '#16171a'; g.font = `700 ${k.gen ? 19 : 22}px "Helvetica Neue", Arial, sans-serif`; g.textAlign = 'center';
      if (k.big) { g.save(); g.translate(k.x - R - 30, k.y); g.rotate(-Math.PI / 2); g.fillText(k.label, 0, 0); g.restore(); } else g.fillText(k.label, k.x, k.y + R + (k.gen ? 30 : 38));
      if (k.id === 'tune') { g.font = '600 15px "Helvetica Neue", Arial, sans-serif'; g.fillText('C', k.x - R * .95, k.y + R * .95); g.fillText('B', k.x + R * .95, k.y + R * .95); }
      g.textAlign = 'left';
    }
    /* the generator strip, a darker plate screwed on */
    g.fillStyle = 'rgba(30,32,36,.10)'; g.fillRect(40, 322, 1968, 160); g.strokeStyle = 'rgba(20,20,24,.35)'; g.lineWidth = 2; g.strokeRect(40, 322, 1968, 160);
    for (const [sx, sy] of [[52, 334], [1996, 334], [52, 470], [1996, 470]]) { g.fillStyle = '#8b8f96'; g.beginPath(); g.arc(sx, sy, 7, 0, 7); g.fill(); g.strokeStyle = '#4a4d52'; g.beginPath(); g.moveTo(sx - 5, sy); g.lineTo(sx + 5, sy); g.stroke(); }
    g.fillStyle = '#ff6a1a'; g.font = '800 17px "Helvetica Neue", Arial, sans-serif'; g.textAlign = 'center';
    for (const [t, x] of [['GENERATOR', 26], ['EFFECTS', 1478]]) { g.save(); g.translate(x, 402); g.rotate(-Math.PI / 2); g.fillText(t, 0, 6); g.restore(); }
    g.textAlign = 'left';
    g.fillStyle = '#16171a'; g.font = '700 18px "Helvetica Neue", Arial, sans-serif'; g.textAlign = 'center';
    g.fillText('BARS', SPOTS.bars.x + SPOTS.bars.w / 2, SPOTS.bars.y + SPOTS.bars.h + 50);
    BARS.forEach((b, i) => g.fillText(String(b), SPOTS.bars.x + i * (bw + 10) + bw / 2, SPOTS.bars.y + SPOTS.bars.h + 24));
    g.fillText('WAVEFORM', SPOTS.wave.x + SPOTS.wave.w / 2, SPOTS.wave.y + SPOTS.wave.h + 26);
    g.font = '600 16px "Helvetica Neue", Arial, sans-serif'; g.fillText('SAW', SPOTS.wave.x + 40, SPOTS.wave.y - 6); g.fillText('SQR', SPOTS.wave.x + SPOTS.wave.w - 40, SPOTS.wave.y - 6);
    g.fillStyle = '#2a2c31'; UIrr(g, SPOTS.wave.x + 20, SPOTS.wave.y + 30, SPOTS.wave.w - 40, 24, 12); g.fill();
    g.fillStyle = '#16171a'; g.font = '700 18px "Helvetica Neue", Arial, sans-serif'; g.fillText('SCALE', SPOTS.scale.x + SPOTS.scale.w / 2, SPOTS.scale.y + SPOTS.scale.h + 26);
    /* the screen's bezel */
    const L = SPOTS.lcd; g.fillStyle = '#101113'; UIrr(g, L.x - 12, L.y - 12, L.w + 24, L.h + 24, 18); g.fill();
    /* the lower half, white print on black */
    g.fillStyle = '#e8e8e2'; g.textAlign = 'left'; g.font = '700 20px "Helvetica Neue", Arial, sans-serif';
    g.fillText('PATTERN  ·  PRESETS', SPOTS.pats.x, SPOTS.pats.y - 40);
    for (let i = 0; i < 8; i++) { g.textAlign = 'center'; g.fillText(String(i + 1), P8.x + i * (pw + 10) + pw / 2, P8.y + P8.h + 26); }
    g.fillText('WRITE', SPOTS.write.x + SPOTS.write.w / 2, SPOTS.write.y + SPOTS.write.h + 28);
    PAGE_KEYS.forEach(([, l], i) => g.fillText(l, SPOTS.pages.x + i * (pgw + 12) + pgw / 2, SPOTS.pages.y + SPOTS.pages.h + 28));
    g.font = '600 16px "Helvetica Neue", Arial, sans-serif';
    for (const k of keyRects()) if (!k.black) g.fillText(NAMES[k.n % 12], k.x + k.w / 2, k.y + k.h + 24);
    g.font = '700 20px "Helvetica Neue", Arial, sans-serif';
    g.fillText('BACK', SPOTS.back.x + SPOTS.back.w / 2, SPOTS.back.y - 12);
    g.fillText('NEXT', SPOTS.next.x + SPOTS.next.w / 2, SPOTS.next.y - 12);
    g.fillText('RUN / STOP', SPOTS.run.x + SPOTS.run.w / 2, SPOTS.run.y + SPOTS.run.h + 30);
    g.fillStyle = '#ff7a1a'; g.font = '900 22px "Helvetica Neue", Arial, sans-serif'; g.fillText('GENERATE', SPOTS.gen.x + SPOTS.gen.w / 2, SPOTS.gen.y - 14);
    g.textAlign = 'left';
  })();
  function UIrr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

  /* ---- painting: the print, then the screen ---- */
  function paint(g, st) {
    g.drawImage(print, 0, 0);
    const L = SPOTS.lcd;
    const lg = g.createLinearGradient(0, L.y, 0, L.y + L.h); lg.addColorStop(0, '#9fc23a'); lg.addColorStop(1, '#7fa628'); g.fillStyle = lg; UIrr(g, L.x, L.y, L.w, L.h, 10); g.fill();
    g.fillStyle = 'rgba(20,40,0,.08)'; for (let y = L.y; y < L.y + L.h; y += 4) g.fillRect(L.x, y, L.w, 1.4);
    g.fillStyle = '#1d2a06'; g.textAlign = 'left';
    g.font = '700 64px ui-monospace, "Roboto Mono", monospace'; g.fillText(String(Math.round(st.bpm)).padStart(3, ' '), L.x + 24, L.y + 74);
    g.font = '700 24px ui-monospace, "Roboto Mono", monospace'; g.fillText('BPM', L.x + 160, L.y + 72);
    g.textAlign = 'right'; g.font = '700 44px ui-monospace, "Roboto Mono", monospace'; g.fillText(st.key, L.x + L.w - 24, L.y + 66);
    g.font = '600 24px ui-monospace, "Roboto Mono", monospace'; g.fillText(st.scale.toUpperCase().slice(0, 20), L.x + L.w - 24, L.y + 104);
    g.textAlign = 'left'; g.font = '600 24px ui-monospace, "Roboto Mono", monospace';
    g.fillText(`BARS ${st.bars}  TAKE ${st.take}`, L.x + 24, L.y + 140);
    g.fillText(st.line2.slice(0, 30), L.x + 24, L.y + 180);
    /* step lights along the bottom edge of the screen: sixteen dots, the playing one dark */
    for (const k in LOCKS) lockIcon(g, LOCKS[k].x, LOCKS[k].y, !!(st.locks && st.locks[k]));
    for (let i = 0; i < 16; i++) { g.fillStyle = i === st.step % 16 && st.playing ? '#1d2a06' : 'rgba(29,42,6,.22)'; g.fillRect(L.x + 24 + i * 29, L.y + L.h - 18, 20, 8); }
  }

  function lockIcon(g, x, y, on) {
    g.save(); g.translate(x, y);
    g.fillStyle = on ? '#e8322a' : 'rgba(22,23,26,.18)'; UIrr(g, -4, -4, 44, 44, 10); g.fill();
    g.strokeStyle = on ? '#fff' : '#16171a'; g.lineWidth = 3.4; g.lineCap = 'round';
    g.beginPath(); if (on) g.arc(18, 17, 8, Math.PI, 0); else g.arc(18, 13, 8, Math.PI, -.25); g.stroke();
    g.fillStyle = on ? '#fff' : '#16171a'; UIrr(g, 7, 16, 22, 17, 4); g.fill();
    g.restore();
  }
  /* ---- each frame: knobs turn to their values, buttons go down and come up, lights ---- */
  const ang = n => (0.5 - n) * (300 * Math.PI / 180);
  function update(dt, st) {
    for (const k of KNOBS) {
      const o = knobs[k.id], n = st.knob[k.id] ?? .5; o.show += (n - o.show) * Math.min(1, dt * 18); o.spin.rotation.z = ang(o.show);
      const hot = st.hot === 'k:' + k.id; o.lift += ((hot ? 1 : 0) - o.lift) * Math.min(1, dt * 12); o.g.position.z = o.lift * .004; o.halo.material.opacity = o.lift * .55 + (st.grab === 'k:' + k.id ? .4 : 0);
    }
    for (const id in buttons) { const b = buttons[id], down = st.down === id ? 1 : 0, hot = st.hot === id ? 1 : 0; b.down += (down - b.down) * Math.min(1, dt * 30); b.hot += (hot - b.hot) * Math.min(1, dt * 12); b.g.position.z = (buttons[id].g.userData.z0 ??= b.g.position.z) - b.down * b.d * .7 + b.hot * .002; }
    for (const id in leds) { const L = leds[id], on = st.led(id); L.v += ((on ? 1 : 0) - L.v) * Math.min(1, dt * 20); L.m.material = L.v > .5 ? L.on : ledOff; L.glow.material.opacity = L.v * .55; }
    lever.position.x += (leverX[st.wave === 'square' ? 1 : 0] - lever.position.x) * Math.min(1, dt * 16);
  }

  /* where a press lands: which knob, button, key or switch */
  function hits(add) {
    for (const k of KNOBS) add('k:' + k.id, k.x - k.r * 1.25, k.y - k.r * 1.25, k.r * 2.5, k.r * 2.5, { knob: k });
    for (let i = 0; i < 8; i++) add('pat:' + i, P8.x + i * (pw + 10), P8.y, pw, P8.h);
    add('write', SPOTS.write.x, SPOTS.write.y, SPOTS.write.w, SPOTS.write.h);
    PAGE_KEYS.forEach(([n], i) => add('page:' + n, SPOTS.pages.x + i * (pgw + 12), SPOTS.pages.y, pgw, SPOTS.pages.h));
    BARS.forEach((b, i) => add('bars:' + b, SPOTS.bars.x + i * (bw + 10), SPOTS.bars.y, bw, SPOTS.bars.h));
    add('wave', SPOTS.wave.x, SPOTS.wave.y, SPOTS.wave.w, SPOTS.wave.h);
    add('scale:dn', SPOTS.scale.x, SPOTS.scale.y, 90, SPOTS.scale.h); add('scale:up', SPOTS.scale.x + SPOTS.scale.w - 90, SPOTS.scale.y, 90, SPOTS.scale.h);
    /* black keys after white, so a press on a black key finds it first (the list is searched from the end) */
    for (const k of keyRects()) add('key:' + k.n, k.x, k.y, k.w, k.h);
    for (const id of ['back', 'next', 'run', 'gen']) add(id, SPOTS[id].x, SPOTS[id].y, SPOTS[id].w, SPOTS[id].h);
    for (const k in LOCKS) add('lock:' + k, LOCKS[k].x - 10, LOCKS[k].y - 10, 56, 56);   /* last, so a press on a lock is found before the knob under it */
  }

  return { paint, update, hits, knobs, buttons, leds, body };
}
