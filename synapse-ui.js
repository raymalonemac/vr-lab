/* SYNAPSE's own look, on a canvas.
 *
 * The 2D app does not have buttons. It has organelles: dark glass
 * spheres with a tilted orbit round them and an electron running it,
 * lit teal when they are on. Continuous things are beams of light with
 * a bright head, or pillars of light in a dark tube. Words are tiny,
 * lowercase, monospaced and spread far apart. Nothing has a border, a
 * rectangle or a fill.
 *
 * That look lives in the app's CSS, which a WebGL room cannot use, so
 * it is transcribed here once — the same gradients, radii, opacities
 * and colours, read straight off `:root`, `.ib`, `.cell`, `.beam`,
 * `.track` and the beat canvas — and everything the room draws is
 * drawn with these.
 *
 * The icons are the app's own SVG, verbatim: `icon()` parses the same
 * markup string the app puts inside its <svg>, so a glyph here cannot
 * drift from the glyph there.
 */

export const INK   = '#e8ebff';
export const DIM   = 'rgba(200,208,255,.55)';
export const FAINT = 'rgba(200,208,255,.28)';
export const LINE  = 'rgba(150,165,255,.16)';
export const TEAL  = '#62e6d6';
export const TEAL_RGB = [98, 230, 214];
export const MONO = 'ui-monospace,"SF Mono",Menlo,Consolas,"Roboto Mono",monospace';

export const TAU = Math.PI * 2;
export const rgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;

/* a soft disc of light — the app's glowAt, from its beat canvas */
export function glowAt(g, x, y, r, c, a) {
  if (r <= 0) return;
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, rgba(c, a));
  gr.addColorStop(1, rgba(c, 0));
  g.fillStyle = gr;
  g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
}

/* ---- words ----------------------------------------------------------
   The app sets `letter-spacing:.4em` on 9–11px monospace and lowercases
   everything. Canvas letterSpacing is not everywhere yet, so the string
   is laid out a character at a time, which also lets a word be centred
   on its real width rather than on the width without the spacing. */
export function word(g, text, x, y, o = {}) {
  const size = o.size || 20, track = (o.track == null ? 0.4 : o.track) * size;
  g.font = (o.weight || 500) + ' ' + size + 'px ' + MONO;
  g.textBaseline = o.baseline || 'middle';
  g.fillStyle = o.colour || FAINT;
  const s = o.upper ? text.toUpperCase() : text;
  const w = [...s].reduce((a, ch) => a + g.measureText(ch).width + track, -track);
  let cx = o.align === 'left' ? x : o.align === 'right' ? x - w : x - w / 2;
  g.textAlign = 'left';
  for (const ch of s) { g.fillText(ch, cx, y); cx += g.measureText(ch).width + track; }
  return w;
}

/* ---- the organelle --------------------------------------------------
   `.ib` and `.cell`: a sphere of dark glass lit from the upper left, a
   thin orbit tilted out of the plane, and one electron on it. On, it
   takes the app's teal: an inner wash, an outer glow, a brighter orbit
   and a brighter electron. r is the body's radius; the orbit sits
   outside it by `ring` of that radius, as the CSS inset does. */
