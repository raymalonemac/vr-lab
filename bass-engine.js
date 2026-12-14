/* BASSLINER303 — the sound.

   Lifted from the app, node for node and number for number, including
   the ones you would otherwise be tempted to round. What the real box
   does, and this copies:

   ONE OSCILLATOR. It never stops. That is why a slide is a real slide:
   two overlapping notes are the same oscillator being bent, not a new
   voice. It also means this instrument cannot run out of voices the way
   SYNAPSE could — the whole synth is three nodes and a filter pair.

   SLIDE. The glide takes about 60ms whatever the tempo, and it is a
   capacitor charging, so it is fast at first and eases in. The gate
   stays open; neither the filter nor the amp envelope retriggers.

   ACCENT. Louder, a bigger and snappier filter sweep, and a fixed short
   decay that ignores the DECAY knob.

   ACCENT BUILD-UP. The accent circuit is a capacitor: it charges on
   every accented note and leaks away over a third of a second of real
   time, so accents close together pile up and each hits harder than the
   last. Spread them out and it fades. */

export const BASS_MAX = .15;        /* the BASS fader's full travel */
export const DLY = [['1/16', .25], ['1/8', .5], ['1/8.', .75], ['1/4', 1], ['1/4.', 1.5], ['1/2', 2]];
export const CHANNELS = ['bass', 'kick', 'hat', 'del', 'rev', 'dist'];

export const hz = n => 440 * Math.pow(2, (n - 69) / 12);

let ctx = null;
let osc, f1, f2, shaper, amp, bassOut, bassDry, master;
let dIn, dSh, dTone, dOut, dIn2, dSh2, dTone2, dOut2;
let dirGate, sendGate, dlSend, fxDl, dlOut, dlDry, dlMix, rvSend, rvIn, fxCv, rvOut;
let noiseBuf = null;
let anAll = null, anBass = null, tBuf = null, fBass = null, fAll = null;

/* live parameter values — the app's own ids and defaults */
export const P = {
  cutoff: 1396, reso: .92, envmod: .64, decay: 1.32,
  volume: 1, kickvol: .71, hatvol: 1.0,
  delsend: .25, revsend: .25, deltime: 2, revamt: .5,
  distlevel: .25, distdrive: .5, distcolor: .5,
  tempo: 130, pitch: 0, master: .85,
  /* the DRUMS page — defaults are exactly the sound these always made */
  kpitch: 180, kend: 48, ksweep: .07, kdecay: .30, kclick: .25, kdrive: 0, ktone: 12000,
  hpitch: 1, hdecay: .06, htone: 7000, hreso: .8, hnoise: .25, hmetal: 1
};

/* delay, reverb and distortion start OFF, as they do in the app */
export const MUTE = { bass: false, kick: false, hat: false, del: true, rev: true, dist: true };
export const SOLO = { bass: false, kick: false, hat: false, del: false, rev: false, dist: false };
const anySolo = () => CHANNELS.some(k => SOLO[k]);
/* Solo-safe. The delay and the reverb are not sources, they are what
   happens to a source — so soloing the bass and losing its tail is not
   a solo, it is a different sound. These two stay up while somebody
   else is soloed. Soloing one of THEM still works: that closes the
   direct path and leaves you the wet, which is the point of doing it. */
export const SAFE = { del: true, rev: true };
export const aud = k => !MUTE[k] && (!anySolo() || SOLO[k] || !!SAFE[k]);

export let waveType = 'sawtooth';
export let QUIRKS = true;
try { QUIRKS = localStorage.getItem('b303quirks') !== '0'; } catch (_) {}

export function setWave(w) { waveType = (w === 'square') ? 'square' : 'sawtooth'; if (osc) osc.type = waveType; }
export function setQuirks(on) {
  QUIRKS = !!on;
  try { localStorage.setItem('b303quirks', QUIRKS ? '1' : '0'); } catch (_) {}
}

const DCOMP = .55;        /* the distorted signal, loudness-matched to the clean one */

function distCurve() {
  const n = 2048, c = new Float32Array(n);
  for (let i = 0; i < n; i++) { const x = i * 2 / (n - 1) - 1; c[i] = Math.max(-1, Math.min(1, x * 40)) * .9; }
  return c;
}

