/* ---------------------------------------------------------------------------
   THE LAB IN EIGHT LANGUAGES. Everything is written in French in the code. This
   file stands between the words and whoever reads them: what is about to be
   drawn on a canvas, put in the page or said aloud goes through tr(), which
   looks it up in lang/<en|es|zh|ja|ru|pl|tr>.json (made from tools/lang/*.txt by
   tools/lang-build.js). A word nobody has translated yet stays in French.

     tr('La rue')        exact, then piece by piece round « · », then with the
                         numbers taken out (#), then the patterns ({} = anything)
     wrapWords(measure, s, max)   lines; Chinese and Japanese break anywhere
     pick(l)             chosen on the front page or in the phone; kept on this
                         device, and in the account (server: accounts.js)
   Imported first of all, right after the sound.
   --------------------------------------------------------------------------- */
export const LANGS = [['fr', 'Français', 'fr-CA'], ['en', 'English', 'en-US'], ['es', 'Español', 'es-MX'], ['zh', '中文', 'zh-CN'], ['ja', '日本語', 'ja-JP'], ['ru', 'Русский', 'ru-RU'], ['pl', 'Polski', 'pl-PL'], ['tr', 'Türkçe', 'tr-TR']];
const KEY = 'vrlab.lang', ok = l => LANGS.some(x => x[0] === l); let cur = 'fr'; try { const q = new URLSearchParams(location.search).get('lang'), k = ok(q) ? q : localStorage.getItem(KEY); if (ok(k)) cur = k; } catch (_) {}
let D = null, P = [], LOW = new Map(); const seen = new Map(); export const misses = new Set();
export const lang = () => cur, code = () => LANGS.find(x => x[0] === cur)[2], cjk = () => cur === 'zh' || cur === 'ja';
/* the six classrooms (Salles 1re to 6e) are shown in French, English and Spanish only (Dec 24, 2026) */
export const CLASSES = ['premiere', 'deux', 'trois', 'quatre', 'cinq', 'flash'], classes = () => ['fr', 'en', 'es'].includes(cur);
/* another site's words, beside the lab's own (the rack) */
const MORE = []; const add = async (u, l) => { try { const r = await fetch(new URL('lang/' + l + '.json', u)), j = await r.json(); for (const [a, b] of Object.entries(j.t)) if (!D.has(a)) { D.set(a, b); LOW.set(a.toLocaleUpperCase('fr'), b); } } catch (_) {} };
export async function more(u) { if (MORE.includes(u)) return; MORE.push(u); if (D) { await add(u, cur); seen.clear(); } }
async function load(l) { D = null; P = []; seen.clear(); if (l === 'fr') return; try { const r = await fetch(new URL('./lang/' + l + '.json', import.meta.url)); const j = await r.json(); D = new Map(Object.entries(j.t)); LOW = new Map(Object.entries(j.t).map(([a, b]) => [a.toLocaleUpperCase('fr'), b])); P = (j.p || []).map(([a, b]) => [new RegExp('^' + a.split('{}').map(s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('(.+?)') + '$'), b]); for (const u of MORE) await add(u, l); } catch (_) { D = null; } }
const word = /[A-Za-zÀ-ÿ]{2}/;
const one = s => { const t = s.trim(); if (!t) return s; let r = D.get(t); if (r === undefined && /\d/.test(t)) { const n = []; const k = t.replace(/\d+(?:[.,]\d+)*/g, m => (n.push(m), '#')); const q = D.get(k); if (q !== undefined) { let i = 0; r = q.replace(/#/g, () => n[i++] ?? ''); } } if (r === undefined && t.length > 2 && t === t.toLocaleUpperCase('fr')) { const q = LOW.get(t); if (q !== undefined) r = q.toLocaleUpperCase(cur); }   /* set in capitals */ if (r === undefined) return null; const a = s.indexOf(t); return s.slice(0, a) + r + s.slice(a + t.length); };
const near = (t, up) => { const r = one(t); return r === null ? null : up ? r.charAt(0).toLocaleUpperCase(cur) + r.slice(1) : r.charAt(0).toLocaleLowerCase(cur) + r.slice(1); };
export function tr(s) { if (!D || typeof s !== 'string' || s.length < 2 || !word.test(s)) return s; const k = seen.get(s); if (k !== undefined) return k; let r = one(s);
  if (r === null && s.includes(' · ')) { let hit = 0; const a = s.split(' · ').map(x => { const y = one(x); if (y !== null) { hit++; return y; } return x; }); if (hit) r = a.join(' · '); }
  if (r === null) { const m = /^([^\p{L}\p{N}«({]*)(.*?)([^\p{L}\p{N}!?…)»}]*)$/su.exec(s); if (m && m[2].length > 1) { const core = m[2], q = (m[1] || m[3]) ? one(core) : null, dot = q ?? (D.has(core + '.') ? D.get(core + '.').replace(/[.。]$/, '') : null), low = dot ?? (/^\p{Lu}/u.test(core) ? near(core.charAt(0).toLocaleLowerCase('fr') + core.slice(1), 1) : near(core.charAt(0).toLocaleUpperCase('fr') + core.slice(1), 0)); if (low !== null) r = m[1] + low + m[3]; } }   /* an emoji, an arrow, a colon or a full stop around it; a capital more or less */
  if (r === null) for (const [re, b] of P) { const m = re.exec(s); if (m) { let i = 0; r = b.replace(/\{(\d?)\}/g, (_, n) => { const v = m[n ? +n : ++i] ?? ''; return one(v) ?? v; }); break; } }
  if (r === null) { if (misses.size < 4000) misses.add(s); r = s; } if (seen.size > 6000) seen.clear(); seen.set(s, r); return r; }
export function wrapWords(measure, s, max) { const out = [], cut = cjk() && /[\u3000-\u9fff\uff00-\uffef]/.test(s), L = cut ? s.match(/[A-Za-z0-9À-ÿ'’.,!?:-]+|\s|./gu) || [] : s.split(' '), gap = cut ? '' : ' '; let l = ''; for (const w of L) { const t = l ? l + gap + w : w; if (measure(t) <= max) { l = t; continue; } if (cut && /^[、。，！？：」）…]$/.test(w)) { l = t; continue; } if (l.trim()) out.push(l.trim()); l = cut && w === ' ' ? '' : w; while (measure(l) > max && l.length > 1) { let n = l.length; while (n > 1 && measure(l.slice(0, n)) > max) n--; out.push(l.slice(0, n)); l = l.slice(n); } } if (l.trim()) out.push(l.trim()); return out; }

/* ---- canvases: a translation longer than the French is set a little narrower, so that it stays inside its sign ---- */
for (const C of [globalThis.CanvasRenderingContext2D, globalThis.OffscreenCanvasRenderingContext2D]) if (C) { const p = C.prototype, wide = p.measureText; p.measureText = function (s) { return wide.call(this, D ? tr(s) : s); };
  for (const k of ['fillText', 'strokeText']) { const f = p[k]; p[k] = function (s, x, y, max) { if (!D) return max === undefined ? f.call(this, s, x, y) : f.call(this, s, x, y, max); const t = tr(s); if (t !== s && max === undefined) { const a = wide.call(this, s).width * (s.length < 14 ? 1.25 : 1.1); if (wide.call(this, t).width > a) return f.call(this, t, x, y, a); } return max === undefined ? f.call(this, t, x, y) : f.call(this, t, x, y, max); }; } }

/* ---- the page itself: each bit of text remembers its French ---- */
const was = new WeakMap(), ATTR = ['placeholder', 'title', 'aria-label'], SKIP = /^(SCRIPT|STYLE|TEXTAREA|CANVAS|SVG)$/i;
const text = n => { const now = n.nodeValue, w = was.get(n), fr = w && w.out === now ? w.fr : now, t = tr(fr); if (t !== now || !w) { was.set(n, { fr, out: t }); if (t !== now) n.nodeValue = t; } };
const attrs = e => { for (const a of ATTR) { if (!e.hasAttribute(a)) continue; const now = e.getAttribute(a), w = (was.get(e) || {}), q = w[a], fr = q && q.out === now ? q.fr : now, t = tr(fr); was.set(e, { ...w, [a]: { fr, out: t } }); if (t !== now) e.setAttribute(a, t); } };
const walk = n => { if (n.nodeType === 3) return text(n); if (n.nodeType !== 1 || SKIP.test(n.tagName) || n.dataset.own !== undefined) return; attrs(n); for (const c of n.childNodes) walk(c); };
const all = () => { if (document.body) walk(document.body); document.documentElement.lang = cur; };
let eye = null; const watch = () => { if (eye || cur === 'fr') return; eye = new MutationObserver(l => { for (const m of l) { if (m.target.nodeType === 1 && m.target.closest && m.target.closest('[data-own]')) continue; if (m.type === 'characterData') text(m.target); else if (m.type === 'attributes') attrs(m.target); else m.addedNodes.forEach(walk); } }); eye.observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTR }); };

const subs = new Set(); export const onLang = f => { subs.add(f); };
export async function pick(l, keep = true) { if (!ok(l)) return; if (keep) try { localStorage.setItem(KEY, l); } catch (_) {} if (l === cur) return; await load(l); cur = l; seen.clear(); all(); watch(); for (const f of subs) f(l); }
if (cur !== 'fr') { await load(cur); if (document.readyState === 'loading') addEventListener('DOMContentLoaded', all); all(); watch(); }
globalThis.__lang = { tr, misses, lang };
