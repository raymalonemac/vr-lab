/* BASSLINER303 — the acid skin, transcribed for a canvas.

   The same job synapse-ui.js does for SYNAPSE, and the same method: the
   app's own CSS, drawn with a 2D context so the console in the room is
   the app rather than a generic VR panel. The look is different because
   the app is different. SYNAPSE has no rectangles anywhere; the acid
   skin is nothing but them — white keys with a 2px ink outline and a
   hard offset shadow, no blur, no gradient, lime when they are on. It
   is a screenprint. Copy it exactly or it stops being BASSLINER.

   Taken from html.acid in docs/index.html:
     --bg #f4f5ef  --panel #fff  --line #cfd2c7  --fg #101113
     --g (acid) #c6f400   --p #ff2f7d   --c #00a7c7   --v #7a4dff
     cards  border 3px ink, radius 26, box-shadow 0 7px 0 ink
     keys   border 2px ink, radius 14, box-shadow 0 4px 0 ink
     pads   border 2px ink, box-shadow 0 4px 0 ink
     type   JetBrains Mono, 800, letter-spacing .1em to .2em */

export const INK   = '#101113';
export const PAPER = '#f4f5ef';
export const WHITE = '#ffffff';
export const LIME  = '#c6f400';
export const HOT   = '#ff2f7d';
export const CY    = '#00a7c7';
export const VIO   = '#7a4dff';
export const LINE  = '#cfd2c7';
export const MUT   = '#5d626c';
export const RAIL  = '#e3e5dc';
export const DEAD  = '#e6e8de';

/* A Quest browser is Android: JetBrains Mono is not on it and the room
   loads no webfonts, so the stack ends in the monospace the device has. */
export const MONO = '"JetBrains Mono", ui-monospace, "Roboto Mono", "Droid Sans Mono", monospace';
export const TAU = Math.PI * 2;

/* ---- the phrase wheel -------------------------------------------------
   The accents used to be lime, always. They now walk round the app's own
   four colours, a phrase at a time, so four bars in you can see at a glance
   that you are four bars in. The change is a fade rather than a cut: a hard
   switch across a whole screen is fine on a page and horrible an inch from
   your eye.

   Only the last quarter of a phrase fades, so most of each four bars is
   flatly one colour — this is a screenprint, and a screenprint does not
   have a gradient running through the middle of it.                       */
export const WHEEL = [LIME, HOT, CY, VIO];

const hex = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
const RGB = WHEEL.map(hex);
const smooth = t => t * t * (3 - 2 * t);

/* `phrase` is how far through the take you are, counted in four-bar
   phrases: 0 at the start, 1 at the first phrase line, and so on. */
export function wheelAt(phrase, alpha) {
  const n = WHEEL.length;
  const i = Math.floor(phrase);
  const f = phrase - i;
  const k = f < 0.75 ? 0 : smooth((f - 0.75) / 0.25);
  const a = RGB[((i % n) + n) % n], b = RGB[(((i + 1) % n) + n) % n];
  const r = Math.round(a[0] + (b[0] - a[0]) * k);
  const g = Math.round(a[1] + (b[1] - a[1]) * k);
  const bl = Math.round(a[2] + (b[2] - a[2]) * k);
  return alpha === undefined
    ? '#' + ((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1)
    : 'rgba(' + r + ',' + g + ',' + bl + ',' + alpha + ')';
}

export function rr(g, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y,     x + w, y + h, r);
  g.arcTo(x + w, y + h, x,     y + h, r);
  g.arcTo(x,     y + h, x,     y,     r);
  g.arcTo(x,     y,     x + w, y,     r);
  g.closePath();
}

/* The hard shadow. Not a blur — a second copy of the shape, offset
   down, in ink. That is what `box-shadow: 0 4px 0 var(--ink)` is, and
   it is the whole reason the skin looks printed rather than rendered. */
export function hardShadow(g, x, y, w, h, r, drop, colour = INK) {
  if (drop <= 0) return;
  g.fillStyle = colour;
  rr(g, x, y + drop, w, h, r);
  g.fill();
}

/* letter-spaced, because the app's type always is */
/* Once a surface has no panel behind it, a mark has to carry its own
   contrast. These pages sit against a pale sky at the top and a near
   black floor at the bottom, and mid-grey is invisible on one of them
   whichever grey you pick. So every glyph gets a white halo first and
   is filled in ink after: it reads on anything, which is what a
   backless panel costs. */
let HALO = false;
export const setHalo = v => { HALO = v; };

