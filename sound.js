/* ---------------------------------------------------------------------------
   THE SOUND, all of it, in one hand.

   1. The phone's own volume is obeyed. An iPhone with a page's microphone open
      behaves as in a phone call: the volume no longer goes down to nothing. So the
      microphone is only open while there is somebody to talk to (company.js), and
      the rest of the time the page says its sound is 'playback', as a game or a
      film does. (It was 'ambient' for a day: an iPhone in silent mode then plays
      nothing at all, no music, no effects, no voices.) Put away, the lab is quiet.
   2. One switch silences everything at once: the radios (players), the effects
      (every AudioContext goes through one gain), and the voices that read aloud.
      An iPhone ignores a page that sets a player's volume, but it does obey 'muted'.
   3. Whatever fell asleep is woken. A browser starts a sound context asleep when it
      is made outside a press, and an iPhone puts them all to sleep after a call or a
      microphone ('interrupted'). So every press, finger, key or controller trigger,
      and a look once a second, wakes every context and every radio that should play.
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
const IOS = !!navigator.audioSession, REST = 'playback', wakers = new Set(), seen = new WeakMap();
const contexts = () => { for (const g of gains) if (g.context.state === 'closed') gains.delete(g); return [...gains].map(g => g.context); };
const rouse = c => { if (c.state === 'running' || c.state === 'closed') return; try { const p = c.resume(); if (p && p.catch) p.catch(() => {}); } catch (_) {} };
/* pressed: we are inside a press, where a browser allows everything */
const wake = pressed => { if (IOS && document.hidden) return; for (const c of contexts()) rouse(c); for (const f of wakers) try { f(pressed); } catch (_) {} };
for (const e of ['touchend', 'pointerup', 'click', 'keydown']) addEventListener(e, () => wake(true), { capture: true, passive: true });
setInterval(() => { const u = navigator.userActivation; if ((u && !u.hasBeenActive) || (IOS && document.hidden)) return; wake(false);
  /* an iPhone sometimes says 'running' while the clock stands still: put to sleep and woken, it goes again */
  if (IOS) for (const c of contexts()) { if (c.state === 'running' && seen.get(c) === c.currentTime) c.suspend().then(() => c.resume()).catch(() => {}); seen.set(c, c.currentTime); } }, 1000);
/* an iPhone put away: 'playback' would go on playing in the pocket */
if (IOS) document.addEventListener('visibilitychange', () => { if (document.hidden) { for (const c of contexts()) if (c.state === 'running') c.suspend().catch(() => {}); for (const f of wakers) try { f(false, true); } catch (_) {} } else { seen && wake(false); } });
const session = type => { try { if (navigator.audioSession && navigator.audioSession.type !== type) { navigator.audioSession.type = type; setTimeout(() => wake(false), 150); } } catch (_) {} };
/* nobody takes the microphone's session away while it is open; and a microphone opened anywhere is known here,
   so that the phone goes back to obeying the moment the last one is put down */
{ const live = new Set(), A = globalThis.AudioSession && AudioSession.prototype, d = A && Object.getOwnPropertyDescriptor(A, 'type'); if (d && d.set) try { Object.defineProperty(A, 'type', { configurable: true, enumerable: d.enumerable, get: d.get, set(v) { d.set.call(this, live.size && v !== 'play-and-record' ? 'play-and-record' : v); } }); } catch (_) {}
  const md = navigator.mediaDevices; if (md && md.getUserMedia) { const ask = md.getUserMedia.bind(md); try { md.getUserMedia = async c => { const au = !!(c && c.audio); if (au) session('play-and-record'); try { const st = await ask(c); for (const t of st.getAudioTracks()) { live.add(t); const end = () => { live.delete(t); setTimeout(() => { if (!live.size) session(REST); }, 50); }, stop = t.stop.bind(t); t.stop = () => { stop(); end(); }; t.addEventListener('ended', end); } return st; } catch (e) { if (!live.size) session(REST); throw e; } }; } catch (_) {} } }
export const sound = {
  get off() { return off; },
  set(v) { off = !!v; for (const g of gains) { try { g.gain.setTargetAtTime(off ? 0 : 1, g.context.currentTime, .02); } catch (_) {} } players.apply && players.apply(); if (off) try { speechSynthesis.cancel(); } catch (_) {} for (const f of subs) f(off); return off; },
  toggle() { return this.set(!off); }, onChange(f) { subs.add(f); },
  mic(on) { session(on ? 'play-and-record' : REST); },   /* said before the microphone opens, and once it has closed */
  wake, onWake(f) { wakers.add(f); },   /* a controller's trigger is a press too (index.html, sessionstart) */
};
sound.mic(false);
