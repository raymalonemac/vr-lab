/* BASSLINER303 — the slots (eight, two rows of four) and the chain.

   A line you liked, dragged off the roll and kept. Four of them, because
   four is enough to hold a set's worth of ideas and few enough that you
   can see all of them at once without reading labels.

   A slot holds a LINE and nothing else. Not the filter, not the levels,
   not which channels are muted, not the weather — the notes, their key,
   their scale, and the tempo they run at. The same thing a MIDI file
   holds, because that is what you are keeping: a bass line you liked, to
   drop under whatever sound you are making an hour from now. Recalling
   one used to bring a whole desk with it and switch the delay on.

   It is kept as dice, not as notes. A generated take is its key and the
   six generator faders — five characters and six numbers — and the notes
   are built again from those, identically, whenever you pull it up. A
   line that came in from a file has no key, so that one keeps its steps.

   The store is shared with the 2D app's origin, which means the name has
   to be specific: `b303slots`, alongside the app's own `b303lib`. */

const KEY = 'b303slots';
export const N = 8;           /* two rows of four */

const blank = () => new Array(N).fill(null);

export function load() {
  let d = null;
  try { d = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (_) { d = null; }
  if (!Array.isArray(d)) return blank();
  const out = blank();
  for (let i = 0; i < N; i++) out[i] = clean(d[i]);
  return out;
}

/* The chain: up to four lines played one after another, as one loop.
   Kept the same way the slots are, in its own key. */
const CHAIN_KEY = 'b303chain';
export const CHAIN_N = 4;
export function loadChain() {
  let d = null;
  try { d = JSON.parse(localStorage.getItem(CHAIN_KEY) || 'null'); } catch (_) { d = null; }
  const out = new Array(CHAIN_N).fill(null);
  if (Array.isArray(d)) for (let i = 0; i < CHAIN_N; i++) out[i] = clean(d[i]);
  return out;
}
export function saveChain(chain) {
  try { localStorage.setItem(CHAIN_KEY, JSON.stringify(chain.slice(0, CHAIN_N).map(c => c && { ...c, __sk: undefined }))); return true; }
  catch (_) { return false; }
}

export function save(slots) {
  try { localStorage.setItem(KEY, JSON.stringify(slots.slice(0, N))); return true; }
  catch (_) { return false; }        /* a full store is not worth a crash */
}

/* Everything is checked on the way in. This store is shared with another
   program and survives across versions of this one, so a field that has
   drifted must not be able to put the instrument somewhere it cannot
   leave — the same rule the room's own loader follows. */
const num = (v, lo, hi, d) => (typeof v === 'number' && isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d);

/* The only faders that change the NOTES. Everything else on the desk —
   cutoff, resonance, envelope, the three levels, the two sends, the
   distortion — is how the line sounds today, not what the line is. */
export const LINE = ['notes', 'accents', 'slides', 'octave', 'variation', 'bars', 'tempo'];

export function clean(s) {
  if (!s || typeof s !== 'object') return null;
  const p = {};
  if (s.p && typeof s.p === 'object') {
    for (const k of LINE) if (typeof s.p[k] === 'number' && isFinite(s.p[k])) p[k] = s.p[k];
  }
  const out = {
    kind: s.steps ? 'file' : 'seed',
    name: String(s.name || '').replace(/[\u0000-\u001f]/g, '').slice(0, 20),
    when: typeof s.when === 'number' ? s.when : Date.now(),
    root: num(s.root, 0, 127, 45),
    scale: num(s.scale, 0, 16, 0) | 0,
    bars: num(s.bars, 1, 64, 4) | 0,
    bpm: num(s.bpm, 60, 200, 130),
    p,
    /* the learned style travels, because the same key gives two
       different lines without it — it is part of the notes, not of the
       sound */
    sty: s.sty && typeof s.sty === 'object' ? s.sty : null,
  };
  if (s.steps) {
    if (!Array.isArray(s.steps) || !s.steps.length) return null;
    out.steps = s.steps.slice(0, 64 * 16).map(st => ({
      a: st && st.a ? 1 : 0,
      p: num(st && st.p, 0, 127, 0) | 0,
      x: !!(st && st.x),
      s: !!(st && st.s),
    }));
    out.bars = Math.max(1, Math.round(out.steps.length / 16));
  } else {
    if (typeof s.key !== 'number' || !isFinite(s.key)) return null;
    out.key = s.key >>> 0;
  }
  return out;
}

/* A thumbnail of the line, small enough to draw in a slot: on/off and
   accent for each step, at most two bars' worth, so four of these can be
   repainted every time something moves without the frame noticing. */
export function sketch(slot, pattern) {
  const src = slot && slot.steps ? slot.steps : pattern;
  if (!src || !src.length) return [];
  const out = [];
  const lo = Math.min(...src.filter(s => s.a).map(s => s.p));
  const hi = Math.max(...src.filter(s => s.a).map(s => s.p));
  const span = Math.max(1, hi - lo);
  for (let i = 0; i < Math.min(32, src.length); i++) {
    const s = src[i];
    out.push(s && s.a ? { y: (s.p - lo) / span, x: !!s.x } : null);
  }
  return out;
}