export function orb(g, x, y, r, o = {}) {
  const on = !!o.on, hot = !!o.hot, t = o.t || 0;
  const tilt = (o.tilt == null ? 20 : o.tilt) * Math.PI / 180;
  const ring = r * (o.ring || 1.18);
  const glow = o.glow || TEAL_RGB;
  const scale = hot ? 1.1 : 1;                 /* .ib:hover { scale 1.12 } */
  r *= scale;

  /* the lit side of the glass: radial-gradient(circle at 34% 30%, …),
     sized to the farthest point of the ball from that corner so the
     dark stop lands on the rim exactly as the CSS puts it */
  const bg = g.createRadialGradient(x - r * 0.32, y - r * 0.40, 0, x - r * 0.32, y - r * 0.40, r * 1.52);
  bg.addColorStop(0, 'rgba(255,255,255,' + (hot ? 0.20 : 0.13) + ')');
  bg.addColorStop(0.22, 'rgba(120,140,255,.075)');
  bg.addColorStop(0.58, 'rgba(9,12,30,.93)');
  bg.addColorStop(1, 'rgba(3,4,13,.98)');
  g.fillStyle = bg;
  g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();

  /* inset 0 0 14px rgba(140,160,255,.22): a rim of light inside the edge */
  const rim = g.createRadialGradient(x, y, r * 0.74, x, y, r);
  rim.addColorStop(0, 'rgba(140,160,255,0)');
  rim.addColorStop(1, on ? 'rgba(98,230,214,.40)' : 'rgba(140,160,255,' + (hot ? 0.30 : 0.17) + ')');
  g.fillStyle = rim;
  g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();

  /* inset -4px -6px 12px rgba(0,0,0,.6): the far side falls away */
  const dark = g.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.3, x + r * 0.25, y + r * 0.35, r * 1.25);
  dark.addColorStop(0, 'rgba(0,0,0,0)');
  dark.addColorStop(1, 'rgba(0,0,0,.6)');
  g.fillStyle = dark;
  g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();

  /* 0 0 30px rgba(98,230,214,.35) when it is on */
  const was = g.globalCompositeOperation;
  g.globalCompositeOperation = 'lighter';
  if (on) glowAt(g, x, y, r * 2.1, glow, 0.30);
  else if (hot) glowAt(g, x, y, r * 1.8, [110, 140, 255], 0.16);

  /* the orbit: rotateX(70deg) rotateZ(tilt) — an ellipse squashed to
     cos 70° and turned by the tilt, which is why no two sit alike */
  g.strokeStyle = on ? 'rgba(98,230,214,.45)' : 'rgba(150,170,255,' + (hot ? 0.26 : 0.14) + ')';
  g.lineWidth = Math.max(1, r * 0.035);
  g.beginPath();
  g.ellipse(x, y, ring, ring * 0.342, tilt, 0, TAU);
  g.stroke();

  /* the electron, going round that orbit */
  if (o.electron !== false) {
    const sp = (o.spin || 1) * (on ? 1.8 : 1);
    const a = t * sp + (o.phase || 0);
    const ex = x + Math.cos(a) * ring * Math.cos(tilt) - Math.sin(a) * ring * 0.342 * Math.sin(tilt) * -1;
    const ey = y + Math.cos(a) * ring * Math.sin(tilt) + Math.sin(a) * ring * 0.342 * Math.cos(tilt);
    const er = Math.max(1.6, r * 0.082);
    glowAt(g, ex, ey, er * 4, on ? TEAL_RGB : [188, 208, 255], on ? 0.9 : 0.55);
    g.fillStyle = on ? '#bffff6' : '#dfe8ff';
    g.beginPath(); g.arc(ex, ey, er, 0, TAU); g.fill();
  }
  g.globalCompositeOperation = was;
}

/* ---- the app's own glyphs ------------------------------------------
   The markup the app writes into its <svg viewBox="0 0 24 24">, drawn
   on a canvas. Parsed once per string and kept, because the same
   fourteen pulses and eighteen voices are redrawn every frame. */
