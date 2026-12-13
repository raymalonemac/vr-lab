/* ---------------------------------------------------------------------------
   SYNAPSE's rhythm engine — the arp and the drums.

   synapse-engine.js is the 2D app's audio and harmony, lifted whole. This
   is the other half of what makes it an instrument: the look-ahead
   scheduler that turns a held chord into a pulse, and the sixteen-step
   grid that puts a beat under it. Both are lifted from the app's own APP
   section, not re-derived — the same fourteen pulse shapes, the same six
   rates, the same swing rule, the same 25-millisecond scheduler with its
   120-millisecond look-ahead.

   Two things differ from the app, and only two:

     - The app schedules against a progression string as well as a held
       chord. There is no string in the room, so 'string' is not one of
       the drums' three sources; 'live' (a held chord with the arp on) and
       'solo' (the beat on its own) are.

     - Nothing here draws. The app calls Scene.step, Scene.kick and
       Scene.hat from inside the scheduler; this takes those as callbacks,
       so the expanse can answer a step in three dimensions and the
       scheduler stays audio-only.

   It runs on setInterval, not on the frame loop, on purpose. The frame
   loop can stall — a headset dropping frames, a phone throttling a
   backgrounded tab — and a scheduler that stalls with it drops notes.
   Audio is scheduled ahead on the audio clock and does not care what the
   renderer is doing.
   --------------------------------------------------------------------------- */

import { Synth, rgbOfPc } from './synapse-engine.js';

/* The fourteen pulses, in the app's order. 'hold' is no pulse at all —
   the chord simply sounds — and 'strum' is a one-off spread rather than a
   repeating figure, which is why the arp proper starts at index 2. */
export const PULSES = ['hold', 'strum', 'rise', 'fall', 'wave', 'dip', 'converge',
                       'diverge', 'thumb', 'pinky', 'echo', 'stab', 'walk', 'scatter'];

/* beats per pulse step: 1/4, 1/8, 1/8T, 1/16, 1/16T, 1/32 */
export const RATES = [1, 0.5, 1 / 3, 0.25, 1 / 6, 0.125];
/* the app spells these out in its tooltips; on a desk you read at a
   glance the note value is quicker, and it is what a musician looks for */
export const RATE_NAMES = ['1/4', '1/8', '1/8T', '1/16', '1/16T', '1/32'];

export const BPM_MIN = 60, BPM_MAX = 180;

export const DRUM_ROWS = ['kick', 'snare', 'hat'];

export const MAX_BARS = 64;

/* The pulse shapes, the app's own, with nothing of a running transport
   in them — so an icon can draw the shape it stands for without one. */
export function shape(n, mode, octs) {
  /* One octave is the floor. At zero the list comes out empty, every
     shape below returns nothing, and the arp ends up sounding undefined
     as a pitch — a NaN frequency, which throws inside the voice and
     leaves the note with no envelope. The room only ever offers 1 to 4
     and the store clamps to the same, so this is insurance, not a fix. */
  const oct = Math.max(1, Math.min(4, Math.round(octs) || 1));
  let p = [];
  for (let o = 0; o < oct; o++) p = p.concat(n.map(x => x + 12 * o));
  const L = p.length;
  const conv = () => {
    const o = []; let i = 0, j = L - 1;
    while (i <= j) { o.push(p[i]); if (i !== j) o.push(p[j]); i++; j--; }
    return o;
  };
  switch (PULSES[mode]) {
    case 'rise': return p;
    case 'fall': return p.slice().reverse();
    case 'wave': return L > 2 ? p.concat(p.slice(1, -1).reverse()) : p;
    case 'dip': { const r = p.slice().reverse(); return L > 2 ? r.concat(r.slice(1, -1).reverse()) : r; }
    case 'converge': return conv();
    case 'diverge': return conv().reverse();
    case 'thumb': { const o = []; for (let i = 1; i < L; i++) o.push(p[0], p[i]); return o.length ? o : p; }
    case 'pinky': { const o = []; for (let i = 0; i < L - 1; i++) o.push(p[i], p[L - 1]); return o.length ? o : p; }
    case 'echo': return p.flatMap(x => [x, x]);
    default: return p;
  }
}

