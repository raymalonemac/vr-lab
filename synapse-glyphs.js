/* The app's own glyphs, verbatim.
 *
 * Every icon in the 2D app is a handful of circles, rects and paths in
 * a 24×24 box. They are copied here as the same markup strings the app
 * writes into its <svg>, and the ones it generates (a pulse drawing its
 * own pattern, a rate drawing its own subdivision) are generated here
 * by the same lines — so a glyph in the room cannot drift from the
 * glyph on the page.
 *
 * synapse-ui.js draws them.
 */
import { PULSES, RATES, shape } from './synapse-transport.js';

const dot = (x, y, r, lit) => `<circle cx="${x}" cy="${y}" r="${r}" class="${lit ? 'lit' : 'off'}"/>`;
const blips = (pts, delays, dur, r = 2.2) => pts.map(([x, y], i) =>
  `<circle cx="${x}" cy="${y}" r="${r}" class="lit blip" style="--d:${dur}s;animation-delay:${delays[i]}s"/>`).join('');

/* ---- voices ---------------------------------------------------------
   The app's VOICE_ICONS, with its four bespoke ones in front. The
   nebula is a blurred blob in CSS rather than an icon, so it is marked
   and drawn as light instead. */
export const NEBULA = 'NEBULA';
export const VOICE_ART = [
  NEBULA,
  '<g><path class="ln" d="M12 2.5v19M2.5 12h19M5.3 5.3l13.4 13.4M18.7 5.3L5.3 18.7" opacity=".85"/><path class="ln" d="M12 6l1.6 4.4L18 12l-4.4 1.6L12 18l-1.6-4.4L6 12l4.4-1.6z"/></g><circle cx="12" cy="12" r="1.6" class="lit"/>',
  '<circle cx="12" cy="12" r="2.1" class="lit"/><g>' + [...Array(9)].map((_, k) => {
    const a = k / 9 * 6.283;
    return `<path class="ln" d="M${12 + Math.cos(a) * 5} ${12 + Math.sin(a) * 5}L${12 + Math.cos(a) * 10.5} ${12 + Math.sin(a) * 10.5}"/>`;
  }).join('') + '</g>',
  '<path class="ln" d="M9.5 5L16 17H3z"/><g><path d="M12.6 11.2L23 7" stroke="#62e6d6" stroke-width="1.4"/><path d="M12.8 11.6L23 11.6" stroke="#a58cff" stroke-width="1.4"/><path d="M12.6 12L23 16" stroke="#ff8fd0" stroke-width="1.4"/></g><path d="M1 11.2L8.4 11.2" stroke="#fff" stroke-width="1.2" opacity=".8"/>',
  '<path class="ln" d="M5 9q7 7 14 0"/><path class="ln" d="M7.5 14q4.5 4 9 0" opacity=".65"/><circle cx="12" cy="5" r="1.6" class="lit"/>',
  '<path class="ln" d="M5 20V10M9 20V6M13 20V8M17 20V4M21 20V11"/><path class="ln" d="M3 20h20" opacity=".4"/>',
  '<path class="ln" d="M3 20L19 4M7 21L21 7M2 15L15 2" opacity=".8"/><path class="ln" d="M4 10l10 10" opacity=".45"/>',
  '<rect x="3.5" y="6" width="4.5" height="12" rx="1.2" class="lit"/><rect x="9.75" y="6" width="4.5" height="12" rx="1.2" class="lit" opacity=".6"/><rect x="16" y="6" width="4.5" height="12" rx="1.2" class="lit" opacity=".32"/>',
  '<path class="ln" d="M3 6h18M5 10h14M7 14h10M9 18h6"/><circle cx="12" cy="6" r="1.4" class="lit blip" style="--d:1.2s"/>',
  '<path class="ln" d="M3 12h9l8-6v12l-8-6"/><circle cx="20" cy="12" r="1.2" class="lit"/>',
  '<path class="ln" d="M2 16l5-8v8l5-8v8l5-8v8"/><path class="ln" d="M2 5q11 0 20 13" opacity=".45"/>',
  '<path class="ln" d="M3 13h18"/><circle cx="8" cy="13" r="1.3" class="lit"/><circle cx="12" cy="13" r="1.3" class="lit"/><circle cx="16" cy="13" r="1.3" class="lit"/><path class="ln" d="M6 8q3-3 6 0t6 0" opacity=".5"/>',
  '<path class="ln" d="M5 21V3q15 3 15 18z"/><path class="ln" d="M8.5 21V5.5M12 21V7M15.5 21V10.5" opacity=".55"/>',
  '<path class="ln" d="M3 8h18M6 8v6M9 8v9M12 8v5M15 8v8M18 8v4"/><circle cx="7" cy="19" r="1" class="lit blip" style="--d:1.4s"/><circle cx="16" cy="19" r="1" class="lit blip" style="--d:1.4s;animation-delay:.7s"/>',
  '<path class="ln" d="M2 16h4V8h4v8h4V8h4v8h4"/>',
  '<path class="ln" d="M2 12c4-7 6-7 10 0s6 7 10 0" style="stroke-width:2.6"/>',
  '<circle cx="6" cy="7" r="1.4" class="lit blip" style="--d:1.6s"/><circle cx="17" cy="6" r="1.1" class="lit blip" style="--d:1.6s;animation-delay:.4s"/><circle cx="11" cy="14" r="1.7" class="lit blip" style="--d:1.6s;animation-delay:.8s"/><circle cx="19" cy="17" r="1" class="lit blip" style="--d:1.6s;animation-delay:1.2s"/>',
  '<path class="ln" d="M3 9h12a3 3 0 1 0-3-3M3 14h15a3 3 0 1 1-3 3"/>'
];