const _cache = new Map();
function parse(svg) {
  let ops = _cache.get(svg);
  if (ops) return ops;
  ops = [];
  const doc = new DOMParser().parseFromString(
    '<svg xmlns="http://www.w3.org/2000/svg">' + svg + '</svg>', 'image/svg+xml');
  const num = (el, a, d = 0) => { const v = parseFloat(el.getAttribute(a)); return isNaN(v) ? d : v; };
  const walk = (node, inherit) => {
    for (const el of node.children) {
      const cls = (el.getAttribute('class') || '') + ' ' + inherit;
      const style = el.getAttribute('style') || '';
      const op = {
        cls,
        alpha: (() => { const a = parseFloat(el.getAttribute('opacity')); return isNaN(a) ? 1 : a; })(),
        stroke: el.getAttribute('stroke') || (/stroke:\s*([^;]+)/.exec(style) || [])[1] || null,
        sw: num(el, 'stroke-width', 0) || parseFloat((/stroke-width:\s*([\d.]+)/.exec(style) || [])[1]) || 0,
        fill: (/fill:\s*([^;]+)/.exec(style) || [])[1] || el.getAttribute('fill') || null,
        blip: /\bblip\b/.test(cls),
        d: parseFloat((/--d:\s*([\d.]+)s/.exec(style) || [])[1]) || 1.4,
        delay: parseFloat((/animation-delay:\s*(-?[\d.]+)s/.exec(style) || [])[1]) || 0
      };
      if (el.tagName === 'g') { walk(el, cls); continue; }
      if (el.tagName === 'circle') { op.k = 'c'; op.x = num(el, 'cx'); op.y = num(el, 'cy'); op.r = num(el, 'r'); }
      else if (el.tagName === 'rect') {
        op.k = 'r'; op.x = num(el, 'x'); op.y = num(el, 'y');
        op.w = num(el, 'width'); op.h = num(el, 'height'); op.rr = num(el, 'rx');
      } else if (el.tagName === 'path') { op.k = 'p'; op.path = new Path2D(el.getAttribute('d') || ''); }
      else continue;
      ops.push(op);
    }
  };
  walk(doc.documentElement, '');
  _cache.set(svg, ops);
  return ops;
}

/* the app's blip keyframes: bright and large, then down to a whisper */
function blipOf(op, t) {
  const p = (((t - op.delay) / op.d) % 1 + 1) % 1;
  return p < 0.35
    ? { a: 1 - 0.75 * (p / 0.35), s: 1.5 - 0.5 * (p / 0.35) }
    : { a: 0.25 - 0.10 * ((p - 0.35) / 0.65), s: 1 };
}

export function icon(g, svg, x, y, size, o = {}) {
  const ops = parse(svg);
  const k = size / 24, t = o.t || 0;
  const lit = o.lit || '#eef3ff', ln = o.ln || '#e6eeff';
  g.save();
  g.translate(x - size / 2, y - size / 2);
  g.scale(k, k);
  g.lineCap = 'round'; g.lineJoin = 'round';
  for (const op of ops) {
    let a = op.alpha * (o.alpha == null ? 1 : o.alpha), sc = 1;
    if (op.blip) { const b = blipOf(op, t); a *= b.a; sc = b.s; }
    g.globalAlpha = a;
    const strokeIt = op.stroke || /\b(ln|stroke)\b/.test(op.cls);
    if (strokeIt) {
      g.strokeStyle = op.stroke || (/\bln\b/.test(op.cls) ? ln : lit);
      g.lineWidth = op.sw || (/\bln\b/.test(op.cls) ? 1.3 : 1.5);
    }
    const fillIt = !strokeIt || op.fill;
    if (fillIt) g.fillStyle = op.fill || (/\b(off|dim)\b/.test(op.cls) ? 'rgba(200,210,255,.18)' : lit);
    if (op.k === 'c') {
      g.beginPath(); g.arc(op.x, op.y, Math.max(0, op.r * sc), 0, TAU);
      strokeIt && !op.fill ? g.stroke() : g.fill();
    } else if (op.k === 'r') {
      g.beginPath();
      const rr = Math.min(op.rr, op.w / 2, op.h / 2);
      g.roundRect ? g.roundRect(op.x, op.y, op.w, op.h, rr) : g.rect(op.x, op.y, op.w, op.h);
      strokeIt && !op.fill ? g.stroke() : g.fill();
    } else {
      if (strokeIt) g.stroke(op.path); else g.fill(op.path);
    }
  }
  g.globalAlpha = 1;
  g.restore();
}

/* ---- a beam of light ------------------------------------------------
   `.beam` / `.bb`: a hairline that brightens along its length to a hot
   round head. The app uses it for tempo, gate and chance. f is 0…1. */
