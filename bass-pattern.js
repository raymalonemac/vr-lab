/* BASSLINER303 — the dice.

   Lifted from the app's generator, not re-derived. The one idea that
   matters: GENERATE rolls a seed once, and the line is then a pure
   function of (seed, faders, root, scale). Moving NOTES or SLIDES does
   not roll again — it re-reads the same dice, so notes appear and
   disappear from the line you already have rather than being replaced
   by a different line. That is the whole instrument. Generate is the
   only thing that rolls.

   Nothing in here touches audio or the DOM. */

export const BAR = 16, MAX_BARS = 64, MAX_STEPS = BAR * MAX_BARS;

export const ROOTS = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];

export const SCALES = [
  { n: 'Minor pentatonic',  i: [0,3,5,7,10] },
  { n: 'Phrygian',          i: [0,1,3,5,7,8,10] },
  { n: 'Natural minor',     i: [0,2,3,5,7,8,10] },
  { n: 'Phrygian dominant', i: [0,1,4,5,7,8,10] },
  { n: 'Harmonic minor',    i: [0,2,3,5,7,8,11] }
];
export const NSC = SCALES.length;

/* the app's own defaults, to the digit */
export const DEFAULTS = {
  notes: .75, accents: .45, slides: .31, octave: .05, bars: 4, variation: .05
};

export const VEL_N = 80, VEL_A = 124;
export const GATE = 0.55;

const rnd = Math.random;

/* The dice are rolled from a single number.

   They used to come straight off Math.random, which made a take something
   you could hear once and never again: seven thousand floats with no name.
   Now GENERATE picks one 32-bit key and every roll is derived from it, so a
   take is a number — small enough to write down, to keep, and to hand to
   another headset, which is what lets two people stand in the same line.

   mulberry32: one multiply-shift round, period 2^32, and it passes the
   small-crush battery. Nothing here needs more than that; what it needs is
   to give the same answer on every machine, which Math.random does not
   promise and this does. */