export function word(g, text, x, y, {
  size = 24, track = 0.14, colour = INK, weight = 800, align = 'center', baseline = 'middle',
  /* The halo is for type floating on nothing. On a solid card it is the
     wrong thing twice over: it is not needed, and white letters on ink get
     a white outline, which closes up the counters and turns a word into a
     smudge. So anything printed on its own ground turns it off. */
  halo = HALO,
  /* Shrink until it fits, for a line whose length is not known in advance:
     a key name, a file's name, a tempo that went from 88 to 165. */
  max = 0,
} = {}) {
  if (!text) return 0;
  const s = String(text);
  g.save();
  g.textBaseline = baseline;
  g.fillStyle = colour;
  let sp = size * track, w = 0;
  const measure = () => {
    g.font = weight + ' ' + size + 'px ' + MONO;
    sp = size * track;
    w = 0;
    for (const ch of s) w += g.measureText(ch).width + sp;
    w -= sp;
  };
  measure();
  while (max > 0 && w > max && size > 10) { size -= 1; measure(); }
  let cx = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  g.textAlign = 'left';
  if (halo) {
    g.lineJoin = 'round'; g.lineCap = 'round';
    g.lineWidth = Math.max(3, size * 0.30);
    g.strokeStyle = 'rgba(255,255,255,.95)';
    let hx = cx;
    for (const ch of s) { g.strokeText(ch, hx, y); hx += g.measureText(ch).width + sp; }
  }
  for (const ch of s) { g.fillText(ch, cx, y); cx += g.measureText(ch).width + sp; }
  g.restore();
  return w;
}

/* a card: the thing panels are made of */
export function card(g, x, y, w, h, { r = 26, drop = 7, fill = '#ffffff', edge = INK, lw = 3 } = {}) {
  hardShadow(g, x, y, w, h, r, drop, edge);
  g.fillStyle = fill; rr(g, x, y, w, h, r); g.fill();
  g.strokeStyle = edge; g.lineWidth = lw; rr(g, x, y, w, h, r); g.stroke();
}

/* A key. White, ink outline, hard shadow; the shadow shortens and the
   key drops when it is pressed, exactly as the CSS does on :active. */
export function key(g, x, y, w, h, {
  on = false, hot = false, down = false, col = LIME, r = 14, disabled = false
} = {}) {
  /* a keycap: a deep ink side under a white top, so it reads as a thing
     that stands proud of the panel — and visibly sinks when pressed */
  const drop = down ? 2 : hot ? 11 : 10;
  const dy = down ? 8 : hot ? -1 : 0;
  if (disabled) {
    g.save();
    g.setLineDash([5, 4]);
    g.fillStyle = DEAD; rr(g, x, y + dy, w, h, r); g.fill();
    g.strokeStyle = MUT; g.lineWidth = 2; rr(g, x, y + dy, w, h, r); g.stroke();
    g.restore();
    return { dy };
  }
  hardShadow(g, x, y + dy, w, h, r, drop);
  g.fillStyle = on ? col : (hot ? '#fbfff0' : WHITE);
  rr(g, x, y + dy, w, h, r); g.fill();
  g.strokeStyle = INK; g.lineWidth = 2; rr(g, x, y + dy, w, h, r); g.stroke();
  return { dy };
}

/* An XY pad: white, ink outline, hard shadow, and a lime dot where the
   two parameters meet. nx and ny are 0..1 with ny measured up. */
export function pad(g, x, y, w, h, nx, ny, { hot = false, col = LIME, r = 18 } = {}) {
  hardShadow(g, x, y, w, h, r, hot ? 5 : 4);
  g.fillStyle = WHITE; rr(g, x, y, w, h, r); g.fill();

  g.save(); rr(g, x, y, w, h, r); g.clip();
  g.strokeStyle = 'rgba(16,17,19,.10)'; g.lineWidth = 1;
  for (let i = 1; i < 4; i++) {
    g.beginPath(); g.moveTo(x + w * i / 4, y); g.lineTo(x + w * i / 4, y + h); g.stroke();
    g.beginPath(); g.moveTo(x, y + h * i / 4); g.lineTo(x + w, y + h * i / 4); g.stroke();
  }
  const px = x + nx * w, py = y + (1 - ny) * h;
  g.strokeStyle = 'rgba(16,17,19,.22)'; g.lineWidth = 1.5;
  g.beginPath(); g.moveTo(x, py); g.lineTo(x + w, py); g.stroke();
  g.beginPath(); g.moveTo(px, y); g.lineTo(px, y + h); g.stroke();
  g.fillStyle = col;
  g.beginPath(); g.arc(px, py, hot ? 13 : 11, 0, TAU); g.fill();
  g.strokeStyle = INK; g.lineWidth = 2.5;
  g.beginPath(); g.arc(px, py, hot ? 13 : 11, 0, TAU); g.stroke();
  g.restore();

  g.strokeStyle = INK; g.lineWidth = 2; rr(g, x, y, w, h, r); g.stroke();
}

/* A vertical fader: a light rail with an ink outline, a lime fill up to
   the value, and a white thumb with a hard shadow. */