export function beam(g, x, y, w, f, c = TEAL_RGB, o = {}) {
  const len = w * (0.06 + f * 0.94), h = o.h || 3;
  const was = g.globalCompositeOperation;
  g.globalCompositeOperation = 'lighter';
  g.strokeStyle = 'rgba(150,170,255,.12)';
  g.lineWidth = 1;
  g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.stroke();

  const gr = g.createLinearGradient(x, 0, x + len, 0);
  gr.addColorStop(0, rgba(c, 0));
  gr.addColorStop(0.3, rgba(c, 0.7));
  gr.addColorStop(1, '#ffffff');
  g.strokeStyle = gr; g.lineWidth = h; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x, y); g.lineTo(x + len, y); g.stroke();

  const hr = o.head || h * 4;
  glowAt(g, x + len, y, hr * 2.6, c, 0.8);
  g.globalCompositeOperation = 'source-over';
  const bg = g.createRadialGradient(x + len - hr * 0.3, y - hr * 0.35, 0, x + len, y, hr);
  bg.addColorStop(0, '#ffffff'); bg.addColorStop(0.45, rgba(c, 1)); bg.addColorStop(1, rgba(c, 0.25));
  g.fillStyle = bg;
  g.beginPath(); g.arc(x + len, y, hr, 0, TAU); g.fill();
  g.globalCompositeOperation = was;
  return x + len;
}

/* ---- a pillar of light ----------------------------------------------
   `.track` + `.fill` + `.cap` from the mixer: a dark tube with light
   standing in it and a round cap floating on top. v is 0…1. */
export function pillar(g, x, y, w, h, v, c, o = {}) {
  const r = w / 2;
  g.fillStyle = 'rgba(7,9,24,.9)';
  g.beginPath(); g.roundRect(x - r, y, w, h, r); g.fill();
  g.strokeStyle = 'rgba(150,170,255,.08)'; g.lineWidth = 1; g.stroke();

  const inset = w * 0.34, fh = Math.max(0, (h - inset * 2) * v);
  const top = y + h - inset - fh;
  const was = g.globalCompositeOperation;
  g.globalCompositeOperation = 'lighter';
  if (fh > 1) {
    const gr = g.createLinearGradient(0, y + h, 0, top);
    gr.addColorStop(0, rgba(c, 0.05)); gr.addColorStop(1, rgba(c, 0.95));
    g.fillStyle = gr;
    g.beginPath(); g.roundRect(x - inset / 2, top, inset, fh + inset, inset / 2); g.fill();
    glowAt(g, x, top, w * 1.6, c, 0.5);
  }
  const cr = w * 0.34;
  glowAt(g, x, top, cr * 3, c, o.hot ? 0.8 : 0.55);
  g.globalCompositeOperation = 'source-over';
  const cg = g.createRadialGradient(x - cr * 0.3, top - cr * 0.35, 0, x, top, cr);
  cg.addColorStop(0, '#ffffff'); cg.addColorStop(0.45, rgba(c, 1)); cg.addColorStop(1, rgba(c, 0.2));
  g.fillStyle = cg;
  g.beginPath(); g.arc(x, top, cr, 0, TAU); g.fill();
  g.globalCompositeOperation = was;
}

/* ---- the thread the organelles hang on ------------------------------
   `#hud::before`: a hairline that fades in at both ends, with a teal
   middle, and a soft bloom under it. */
export function filament(g, x0, x1, y) {
  const was = g.globalCompositeOperation;
  g.globalCompositeOperation = 'lighter';
  const gr = g.createLinearGradient(x0, 0, x1, 0);
  gr.addColorStop(0, 'rgba(130,150,255,0)');
  gr.addColorStop(0.12, 'rgba(130,150,255,.28)');
  gr.addColorStop(0.5, 'rgba(98,230,214,.22)');
  gr.addColorStop(0.88, 'rgba(130,150,255,.28)');
  gr.addColorStop(1, 'rgba(130,150,255,0)');
  g.strokeStyle = gr; g.lineWidth = 1.5;
  g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke();
  g.lineWidth = 7; g.globalAlpha = 0.18;
  g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke();
  g.globalAlpha = 1;
  g.globalCompositeOperation = was;
}