const mulberry32 = a => () => {
  a = (a + 0x6D2B79F5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export const newKey = () => (Math.random() * 4294967296) >>> 0;

export function makeSeed(key) {
  const k = key === undefined || key === null ? newKey() : key >>> 0;
  const r = mulberry32(k);
  const newRoll = () => ({ d: r(), n: r(), a: r(), s: r(), o: r() });
  return {
    key: k,                                                /* the whole take, in one number */
    /* one phrase per four bars, up to 64 */
    base: Array.from({ length: MAX_BARS / 4 }, () => Array.from({ length: BAR }, newRoll)),
    alt: Array.from({ length: MAX_STEPS }, newRoll),       /* replacements for varied bars */
    varRoll: Array.from({ length: MAX_STEPS }, r),
    phraseRoll: Array.from({ length: MAX_BARS / 4 }, r)
  };
}

/* ---- the ten kick-and-bass lines (Dec 29, 2026), their rhythm and their shape read off the film he sent. One bar each,
   against a kick on every beat. 0 a low note, c a f high ones, - the note before held on, . nothing.
   The rhythm stays; the notes are rolled in the scale you chose, the root more often than the rest, and GENERATE rolls
   them again. The faders thin a line out, accent it, slide it and send notes up. It travels where a learned
   style does, so a slot, a preset or a friend in the room gets the same line. ---- */
const LIFT = { 0: 0, c: 12, a: 10, f: 15 };
const mk = (g, n, w) => { const c = [...w], on = c.map(q => q === '.' ? 0 : 1), at = i => { while (c[i] === '-') i--; return LIFT[c[i]] || 0; }; return { g, n, on, up: c.map((q, i) => on[i] ? at(i) : 0), tie: c.map((q, i) => c[i + 1] === '-' ? 1 : 0), hold: c.map(q => q === '-' ? 1 : 0), rel: on.map(v => v ? 1.4 : .15), arel: c.map((q, i) => at(i) ? 1.3 : .8), pc: [.7, 0, 0, .05, 0, 0, 0, 0, 0, 0, .25, 0] }; };
export const GROOVES = [
  mk('cavale', 'CAVALE', '000cc0a0000cc0a0'),
  mk('titube', 'PAR TROIS', '.0-0-.0-.0-0-.0-'),
  mk('pingpong', 'PING-PONG', '0c0.c0c.0c0.c0c.'),
  mk('contre', 'CONTRETEMPS', '..0-..0-..0-..0-'),
  mk('chaloupe', 'CHALOUPÉ', '.0cc.0c0.cca..c0'),
  mk('galop', 'GALOP', '.0cc.0cc.0cc.0cc'),
  mk('marteau', 'MARTEAU', '0000..0-0000..0-'),
  mk('sommet', 'SOMMET', '..0c.c0c.c0f.a-c'),
  mk('ricochet', 'RICOCHET', '.c00.0c0.c0c.0c0'),
  mk('braise', 'BRAISE', '.00c.0c0.00c.0cc')
];
const grooveStep = (r, i, root, sc, Q, S) => { const k = i % 16; if (!S.on[k] || r.n >= Q.notes * 2) return { a: 0, p: 0, x: false, s: false };
  const o = sc[r.d < .4 ? 0 : Math.min(sc.length - 1, 1 + Math.floor((r.d - .4) / .6 * (sc.length - 1)))], hi = S.up[k] > 0;
  return { a: 1, p: root + o + (hi ? (o <= 7 ? 12 : 0) : r.o < Q.octave ? 12 : 0), x: r.a < Math.min(1, Q.accents * S.arel[k]), s: !!S.tie[k] || r.s < Q.slides - .35 }; };

/* One step, from one roll. `S` is a learned style: the rhythm and the
   scale degrees of the files you have downloaded, which weight where
   notes fall and which degrees they take. Without one the generator
   leans on downbeats and favours the root. */
export function stepFrom(r, i, forceOn, root, sc, Q, S) {
  if (S && S.on) return grooveStep(r, i, root, sc, Q, S);
  let p = Q.notes;
  if (S) p = Math.min(1, p * S.rel[i % 16]);
  else if (i % 4 === 0 && p > 0) p = Math.min(1, p + .15);
  if (!(r.n < p || (forceOn && Q.notes > .05))) return { a: 0, p: 0, x: false, s: false };
  let idx;
  if (S) {
    let tot = 0; const w = sc.map(o => { const v = S.pc[((o % 12) + 12) % 12] + .02; tot += v; return v; });
    let t = r.d * tot; idx = 0;
    while (idx < w.length - 1 && t >= w[idx]) { t -= w[idx]; idx++; }
  } else {
    const total = 5 + 2 * (sc.length - 1);                 /* favour the root */
    const k = Math.min(total - 1, Math.floor(r.d * total));
    idx = k < 5 ? 0 : 1 + Math.floor((k - 5) / 2);
  }
  return {
    a: 1,
    p: root + sc[idx] + (r.o < Q.octave ? 12 : 0),
    x: r.a < Math.min(1, Q.accents * (S ? S.arel[i % 16] : 1)),
    s: r.s < Q.slides
  };
}

/* The same dice, read at these fader values. Returns a flat array of
   bars * 16 steps. */
export function resolve(seed, root, sc, Q, S) {
  const out = [], G = seed.sty || S;
  let baseIdx = 0;
  const nb = Math.max(1, Math.min(MAX_BARS, Math.round(Q.bars || 16)));
  for (let bar = 0; bar < nb; bar++) {
    const g = bar >> 2;
    /* a fresh phrase every four bars, if Variation calls for one */
    if (bar % 4 === 0 && g > 0 && seed.phraseRoll[g] < Q.variation * .6) baseIdx = g;
    for (let i = 0; i < BAR; i++) {
      const k = bar * BAR + i;
      const varied = bar % 4 !== 0 && seed.varRoll[k] < Q.variation * .5;
      const st = stepFrom(varied ? seed.alt[k] : seed.base[baseIdx][i], i,
                          i === 0 && !varied && !seed.noForce, root, sc, Q, seed.sty || S || null);
      if (seed.pin && st.a && seed.pin[k] !== undefined) st.p = root + seed.pin[k];
      if (G && G.hold && G.hold[i] && st.a && i && out[out.length - 1].a) st.p = out[out.length - 1].p;   /* held on: the same note */
      out.push(st);
    }
  }
  return out;
}

/* ---- the learned style -------------------------------------------
   The 2D app keeps a feature record of every loop you have downloaded
   under 'b303lib', and raymalonemac.github.io is one origin, so the
   room reads exactly what the app has already learned. Nothing is
   written back from here: there is no download in a headset to learn
   from. */

const LIBK = 'b303lib', LIB_DECAY = .96, LIB_MIN = 3, LIB_FULL = 25;
const clampN = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export function styleFromFeats(fs, ws) {
  ws = ws || fs.map(() => 1);
  const W = ws.reduce((x, y) => x + y, 0) || 1;
  const on = new Array(16).fill(0), ac = new Array(16).fill(0), pc = new Array(12).fill(0), votes = {};
  let dens = 0, acc = 0, sli = 0, oct = 0, bs = 0, bw = 0, notes = 0;
  fs.forEach((f, k) => {
    const w = ws[k];
    for (let i = 0; i < 16; i++) { on[i] += f.on[i] * w; ac[i] += f.ac[i] * w; }
    for (let i = 0; i < 12; i++) pc[i] += f.pc[i] * w;
    votes[f.sc] = (votes[f.sc] || 0) + w;
    dens += f.dens * w; acc += f.acc * w; sli += f.sli * w; oct += f.oct * w; notes += f.cnt;
    if (f.bpm) { bs += f.bpm * w; bw += w; }
  });
  const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
  const prof = on.map(v => v / W), pm = mean(prof) || 1;
  const accr = ac.map(v => v / W), am = mean(accr) || 1;
  const scales = Object.keys(votes).map(k => ({ k: +k, w: votes[k] })).sort((x, y) => y.w - x.w).slice(0, 4);
  return {
    n: fs.length,
    rel:  prof.map(v => clampN(v / pm, .15, 2.5)),
    arel: accr.map(v => clampN(v / am, .2, 3)),
    pc: pc.map(v => v / W),
    scales,
    gen: { notes: clampN(dens / W, .1, .9), accents: clampN(acc / W, .05, .95),
           slides: clampN(sli / W, .02, .95), octave: clampN(oct / W, .02, .95) },
    bpm: bw ? Math.round(bs / bw) : 0, notes
  };
}

/* What the app has learned from your downloads, or null. */
export function learnedStyle() {
  let lib = [];
  try { lib = JSON.parse(localStorage.getItem(LIBK) || '[]'); } catch (_) {}
  if (!Array.isArray(lib) || lib.length < LIB_MIN) return null;
  const n = lib.length;
  const st = styleFromFeats(lib, lib.map((_, i) => Math.pow(LIB_DECAY, n - 1 - i)));
  st.full = lib.length >= LIB_FULL;
  return st;
}

/* the scales those files lean to */
export function styleScale(S) {
  if (!S || !S.scales || !S.scales.length) return 0;
  let t = rnd() * S.scales.reduce((a, s) => a + s.w, 0);
  for (const s of S.scales) { if (t < s.w) return s.k; t -= s.w; }
  return S.scales[0].k;
}

/* what a line is, in one line of words — the app's own readout */
export function describe(pat, bpm) {
  let n = 0, a = 0, s = 0;
  pat.forEach(st => { if (st.a) { n++; if (st.x) a++; if (st.s) s++; } });
  return { notes: n, accents: a, slides: s, bars: pat.length / BAR, bpm: Math.round(bpm) };
}
