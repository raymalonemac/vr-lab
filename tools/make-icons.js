/* Draws the app icons for apps that do not ship their own, into icons/.
   node tools/make-icons.js
   Nébule and Pluuume have real icons in their repos; those are copied in by
   hand (icons/nebule.png, icons/pluuume.png: 256 px, corners rounded to
   match) and left alone here.

   Each icon is a rounded tile in the app's colour with one plain symbol of
   what the app does, drawn in light strokes so it reads at the size of a
   thumbnail on a wall. */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const ICONS = {
  chords:   { color: '#4d5fd6', glyph: 'neurons' },
  roboslam: { color: '#14a394', glyph: 'vocoder' },
  tresses:  { color: '#c0485a', glyph: 'braid' },
  leeloo:   { color: '#3e8f6b', glyph: 'modal' },
  shimmers: { color: '#c0782a', glyph: 'rings' },
  billes:   { color: '#8a3fa0', glyph: 'marbles' },
  beatliner1000: { color: '#5b3fd1', glyph: 'steps' },
  tb303gen: { color: '#b9532c', glyph: 'saw' },
  'terra-editor-web': { color: '#5d7a36', glyph: 'knobs' },
  'retro-arcade': { color: '#3b5b9a', glyph: 'joystick' },
  chatroom: { color: '#6a4fd6', glyph: 'chat' }
};

