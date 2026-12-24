/* ---------------------------------------------------------------------------
   The players the radios use. An iPhone lets a player make sound only if it
   was first started inside a tap; a room's music starts after the fade, when
   the tap is long over, and the phone refuses without a word. So all the
   players are made here, at the start, and the first tap anywhere starts each
   of them on a breath of silence: from then on they may play whenever a room
   asks. And any that was refused, or put to sleep, is started at the next tap.
   --------------------------------------------------------------------------- */
import { sound } from './sound.js';
/* a tenth of a second of true silence (an empty file is refused) */
const HUSH = (() => { const n = 800, b = new Uint8Array(44 + n).fill(128), d = new DataView(b.buffer), w = (o, t) => [...t].forEach((c, i) => { b[o + i] = c.charCodeAt(0); }); w(0, 'RIFF'); d.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, 8000, true); d.setUint32(28, 8000, true); d.setUint16(32, 1, true); d.setUint16(34, 8, true); w(36, 'data'); d.setUint32(40, n, true); return 'data:audio/wav;base64,' + btoa(String.fromCharCode(...b)); })();
const all = [], spare = [];
const make = () => { const el = new Audio(), play = el.play.bind(el), pause = el.pause.bind(el), o = { el, play, hold: pause, want: false, woken: false }; el.preload = 'none'; el.playsInline = true;
  el.play = () => { o.want = true; return play(); }; el.pause = () => { o.want = false; pause(); }; all.push(o); return o; };
for (let i = 0; i < 7; i++) spare.push(make());
/* a player for a radio: one each, kept for good */
export const radioPlayer = () => (spare.shift() || make()).el;
/* Dec 2026: a player for a place that is taken down when you leave it (the pub, the town at a change of season). It used to keep its player for good, and the
   player kept the whole place: every visit to the pub left a pub behind. The player comes back here, with nothing listening on it, when the place goes (lean.js, dismantle) */
export const radioPlayerFor = root => { const o = spare.shift() || make(), el = o.el, add = el.addEventListener.bind(el), L = []; el.addEventListener = (t, f, x) => { L.push([t, f, x]); add(t, f, x); };
  const was = root.userData.free; root.userData.free = () => { if (was) was(); for (const [t, f, x] of L) el.removeEventListener(t, f, x); L.length = 0; delete el.addEventListener; try { el.pause(); el.removeAttribute('src'); el.load(); } catch (_) {} o.want = false; if (!spare.includes(o)) spare.push(o); root.userData.free = was; }; return el; };
/* pressed: inside a press, where a player may be started for the first time; away: the phone was put away */
sound.onWake((pressed, away) => { for (const o of all) { if (away) { if (!o.el.paused) o.hold(); continue; }
  if (o.want) { if (o.el.paused && !o.el.error && o.el.getAttribute('src')) { const p = o.play(); if (p && p.catch) p.catch(() => {}); } if (pressed) o.woken = true; }
  else if (pressed && !o.woken) { o.woken = true; o.el.src = HUSH; const p = o.play(), off = () => { if (!o.want && o.el.getAttribute('src') === HUSH) o.el.removeAttribute('src'); }; if (p && p.then) p.then(off, () => { o.woken = false; off(); }); } } });