export function init() {
  if (ctx) return ctx;
  ctx = new (window.AudioContext || window.webkitAudioContext)();

  master = ctx.createGain(); master.gain.value = P.master;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -14; comp.knee.value = 12; comp.ratio.value = 3;
  comp.attack.value = .004; comp.release.value = .15;
  master.connect(comp); comp.connect(ctx.destination);
  /* ears for the room: everything you hear, for the kick and the hats */
  anAll = ctx.createAnalyser(); anAll.fftSize = 1024; anAll.smoothingTimeConstant = .35;
  comp.connect(anAll);

  osc = ctx.createOscillator(); osc.type = waveType; osc.frequency.value = 110;
  f1 = ctx.createBiquadFilter(); f1.type = 'lowpass'; f1.frequency.value = 500;
  f2 = ctx.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = 500; f2.Q.value = 0;
  shaper = ctx.createWaveShaper();
  { const c = new Float32Array(2048);
    for (let i = 0; i < 2048; i++) { const x = i * 2 / 2047 - 1; c[i] = Math.tanh(2.2 * x); }
    shaper.curve = c; }
  amp = ctx.createGain(); amp.gain.value = 0;
  bassOut = ctx.createGain(); bassOut.gain.value = P.volume * BASS_MAX * 0.9;
  bassDry = ctx.createGain();
  osc.connect(f1); f1.connect(f2); f2.connect(shaper); shaper.connect(amp);
  amp.connect(bassDry); bassDry.connect(bassOut);
  /* and one on the 303 itself, before the faders, so the lights follow
     the synth even with its fader down */
  anBass = ctx.createAnalyser(); anBass.fftSize = 1024; anBass.smoothingTimeConstant = .3;
  amp.connect(anBass);

  /* distortion, parallel to the clean bass */
  dIn = ctx.createGain(); dSh = ctx.createWaveShaper(); dSh.oversample = '2x';
  dTone = ctx.createBiquadFilter(); dTone.type = 'lowpass'; dTone.Q.value = .7; dTone.frequency.value = 3000;
  dOut = ctx.createGain(); dOut.gain.value = 0;
  amp.connect(dIn); dIn.connect(dSh); dSh.connect(dTone); dTone.connect(dOut); dOut.connect(bassOut);

  dirGate = ctx.createGain(); sendGate = ctx.createGain();
  bassOut.connect(dirGate); dirGate.connect(master); bassOut.connect(sendGate);

  /* the sends are taken after the bass volume, and the delay runs into
     the reverb, so the reverb washes the repeats too */
  dlSend = ctx.createGain(); dlSend.gain.value = 0;
  fxDl = ctx.createDelay(4); fxDl.delayTime.value = .375;
  const dfb = ctx.createGain(); dfb.gain.value = .45;
  const dlp = ctx.createBiquadFilter(); dlp.type = 'lowpass'; dlp.frequency.value = 3500;
  dlOut = ctx.createGain(); dlOut.gain.value = 1;
  rvSend = ctx.createGain(); rvSend.gain.value = 0;
  rvIn = ctx.createGain(); fxCv = ctx.createConvolver(); rvOut = ctx.createGain(); rvOut.gain.value = 0;
  sendGate.connect(dlSend); dlSend.connect(fxDl); fxDl.connect(dlp); dlp.connect(dfb); dfb.connect(fxDl); dlp.connect(dlOut);

  /* the repeats take their own copy of the same distortion */
  dlMix = ctx.createGain(); dlDry = ctx.createGain();
  dIn2 = ctx.createGain(); dSh2 = ctx.createWaveShaper(); dSh2.oversample = '2x';
  dTone2 = ctx.createBiquadFilter(); dTone2.type = 'lowpass'; dTone2.Q.value = .7; dTone2.frequency.value = 3000;
  dOut2 = ctx.createGain(); dOut2.gain.value = 0;
  dlOut.connect(dlDry); dlDry.connect(dlMix);
  dlOut.connect(dIn2); dIn2.connect(dSh2); dSh2.connect(dTone2); dTone2.connect(dOut2); dOut2.connect(dlMix);
  dlMix.connect(master); dlMix.connect(rvIn);

  dSh.curve = dSh2.curve = distCurve();

  sendGate.connect(rvSend); rvSend.connect(rvIn);
  { const n = Math.floor(ctx.sampleRate * 2.4), buf = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.8);
    }
    fxCv.buffer = buf; }
  rvIn.connect(fxCv); fxCv.connect(rvOut); rvOut.connect(master);
  osc.start();

  noiseBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * .2), ctx.sampleRate);
  { const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }

  apply();
  const r = ctx.resume(); if (r && r.catch) r.catch(() => {});
  return ctx;
}

