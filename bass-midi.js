/* BASSLINER303 — MIDI, both ways.

   Out: a take you liked, as a file the headset keeps and any DAW opens.
   In:  a file off the headset, turned back into something this instrument
        can actually play.

   The second half is the awkward one. A 303 line is not a free-form piece
   of MIDI: it is sixteen slots a bar, each either silent or one note, with
   an accent flag and a slide flag. So an imported file is quantised onto
   that grid — if it was not written on sixteenths, it will be once it is
   in here. That is the instrument, not a shortcoming of the reader.

   And an import does not arrive as a dead lump of notes. It is turned into
   a seed, with the pitches pinned, so NOTES still thins it out, ACCENTS
   still leans on it and SLIDES still glues it together. A line you brought
   in behaves like a line you generated, which is the whole point of the
   thing. */

import { BAR, MAX_BARS, VEL_N, VEL_A, GATE } from './bass-pattern.js';

const PPQ = 96;                    /* ticks per quarter note */
const TPS = PPQ / 4;               /* ...and per sixteenth: 24 */
const ACCENT_AT = 100;             /* velocity at or above this reads as an accent */

/* ---- writing ---------------------------------------------------------- */

const vlq = n => {                 /* MIDI's variable-length delta times */
  const out = [n & 0x7f];
  n >>= 7;
  while (n > 0) { out.unshift((n & 0x7f) | 0x80); n >>= 7; }
  return out;
};

const str = s => [...s].map(c => c.charCodeAt(0) & 0x7f);

const be32 = n => [(n >> 24) & 255, (n >> 16) & 255, (n >> 8) & 255, n & 255];
const be16 = n => [(n >> 8) & 255, n & 255];

/* A step's note runs to the gate unless it slides, in which case it holds
   past the next step's start — which is how a 303's slide is written, and
   what a synth reads as legato. */
export function write(pattern, { bpm = 130, name = 'BASSLINER303', channel = 0 } = {}) {
  const steps = Array.isArray(pattern) ? pattern : [];
  const ev = [];                   /* { t, order, bytes } */

  const put = (t, order, bytes) => ev.push({ t, order, bytes });

  for (let i = 0; i < steps.length; i++) {
    const s = steps[i];
    if (!s || !s.a) continue;
    const on = i * TPS;
    /* the line loops, so the last step slides into the first */
    const next = steps[i + 1] || steps[0];
    const slid = !!s.s && next && next.a;
    const vel = s.x ? VEL_A : VEL_N;
    const note = Math.max(0, Math.min(127, Math.round(s.p)));
    /* A slide runs into the next step — except when the next step is the
       same note, where an overlap would mean two note-ons for one pitch
       with one note-off between them. Every reader has to guess at that,
       including this one. The same pitch gets exact legato instead: off at
       the very tick the next one starts. */
    const same = slid && Math.round(next.p) === note;
    const len = slid ? (same ? TPS : TPS + 2) : Math.max(2, Math.round(TPS * GATE));
    put(on, 1, [0x90 | channel, note, vel]);
    put(on + len, 0, [0x80 | channel, note, 0]);
  }

  /* note-offs before note-ons at the same instant, or a repeated pitch
     turns itself off the moment it starts */
  ev.sort((a, b) => a.t - b.t || a.order - b.order);

  const track = [];
  const meta = (t, bytes) => { track.push(...vlq(t), ...bytes); };

  meta(0, [0xff, 0x03, ...vlq(name.length), ...str(name)]);
  const us = Math.round(60000000 / Math.max(20, Math.min(400, bpm)));
  meta(0, [0xff, 0x51, 0x03, (us >> 16) & 255, (us >> 8) & 255, us & 255]);
  meta(0, [0xff, 0x58, 0x04, 4, 2, 24, 8]);          /* 4/4 */

  let at = 0;
  for (const e of ev) { track.push(...vlq(e.t - at), ...e.bytes); at = e.t; }
  track.push(...vlq(Math.max(0, steps.length * TPS - at)), 0xff, 0x2f, 0x00);

  const bytes = [
    ...str('MThd'), ...be32(6), ...be16(0), ...be16(1), ...be16(PPQ),
    ...str('MTrk'), ...be32(track.length), ...track,
  ];
  return new Uint8Array(bytes);
}

/* ---- reading ---------------------------------------------------------- */

