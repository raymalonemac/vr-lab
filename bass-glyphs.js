/* BASSLINER303 — the app's icon markup, verbatim.

   These are the SVG path strings the app ships, not a transcription of
   them: `new Path2D(d)` parses each one straight onto the canvas, so
   the arrows, the squelch curve, the kick drum and the acid smiley in
   the room are the app's own drawings and cannot drift from it.

   Everything is drawn in a 24x24 box, so a glyph is scaled by size/24
   wherever it lands.

   Lifted from docs/index.html of raymalonemac/tb303gen. */

export const IC = {
  generate: '<rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><circle cx="8.6" cy="8.6" r="1.2"/><circle cx="15.4" cy="8.6" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="8.6" cy="15.4" r="1.2"/><circle cx="15.4" cy="15.4" r="1.2"/>',
  prev: '<path d="M18 6.5v11L8.5 12z"/><path d="M6 6v12"/>',
  next: '<path d="M6 6.5v11L15.5 12z"/><path d="M18 6v12"/>',
  play: '<path d="M8 5.5v13l11-6.5z"/>',
  stop: '<rect x="7" y="7" width="10" height="10" rx="1.5"/>',
  keys: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M7.2 6v6.5M12 6v12M16.8 6v6.5M7.2 12.5h0M16.8 12.5h0"/>',
  power: '<path d="M12 3.5v8"/><path d="M7 6.6a7.5 7.5 0 1 0 10 0"/>',
  solo: '<path d="M4.5 14.5V12a7.5 7.5 0 0 1 15 0v2.5"/><rect x="3.5" y="14" width="4" height="6.5" rx="1.6"/><rect x="16.5" y="14" width="4" height="6.5" rx="1.6"/>',
  dist: '<path d="M3 17 7.5 7h3.5l2 10h3.5l4-10"/>',
  color: '<path d="M12 3.5s6 6.2 6 10.3a6 6 0 0 1-12 0c0-4.1 6-10.3 6-10.3z"/>',
  heart: '<path d="M12 20.3C5.2 15.4 3.5 11.9 3.5 9.1a4.3 4.3 0 0 1 8.5-1.3 4.3 4.3 0 0 1 8.5 1.3c0 2.8-1.7 6.3-8.5 11.2z"/>',
  heartbreak: '<path d="M12 20.3C5.2 15.4 3.5 11.9 3.5 9.1a4.3 4.3 0 0 1 8.5-1.3 4.3 4.3 0 0 1 8.5 1.3c0 2.8-1.7 6.3-8.5 11.2z"/><path d="M12 7.8 10 11.6l3.2 1.7L11.3 18"/>',
  pen: '<path d="M4.5 19.5 5.4 15 16 4.4a2.1 2.1 0 0 1 3 3L8.4 18z"/><path d="M14.2 6.3l3 3"/>',
  style: '<path d="M3 12h2.6l2.1-6.5 3.3 13 3-9.5 1.8 3H21"/>',
  load: '<path d="M4 15v4.5h16V15"/><path d="M12 16V4.5"/><path d="M7.5 9 12 4.5 16.5 9"/>',
  download: '<path d="M4 15v4.5h16V15"/><path d="M12 4v11.5"/><path d="M7.5 11 12 15.5 16.5 11"/>',
  drive: '<path d="M7 18.5a4.2 4.2 0 0 1-.6-8.3A5.6 5.6 0 0 1 17.2 9a4.8 4.8 0 0 1 .3 9.5z"/><path d="M12 16.5v-5"/><path d="M9.6 13.6 12 11.2l2.4 2.4"/>',
  refresh: '<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.5 4.5v4.2h-4.2"/>',
  undo: '<path d="M9 7.5H15a4.5 4.5 0 0 1 0 9H8"/><path d="M12 4 8.5 7.5 12 11"/>',
  redo: '<path d="M15 7.5H9a4.5 4.5 0 0 0 0 9h7"/><path d="M12 4l3.5 3.5L12 11"/>',
  fsOn: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  fsOff: '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>',
  expand: '<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/>',
  roll: '<path d="M3 6.5h7M8 12h9M14 17.5h7"/><circle cx="3" cy="6.5" r=".6"/><circle cx="21" cy="17.5" r=".6"/>',
  synth: '<path d="M6.6 18.2a8 8 0 1 1 10.8 0"/><path d="M12 13l3.2-4.2"/><circle cx="12" cy="13" r="1.3" fill="currentColor"/><path d="M8 20.5h8"/>',
  mix: '<path d="M6 4v16M12 4v16M18 4v16"/><circle cx="6" cy="15" r="2" fill="currentColor"/><circle cx="12" cy="8.5" r="2" fill="currentColor"/><circle cx="18" cy="13" r="2" fill="currentColor"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>',
  lfo: '<path d="M2.5 12c2.2-8.5 4.4-8.5 6.5 0s4.3 8.5 6.5 0 4.3-8.5 6 0"/>',
  notes: '<path d="M9 17.5V6l10-2v11.5"/><circle cx="6.5" cy="17.5" r="2.5"/><circle cx="16.5" cy="15.5" r="2.5"/>',
  accents: '<path d="M5 6.5l14 5.5-14 5.5"/>',
  slides: '<path d="M4 18c7 0 9-12 16-12"/><circle cx="4" cy="18" r="1.6" fill="currentColor"/><circle cx="20" cy="6" r="1.6" fill="currentColor"/>',
  octave: '<path d="M6.5 10.5 12 5l5.5 5.5M6.5 18 12 12.5 17.5 18"/>',
  bars: '<path d="M5 14v6M10 8v12M15 11v9M20 5v15"/>',
  variation: '<path d="M3.5 7H7c5 0 5 10 10 10h3.5M3.5 17H7c1.8 0 3-1.3 3.8-2.8M13.2 9.2C14 8 15.2 7 17 7h3.5"/><path d="M18 4.5 20.5 7 18 9.5M18 14.5l2.5 2.5-2.5 2.5"/>',
  cutoff: '<path d="M3 8h8.5c4.5 0 4.5 8 9.5 8"/>',
  reso: '<path d="M3 17h4.5c2.3 0 3-1 4.5-10 1.5 9 2.2 10 4.5 10H21"/>',
  envmod: '<path d="M3 18 8 5.5 12 12.5h4.5L21 18"/>',
  decay: '<path d="M4 5.5C5.5 15 10 18 20 18"/>',
  speaker: '<path d="M4 9.5v5h3.8L13 18.5v-13L7.8 9.5z"/><path d="M16 9.2a4 4 0 0 1 0 5.6M18.5 6.7a7.5 7.5 0 0 1 0 10.6"/>',
  muted: '<path d="M4 9.5v5h3.8L13 18.5v-13L7.8 9.5z"/><path d="M17 9.5l4 5M21 9.5l-4 5"/>',
  kick: '<circle cx="11" cy="13.5" r="6.5"/><circle cx="11" cy="13.5" r="2.2"/><path d="M17.5 4.5 14 9"/>',
  hat: '<path d="M3.5 9 12 7l8.5 2M3.5 13.5 12 16l8.5-2.5M12 16v5"/>',
  pitch: '<path d="M8 3.5v8a4 4 0 0 0 8 0v-8M12 15.5v5"/>',
  master: '<path d="M4.5 18a8 8 0 1 1 15 0"/><path d="M12 17l3.8-6"/><circle cx="12" cy="17" r="1" fill="currentColor"/>',
  timbre: '<path d="M2.5 12c2 0 2-5.5 4-5.5s2 11 4 11 2-11 4-11 2 5.5 4.5 5.5"/><path d="M2.5 19.5h19"/>',
  echo: '<path d="M5 7v10M10 8.5v7M15 10v4M20 11.2v1.6"/>',
  reverb: '<path d="M3.5 13a8.5 8.5 0 0 1 17 0M7 13a5 5 0 0 1 10 0M10.3 13a1.7 1.7 0 0 1 3.4 0"/><path d="M3 18.5h18" stroke-dasharray="1 3"/>',
  rate: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V9M9.5 3h5"/>',
  depth: '<path d="M12 3.5v17M8 7.5l4-4 4 4M8 16.5l4 4 4-4"/>',
  metro: '<path d="M8.5 21h7L14 4h-4z"/><path d="M12 17l4-9"/>',
  groove: '<path d="M2.5 12h3.5l2.5-6.5 4 13 3-9.5 1.8 3H21.5"/>',
  root: '<path d="M9 4.5v15M15 4.5v15M4.5 9l15-2.5M4.5 17.5l15-2.5"/>',
  scale: '<path d="M4 19.5h4.5v-4H13v-4h4.5v-4H21"/>',
  cognote: '<path d="M9 17V5l8-1.5v6"/><circle cx="6.5" cy="17" r="2.5"/><circle cx="17.5" cy="16" r="1.8"/><path d="M17.5 12.2v1.2M17.5 18.6v1.2M13.7 16h1.2M20.1 16h1.2M14.8 13.3l.8.8M19.4 17.9l.8.8M20.2 13.3l-.8.8M15.6 17.9l-.8.8"/>',
  wave: '<path d="M3 17.5 9 6.5v11l6-11v11l4.5-8"/>',
  midi: '<circle cx="12" cy="12" r="8.5"/><circle cx="7.6" cy="11" r=".9" fill="currentColor"/><circle cx="9.3" cy="7.6" r=".9" fill="currentColor"/><circle cx="12" cy="6.4" r=".9" fill="currentColor"/><circle cx="14.7" cy="7.6" r=".9" fill="currentColor"/><circle cx="16.4" cy="11" r=".9" fill="currentColor"/><path d="M9 16.5h6"/>',
  preset: '<path d="M6.5 3.5h11v17L12 16.5l-5.5 4z"/>'
};