/* Push every parameter at the graph. Cheap, and called whenever
   anything moves — the app does the same on every frame of its
   modulation loop. */
export function apply() {
  if (!ctx) return;
  const t = ctx.currentTime;
  bassOut.gain.setTargetAtTime(P.volume * BASS_MAX * 0.9, t, .02);
  master.gain.setTargetAtTime(P.master, t, .02);
  osc.detune.setTargetAtTime(P.pitch, t, .02);

  const lv = MUTE.dist ? 0 : P.distlevel, onlyDist = SOLO.dist && !SOLO.bass;
  const wet = Math.sin(lv * Math.PI / 2) * DCOMP, dry = Math.cos(lv * Math.PI / 2);
  const drive = 30 * Math.pow(64, P.distdrive) / 40;
  const colour = 500 * Math.pow(24, P.distcolor);

  dOut.gain.setTargetAtTime(wet, t, .02);
  bassDry.gain.setTargetAtTime(onlyDist ? 0 : dry, t, .02);
  dIn.gain.setTargetAtTime(drive, t, .03);
  dTone.frequency.setTargetAtTime(colour, t, .03);
  dOut2.gain.setTargetAtTime(wet, t, .02);
  dlDry.gain.setTargetAtTime(dry, t, .02);
  dIn2.gain.setTargetAtTime(drive, t, .03);
  dTone2.frequency.setTargetAtTime(colour, t, .03);

  dirGate.gain.setTargetAtTime(aud('bass') || (onlyDist && !MUTE.dist) ? 1 : 0, t, .02);
  sendGate.gain.setTargetAtTime(
    (!MUTE.bass && (!anySolo() || SOLO.bass || SOLO.dist)) || SOLO.del || SOLO.rev ? 1 : 0, t, .02);
  dlSend.gain.setTargetAtTime(aud('del') ? P.delsend : 0, t, .02);
  fxDl.delayTime.setTargetAtTime(Math.min(3.9, 60 / P.tempo * DLY[Math.round(P.deltime)][1]), t, .05);
  rvSend.gain.setTargetAtTime(aud('rev') ? P.revsend : 0, t, .02);
  rvOut.gain.setTargetAtTime(aud('rev') ? P.revamt * 1.2 : 0, t, .03);
}

/* touching a delay or reverb fader switches that effect on, as the app
   does — distortion is not woken this way, it has its own button */
const WAKE = { delsend: 'del', revsend: 'rev' };
export function set(id, v) {
  if (!(id in P)) return;
  P[id] = v;
  const k = WAKE[id];
  if (k && MUTE[k]) MUTE[k] = false;
  apply();
}

/* ---- 606-style kick: fast pitch drop, tight decay, a tiny click ----
   Every number in it is now a fader on the DRUMS page: where the drop
   starts and lands, how fast it falls, how long it rings, the click, a
   drive stage and a low-pass. At their defaults it is the same kick. */
