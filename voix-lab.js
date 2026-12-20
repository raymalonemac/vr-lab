/* ---------------------------------------------------------------------------
   THE LAB'S OWN VOICE. Every fixed line (voix/lignes.json) has been said once by
   the voice made in the studio and kept as voix/<id>.m4a; the id is the hash of
   the words. To add a line: write it in voix/lignes.json and push: the relay on
   the Mac mini says it (server/relay.js, makeLines) and leaves it in
   server/voix-out/; make it small, put it in voix/. Until then, or for words that
   are not fixed, the browser's own French voice says it.

     say(text)   one line at a time: a new one stops the last
     hush()
   --------------------------------------------------------------------------- */
import { tr, lang, code } from './lang.js';
export const lineId = t => { let h = 0x811c9dc5; for (const b of new TextEncoder().encode(t)) h = Math.imul(h ^ b, 16777619) >>> 0; return h.toString(16).padStart(8, '0'); };
const here = new URL('./voix/', import.meta.url), kept = new Map(); let src = null, turn = 0, list = null;
const ids = () => list || (list = fetch(new URL('ids.json', here)).then(r => r.ok ? r.json() : []).then(a => new Set(a)).catch(() => { list = null; return new Set(); }));
const context = () => { try { const a = globalThis.__vrlabAC || (globalThis.__vrlabAC = new (window.AudioContext || window.webkitAudioContext)()); if (a.state !== 'running') a.resume().catch(() => {}); return a; } catch (_) { return null; } };
const read = async (ac, id) => { if (!kept.has(id)) kept.set(id, fetch(new URL(id + '.m4a', here)).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise((ok, no) => ac.decodeAudioData(b, ok, no))).catch(e => { kept.delete(id); throw e; })); return kept.get(id); };
const browser = t => { try { const S = window.speechSynthesis; if (!S) return false; S.cancel(); const u = new SpeechSynthesisUtterance(t), c = code(), v = S.getVoices().filter(v => v.lang.slice(0, 2).toLowerCase() === c.slice(0, 2)); u.lang = c; u.voice = v.find(v => v.lang.replace('_', '-') === c) || v[0] || null; u.rate = .95; S.speak(u); return true; } catch (_) { return false; } };
/* are these, in the language of the moment, all recorded? */
export const recorded = L => ids().then(s => L.every(t => s.has(idOf(t))));
export const hush = () => { turn++; try { src && src.stop(); } catch (_) {} src = null; try { window.speechSynthesis && speechSynthesis.cancel(); } catch (_) {} };
export function ready(lines) { const ac = context(); if (ac) ids().then(s => { for (const l of lines) { const i = idOf(tr(l)); if (s.has(i)) read(ac, i).catch(() => {}); } }); }
/* French lines are named by their words; the others by their language and their words (2: said by Annette's sister of that language) */
const idOf = t => lineId(lang() === 'fr' ? t : lang() + '2|' + t);
/* is a line being said at this moment? Engines and the like go down while it is */
export const speaking = () => !!src || !!(globalThis.speechSynthesis && speechSynthesis.speaking);
/* the recordings were not all made at the same strength (some sixteen times softer, some already at the very top): each is brought to the same height, never past it */
const levels = new WeakMap(), level = b => { if (!levels.has(b)) { const d = b.getChannelData(0); let m = 0; for (let i = 0; i < d.length; i += 3) { const v = Math.abs(d[i]); if (v > m) m = v; } levels.set(b, m > .004 ? Math.min(14, .86 / m) : 1); } return levels.get(b); };
export function say(fr, loud = 1) { hush(); const t = tr(fr), me = turn, ac = context(), id = idOf(t);
  (async () => { if (!ac || !(await ids()).has(id)) throw 0; const b = await read(ac, id); if (me !== turn) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; g.gain.value = level(b) * loud; s.connect(g); if (loud > 1) { const c = ac.createDynamicsCompressor(); c.threshold.value = -10; c.ratio.value = 12; c.attack.value = .002; g.connect(c).connect(ac.destination); } else g.connect(ac.destination); s.onended = () => { if (src === s) src = null; }; s.start(); src = s; })().catch(() => { if (me === turn) browser(t); });
  return true; }

/* several sentences one after the other, in the language of the moment (they are already in it): Pluuume's game in another language than French */
export function sayAll(list, { rate = 1, gap = 90, on = () => {} } = {}) { hush(); const me = turn, ac = context(), L = list.filter(Boolean); if (!L.length) return; on(true); let k = 0; const end = () => { if (me === turn) on(false); };
  const next = () => { if (me !== turn) return; const t = L[k++]; if (t === undefined) return end(); const id = idOf(t);
    (async () => { if (!ac || !(await ids()).has(id)) throw 0; const b = await read(ac, id); if (k < L.length) { const j = idOf(L[k]); ids().then(s => s.has(j) && read(ac, j).catch(() => {})); } if (me !== turn) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = level(b); s.connect(g).connect(ac.destination); s.onended = () => { if (src === s) src = null; setTimeout(next, gap); }; s.start(); src = s; })().catch(() => { if (me !== turn) return; try { const u = new SpeechSynthesisUtterance(t), c = code(), v = speechSynthesis.getVoices().filter(v => v.lang.slice(0, 2).toLowerCase() === c.slice(0, 2)); u.lang = c; u.voice = v.find(v => v.lang.replace('_', '-') === c) || v[0] || null; u.rate = .95 * rate; u.onend = u.onerror = next; speechSynthesis.speak(u); } catch (_) { setTimeout(next, 900); } }); }; next(); }