/* the ones a 2D canvas cannot take straight: stroke-dasharray lives in
   the markup, so it is pulled out and handed to the context instead */
const DASHED = { reverb: [1, 3] };

/* Parse once, keep the Path2D. The markup is a list of elements rather
   than a single `d`, so each shape becomes its own path and they are
   drawn in order — a <circle> with fill="currentColor" is filled, the
   rest are stroked, which is exactly what the app's CSS does. */
const CACHE = new Map();

function shapesOf(markup) {
  const out = [];
  const re = /<(path|circle|rect)\b([^>]*)>/g;
  let m;
  while ((m = re.exec(markup))) {
    const tag = m[1], at = m[2];
    const g = n => { const r = new RegExp(n + '="([^"]*)"').exec(at); return r ? r[1] : null; };
    const filled = (g('fill') || '') === 'currentColor';
    let p = null;
    if (tag === 'path') { const d = g('d'); if (d) p = new Path2D(d); }
    else if (tag === 'circle') {
      p = new Path2D();
      p.arc(+g('cx'), +g('cy'), +g('r'), 0, Math.PI * 2);
    } else {
      const rx = g('rx');
      p = new Path2D();
      if (rx && p.roundRect) p.roundRect(+g('x'), +g('y'), +g('width'), +g('height'), +rx);
      else p.rect(+g('x'), +g('y'), +g('width'), +g('height'));
    }
    if (p) out.push({ p, filled });
  }
  return out;
}

