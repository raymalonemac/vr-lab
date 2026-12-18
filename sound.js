/* ---------------------------------------------------------------------------
   THE SOUND, all of it, in one hand.

   1. The phone's own volume and silent switch are obeyed. An iPhone with a page's
      microphone open behaves as in a phone call: the volume no longer goes down to
      nothing. So the microphone is only open while there is somebody to talk to
      (company.js rests it), and the rest of the time the page says its sound is
      'ambient', which follows the silent switch.
   2. One switch silences everything at once: the radios (players), the effects
      (every AudioContext goes through one gain), and the voices that read aloud.
      An iPhone ignores a page that sets a player's volume, but it does obey 'muted'.
   Imported first, before anything makes a sound.
   --------------------------------------------------------------------------- */
let off = false; const gains = new Set(), players = new Set(), subs = new Set();
/* every AudioContext's way out passes through a gain of ours */
{ const B = globalThis.BaseAudioContext || globalThis.AudioContext || globalThis.webkitAudioContext, d = B && Object.getOwnPropertyDescriptor(B.prototype, 'destination');
  if (d && d.get) { const made = new WeakMap(); Object.defineProperty(B.prototype, 'destination', { configurable: true, enumerable: d.enumerable, get() { const real = d.get.call(this); if (globalThis.OfflineAudioContext && this instanceof OfflineAudioContext) return real; let g = made.get(this); if (!g) { g = this.createGain(); g.gain.value = off ? 0 : 1; g.connect(real); made.set(this, g); gains.add(g); } return g; } }); } }
/* every player: what it wants, and what it gets while all is silent */
{ const M = globalThis.HTMLMediaElement && HTMLMediaElement.prototype, d = M && Object.getOwnPropertyDescriptor(M, 'muted');
  if (d && d.set) { const want = new WeakMap(), real = el => d.get.call(el), put = (el, v) => d.set.call(el, v), know = el => { if (!want.has(el)) { want.set(el, real(el)); players.add(new WeakRef(el)); } };
    Object.defineProperty(M, 'muted', { configurable: true, enumerable: d.enumerable, get() { return want.has(this) ? want.get(this) : real(this); }, set(v) { know(this); want.set(this, !!v); put(this, !!v || off); } });
    const play = M.play; M.play = function () { know(this); put(this, want.get(this) || off); return play.apply(this, arguments); };
    players.apply = () => { for (const r of players) { const el = r.deref(); if (el) put(el, want.get(el) || off); else players.delete(r); } }; } }
{ const S = globalThis.speechSynthesis; if (S) { const speak = S.speak.bind(S); try { S.speak = u => { if (!off) speak(u); }; } catch (_) {} } }
const session = type => { try { if (navigator.audioSession && navigator.audioSession.type !== type) navigator.audioSession.type = type; } catch (_) {} };
/* whoever asks for 'playback' (which ignores the silent switch) gets 'ambient'; and a microphone opened anywhere is known here,
   so that the phone goes back to obeying the moment the last one is put down */
{ const A = globalThis.AudioSession && AudioSession.prototype, d = A && Object.getOwnPropertyDescriptor(A, 'type'); if (d && d.set) try { Object.defineProperty(A, 'type', { configurable: true, enumerable: d.enumerable, get: d.get, set(v) { d.set.call(this, v === 'playback' ? 'ambient' : v); } }); } catch (_) {}
  const md = navigator.mediaDevices, live = new Set(); if (md && md.getUserMedia) { const ask = md.getUserMedia.bind(md); try { md.getUserMedia = async c => { const au = !!(c && c.audio); if (au) session('play-and-record'); try { const st = await ask(c); for (const t of st.getAudioTracks()) { live.add(t); const end = () => { live.delete(t); setTimeout(() => { if (!live.size) session('ambient'); }, 50); }, stop = t.stop.bind(t); t.stop = () => { stop(); end(); }; t.addEventListener('ended', end); } return st; } catch (e) { if (!live.size) session('ambient'); throw e; } }; } catch (_) {} } }
export const sound = {
  get off() { return off; },
  set(v) { off = !!v; for (const g of gains) { try { g.gain.setTargetAtTime(off ? 0 : 1, g.context.currentTime, .02); } catch (_) {} } players.apply && players.apply(); if (off) try { speechSynthesis.cancel(); } catch (_) {} for (const f of subs) f(off); return off; },
  toggle() { return this.set(!off); }, onChange(f) { subs.add(f); },
  mic(on) { session(on ? 'play-and-record' : 'ambient'); },   /* said before the microphone opens, and once it has closed */
};
sound.mic(false);