const driveCurves = new Map();
function driveCurve(d) {
  const k = Math.round(d * 40) / 40;
  if (driveCurves.has(k)) return driveCurves.get(k);
  const n = 1024, c = new Float32Array(n), a = 1 + k * 24, norm = Math.tanh(a);
  for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1; c[i] = Math.tanh(a * x) / norm; }
  driveCurves.set(k, c);
  return c;
}
export function kick(t) {
  if (!ctx || !aud('kick') || P.kickvol < .005) return;
  const v = P.kickvol * 0.5;
  const dec = Math.max(.03, P.kdecay), sw = Math.max(.005, P.ksweep);
  let out = master;
  /* the drive and the tone sit on this one hit only, and only when used */
  if (P.ktone < 11900) {
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = P.ktone; lp.Q.value = .7;
    lp.connect(out); out = lp;
  }
  if (P.kdrive > .01) {
    const sh = ctx.createWaveShaper(); sh.curve = driveCurve(P.kdrive); sh.oversample = '2x';
    const trim = ctx.createGain(); trim.gain.value = 1 / (1 + P.kdrive * 1.2);
    sh.connect(trim); trim.connect(out); out = sh;
  }
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(Math.max(P.kend + 1, P.kpitch), t);
  o.frequency.exponentialRampToValueAtTime(Math.max(10, P.kend), t + sw);
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(.001, t + dec);
  o.connect(g); g.connect(out);
  o.start(t); o.stop(t + dec + .02);

  if (P.kclick > .005) {
    const n = ctx.createBufferSource(), ng = ctx.createGain();
    n.buffer = noiseBuf;
    ng.gain.setValueAtTime(P.kclick * v, t);
    ng.gain.exponentialRampToValueAtTime(.001, t + .01);
    n.connect(ng); ng.connect(out);
    n.start(t); n.stop(t + .02);
  }
}

/* ---- closed hat: six squares and noise, high-passed, about 40ms ----
   Pitch scales all six squares together, so it stays a metal chord. */
const HAT_F = [205.3, 304.4, 369.6, 522.7, 540, 800];
export function hat(t) {
  if (!ctx) return;
  const v = P.hatvol; if (!aud('hat') || v < .005) return;
  const dec = Math.max(.01, P.hdecay);
  const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = P.htone; hp.Q.value = P.hreso;
  const g = ctx.createGain();
  g.gain.setValueAtTime(v * .7 * 6.32, t);
  g.gain.exponentialRampToValueAtTime(.001, t + dec);
  hp.connect(g); g.connect(master);
  if (P.hmetal > .005) HAT_F.forEach(f => {
    const o = ctx.createOscillator(), og = ctx.createGain();
    o.type = 'square'; o.frequency.value = f * P.hpitch; og.gain.value = .12 * P.hmetal;
    o.connect(og); og.connect(hp);
    o.start(t); o.stop(t + dec + .01);
  });
  if (P.hnoise > .005) {
    const n = ctx.createBufferSource(), ng = ctx.createGain();
    n.buffer = noiseBuf; ng.gain.value = P.hnoise;
    n.connect(ng); ng.connect(hp);
    n.start(t); n.stop(t + dec + .01);
  }
}

/* ---- the 303 voice ------------------------------------------------ */
let accCharge = 0, accT = 0, lastFreq = 110, gateHeld = false;
export let lastCut = 0;          /* what the filter actually did, for the sky */

function glideTo(from, to, t, sp) {
  const dur = Math.max(.03, Math.min(.12, sp - .002)), tau = .02, N = 24, c = new Float32Array(N);
  for (let k = 0; k < N; k++) c[k] = to * Math.pow(from / to, Math.exp(-(k / (N - 1) * dur) / tau));
  try { osc.frequency.setValueCurveAtTime(c, t, dur); }
  catch (_) { osc.frequency.setValueAtTime(from, t); osc.frequency.exponentialRampToValueAtTime(to, t + .06); }
}