export function fader(g, x, y, w, h, n, { hot = false, col = LIME, knob = 1 } = {}) {
  const cx = x + w / 2, top = y + 12, bot = y + h - 12, span = bot - top;
  g.fillStyle = RAIL; rr(g, cx - 6, top, 12, span, 6); g.fill();
  g.strokeStyle = INK; g.lineWidth = 2; rr(g, cx - 6, top, 12, span, 6); g.stroke();
  const fy = bot - span * n;
  if (n > 0.001) {
    g.fillStyle = col; rr(g, cx - 6, fy, 12, bot - fy, 6); g.fill();
    g.strokeStyle = INK; g.lineWidth = 2; rr(g, cx - 6, fy, 12, bot - fy, 6); g.stroke();
  }
  const tw = (hot ? 34 : 30) * knob, th = 17 * knob, kr = 7 * Math.sqrt(knob);
  hardShadow(g, cx - tw / 2, fy - th / 2, tw, th, kr, 3);
  g.fillStyle = WHITE; rr(g, cx - tw / 2, fy - th / 2, tw, th, kr); g.fill();
  g.strokeStyle = INK; g.lineWidth = 2.5; rr(g, cx - tw / 2, fy - th / 2, tw, th, kr); g.stroke();
  g.fillStyle = INK;
  g.beginPath(); g.rect(cx - tw / 2 + 7 * knob, fy - knob, tw - 14 * knob, 2 * knob); g.fill();
}

/* and the same thing lying down */
export function hfader(g, x, y, w, h, n, { hot = false, col = LIME, knob = 1 } = {}) {
  const cy = y + h / 2, l = x + 12, r2 = x + w - 12, span = r2 - l;
  g.fillStyle = RAIL; rr(g, l, cy - 6, span, 12, 6); g.fill();
  g.strokeStyle = INK; g.lineWidth = 2; rr(g, l, cy - 6, span, 12, 6); g.stroke();
  const fx = l + span * n;
  if (n > 0.001) {
    g.fillStyle = col; rr(g, l, cy - 6, fx - l, 12, 6); g.fill();
    g.strokeStyle = INK; g.lineWidth = 2; rr(g, l, cy - 6, fx - l, 12, 6); g.stroke();
  }
  const tw = 17 * knob, th = (hot ? 34 : 30) * knob, kr = 7 * Math.sqrt(knob);
  hardShadow(g, fx - tw / 2, cy - th / 2, tw, th, kr, 3);
  g.fillStyle = WHITE; rr(g, fx - tw / 2, cy - th / 2, tw, th, kr); g.fill();
  g.strokeStyle = INK; g.lineWidth = 2.5; rr(g, fx - tw / 2, cy - th / 2, tw, th, kr); g.stroke();
  g.fillStyle = INK;
  g.beginPath(); g.rect(fx - knob, cy - th / 2 + 7 * knob, 2 * knob, th - 14 * knob); g.fill();
}

/* the segmented switch: two or more keys sharing one outline */
export function seg(g, x, y, w, h, items, sel, { hot = -1, col = LIME, r = 12 } = {}) {
  hardShadow(g, x, y, w, h, r, 3);
  g.fillStyle = WHITE; rr(g, x, y, w, h, r); g.fill();
  const cw = w / items.length;
  items.forEach((label, i) => {
    if (i === sel) {
      g.save(); rr(g, x, y, w, h, r); g.clip();
      g.fillStyle = col; g.fillRect(x + i * cw, y, cw, h); g.restore();
    } else if (i === hot) {
      g.save(); rr(g, x, y, w, h, r); g.clip();
      g.fillStyle = '#fbfff0'; g.fillRect(x + i * cw, y, cw, h); g.restore();
    }
    if (i > 0) {
      g.strokeStyle = INK; g.lineWidth = 2;
      g.beginPath(); g.moveTo(x + i * cw, y); g.lineTo(x + i * cw, y + h); g.stroke();
    }
    word(g, label, x + (i + 0.5) * cw, y + h / 2, { size: Math.min(30, h * 0.42), track: 0.16 });
  });
  g.strokeStyle = INK; g.lineWidth = 2; rr(g, x, y, w, h, r); g.stroke();
}

/* the status dot the app puts in its corner */
export function dot(g, x, y, r, colour) {
  g.fillStyle = colour; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke();
}

/* the paper a surface is printed on */
export function sheet(g, w, h) {
  g.clearRect(0, 0, w, h);
  g.fillStyle = '#f7ffd6';
  rr(g, 3, 3, w - 6, h - 6, 30); g.fill();
  g.strokeStyle = INK; g.lineWidth = 4;
  rr(g, 3, 3, w - 6, h - 6, 30); g.stroke();
}

/* No panel at all: the keys and the faders hang in the air and the room
   shows between them. Everything drawn on a backless surface has to
   carry its own contrast — an ink outline, not a tint off the paper —
   or it disappears the moment the sky behind it goes pale. */
export function clear(g, w, h) { g.clearRect(0, 0, w, h); }