class Reader {
  constructor(b) { this.b = b; this.i = 0; }
  u8() { return this.b[this.i++]; }
  u16() { return (this.u8() << 8) | this.u8(); }
  u32() { return ((this.u8() << 24) >>> 0) + (this.u8() << 16) + (this.u8() << 8) + this.u8(); }
  tag() { return String.fromCharCode(this.u8(), this.u8(), this.u8(), this.u8()); }
  vlq() { let n = 0, c; do { c = this.u8(); n = (n << 7) | (c & 0x7f); } while (c & 0x80); return n; }
  skip(n) { this.i += n; }
  get left() { return this.b.length - this.i; }
}

/* Every note in the file, on an absolute tick, whatever track it was on. */
function notesIn(bytes) {
  const r = new Reader(bytes);
  if (r.tag() !== 'MThd') throw new Error('that is not a MIDI file');
  const hlen = r.u32();
  r.u16();                                   /* format: 0, 1 and 2 all read the same here */
  const ntrk = r.u16();
  let div = r.u16();
  r.skip(hlen - 6);

  if (div & 0x8000) throw new Error('that file is timed in SMPTE frames, which this cannot read');
  if (!div) div = PPQ;

  const notes = [];
  let tempo = 500000;                        /* 120bpm until the file says otherwise */
  let gotTempo = false;

  for (let t = 0; t < ntrk && r.left > 8; t++) {
    if (r.tag() !== 'MTrk') break;
    const len = r.u32();
    const end = r.i + len;
    let at = 0, running = 0;
    const open = new Map();                  /* note -> { on, vel } */

    while (r.i < end) {
      at += r.vlq();
      let st = r.u8();
      if (st < 0x80) { r.i--; st = running; } else if (st < 0xf0) running = st;

      const kind = st & 0xf0;
      if (st === 0xff) {
        const type = r.u8(), n = r.vlq();
        if (type === 0x51 && n === 3 && !gotTempo) {
          tempo = (r.u8() << 16) | (r.u8() << 8) | r.u8();
          gotTempo = true;
        } else r.skip(n);
      } else if (st === 0xf0 || st === 0xf7) {
        r.skip(r.vlq());
      } else if (kind === 0x90 || kind === 0x80) {
        const note = r.u8(), vel = r.u8();
        if (kind === 0x90 && vel > 0) {
          /* the same pitch again while it is still sounding: end the one
             that is running rather than forget it */
          const was = open.get(note);
          if (was) notes.push({ note, on: was.on, off: at, vel: was.vel });
          open.set(note, { on: at, vel });
        } else {
          const o = open.get(note);
          if (o) { notes.push({ note, on: o.on, off: at, vel: o.vel }); open.delete(note); }
        }
      } else if (kind === 0xa0 || kind === 0xb0 || kind === 0xe0) {
        r.skip(2);
      } else if (kind === 0xc0 || kind === 0xd0) {
        r.skip(1);
      } else {
        break;                               /* something unreadable: stop this track */
      }
    }
    for (const [note, o] of open) notes.push({ note, on: o.on, off: at, vel: o.vel });
    r.i = end;
  }

  return { notes, div, bpm: Math.round(60000000 / tempo) };
}

/* Onto the grid. Where two notes land on the same sixteenth the lower one
   wins, because this is a bass part and the lower one is the bass. */
export function read(bytes) {
  const { notes, div, bpm } = notesIn(bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes));
  if (!notes.length) throw new Error('there are no notes in that file');

  const per = div / 4;                       /* ticks per sixteenth, in ITS clock */
  const slot = t => Math.round(t / per);

  const grid = new Map();                    /* step -> note */
  let last = 0;
  for (const n of notes) {
    const k = slot(n.on);
    if (k < 0 || k >= MAX_BARS * BAR) continue;
    const held = grid.get(k);
    if (!held || n.note < held.note) grid.set(k, n);
    if (k > last) last = k;
  }
  if (!grid.size) throw new Error('nothing in that file lands anywhere this can play');

  const bars = Math.max(1, Math.min(MAX_BARS, Math.ceil((last + 1) / BAR)));
  const steps = [];
  for (let i = 0; i < bars * BAR; i++) {
    const n = grid.get(i);
    if (!n) { steps.push({ a: 0, p: 0, x: false, s: false }); continue; }
    /* A note that fills its whole sixteenth and has something to run into
       is a slide. Length rather than overlap, because a slide to the same
       pitch cannot be written as an overlap — and because a legato note in
       somebody else's file means the same thing. */
    const nxt = grid.get(i + 1) || (i === bars * BAR - 1 ? grid.get(0) : null);
    steps.push({
      a: 1,
      p: n.note,
      x: n.vel >= ACCENT_AT,
      s: !!nxt && (n.off - n.on) >= per * 0.9,
    });
  }

  return { steps, bars, bpm: Math.max(60, Math.min(200, bpm)) };
}