export function step(s, nx, t, sp) {
  if (!ctx) return;
  osc.type = waveType;
  const f = hz(s.p), accent = s.x;
  accCharge *= Math.exp(-Math.max(0, t - accT) / .35); accT = t;   /* the capacitor leaks... */
  if (accent) accCharge = Math.min(1, accCharge + .4);             /* ...and every accent charges it */
  const acc = accent && QUIRKS ? accCharge : 0;
  const envAmt = P.envmod * (accent ? (QUIRKS ? 1.3 + acc : 1.6) : 1);
  const base = P.cutoff;
  const want = base * (1 + envAmt * 8);
  const peak = Math.min(want, 12000);
  const vol = accent ? (QUIRKS ? .88 + .3 * acc : 1) : .7;
  /* For the sky, not for the filter. It reads the peak BEFORE the
     12 kHz ceiling and on a log scale, because the clamped linear
     value sits pinned at 1 for almost every setting anyone uses and
     a sky that never moves is not worth driving. */
  lastCut = Math.max(0, Math.min(1, Math.log2(Math.max(150, want) / 150) / 9.5));

  f1.Q.setValueAtTime(P.reso * 18, t);
  osc.frequency.cancelScheduledValues(t);

  if (gateHeld) {                                  /* the note before slid into this one */
    if (QUIRKS) glideTo(lastFreq, f, t, sp);
    else { osc.frequency.setValueAtTime(lastFreq, t); osc.frequency.exponentialRampToValueAtTime(f, t + .06); }
    amp.gain.cancelScheduledValues(t);
    amp.gain.setTargetAtTime(vol, t, .01);
  } else {
    osc.frequency.setValueAtTime(f, t);
    [f1, f2].forEach(flt => {
      flt.frequency.cancelScheduledValues(t);
      flt.frequency.setValueAtTime(peak, t);
      /* accent: a fixed short sweep — the DECAY knob does not matter */
      flt.frequency.setTargetAtTime(base, t + .002, accent ? (QUIRKS ? .06 : P.decay * .2) : P.decay * .3);
    });
    amp.gain.cancelScheduledValues(t);
    amp.gain.setTargetAtTime(vol, t, .002);
  }
  lastFreq = f;

  const holds = s.s && nx.a;
  if (!holds) amp.gain.setTargetAtTime(0, t + sp * 0.55, .008);
  gateHeld = holds;
}

export function release(t) {
  if (!ctx) return;
  amp.gain.cancelScheduledValues(t);
  amp.gain.setTargetAtTime(0, t, .008);
  gateHeld = false;
}

export function silence() {
  if (!ctx) return;
  release(ctx.currentTime);
  accCharge = 0;
}

export const now = () => ctx ? ctx.currentTime : 0;
export const ready = () => !!ctx;
export const state = () => ctx ? ctx.state : 'none';
export function resume() { if (ctx && ctx.state !== 'running') { const r = ctx.resume(); if (r && r.catch) r.catch(() => {}); } }

/* What the room hears, for the lights and the sky, every frame.
   bass   how loud the 303 is right now, 0..1
   bright how open its filter sounds (its spectral centre, log), 0..1
   low    the kick region of everything, 0..1
   high   the hats region of everything, 0..1 */
export function levels() {
  if (!ctx || !anBass || !anAll || ctx.state !== 'running') return { bass: 0, bright: 0, low: 0, high: 0 };
  if (!tBuf) {
    tBuf = new Float32Array(anBass.fftSize);
    fBass = new Uint8Array(anBass.frequencyBinCount);
    fAll = new Uint8Array(anAll.frequencyBinCount);
  }
  anBass.getFloatTimeDomainData(tBuf);
  let sq = 0;
  for (let i = 0; i < tBuf.length; i++) sq += tBuf[i] * tBuf[i];
  /* a soft curve, so a loud line still pumps instead of sitting at the top */
  const bass = 1 - Math.exp(-Math.sqrt(sq / tBuf.length) * 2.4);

  anBass.getByteFrequencyData(fBass);
  const hzPer = ctx.sampleRate / anBass.fftSize;
  let num = 0, den = 0;
  for (let i = 1; i < fBass.length; i++) { const m = fBass[i]; num += m * i * hzPer; den += m; }
  const cen = den > 0 ? num / den : 0;
  const bright = den > 0 ? Math.max(0, Math.min(1, Math.log2(Math.max(100, cen) / 100) / 6)) : 0;

  anAll.getByteFrequencyData(fAll);
  const band = (lo, hi) => {
    const a = Math.max(1, Math.floor(lo / hzPer)), b = Math.min(fAll.length - 1, Math.ceil(hi / hzPer));
    let t = 0; for (let i = a; i <= b; i++) t += fAll[i];
    return t / ((b - a + 1) * 255);
  };
  return { bass, bright, low: Math.min(1, band(35, 130)), high: Math.min(1, band(6000, 15000) * 2.2) };
}