export function makeTransport({ sounding, onStep, onDrum, onBeat, onChord } = {}) {
  sounding = sounding || (() => []);
  onStep = onStep || (() => {});
  onDrum = onDrum || (() => {});
  onBeat = onBeat || (() => {});
  onChord = onChord || (() => {});

  const arp = { mode: 0, bpm: 108, next: 0, step: 0, rate: 3, octs: 2,
                gate: 0.85, chance: 1, walk: 0, origin: 0 };

  /* the app's starting beat: four on the floor with off-beat hats */
  const beat = {
    grid: [[1,0,0,0, 1,0,0,0, 1,0,0,0, 1,0,0,0],
           [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0],
           [0,0,1,0, 0,0,1,0, 0,0,1,0, 0,0,1,0]],
    swing: 0, solo: false
  };

  const drum = { next: 0, beat: 0, origin: 0, src: null, now: -1 };

  /* ---- the weave ------------------------------------------------------
     The app's progression: an ordered loop of chords, each a length in
     bars to a quarter of a bar, up to sixty-four bars in all. Playing it
     is the app's own — work out where in the loop the audio clock is,
     find the step that covers it, and sound that chord when it changes.
     Everything else in here locks to prog.t0 while it runs, so the beat
     and the pulse sit on the loop rather than drifting across it. */
  const prog = { steps: [], playing: false, t0: 0, idx: -1 };
  const barDur = () => 240 / arp.bpm;
  const totalBars = () => prog.steps.reduce((a, s) => a + s.bars, 0);
  function progPos() {
    const tot = totalBars();
    if (!tot) return 0;
    return ((Synth.now - prog.t0) / barDur()) % tot;
  }
  function setPlaying(on) {
    prog.playing = !!on && prog.steps.length > 0;
    if (prog.playing) { prog.t0 = Synth.now + 0.05; prog.idx = -1; drum.next = 0; run(); }
    else { prog.idx = -1; onChord(null, -1); }
    return prog.playing;
  }
  function tickProg() {
    if (!prog.playing || !prog.steps.length || !Synth.ready) return;
    const pos = progPos();
    let acc = 0, i = 0;
    for (; i < prog.steps.length; i++) { if (pos < acc + prog.steps[i].bars) break; acc += prog.steps[i].bars; }
    if (i >= prog.steps.length) i = prog.steps.length - 1;
    if (i !== prog.idx) { prog.idx = i; onChord(prog.steps[i], i); }
  }

  /* How far ahead notes are scheduled. The tick runs on a timer on the
     main thread, which in a headset shares that thread with the render
     loop: one long frame and the timer is late. At 0.12s a stall of
     more than two frames at 15fps already meant a note scheduled in the
     past, which is a hiccup you hear. 0.25s costs nothing but makes a
     tempo change take a quarter-second to bite. */
  const LOOKAHEAD = 0.25;

  const arpOn = () => arp.mode >= 2;
  const strum = () => arp.mode === 1;

  const swingDelay = sd => beat.swing * sd * 0.5;   /* 0 straight, 1 full shuffle */
  /* only straight rates swing: a triplet rate is already uneven */
  const swingFor = (r, k) => ((r === 0.25 || r === 0.5) && k % 2 ? beat.swing * r * 0.5 : 0);

  /* ---- the pulse shapes, the app's own ------------------------------ */
  const pattern = (n, mode = arp.mode, octs = arp.octs) => shape(n, mode, octs);

  /* what one step plays: most patterns one note, 'stab' the whole chord */
  function stepNotes(seq, k, chord, mode, st) {
    switch (PULSES[mode]) {
      case 'scatter': return [seq[(Math.random() * seq.length) | 0]];
      case 'walk':
        st.walk = Math.max(0, Math.min(seq.length - 1, (st.walk || 0) + (Math.random() < 0.5 ? -1 : 1)));
        return [seq[st.walk]];
      case 'stab': return chord;
      default: return [seq[k % seq.length]];
    }
  }

  /* ---- locking the grid ---------------------------------------------
     The app locks the pulse grid the moment the first chord sounds, so
     the arp and the drums share one origin and the beat does not drift
     against the notes. Called from the press, not from the scheduler. */
  function lock() {
    const sd = 60 / arp.bpm * RATES[arp.rate];
    const o = prog.playing ? prog.t0
            : (beat.solo && drum.src === 'solo') ? drum.origin
            : Synth.now + 0.03;
    arp.step = 0;
    drum.origin = o;
    arp.origin = o;
    arp.next = o + Math.max(0, Math.ceil((Synth.now + 0.01 - o) / sd)) * sd;
  }

  function setBpm(v) {
    v = Math.round(Math.max(BPM_MIN, Math.min(BPM_MAX, v)));
    if (v === arp.bpm) return arp.bpm;
    arp.bpm = v;
    drum.next = 0;                      /* re-lock the drums to the new pulse */
    Synth.syncTempo(arp.bpm);
    return arp.bpm;
  }

  /* ---- the arp ------------------------------------------------------- */
  function tickArp() {
    if (!Synth.ready || !arpOn()) return;
    const live = sounding();
    if (!live.length) return;
    const now = Synth.now, r = RATES[arp.rate], dur = 60 / arp.bpm * r;
    if (arp.next < now) arp.next = now + 0.03;
    while (arp.next < now + LOOKAHEAD) {
      const owner = new Map();
      live.forEach(h => h.pitches.forEach(m => owner.set(m, h.deg)));
      const pitches = [...owner.keys()].sort((a, b) => a - b);
      if (!pitches.length) break;
      const k = Math.round((arp.next - (arp.origin ?? arp.next)) / dur);
      const at = arp.next + swingFor(r, k) * 60 / arp.bpm;   /* pulses swing with the beat */
      if (Math.random() < arp.chance) {
        const notes = stepNotes(pattern(pitches), arp.step, pitches, arp.mode, arp);
        const vel = notes.length > 1 ? 0.4 : 0.62;
        notes.forEach(m => {
          Synth.blip(m, vel, at, Math.max(0.02, dur * arp.gate));
          const base = ((m - pitches[0]) % 12 + 12) % 12 + pitches[0];
          const deg = owner.get(base) ?? owner.get(m) ?? owner.get(pitches[0]);
          setTimeout(() => onStep(deg, m, rgbOfPc(m % 12)), Math.max(0, (at - now) * 1000));
        });
      }
      arp.step++;
      arp.next += dur;
    }
  }

  /* ---- the drums ------------------------------------------------------
     Locked to whatever is playing: a held chord with the arp on, or the
     beat running on its own. */
  function tickDrums() {
    if (!Synth.ready) return;
    const src = prog.playing ? 'string'
              : (arpOn() && sounding().length) ? 'live'
              : (beat.solo ? 'solo' : null);
    if (!src) { drum.src = null; drum.now = -1; return; }
    if (src === 'solo' && drum.src !== 'solo') drum.origin = Synth.now + 0.05;
    const origin = src === 'string' ? prog.t0 : drum.origin;
    const sd = 60 / arp.bpm / 4, now = Synth.now;                         /* sixteenth grid */
    if (src !== drum.src || !drum.next || drum.next < now - 0.05) {
      drum.src = src;
      /* a just-missed downbeat still lands */
      drum.beat = Math.max(0, Math.ceil((now - 0.1 - origin) / sd - 1e-6));
      drum.next = origin + drum.beat * sd;
    }
    while (drum.next < now + LOOKAHEAD) {
      const pos = drum.beat % 16;
      const at = drum.next + (pos % 2 ? swingDelay(sd) : 0);
      const wait = Math.max(0, (at - now) * 1000);
      const [k, sn, h] = beat.grid.map(row => row[pos]);
      if (k)  { Synth.kick(at, pos === 0 ? 1 : 0.85); setTimeout(() => onDrum('kick', pos === 0 ? 1 : 0.55), wait); }
      if (sn) { Synth.snare(at); setTimeout(() => onDrum('snare', 1), wait); }
      if (h)  { Synth.hat(at); setTimeout(() => onDrum('hat', 1), wait); }
      setTimeout(() => { drum.now = pos; onBeat(pos); }, wait);
      drum.beat++;
      drum.next += sd;
    }
  }

  let timer = null;
  function run() { if (timer == null) timer = setInterval(() => { tickProg(); tickArp(); tickDrums(); }, 25); }
  /* Stopping it also forgets where the beat was. Leaving the scheduler's
     last source on the record would have the drums resume mid-bar the
     next time someone steps in. */
  function halt() {
    if (timer != null) { clearInterval(timer); timer = null; }
    prog.playing = false; prog.idx = -1;
    drum.src = null; drum.now = -1; drum.next = 0; drum.beat = 0;
  }

  return {
    arp, beat, drum, prog, PULSES, RATES, RATE_NAMES, DRUM_ROWS, BPM_MIN, BPM_MAX, MAX_BARS,
    arpOn, strum, lock, setBpm, run, halt, pattern, stepNotes,
    setPlaying, totalBars, progPos, barDur,
    get running() { return timer != null; },
    get playhead() { return drum.src ? drum.now : -1; }
  };
}
