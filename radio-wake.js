/* ---------------------------------------------------------------------------
   The players the radios use. An iPhone lets a player make sound only if it
   was first started inside a tap; a room's music starts after the fade, when
   the tap is long over, and the phone refuses without a word. So all the
   players are made here, at the start, and the first tap anywhere starts each
   of them on a breath of silence: from then on they may play whenever a room
   asks. And any that was refused, or put to sleep, is started at the next tap.
   --------------------------------------------------------------------------- */
const HUSH = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
const all = [], spare = [];
const make = () => { const el = new Audio(), play = el.play.bind(el), pause = el.pause.bind(el), o = { el, play, want: false, woken: false }; el.preload = 'none'; el.playsInline = true;
  el.play = () => { o.want = true; return play(); }; el.pause = () => { o.want = false; pause(); }; all.push(o); return o; };
for (let i = 0; i < 7; i++) spare.push(make());
/* a player for a radio: one each, kept for good */
export const radioPlayer = () => (spare.shift() || make()).el;
const wake = () => { for (const o of all) { if (o.want) { if (o.el.paused && o.el.getAttribute('src')) { const p = o.play(); if (p && p.catch) p.catch(() => {}); } o.woken = true; }
  else if (!o.woken) { o.woken = true; o.el.src = HUSH; const p = o.play(), off = () => { if (!o.want && o.el.getAttribute('src') === HUSH) o.el.removeAttribute('src'); }; if (p && p.then) p.then(off, () => { o.woken = false; off(); }); } } };
for (const e of ['touchend', 'click', 'keydown']) addEventListener(e, wake, { capture: true, passive: true });