function draw(color, glyph) {
  const S = 512, cv = document.createElement('canvas');
  cv.width = cv.height = S;
  const c = cv.getContext('2d');
  const rr = (x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };

  /* tile: the app colour, lit from the top left, dark at the foot */
  rr(0, 0, S, S, 112); c.save(); c.clip();
  const g = c.createLinearGradient(0, 0, S * 0.6, S);
  g.addColorStop(0, color); g.addColorStop(1, '#0a0d14');
  c.fillStyle = g; c.fillRect(0, 0, S, S);
  const r = c.createRadialGradient(S * 0.3, S * 0.2, 0, S * 0.3, S * 0.2, S * 0.7);
  r.addColorStop(0, 'rgba(255,255,255,0.22)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = r; c.fillRect(0, 0, S, S);
  c.restore();
  c.strokeStyle = 'rgba(255,255,255,0.16)'; c.lineWidth = 6; rr(3, 3, S - 6, S - 6, 110); c.stroke();

  const W = '#f4f8ff';
  c.strokeStyle = W; c.fillStyle = W; c.lineCap = 'round'; c.lineJoin = 'round';
  c.shadowColor = 'rgba(255,255,255,0.45)'; c.shadowBlur = 18;
  const cx = S / 2, cy = S / 2;
  const dot = (x, y, rad) => { c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.fill(); };

  if (glyph === 'neurons') {            /* seven chords round a centre */
    const pts = [...Array(7)].map((_, i) => { const a = -Math.PI / 2 + i * Math.PI * 2 / 7; return [cx + Math.cos(a) * 150, cy + Math.sin(a) * 150]; });
    c.lineWidth = 10; c.globalAlpha = 0.55;
    pts.forEach(([x, y]) => { c.beginPath(); c.moveTo(cx, cy); c.lineTo(x, y); c.stroke(); });
    c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.stroke();
    c.globalAlpha = 1; pts.forEach(([x, y]) => dot(x, y, 26)); dot(cx, cy, 38);
  } else if (glyph === 'vocoder') {     /* a mouth of band meters */
    const n = 9, hs = [.35, .6, .85, 1, .75, 1, .85, .6, .35];
    c.lineWidth = 26;
    for (let i = 0; i < n; i++) { const x = cx + (i - 4) * 40, h = 210 * hs[i]; c.beginPath(); c.moveTo(x, cy - h / 2); c.lineTo(x, cy + h / 2); c.stroke(); }
  } else if (glyph === 'braid') {       /* two waves woven */
    c.lineWidth = 22;
    [0, Math.PI].forEach(ph => { c.beginPath(); for (let x = 96; x <= 416; x += 4) { const y = cy + Math.sin((x - 96) / 320 * Math.PI * 3 + ph) * 100; x === 96 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); });
  } else if (glyph === 'modal') {       /* a struck bar and its ripples */
    c.lineWidth = 18;
    [70, 120, 170].forEach((rad, k) => { c.globalAlpha = 1 - k * 0.28; c.beginPath(); c.arc(cx, cy, rad, -Math.PI * 0.75, -Math.PI * 0.25); c.stroke(); c.beginPath(); c.arc(cx, cy, rad, Math.PI * 0.25, Math.PI * 0.75); c.stroke(); });
    c.globalAlpha = 1; dot(cx, cy, 34);
  } else if (glyph === 'rings') {       /* three rings, like the module's */
    c.lineWidth = 20;
    [70, 125, 180].forEach((rad, k) => { c.globalAlpha = 1 - k * 0.2; c.beginPath(); c.arc(cx, cy, rad, 0, Math.PI * 2); c.stroke(); });
    c.globalAlpha = 1;
  } else if (glyph === 'marbles') {     /* three marbles, each with its glint */
    [[cx - 70, cy + 50, 92], [cx + 92, cy + 70, 66], [cx + 40, cy - 100, 52]].forEach(([x, y, rad]) => {
      c.globalAlpha = 0.95; dot(x, y, rad);
      c.shadowBlur = 0; c.globalAlpha = 1; c.fillStyle = color; dot(x + rad * 0.3, y + rad * 0.25, rad * 0.62);
      c.fillStyle = W; dot(x - rad * 0.35, y - rad * 0.38, rad * 0.16); c.shadowBlur = 18;
    });
  } else if (glyph === 'steps') {       /* a 4 x 4 step grid, a beat lit */
    const on = [1,0,0,0, 0,0,1,0, 1,0,1,0, 0,1,0,1];
    for (let i = 0; i < 16; i++) {
      const x = 106 + (i % 4) * 78, y = 106 + Math.floor(i / 4) * 78;
      rr(x, y, 64, 64, 16);
      if (on[i]) c.fill(); else { c.lineWidth = 7; c.globalAlpha = 0.5; c.stroke(); c.globalAlpha = 1; }
    }
  } else if (glyph === 'saw') {         /* the acid sawtooth, an accent on top */
    c.lineWidth = 24;
    c.beginPath(); c.moveTo(86, cy + 90);
    for (let k = 0; k < 3; k++) { const x0 = 86 + k * 113; c.lineTo(x0 + 113, cy - 90); c.lineTo(x0 + 113, cy + 90); }
    c.stroke(); dot(86 + 113 * 2, cy - 150, 22);
  } else if (glyph === 'knobs') {       /* four knobs of a hardware editor */
    [[-1, -1, .2], [1, -1, .7], [-1, 1, .55], [1, 1, .9]].forEach(([sx, sy, v]) => {
      const x = cx + sx * 92, y = cy + sy * 92;
      c.lineWidth = 14; c.beginPath(); c.arc(x, y, 62, Math.PI * 0.75, Math.PI * 2.25); c.globalAlpha = 0.4; c.stroke();
      c.globalAlpha = 1; c.beginPath(); c.arc(x, y, 62, Math.PI * 0.75, Math.PI * (0.75 + 1.5 * v)); c.stroke();
      const a = Math.PI * (0.75 + 1.5 * v); c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 40, y + Math.sin(a) * 40); c.stroke();
    });
  } else if (glyph === 'joystick') {    /* an arcade stick and two buttons */
    c.lineWidth = 26;
    c.beginPath(); c.moveTo(cx - 50, cy + 110); c.lineTo(cx - 20, cy - 40); c.stroke();
    dot(cx - 14, cy - 80, 58);
    rr(96, cy + 100, 320, 70, 30); c.fill();
    c.shadowBlur = 0; c.fillStyle = color; dot(cx + 70, cy + 135, 18); dot(cx + 125, cy + 135, 18);
  } else if (glyph === 'chat') {        /* a speech bubble, locked */
    rr(96, 120, 320, 220, 60); c.lineWidth = 22; c.stroke();
    c.beginPath(); c.moveTo(170, 338); c.lineTo(150, 410); c.lineTo(240, 338); c.stroke();
    rr(cx - 50, 222, 100, 80, 14); c.fill();
    c.lineWidth = 16; c.beginPath(); c.arc(cx, 222, 34, Math.PI, 0); c.stroke();
  }
  /* drawn at 512, kept at 256: plenty for a tile on a wall */
  const half = document.createElement('canvas'); half.width = half.height = 256;
  half.getContext('2d').drawImage(cv, 0, 0, 256, 256);
  return half.toDataURL('image/png');
}

(async () => {
  const out = path.join(__dirname, '..', 'icons');
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.setContent('<!doctype html><body></body>');
  for (const [id, o] of Object.entries(ICONS)) {
    const url = await p.evaluate(`(${draw.toString()})(${JSON.stringify(o.color)}, ${JSON.stringify(o.glyph)})`);
    fs.writeFileSync(path.join(out, id + '.png'), Buffer.from(url.split(',')[1], 'base64'));
    console.log('icons/' + id + '.png');
  }
  await b.close();
})();
