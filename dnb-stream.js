/* ---------------------------------------------------------------------------
   A LIVE RADIO, HEARD BEFORE IT IS PLAYED. An internet station first hands over
   some fifteen seconds at once, then goes on at its own pace. So instead of
   giving it to a player, the page takes the mp3 itself, piece by piece, decodes
   each piece, listens to it (kicks, snares, hats, how full the music is, the
   drop after a quiet stretch) and plays it a few seconds later. What has to
   leave early, a rocket, knows when its beat will come.

     const R = listenAhead({ urls, ctx, out, lead, onBeat, onFail })   R.stop()
     onBeat({ at, kind: 'kick'|'snare'|'hat'|'drop', k, level })   at: the context's own time

   Works on an iPhone too, where a live station in a player cannot be listened to.
   --------------------------------------------------------------------------- */
const RATE = { 3: [44100, 48000, 32000], 2: [22050, 24000, 16000], 0: [11025, 12000, 8000] }, B1 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], B2 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160];
/* length of the mp3 frame that starts at i, or 0 */
export const frameAt = (b, i) => { if (i + 4 > b.length || b[i] !== 255 || (b[i + 1] & 0xe6) !== 0xe2) return 0; const v = b[i + 1] >> 3 & 3, br = b[i + 2] >> 4, sr = b[i + 2] >> 2 & 3; if (v === 1 || !br || br === 15 || sr === 3) return 0; const k = v === 3 ? B1[br] : B2[br]; return Math.floor((v === 3 ? 144000 : 72000) * k / RATE[v][sr]) + (b[i + 2] >> 1 & 1); };

/* the ear: feed it sound in order, it calls back with what it heard */
export function ear(sr, found) {
  const H = Math.round(sr * .01), a1 = 1 - Math.exp(-2 * Math.PI * 105 / sr), a2 = 1 - Math.exp(-2 * Math.PI * 1700 / sr), a3 = 1 - Math.exp(-2 * Math.PI * 6500 / sr); let l1 = 0, l2 = 0, m = 0, h = 0, n = 0, e0 = 0, e1 = 0, e2 = 0, hop = 0; const B = [0, 1, 2].map(() => ({ q: new Float32Array(64), i: 0, p: 0, pp: 0, last: -99 })), GAP = [.15, .20, .085], OVER = [1.55, 1.75, 1.6]; let full = 0, slow = 0, peak = .0001, lowF = 0, lowS = 0, lastDrop = -20;
  return (x, from, to, at) => { for (let i = from; i < to; i++) { const v = x[i]; l1 += (v - l1) * a1; l2 += (l1 - l2) * a1; m += (v - m) * a2; h += (v - h) * a3; const mid = h - m, hi = v - h; e0 += l2 * l2; e1 += mid * mid; e2 += hi * hi; if (++n < H) continue; n = 0; hop++; const t = at + (i - from) / sr, E = [Math.sqrt(e0 / H), Math.sqrt(e1 / H), Math.sqrt(e2 / H)]; e0 = e1 = e2 = 0;
      full += (E[0] + E[1] - full) * .012; slow += (full - slow) * .0011; peak = Math.max(peak * .99994, full, .02); const level = Math.min(1, full / peak); lowF += (E[0] - lowF) * .02; lowS += (E[0] - lowS) * .0016;
      if (lowF > lowS * 1.75 && lowF > .05 && t - lastDrop > 14 && hop > 500) { lastDrop = t; found({ at: t - .12, kind: 'drop', k: 1, level }); }
      B.forEach((b, j) => { let s = 0; for (const z of b.q) s += z; const avg = s / 64, up = b.p - b.pp; /* the step before was the top of a rise */ if (b.p >= E[j] && b.p > avg * OVER[j] + .004 && up > avg * .25 && t - b.last > GAP[j]) { b.last = t; found({ at: t - .015, kind: ['kick', 'snare', 'hat'][j], k: Math.min(1, b.p / (avg * 4 + .01)), level }); } b.pp = b.p; b.p = E[j]; b.q[b.i++ & 63] = E[j]; }); } };
}

