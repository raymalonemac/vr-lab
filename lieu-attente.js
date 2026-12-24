/* ---------------------------------------------------------------------------
   WHILE A PLACE IS BEING MADE, you look at where you are going: its own
   photograph (lieux/<id>.webp, taken in the place itself, listed in
   lieux/liste.json), dark at first, filling with its colours from the middle
   outwards, as the land does while the town is made (ville-attente.js).
   A room cannot say how far it has come (the page is too busy making it), so
   its picture fills by how long that place took here last time.
   On a screen the filling is moved by the browser itself (two transforms that
   undo each other), so it glides on while the page is busy. In a headset it is
   a board standing before you, drawn whenever a picture can be drawn.
   No rainbow bar anywhere (Dec 24, 2026).
   --------------------------------------------------------------------------- */
const here = u => new URL(u, import.meta.url).href, FACE = '"Avenir Next", "Helvetica Neue", Arial, sans-serif', MINT = '#8ff5e2';
const W = 1200, H = 780, PW = 1136, PH = 639, PX = (W - PW) / 2, PY = 26, RAD = 30, DIAG = Math.hypot(PW, PH), S0 = .05;
/* how far the colour has come, 0 to 1, a share u of the expected time gone: the curve of the lab's unseen clock (index.html, vrBar) */
const ease = u => u >= 1 ? .94 : .94 * (1 - Math.pow(1 - u, 1.7)), timeOf = p => p >= .94 ? 1 : 1 - Math.pow(1 - p / .94, 1 / 1.7), sizeOf = p => S0 + (1 - S0) * p;
let LIST = null, asked = null;
const list = () => asked || (asked = fetch(here('lieux/liste.json'), { cache: 'no-cache' }).then(r => r.ok ? r.json() : {}).then(j => { LIST = j && typeof j === 'object' ? j : {}; }).catch(() => { LIST = {}; }));
let styled = false;
const style = () => { if (styled) return; styled = true; const s = document.createElement('style'); s.textContent = `
  .lieu-carte { position: fixed; inset: 0; z-index: 100002; display: none; place-content: center; justify-items: center; gap: clamp(10px, 2.4vh, 22px); pointer-events: none; }
  .lieu-carte .cadre { position: relative; width: min(94vw, calc((100vh - 104px) * 1.7778), 1180px); aspect-ratio: 16 / 9; border-radius: clamp(14px, 2.2vw, 28px); overflow: hidden; background: #0b1422; box-shadow: 0 0 0 1.5px rgba(110,170,230,.35), 0 18px 60px rgba(0,0,0,.6), 0 0 70px rgba(63,240,216,.10); transform: translateZ(0); }
  .lieu-carte img { position: absolute; display: block; object-fit: cover; -webkit-user-drag: none; user-select: none; }
  .lieu-carte .fond { inset: 0; width: 100%; height: 100%; }
  .lieu-carte .nuit { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(8,16,32,.80), rgba(6,12,24,.88)); }
  .lieu-carte .rond { position: absolute; left: 50%; top: 50%; width: 114.74%; aspect-ratio: 1; border-radius: 50%; overflow: hidden; transform: translate(-50%, -50%) scale(${S0}); will-change: transform; }
  .lieu-carte .rond img { left: 50%; top: 50%; width: 87.154%; aspect-ratio: 16 / 9; transform: translate(-50%, -50%) scale(${1 / S0}); will-change: transform; }
  .lieu-carte .rond::after { content: ''; position: absolute; inset: 0; border-radius: 50%; box-shadow: inset 0 0 0 3px rgba(143,245,226,.85), inset 0 0 34px 10px rgba(63,240,216,.45); }
  .lieu-carte p { margin: 0; color: #e9f2ff; font: 600 clamp(17px, 3.1vw, 30px)/1.2 ${FACE}; text-align: center; padding: 0 20px; }`; document.head.append(s); };

