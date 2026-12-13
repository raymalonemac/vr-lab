/* BASSLINER303 — the clock.

   The app's own scheduler, including the part that matters most in a
   headset: the tick comes from a Worker, not from setInterval on the
   main thread. A headset's main thread is the busiest thing in the
   machine — render loop, compositor, canvas repaints — and a timer
   sharing it arrives late, which is how notes get dropped. A Worker
   tick is on another thread and does not care. (SYNAPSE still ticks on
   the main thread and had to widen its look-ahead to survive; this is
   the better answer, and it was already in this app.)

   The look-ahead is wider than the app's 0.12s all the same, because
   the work each tick does still lands on the audio thread. */

import * as Bass from './bass-engine.js';
import { BAR } from './bass-pattern.js';

export const TICK = 25, LOOKAHEAD = 0.25, HIDDEN_LOOKAHEAD = 1.5;

/* Only onBar is a callback. Anything the eye sees reads `view` instead:
   a scheduler callback fires when a note is SCHEDULED, up to a quarter
   second before it sounds, so a flash hung on one lands early and the
   room looks out of time with itself. */
export function makeTransport({ onBar = () => {} } = {}) {
  let playing = false, stepIdx = 0, nextTime = 0, lineage = 0;
  let active = [], pending = null;
  let worker = null, timer = null;
  const queue = [];

  const sp = () => 60 / Bass.P.tempo / 4;        /* one sixteenth, in seconds */

  const flags = { drums: true, bass: true };

  function playStep(i, t, dt) {
    const L = active.length; if (!L) return;
    const s = active[i % L], nx = active[(i + 1) % L];

    if (flags.drums) {
      if (i % 4 === 0) Bass.kick(t);
      else if (i % 4 === 2) Bass.hat(t);
    }
    if (!s.a) { if (flags.bass) Bass.release(t); return; }
    if (flags.bass) Bass.step(s, nx, t, dt); else Bass.release(t);
  }

  function schedule() {
    if (!Bass.ready()) return;
    const d = sp();
    const ahead = (typeof document !== 'undefined' && document.hidden) ? HIDDEN_LOOKAHEAD : LOOKAHEAD;
    if (nextTime < Bass.now()) nextTime = Bass.now() + 0.03;
    while (nextTime < Bass.now() + ahead) {
      /* a new line starts at the top of a bar, so a swap never lurches */
      if (pending && stepIdx % BAR === 0) { active = pending; pending = null; stepIdx = 0; lineage++; onBar(active); }
      if (!active.length) return;
      if (stepIdx >= active.length) stepIdx %= active.length;
      playStep(stepIdx, nextTime, d);
      queue.push({ t: nextTime, i: stepIdx, sp: d, lin: lineage });
      if (queue.length > 256) queue.shift();
      nextTime += d;
      stepIdx = (stepIdx + 1) % active.length;
    }
  }

  function startTicker() {
    stopTicker();
    try {
      const src = 'let t=null;onmessage=e=>{if(e.data==="start"){clearInterval(t);' +
                  't=setInterval(()=>postMessage(1),' + TICK + ')}else{clearInterval(t)}}';
      const url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
      worker = new Worker(url); URL.revokeObjectURL(url);
      worker.onmessage = () => { if (playing) schedule(); };
      worker.onerror = () => { stopTicker(); timer = setInterval(() => { if (playing) schedule(); }, TICK); };
      worker.postMessage('start');
    } catch (_) {
      worker = null;
      timer = setInterval(() => { if (playing) schedule(); }, TICK);
    }
  }
  function stopTicker() {
    if (worker) { try { worker.postMessage('stop'); worker.terminate(); } catch (_) {} worker = null; }
    if (timer) { clearInterval(timer); timer = null; }
  }

  return {
    get playing() { return playing; },
    get flags() { return flags; },
    get pattern() { return active; },
    get length() { return active.length; },

    /* where the line is, as a fractional step — what the road reads */
    get view() {
      if (!playing || !active.length) return { pos: 0, cur: 0, playing: false };
      const now = Bass.now();
      while (queue.length > 1 && queue[1].t <= now) queue.shift();
      const q = queue[0];
      if (!q || q.t > now) return { pos: 0, cur: 0, playing: true };
      const frac = Math.min(1, (now - q.t) / q.sp);
      return { pos: q.i + frac, cur: q.i, playing: true };
    },

    /* A new line waits for the bar line unless you ask it not to. That
       is what makes the generator faders feel live: you are reshaping
       the same loop, in place, while it runs. */
    setPattern(pat, immediate) {
      if (!pat || !pat.length) return;
      if (!playing || immediate || !active.length) { active = pat; pending = null; if (stepIdx >= pat.length) stepIdx = 0; }
      else pending = pat;
    },
    /* the faders reshaped the line under us: same bar, same position */
    retweak(pat) {
      if (!pat || !pat.length) return;
      active = pat; pending = null;
      if (stepIdx >= active.length) stepIdx %= active.length;
    },

    setBpm(v) { Bass.set('tempo', Math.min(200, Math.max(60, v))); },

    play() {
      if (playing) return;
      Bass.init(); Bass.resume();
      playing = true;
      queue.length = 0;
      nextTime = Bass.now() + 0.08;
      startTicker();
      schedule();
    },
    stop() {
      if (!playing) return;
      playing = false;
      stopTicker();
      queue.length = 0;
      stepIdx = 0;
      Bass.silence();
    },
    toggle() { playing ? this.stop() : this.play(); },
    get stepIndex() { return stepIdx; },
    set stepIndex(i) { stepIdx = active.length ? ((i % active.length) + active.length) % active.length : 0; }
  };
}