export function glyphOf(name) {
  if (!CACHE.has(name)) CACHE.set(name, IC[name] ? shapesOf(IC[name]) : []);
  return CACHE.get(name);
}

/* Draw one of the app's icons centred on (x, y) at `size` across. */
let HALO = false;
export const setHalo = v => { HALO = v; };

export function icon(g, name, x, y, size, { colour = '#101113', width = 1.7, alpha = 1, halo = HALO } = {}) {
  const shapes = glyphOf(name);
  if (!shapes.length) return;
  const k = size / 24;
  g.save();
  g.globalAlpha *= alpha;
  g.translate(x - size / 2, y - size / 2);
  g.scale(k, k);
  g.strokeStyle = colour; g.fillStyle = colour;
  g.lineWidth = width / k;
  g.lineCap = 'round'; g.lineJoin = 'round';
  const dash = DASHED[name];
  /* a white pass underneath, so a loose icon on a backless surface is
     visible against the dark floor as well as the pale sky */
  if (halo) {
    g.save();
    g.strokeStyle = 'rgba(255,255,255,.95)';
    g.lineWidth = (width + 4.5) / k;
    for (const s of shapes) g.stroke(s.p);
    g.restore();
  }
  if (dash) g.setLineDash(dash);
  for (const s of shapes) { if (s.filled) g.fill(s.p); else g.stroke(s.p); }
  if (dash) g.setLineDash([]);
  g.restore();
}

/* which icon a fader, a destination or a pad uses — the app's own map */
export const ICON_OF = {
  notes: 'notes', accents: 'accents', slides: 'slides', octave: 'octave',
  bars: 'bars', variation: 'variation',
  cutoff: 'cutoff', reso: 'reso', envmod: 'envmod', decay: 'decay',
  volume: 'speaker', kickvol: 'kick', hatvol: 'hat',
  delsend: 'echo', revsend: 'reverb', deltime: 'metro', revamt: 'reverb',
  distlevel: 'dist', distcolor: 'color', distdrive: 'dist',
  tempo: 'metro', pitch: 'pitch', master: 'master'
};

export const PAD_ICON = { GROOVE: 'groove', FILTER: 'cutoff', ENVELOPE: 'envmod' };