/* the small glyph the HUD shows for the voice in use: the app's
   VOICE_GLYPHS, four line drawings then the icons again */
export const VOICE_GLYPHS = [
  '<path class="stroke" d="M2 12c3-7 7-7 10 0s7 7 10 0"/>',
  '<path class="stroke" d="M12 3v18M3 12h18M6.5 6.5l11 11M17.5 6.5l-11 11" opacity=".9"/>',
  '<path class="stroke" d="M2 18L5.5 4l3 11 3-5 3 6 3-2.5L22 17"/>',
  '<path class="stroke" d="M2 18L8 6v12l6-12v12l6-12v12"/>',
  ...VOICE_ART.slice(4).map(ic => ic.replace(/class="ln"/g, 'class="stroke"').replace(/ blip"/g, '"'))
];

/* ---- pulses ---------------------------------------------------------
   The app's patternDots and PULSE_ART: every pattern draws itself, its
   dots lighting in the order it plays. */
export function patternDots(mode) {
  const name = PULSES[mode];
  if (name === 'scatter') return [[4,7],[10,17],[14,4],[20,13],[7,14],[18,20],[12,10]].map(([x, y]) => [[x, y]]);
  if (name === 'walk') return [2,3,2,1,2,3,4,3].map((v, i) => [[2 + i * 20 / 7, 21 - v * 4.2]]);
  if (name === 'stab') return [0,1,2,3].map(i => [6, 12, 18].map(y => [3 + i * 6, y]));
  const seq = shape([0, 1, 2], mode, 2).slice(0, 8);
  const ranks = [...new Set(shape([0, 1, 2], 2, 2))].sort((x, y) => x - y);
  return seq.map((v, i) => [[2 + i * 20 / Math.max(1, seq.length - 1),
                             21 - ranks.indexOf(v) / (ranks.length - 1) * 18]]);
}

export const PULSE_ART = (() => {
  const out = [
    '<rect x="3" y="10.5" width="18" height="3" rx="1.5" class="lit"/>',
    [5, 9.5, 14, 18.5].map((x, i) =>
      `<rect x="${x}" y="${4 + i * 1.6}" width="1.8" height="13" rx=".9" class="lit blip" style="--d:1.5s;animation-delay:${i * 0.07}s"/>`).join('')
  ];
  for (let i = 2; i < PULSES.length; i++) {
    const steps = patternDots(i), d = 0.16, dur = steps.length * d + 0.5;
    out.push(steps.map((pts, k) => pts.map(([x, y]) =>
      `<circle cx="${x}" cy="${y}" r="1.9" class="lit blip" style="--d:${dur}s;animation-delay:${
        PULSES[i] === 'scatter' ? [0,.53,.21,.87,.38,.66,1.02][k] : k * d}s"/>`).join('')).join(''));
  }
  return out;
})();

/* the little one the chain wears: the app's PULSE_GLYPHS */
export const PULSE_GLYPHS = (() => {
  const made = {
    hold:    () => '<rect x="3" y="10" width="18" height="4" rx="2" class="lit"/>',
    strum:   () => [5,9,13,17].map((x, i) => `<rect x="${x}" y="${5 + i * 1.5}" width="2" height="12" rx="1" class="lit" opacity="${i ? .55 : 1}"/>`).join(''),
    rise:    () => [[3,19],[9,14],[15,9],[21,4]].map(([x, y]) => dot(x, y, 2, 1)).join(''),
    fall:    () => [[3,4],[9,9],[15,14],[21,19]].map(([x, y]) => dot(x, y, 2, 1)).join(''),
    wave:    () => [[2,18],[7,11],[12,5],[17,11],[22,18]].map(([x, y]) => dot(x, y, 2, 1)).join(''),
    scatter: () => [[4,7],[10,17],[14,4],[20,13],[7,13],[18,20]].map(([x, y]) => dot(x, y, 1.8, 1)).join('')
  };
  return PULSES.map((nm, i) => made[nm] ? made[nm]()
    : patternDots(i).flat().map(([x, y]) => dot(x, y, 1.6, 1)).join(''));
})();

/* ---- the shape of a pulse: rate and octaves ------------------------- */
export const rateArt = i => {
  const n = [1, 2, 3, 4, 6, 8][i], trip = i === 2 || i === 4;
  return [...Array(n)].map((_, k) => {
    const x = n === 1 ? 12 : 4 + k * 16 / (n - 1), y = trip ? 12 + (k % 3 - 1) * 3 : 12;
    return `<circle cx="${x}" cy="${y}" r="${n > 6 ? 1.3 : 1.8}" class="lit"/>`;
  }).join('');
};
export const octsArt = o => [...Array(o)].map((_, k) =>
  `<circle cx="12" cy="12" r="${3 + k * 2.6}" class="ln" opacity="${1 - k * 0.18}"/>`).join('');

/* ---- height and spread ---------------------------------------------- */
export const heightArt = o =>
  `<circle cx="12" cy="12" r="${1.6 + (2 - o) * 0.9}" class="lit" style="fill:rgba(238,243,255,${0.45 + (o + 2) * 0.14})"/>`;
export const heightGlyph = oct => [2, 1, 0, -1, -2].map((o, i) =>
  dot(12, 3 + i * 4.5, o === oct ? 2.6 : 1.6, o === oct)).join('');
export const spreadArt = inv => [0, 1, 2].map(i => {
  const lifted = i < inv, y = lifted ? 4 + i * 3 : 20 - i * 4.5;
  return `<circle cx="${6 + i * 6}" cy="${y}" r="${lifted ? 2.6 : 2.3}" class="lit"${
    lifted ? ' style="fill:#bffff6"' : ''}/>`;
}).join('') + '<path d="M3 22h18" stroke="rgba(190,205,255,.18)" stroke-width="1"/>';
export const spreadGlyph = inv => [0, 1, 2].map(i =>
  dot(5 + i * 7, 15 + (i < inv ? -6 : 0), 2.4, true)).join('');

/* ---- the mixer's creatures ------------------------------------------ */
export const MIX_ROWS = [
  { k: 'drums',  c: [255, 214, 160], name: 'drums',
    art: '<circle cx="9" cy="14" r="3.6" class="lit blip" style="--d:.9s"/><circle cx="17" cy="8" r="1.8" class="lit blip" style="--d:.9s;animation-delay:.45s"/>' },
  { k: 'synth',  c: [98, 230, 214], name: 'synth',
    art: '<path class="ln" d="M12 12L4 6M12 12l8-5M12 12l-7 8M12 12l7 8M12 12V2.5M4 6L2 8M20 7l2 1.5" opacity=".8"/><circle cx="12" cy="12" r="2.6" class="lit"/>' },
  { k: 'reverb', c: [165, 140, 255], name: 'space',
    art: '<circle cx="12" cy="12" r="3.5" class="ln"/><circle cx="12" cy="12" r="7" class="ln" opacity=".5"/><circle cx="12" cy="12" r="10.5" class="ln" opacity=".22"/>' },
  { k: 'delay',  c: [120, 170, 255], name: 'echo',
    art: [[4,12,2.8],[10,12,2.1],[15.5,12,1.5],[20.5,12,1]].map(([x, y, r], i) =>
      `<circle cx="${x}" cy="${y}" r="${r}" class="lit blip" style="--d:1.4s;animation-delay:${i * 0.22}s"/>`).join('') },
  { k: 'fb',     c: [255, 140, 210], name: 'repeats',
    art: '<g><path class="ln" d="M12 12a1.6 1.6 0 1 1 1.6 1.6a3.6 3.6 0 1 1-3.6-3.6a5.8 5.8 0 1 1 5.8 5.8a8 8 0 1 1-8-8"/></g>' }
];
export const DIVS = [0.5, 0.75, 1];
export const divArt = d =>
  `<circle cx="${12 - d * 7}" cy="12" r="2.6" class="lit"/><circle cx="${12 + d * 7}" cy="12" r="1.8" class="lit" opacity=".6"/>`;

/* ---- the drums ------------------------------------------------------- */
export const DRUM_ART = [
  { k: 'kick',  c: [255, 214, 160],
    art: '<circle cx="12" cy="12" r="6.5" class="lit blip" style="--d:1s"/>' },
  { k: 'snare', c: [255, 140, 190],
    art: '<circle cx="12" cy="12" r="2.4" class="lit"/><g>' + [...Array(7)].map((_, k) => {
      const a = k / 7 * 6.283;
      return `<path class="ln" d="M${12 + Math.cos(a) * 5} ${12 + Math.sin(a) * 5}L${12 + Math.cos(a) * 9} ${12 + Math.sin(a) * 9}"/>`;
    }).join('') + '</g>' },
  { k: 'hat',   c: [120, 235, 220],
    art: '<circle cx="12" cy="12" r="1.6" class="lit blip" style="--d:.5s"/><circle cx="17" cy="8" r=".9" class="lit blip" style="--d:.5s;animation-delay:.25s"/>' }
];

/* the chain's own beat glyph: the first eight of each row, as the app
   draws it in gBeat */
export const beatGlyph = grid => grid.map((row, r) => row.slice(0, 8).map((v, i) =>
  `<circle cx="${2.5 + i * 2.7}" cy="${6 + r * 6}" r="${v ? 1.15 : 0.7}" class="${v ? 'lit' : 'off'}"/>`).join('')).join('');

/* and its mixer glyph: five bars standing for the five buses */
export const mixGlyph = mix => ['drums', 'synth', 'reverb', 'delay', 'fb'].map((k, i) => {
  const h = 3 + (mix[k] || 0) * 16;
  return `<rect x="${3.5 + i * 5}" y="${21 - h}" width="2.4" height="${h}" rx="1.2" class="lit" opacity="${0.35 + (mix[k] || 0) * 0.65}"/>`;
}).join('');

/* ---- the weave's own buttons, from the app's weavebar ---------------- */
export const WEAVE_ART = {
  play: '<path d="M8 5.5v13l11-6.5z" class="lit"/>',
  stop: '<rect x="7" y="7" width="10" height="10" rx="2" class="lit"/>',
  weave: '<path class="ln" d="M3 17q4.5-10 9 0t9 0"/><circle cx="3" cy="17" r="1.6" class="lit"/><circle cx="12" cy="17" r="1.6" class="lit"/><circle cx="21" cy="17" r="1.6" class="lit"/>',
  undo: '<path class="ln" d="M4 10h10a5 5 0 1 1 0 10H8"/><path class="ln" d="M7.5 6.5L4 10l3.5 3.5"/>',
  remove: '<path class="ln" d="M7 7l10 10M17 7L7 17"/>',
  /* the loop itself: the ribbon with its knots, as it hangs in the room */
  loop: '<circle cx="12" cy="12" r="7" class="ln"/><circle cx="12" cy="5" r="1.6" class="lit"/><circle cx="18.1" cy="15.5" r="1.6" class="lit"/><circle cx="5.9" cy="15.5" r="1.6" class="lit"/>'
};

/* the two the room needs that a page does not: moving a chord along */
export const ARROW_L = '<path class="ln" d="M14.5 6L8.5 12l6 6"/>';
export const ARROW_R = '<path class="ln" d="M9.5 6l6 6-6 6"/>';

export { RATES };