/* `.sep`: a small bead where the thread changes its mind */
export function sepDot(g, x, y, r = 5) {
  const was = g.globalCompositeOperation;
  g.globalCompositeOperation = 'lighter';
  glowAt(g, x, y, r * 3, [150, 170, 255], 0.6);
  g.fillStyle = 'rgba(150,170,255,.35)';
  g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  g.globalCompositeOperation = was;
}

/* `.swatch`: the key's own colour, bright for major and sunk for minor */
export function swatch(g, x, y, r, rgb, dark, o = {}) {
  const was = g.globalCompositeOperation;
  g.globalCompositeOperation = 'lighter';
  glowAt(g, x, y, r * (dark ? 1.8 : 2.3), rgb, dark ? 0.3 : (o.bloom == null ? 0.55 : o.bloom));
  g.globalCompositeOperation = 'source-over';
  const gr = g.createRadialGradient(x - r * 0.32, y - r * 0.4, 0, x, y, r);
  if (dark) {
    gr.addColorStop(0, rgba(rgb.map(v => v * 0.7 + 255 * 0.3), 1));
    gr.addColorStop(0.34, rgba(rgb.map(v => v * 0.6), 1));
    gr.addColorStop(1, '#020208');
  } else {
    gr.addColorStop(0, '#ffffff');
    gr.addColorStop(0.26, rgba(rgb, 1));
    gr.addColorStop(0.78, rgba(rgb.map(v => v * 0.35), 1));
    gr.addColorStop(1, rgba(rgb.map(v => v * 0.2), 1));
  }
  g.fillStyle = gr;
  g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  if (o.ring) {
    g.globalCompositeOperation = 'lighter';
    g.strokeStyle = 'rgba(235,245,255,.9)'; g.lineWidth = Math.max(1.5, r * 0.12);
    g.beginPath(); g.arc(x, y, r * 1.45, 0, TAU); g.stroke();
  }
  g.globalCompositeOperation = was;
}

/* the wash a chamber floats on: `.chamber`'s radial-gradient */
export function chamberWash(g, w, h) {
  /* On a page the chamber is a full-screen sheet and its edges are off
     the screen. A plane in a room has edges, so the wash fades to
     nothing before it reaches them: what you see is a cloud of dark,
     not a rectangle hanging in space. */
  g.save();
  g.translate(w / 2, h * 0.47);
  g.scale(1, h / w);
  const R = w * 0.62;
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, R);
  gr.addColorStop(0, 'rgba(18,22,66,.62)');
  gr.addColorStop(0.42, 'rgba(3,4,16,.93)');
  gr.addColorStop(0.72, 'rgba(1,1,6,.88)');
  gr.addColorStop(0.92, 'rgba(1,1,6,.34)');
  gr.addColorStop(1, 'rgba(1,1,6,0)');
  g.fillStyle = gr;
  g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill();
  g.restore();
}

/* `.closeOrb`: the one red thing in the app */
export function closeOrb(g, x, y, r, hot) {
  const was = g.globalCompositeOperation;
  g.globalCompositeOperation = 'lighter';
  glowAt(g, x, y, r * (hot ? 3.4 : 2.6), [255, 110, 130], hot ? 0.4 : 0.25);
  g.globalCompositeOperation = 'source-over';
  const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.4, 0, x, y, r);
  gr.addColorStop(0, 'rgba(255,200,210,.35)');
  gr.addColorStop(0.5, 'rgba(120,30,50,.55)');
  gr.addColorStop(1, 'rgba(10,4,8,.95)');
  g.fillStyle = gr;
  g.beginPath(); g.arc(x, y, r * (hot ? 1.2 : 1), 0, TAU); g.fill();
  g.strokeStyle = 'rgba(255,140,160,.35)'; g.lineWidth = 1.2; g.stroke();
  g.globalCompositeOperation = was;
}
