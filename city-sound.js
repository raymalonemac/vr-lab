/* ---------------------------------------------------------------------------
   DOWNTOWN — what it sounds like.

   Made as it plays, nothing fetched: the low wash of a city at night, the
   rush of a car as it passes close, a horn when you stand in somebody's way,
   and now and then, far off, another horn, a siren, a train under the street.
   --------------------------------------------------------------------------- */
export function cityNoise(K) {
  const { ticks, rnd } = K;
  let ac = null, master = null, pass = null, passF = null, on = false, nextFar = 8, lastHonk = -9, sub = null;
  const noise = (secs, brown) => { const n = ac.sampleRate * secs, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); let last = 0;
    for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; if (brown) { last = (last + .02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w; } return b; };
  const loop = (buf, type, freq, q, gain) => { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = buf; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.value = gain; s.connect(f).connect(g).connect(master); s.start(); return { f, g }; };
  const tone = (freqs, type, dur, gain, lp = 4000, glide = null) => { const t = ac.currentTime, g = ac.createGain(), f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + .04); g.gain.setValueAtTime(gain, t + dur - .08); g.gain.linearRampToValueAtTime(0, t + dur); f.connect(g).connect(master);
    for (const fr of freqs) { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(fr, t); if (glide) glide(o.frequency, fr, t); o.connect(f); o.start(t); o.stop(t + dur + .05); } };
  const start = () => { if (on) return; on = true;
    try { ac = ac || (globalThis.__vrlabAC || (globalThis.__vrlabAC = new (window.AudioContext || window.webkitAudioContext)())); if (ac.state === 'suspended') ac.resume();
      if (!master) { master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination);
        const br = noise(4, true), wh = noise(3, false);
        loop(br, 'lowpass', 240, .3, .5);            /* the town's own hum */
        loop(wh, 'bandpass', 1400, .4, .012);        /* air */
        const p = loop(wh, 'bandpass', 520, .7, 0); pass = p.g; passF = p.f;   /* a car going by */
        const u = loop(br, 'lowpass', 70, 1, 0); sub = u.g; }                    /* the train under the street */
      master.gain.cancelScheduledValues(ac.currentTime); master.gain.linearRampToValueAtTime(.5, ac.currentTime + 1.5);
    } catch (e) { on = false; } };
  const stop = () => { on = false; if (ac && master) { master.gain.cancelScheduledValues(ac.currentTime); master.gain.linearRampToValueAtTime(0, ac.currentTime + .4); } };
  ticks.push((t, dt) => { if (!on || !ac || !pass) return; const tr = K.traffic, now = ac.currentTime;
    if (tr) { const k = Math.max(0, 1 - tr.near.d / 24), lvl = k * k * Math.min(1, tr.near.v / 9) * .16 + k * .012; pass.gain.setTargetAtTime(lvl, now, .12); passF.frequency.setTargetAtTime(380 + k * 500, now, .15);
      if (tr.honk) { tr.honk = 0; if (t - lastHonk > 5) { lastHonk = t; tone([415, 520], 'square', .55, .035, 1800); } } }
    nextFar -= dt; if (nextFar < 0) { nextFar = 14 + rnd() * 26; const r = rnd();
      if (r < .45) tone([392, 494].map(f => f * (.9 + rnd() * .3)), 'square', .3 + rnd() * .5, .006, 700);                                               /* a horn, blocks away */
      else if (r < .7) tone([650], 'sawtooth', 7, .005, 900, (fr, f0, t0) => { for (let i = 0; i < 7; i++) { fr.linearRampToValueAtTime(f0 * 1.45, t0 + i + .5); fr.linearRampToValueAtTime(f0, t0 + i + 1); } });   /* a siren, far off */
      else if (sub) { sub.gain.cancelScheduledValues(now); sub.gain.setValueAtTime(0, now); sub.gain.linearRampToValueAtTime(.55, now + 3); sub.gain.linearRampToValueAtTime(0, now + 8); } }   /* the subway passes below */
  });
  return { start, stop };
}