export function makeCard() {
  list();
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 1; canvas.setAttribute('aria-hidden', 'true'); const g = canvas.getContext('2d');
  const el = document.createElement('div'); el.className = 'lieu-carte'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<div class="cadre"><img class="fond" alt="" decoding="async"><div class="nuit"></div><div class="rond"><img alt="" decoding="async"></div></div><p></p>';
  const frame = el.firstChild, base = frame.querySelector('.fond'), disc = frame.querySelector('.rond'), lit = disc.firstChild, words = el.lastChild;
  let id = null, url = null, bmp = null, dim = null, made = false, failed = false, turn = 0, runs = [], said = '';
  const stop = () => { for (const a of runs) try { a.cancel(); } catch (_) {} runs = []; };
  const free = () => { turn++; stop(); disc.style.transform = lit.style.transform = ''; id = null; made = failed = false; if (url) { base.removeAttribute('src'); lit.removeAttribute('src'); URL.revokeObjectURL(url); url = null; } if (bmp) { try { bmp.close(); } catch (_) {} bmp = null; } if (dim) { dim.width = dim.height = 1; dim = null; } canvas.width = canvas.height = 1; };
  /* the photograph of a place is asked for: on a screen it goes into the page's own card, in a headset onto the board */
  const want = (to, xr = false) => { if (to === id && (made || !failed)) return; free(); id = to; style(); const me = turn, c = LIST && LIST[to] && LIST[to].c; frame.style.background = c || '#0b1422';
    fetch(here('lieux/' + to + '.webp')).then(r => { if (!r.ok) throw new Error(r.status); return r.blob(); }).then(async b => { if (me !== turn) return;
      if (xr) { bmp = await createImageBitmap(b); if (me !== turn) { try { bmp.close(); } catch (_) {} bmp = null; return; } dim = document.createElement('canvas'); dim.width = PW; dim.height = PH; const q = dim.getContext('2d'); q.drawImage(bmp, 0, 0, PW, PH); q.fillStyle = 'rgba(7,14,28,.84)'; q.fillRect(0, 0, PW, PH); }
      else { url = URL.createObjectURL(b); base.src = lit.src = url; try { await Promise.all([base.decode(), lit.decode()]); } catch (_) {} if (me !== turn) return; }
      made = true; }).catch(e => { if (me === turn) { failed = true; console.warn('lieu', to, e); } }); };
  /* the page's own card: the colour spreads by itself from where the clock stands (gone ms of an expected all ms) up to 94 %, whatever the page is doing */
  const run = (gone, all) => { stop(); if (!disc.animate || !(all > 0)) return; const u0 = Math.min(1, Math.max(0, gone / all)), s0 = sizeOf(ease(u0)), s1 = sizeOf(.94), left = Math.max(0, all - gone);
    if (left < 30 || s1 <= s0) { disc.style.transform = `translate(-50%, -50%) scale(${s1})`; lit.style.transform = `translate(-50%, -50%) scale(${1 / s1})`; return; }
    /* the two transforms must undo each other at every instant, and the browser only goes straight from one key to the next: keys a twelfth larger each, so the picture never swims by more than a thousandth */
    const n = Math.max(2, Math.ceil(Math.log(s1 / s0) / Math.log(1.075))), A = [], B = []; for (let k = 0; k <= n; k++) { const s = k === n ? s1 : s0 * Math.pow(s1 / s0, k / n), u = timeOf((s - S0) / (1 - S0)), o = Math.min(1, Math.max(0, (u * all - gone) / left)); A.push({ transform: `translate(-50%, -50%) scale(${s})`, offset: k === n ? 1 : k ? o : 0 }); B.push({ transform: `translate(-50%, -50%) scale(${1 / s})`, offset: k === n ? 1 : k ? o : 0 }); }
    for (let k = 1; k <= n; k++) if (A[k].offset < A[k - 1].offset) A[k].offset = B[k].offset = A[k - 1].offset;
    try { runs = [disc.animate(A, { duration: left, fill: 'forwards', easing: 'linear' }), lit.animate(B, { duration: left, fill: 'forwards', easing: 'linear' })]; } catch (e) { console.warn('lieu', e); stop(); } };
  const fill = (ms = 260) => { if (!disc.animate) return; const m = /matrix\(([^,]+)/.exec(getComputedStyle(disc).transform), s0 = Math.max(S0, m ? +m[1] : S0); stop(); if (s0 >= .999) return; const n = Math.max(2, Math.ceil(Math.log(1 / s0) / Math.log(1.075))), A = [], B = [];
    for (let k = 0; k <= n; k++) { const s = Math.pow(s0, 1 - k / n), o = k / n; A.push({ transform: `translate(-50%, -50%) scale(${s})`, offset: o }); B.push({ transform: `translate(-50%, -50%) scale(${1 / s})`, offset: o }); } runs = [disc.animate(A, { duration: ms, fill: 'forwards' }), lit.animate(B, { duration: ms, fill: 'forwards' })]; };
  const say = t => { if (t !== said) { said = t; words.textContent = t; } };
  /* the board of a headset: the same picture, lit as far as p */
  const draw = (p, text) => { if (!made || !bmp) return; if (canvas.width !== W) { canvas.width = W; canvas.height = H; } g.clearRect(0, 0, W, H); const cx = PX + PW / 2, cy = PY + PH / 2, r = DIAG / 2 * sizeOf(Math.max(0, Math.min(1, p)));
    g.save(); g.beginPath(); g.roundRect(PX, PY, PW, PH, RAD); g.clip(); g.drawImage(dim, PX, PY); g.save(); g.beginPath(); g.arc(cx, cy, r, 0, 7); g.clip(); g.drawImage(bmp, PX, PY, PW, PH); g.restore();
    if (p < .995) { g.beginPath(); g.arc(cx, cy, Math.max(0, r - 3), 0, 7); g.strokeStyle = 'rgba(143,245,226,.85)'; g.lineWidth = 5; g.shadowColor = '#3ff0d8'; g.shadowBlur = 22; g.stroke(); g.shadowBlur = 0; } g.restore();
    g.beginPath(); g.roundRect(PX, PY, PW, PH, RAD); g.strokeStyle = 'rgba(110,170,230,.4)'; g.lineWidth = 2; g.stroke();
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#e9f2ff'; g.font = `600 36px ${FACE}`; g.fillText(text, W / 2, 728, W - 80); };
  return { canvas, el, want, run, fill, stop, say, draw, free, has: to => !!(LIST && to && LIST[to]), get ready() { return made; }, get failed() { return failed; }, get id() { return id; } };
}