export function listenAhead({ urls, ctx, out, lead = 4.2, onBeat = () => {}, onFail = () => {}, onPlay = () => {} }) {
  const stop = new AbortController(), SR = ctx.sampleRate, F = 1152 * SR / 44100, OV = 8, FADE = .012; let buf = new Uint8Array(0), frames = [], keep = [], tail = null, cur = 0, over = false, busy = Promise.resolve(), hear = null, waiting = 0, got = 0;
  const join = L => { let n = 0; for (const a of L) n += a.length; const r = new Uint8Array(n); n = 0; for (const a of L) { r.set(a, n); n += a.length; } return r; };
  const piece = async L => { const old = keep.length; const data = join([...keep, ...L]); keep = L.slice(-OV); waiting++; let A; try { A = await new Promise((y, n) => { const p = ctx.decodeAudioData(data.buffer, y, n); if (p && p.then) p.then(y, n); }); } catch (_) { tail = null; waiting--; return; } waiting--; if (over) return;
    const n = A.length, a = A.getChannelData(0), b = A.numberOfChannels > 1 ? A.getChannelData(1) : a, x = new Float32Array(n); for (let i = 0; i < n; i++) x[i] = (a[i] + b[i]) * .5; const T = Math.round(F * 2), E = n - Math.round(F); if (E < T * 2) return; let s = Math.round(F * 2);
    if (tail && old) { /* where the last piece ended: found by ear, since no two browsers trim an mp3 alike */ const mid = Math.round((old - 1) * F) - T, R = Math.round(F * 2.2); let best = -1e9, at = mid; const score = (o, st) => { let p = 0, q = 1e-9, r = 1e-9; for (let i = 0; i < T; i += st) { const u = tail[i], v = x[o + i]; p += u * v; q += u * u; r += v * v; } return p / Math.sqrt(q * r); }; for (let o = Math.max(0, mid - R); o < Math.min(n - T, mid + R); o += 3) { const k = score(o, 11); if (k > best) { best = k; at = o; } } let b2 = -9, a2 = at; for (let o = Math.max(0, at - 6); o <= at + 6; o++) { const k = score(o, 3); if (k > b2) { b2 = k; a2 = o; } } s = a2 + T; }
    tail = x.slice(E - T, E); const now = ctx.currentTime; if (cur < now + .15) { cur = cur ? now + 1.2 : now + lead; onPlay(cur); } const g = ctx.createGain(), src = ctx.createBufferSource(); src.buffer = A; src.connect(g); g.connect(out); const t0 = Math.max(now, cur - FADE), dur = (E - s) / SR; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(1, cur); g.gain.setValueAtTime(1, cur + dur - FADE); g.gain.linearRampToValueAtTime(0, cur + dur); src.start(t0, Math.max(0, s / SR - (cur - t0)), dur + FADE); src.onended = () => { src.disconnect(); g.disconnect(); };
    (hear ||= ear(SR, onBeat))(x, s, E, cur); cur += dur; };
  const take = v => { buf = buf.length ? join([buf, v]) : v; let i = 0; while (i + 4 <= buf.length) { const n = frameAt(buf, i); if (!n) { i++; continue; } if (i + n + 2 > buf.length) break; if (!frameAt(buf, i + n) && i + n + 4 <= buf.length) { i++; continue; } frames.push(buf.slice(i, i + n)); i += n; } buf = buf.slice(i); const need = got ? 92 : 60; while (frames.length >= need) { got++; const L = frames.splice(0, need); busy = busy.then(() => over || piece(L)); } };
  (async () => { let k = 0, tries = 0; while (!over) { try { const r = await fetch(urls[k % urls.length], { signal: stop.signal, cache: 'no-store' }); if (!r.ok || !r.body) throw new Error('radio ' + r.status); const rd = r.body.getReader(); tries = 0; for (;;) { const { value, done } = await rd.read(); if (over) return; if (done) break; take(value);
            /* never more than half a minute in hand: the rest waits in the pipe */ while (!over && (cur - ctx.currentTime > 30 || waiting > 3)) await new Promise(q => setTimeout(q, 300)); } } catch (e) { if (over) return; k++; if (++tries > urls.length + 1) { onFail(e); return; } } buf = new Uint8Array(0); frames = []; keep = []; tail = null; await new Promise(q => setTimeout(q, 600)); } })();
  return { stop() { over = true; stop.abort(); }, get ahead() { return cur - ctx.currentTime; }, get pieces() { return got; } };
}