/* ---- turning an import into dice --------------------------------------

   A loaded line still has to answer to the faders, or it is a dead lump
   sitting in an instrument whose whole idea is that everything is live.

   stepFrom asks four questions of each roll: is there a note (r.n < NOTES),
   which degree (r.d), is it accented (r.a < ACCENTS), does it slide
   (r.s < SLIDES). So the rolls are chosen to give these answers at the
   fader positions the file arrived at. Lower NOTES afterwards and the line
   thins from its own weakest steps; raise it and steps the file did not
   have appear. The pitches are pinned, so none of that moves them.         */

const spread = (v, lo, hi) => lo + (hi - lo) * v;

export function seedFrom(steps, Q, root = 45) {
  const n = steps.length;
  const bars = Math.max(1, Math.round(n / BAR));
  const q = {
    notes: Math.min(0.98, Math.max(0.02, Q.notes ?? 0.75)),
    accents: Math.min(0.98, Math.max(0.02, Q.accents ?? 0.45)),
    slides: Math.min(0.98, Math.max(0.02, Q.slides ?? 0.31)),
  };

  const roll = (on, wantAcc, wantSlide, k) => {
    /* A deterministic wobble, so two steps with the same answer do not drop
       out at exactly the same moment when a fader moves. */
    const u = ((Math.sin(k * 12.9898) * 43758.5453) % 1 + 1) % 1;
    return {
      d: u,
      n: on ? spread(u, 0, q.notes * 0.96) : spread(u, q.notes + (1 - q.notes) * 0.04, 1),
      a: wantAcc ? spread(u, 0, q.accents * 0.96) : spread(u, q.accents + (1 - q.accents) * 0.04, 1),
      s: wantSlide ? spread(u, 0, q.slides * 0.96) : spread(u, q.slides + (1 - q.slides) * 0.04, 1),
      o: 0.999,                       /* the pinned pitch carries its own octave */
    };
  };

  const base = [];
  const alt = [];
  const varRoll = [];
  const phraseRoll = [];
  const pin = {};

  /* resolve() picks where each step's dice come from, and these two make
     that choice land on the file every time: phraseRoll sends the first bar
     of every four to that group's own bar of `base`, and varRoll sends
     every other bar to its own slot in `alt`. Left at their usual values
     the first bar would be repeated over the whole take. */
  for (let g = 0; g < MAX_BARS / 4; g++) phraseRoll.push(0);
  for (let k = 0; k < MAX_BARS * BAR; k++) {
    varRoll.push(0);
    const s = steps[k % n] || { a: 0 };
    alt.push(roll(!!s.a, !!s.x, !!s.s, k));
    if (s.a) pin[k] = s.p - root;        /* resolve adds the root back on */
  }

  /* `base` is read as one phrase of sixteen, repeated; the file's own bars
     are written into `alt`, which is what every step past the first bar
     reads. The first bar of each four comes from base, so base is the
     file's first bar. */
  for (let g = 0; g < MAX_BARS / 4; g++) {
    const row = [];
    for (let i = 0; i < BAR; i++) {
      const at = (g * 4 * BAR + i) % n;
      const s = steps[at] || { a: 0 };
      row.push(roll(!!s.a, !!s.x, !!s.s, g * 4 * BAR + i));
    }
    base.push(row);
  }

  return {
    key: null,                       /* not a rolled take: it came from a file */
    imported: true,
    bars,
    base, alt, varRoll, phraseRoll,
    pin,
    noForce: true,                   /* the file decides its own downbeats */
    /* A style of no opinions. stepFrom either leans on quarter notes and
       favours the root, or defers to a learned style — and either way the
       threshold a roll has to clear moves from step to step, which is no
       use when the rolls were chosen to reproduce a particular line. This
       flat one makes every threshold exactly the fader's own value, and
       keeps whatever the library has learned from your downloads out of a
       file you brought in deliberately. */
    sty: {
      n: 0,
      rel: new Array(16).fill(1),
      arel: new Array(16).fill(1),
      pc: new Array(12).fill(1),
      scales: [],
    },
  };
}

export const EXT = '.mid';
export const filename = (bpm, bars) =>
  'bassliner-' + Math.round(bpm) + 'bpm-' + bars + 'bar-' +
  new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '') + EXT;
