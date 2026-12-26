/* ---------------------------------------------------------------------------
   KEEPING LIGHT ON A PHONE. An iPhone shuts a page down, without a word, when
   it holds about a gigabyte, and opens it again from the start: to the person
   inside, that is being thrown out. Every painted picture is held twice, the
   canvas it was painted on and the graphics chip's own copy, and only the
   second is looked at. So, on phones and tablets: a street picture goes to the chip as soon as it is
   painted and its canvas is let go (letGo), what is out of sight gives up its
   copies (drop), and a room left behind is taken down whole (dismantle).
   --------------------------------------------------------------------------- */
import { ShaderLib } from 'three';
/* HAND: held in the hand or on the lap and touched, a phone or a tablet, never a headset. It says how the lab is held and how memory is looked after
   (a canvas let go once the chip has it, a place out of sight giving up its copies): never how much of the lab there is. */
export const HAND = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches && !/OculusBrowser|Quest/.test(navigator.userAgent);
/* An iPhone 15 or newer (Dec 24, 2026) is given the whole lab at full quality, as a computer or a Quest 3 is: every count, every size, every distance.
   Safari does not name the model, so it is known by its screen: the 14 Pro and 14 Pro Max have the screens of the 15 and are counted in; the 16e has the
   screen of an iPhone 12 to 14 and is not. The way back, should the page start closing: ?plein=0 in the address gives that phone the lighter lab again,
   and it stays so on that phone (kept, since the lab reloads without its address) until ?plein=auto; ?plein=1 gives any phone or tablet the full lab,
   to try it (never the old iPads of the light version). */
const PLEIN = (() => { let v = null; try { const q = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('plein') : null, K = 'vrlab.plein'; if (q === '0' || q === '1') localStorage.setItem(K, q); else if (q !== null) localStorage.removeItem(K); v = localStorage.getItem(K); } catch (_) {} return v; })();
/* Dec 26, 2026: the pages did start closing. Reports from several iPhone 17: nothing after the wait, a blank screen, or the page gone once the town was in.
   Measured in the same test browser, the full lab holds twice what the phones' lab does on arriving in town (about 1450 MB against 710, pictures on the
   chip 710 MB against 230), and Safari closes a page long before a computer would. So no phone gets the full lab by itself any more: an iPhone 15 or
   newer is a phone again (the lab that ran on them until v533). ?plein=1 still gives the full lab to whoever asks for it, kept on that phone until
   ?plein=0 or ?plein=auto. */
export const IPHONE15 = HAND && !globalThis.vrOld && !globalThis.vrMid && PLEIN === '1';
/* PHONE: a phone or a tablet that needs the lighter lab (every one of them but the iPhone 15 and newer). Whatever is fewer, smaller or nearer on a phone asks this */
export const PHONE = HAND && !IPHONE15;
/* An iPad of the fifth generation (2017) and its like: two gigabytes for everything, a chip from 2015, and stopped for good at iOS 16, which is
   how it is known (Safari 17 brought URL.canParse). It gets the lightest lab of all. ?ipad=vieux tries it anywhere, ?ipad=neuf turns it off. */
/* A Quest 2, the light headset: it is as thrifty with its shapes as a phone (their numbers leave the page once the chip has them, corners are shared,
   normals and colours are small whole numbers). Nothing changes on screen. The Quest 3 is left as it was. Named by its browser; ?quality=low on a
   headset's browser stands in for it when testing. */
export const HEADSET2 = typeof navigator !== 'undefined' && /OculusBrowser|Quest/.test(navigator.userAgent) && (/Quest (2|1)[;)]/.test(navigator.userAgent) || (typeof location !== 'undefined' && new URLSearchParams(location.search).get('quality') === 'low'));
export const THRIFT = HAND || HEADSET2;   /* nothing of this changes what is on the screen, so the iPhone 15 keeps it too */
export const MID = PHONE && !!globalThis.vrMid;   /* the medium version, worked out at the same place */
export const FLAT = PHONE && (!!globalThis.vrOld || !!globalThis.vrMid);   /* both: no photographs, plain colours (photo.js, photo-lay.js) */
export const OLD = PHONE && !!globalThis.vrOld;   /* worked out at the top of index.html, before anything loads */
/* A picture just painted goes to the chip at once and its canvas is let go, before the next one is painted: an iPhone also
   allows a page only so much canvas at a time (some 384 MB), and past it every new one comes out black. One step behind,
   so whoever asked for it can still say how it repeats. Not for a picture that is painted again later (userData.keep). */
/* A hand-held screen cannot show a shop front as finely as it is painted: it goes to the chip at about 70 % each way, half the weight.
   With every shop added to the street, full size had grown past what an iPhone allows, and a quick look around closed the page. */
const less = (cv, t) => { if (!PHONE) return null;   /* at full quality (an iPhone 15 or newer) a picture goes to the chip at the size it was painted */ const w = cv.width, h = cv.height, a = w * h; if (a < (FLAT ? 90000 : 200000) || t.userData.full) return null; const f = OLD ? Math.min(.45, Math.sqrt(170000 / a)) : MID ? Math.min(.5, Math.sqrt(200000 / a)) : POCKET ? Math.min(.62, Math.sqrt(420000 / a)) : Math.min(.72, Math.sqrt(700000 / a)), c = document.createElement('canvas'); c.width = Math.round(w * f); c.height = Math.round(h * f);
  const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(cv, 0, 0, c.width, c.height); return c; };
const shrink = o => { const c = less(o.cv, o.t); if (c) o.t.image = c; };
/* nothing anywhere goes to the chip wider than this on a phone */
let REN = null;
export function lighter(renderer) { REN = renderer; if (PHONE) renderer.capabilities.maxTextureSize = Math.min(FLAT ? 1024 : 2048, renderer.capabilities.maxTextureSize); }
/* a shape that never changes: once the chip has it, the page's own copy of its numbers goes. A ray meets its box from then on */
export function chipOnly(m) { if (!THRIFT) return m; const g = m.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); if (!g.boundingBox) g.computeBoundingBox(); for (const a of [...Object.values(g.attributes), g.index]) if (a && !a.isInterleavedBufferAttribute) a.onUpload(function () { this.array = NONE; });
  if (!Object.hasOwn(m, 'raycast')) { const real = m.raycast; m.raycast = function (ray, hits) { if (this.geometry.attributes.position.array !== NONE) return real.call(this, ray, hits); const inv = this.matrixWorld.clone().invert(), r = ray.ray.clone().applyMatrix4(inv), p = r.intersectBox(this.geometry.boundingBox, r.origin.clone()); if (!p) return; p.applyMatrix4(this.matrixWorld); const d = ray.ray.origin.distanceTo(p); if (d >= ray.near && d <= ray.far) hits.push({ distance: d, point: p, object: this }); }; } return m; }
const NONE = new Float32Array(0);
/* the small ones, held in one hand: less room still, and a smaller glass to see it on */
export const POCKET = PHONE && (OLD || MID || Math.min(screen.width, screen.height) < 500);
let wait = null; const sent = new WeakSet();   /* pictures whose canvas is gone for good: they live on the chip alone */
const send = () => { const o = wait; wait = null; if (!o || o.t.userData.keep || o.t.mapping !== 300 || o.cv.width * o.cv.height < 40000) return; try { shrink(o); o.renderer.initTexture(o.t); sent.add(o.t); const c = o.t.image; o.cv.width = o.cv.height = 1; if (c !== o.cv) c.width = c.height = 1; } catch (e) { console.warn('lean: kept a canvas', e); } };
export function letGo(t, cv, renderer) { if (!HAND || !renderer) return t; send(); wait = { t, cv, renderer }; setTimeout(send, 0); return t; }
const each = (root, fn) => root.traverse(o => { for (const m of Array.isArray(o.material) ? o.material : o.material ? [o.material] : []) { for (const v of Object.values(m)) if (v && v.isTexture) fn(v, o, m); for (const u of Object.values(m.uniforms || {})) if (u && u.value && u.value.isTexture) fn(u.value, o, m); } });
/* out of sight for now: the chip's copies go, and come back by themselves the next time it is looked at */
/* Dec 2026: only a picture that can come back leaves the chip. One whose canvas was let go for good, or whose numbers were given up once sent (the ready-made
   town's), would come back as nothing: it stays. The hidden ones go too (a wall's lights, the ground's photographs). And one painted once, with a way to
   paint it again, is not painted again on the spot any more (that filled the page with the canvases of the very place just left): only if it is asked for. */
const canBack = t => { if (t.userData && t.userData.stay) return false; if (lateOf.has(t)) return true; const c = look(t); if (!c) return false;
  if (t.isCompressedTexture || t.isCompressedArrayTexture) { const m = t.mipmaps && t.mipmaps[0]; return !!(m && m.data && m.data.length); } if (t.isCubeTexture) return false;
  if (typeof HTMLCanvasElement !== 'undefined' && c instanceof HTMLCanvasElement) return c.width > 1 || !!c.__back; if (t.isDataTexture || t.isDataArrayTexture) return !!(c.data && c.data.length);
  if (typeof HTMLImageElement !== 'undefined' && c instanceof HTMLImageElement) return c.naturalWidth > 0; if (typeof ImageBitmap !== 'undefined' && c instanceof ImageBitmap) return c.width > 0; return typeof HTMLVideoElement !== 'undefined' && c instanceof HTMLVideoElement; };
export function shed(root) { const seen = new Set(), go = t => { if (t.isRenderTargetTexture || seen.has(t)) return; seen.add(t); if (!canBack(t)) return; const c = look(t); if (c && c.__back && c.width < 2) dead.add(t); t.dispose(); }; each(root, go);
  root.traverse(o => { for (const m of Array.isArray(o.material) ? o.material : o.material ? [o.material] : []) for (const t of hidden(m)) go(t); });
  root.traverse(o => { if (o.userData && o.userData.rest) o.userData.rest(); if (o.isLight && o.shadow && o.shadow.map) { o.shadow.map.dispose(); o.shadow.map = null; } }); return seen.size; }   /* on any machine: a place left behind. Its mirror's picture and its lamps' shadow sheets go too, and come back by themselves */
export function drop(root) { return HAND ? shed(root) : 0; }
/* pictures painted once, in a place left for a while: folded away as small files, their canvases let go (a hundred megabytes for the
   studio alone), and painted back when you return. One that has been painted again since is never folded */
const folded = new Map();
export function stow(roots) { if (!HAND) return; const L = new Set(); for (const root of roots) each(root, t => { const c = look(t); if (typeof HTMLCanvasElement !== 'undefined' && c instanceof HTMLCanvasElement && t.version === 1 && !t.userData.keep && c.width * c.height > 60000 && !folded.has(t)) L.add(t); }); (async () => { for (const t of [...L].sort((a, b) => look(b).width * look(b).height - look(a).width * look(a).height)) { const c = look(t), v = t.version;   /* the heaviest first */ const b = await new Promise(r => c.toBlob(r, 'image/png')); if (!b || t.version !== v || stow.back) { if (stow.back) return; continue; } folded.set(t, { b, w: c.width, h: c.height, c }); c.width = c.height = 1; } })(); stow.back = false; }
export async function unstow() { stow.back = true; await Promise.all([...folded].map(async ([t, o]) => { folded.delete(t); try { const i = await createImageBitmap(o.b); o.c.width = o.w; o.c.height = o.h; o.c.getContext('2d').drawImage(i, 0, 0); i.close(); t.dispose(); /* looked at meanwhile, it went to the chip one dot large: that copy goes */ t.needsUpdate = true; } catch (e) { console.warn('lean: a picture did not come back', e); } })); }
/* THE PICTURES A MATERIAL WAS HANDED BEHIND THREE'S BACK (in onBeforeCompile: a wall's night lights, the rooms behind its windows, a ground's grain). Nothing
   that walks a place's materials could see them, so nothing ever took them off the chip: fifty of them stayed there for every town taken down. A material
   already drawn has told three what it holds; one not drawn yet is asked, with a shader of nothing (try: true), which is harmless before its first drawing. */
let BUILT = null;
export function hidden(m, ask = false) { const L = [], add = v => { if (!v) return; if (v.isTexture) { if (!v.isRenderTargetTexture && !v.isCubeTexture) L.push(v); } else if (Array.isArray(v)) v.forEach(add); };
  if (!m || m.isShaderMaterial || m.isRawShaderMaterial || typeof m.onBeforeCompile !== 'function') return L;
  try { if (!BUILT) { BUILT = new Set(); for (const lib of Object.values(ShaderLib)) for (const k in lib.uniforms) BUILT.add(k); }
    const q = REN && REN.properties.has(m) ? REN.properties.get(m) : null;
    if (q && q.uniforms) { for (const k in q.uniforms) if (!BUILT.has(k)) add(q.uniforms[k] && q.uniforms[k].value); }
    else if (ask) { const sh = { uniforms: {}, defines: {}, vertexShader: '', fragmentShader: '' }; m.onBeforeCompile(sh, REN); for (const k in sh.uniforms) if (!BUILT.has(k)) add(sh.uniforms[k] && sh.uniforms[k].value); } } catch (_) {}
  return L; }
/* a picture nothing draws any more: off the chip, and it does not paint itself back (once, below). Should something ask for it after all, it comes back by itself */
const dead = new WeakSet();
export function retire(t) { dead.add(t); t.dispose(); }
export const gone = t => sent.has(t);
/* left for good: everything goes (the next visit builds it again) */
/* Dec 2026: a picture with a way back used to be painted again the moment its place was taken down (thrown away, so it got ready to return), and its canvas
   then stayed, whole, held for good in the list of those to wake after a long sleep: every such picture of every place ever left. Now a place taken down
   paints nothing: its pictures are marked as gone (painted afresh only if something still standing asks for them), and a canvas that was this place's
   alone (own) leaves the list. */
export function dismantle(root) { const seen = new Set(); each(root, t => { if (!seen.has(t)) { seen.add(t); const c = look(t), cv = typeof HTMLCanvasElement !== 'undefined' && c instanceof HTMLCanvasElement; if (cv && c.__back) { dead.add(t); if (c.__own) { lost.delete(c); c.__back = null; } } t.dispose(); if (cv && !c.__back) c.width = c.height = 1; } });   /* a canvas that looks after itself (once, with a way back) may be shared with a place still standing */
  root.traverse(o => { for (const m of Array.isArray(o.material) ? o.material : o.material ? [o.material] : []) for (const t of hidden(m)) { if (seen.has(t)) continue; seen.add(t); const c = look(t), cv = typeof HTMLCanvasElement !== 'undefined' && c instanceof HTMLCanvasElement; if (cv && c.width < 2 && !c.__back && !sent.has(t)) continue;   /* shared, and with no way back: left alone */ if (cv && c.__back) dead.add(t); t.dispose(); } });   /* Dec 2026: the hidden ones too. Their canvases are left as they are: some are shared */
  root.traverse(o => { if (o.userData && o.userData.free) o.userData.free(); if (o.isLight && o.dispose) o.dispose();   /* a lamp's shadow sheet (thirty megabytes for a large one) was left on the chip by every room taken down */
    if (o.geometry) o.geometry.dispose(); for (const m of Array.isArray(o.material) ? o.material : o.material ? [o.material] : []) m.dispose(); if (o.isInstancedMesh) o.dispose(); }); root.removeFromParent(); }

/* PICTURES THAT COME WHEN THEY ARE LOOKED AT, AND GO WHEN THEY ARE NOT (Dec 2026). A town's painted pictures (house fronts, shop fronts, signs: three hundred
   of them, two hundred megabytes) all went to the chip while the town was being made, seen or not, and stayed there. Now a picture keeps the way to paint
   itself and a small copy, a quarter the size each way. Nothing goes to the chip before something that wears it is drawn: then it is painted and sent, and
   its canvas let go the moment after. Painting takes time, so no more than a few are painted for one frame: the others wear their small copy for the
   instant it takes their turn to come (far off, where most new ones appear, nobody can tell), except while the screen is dark (hurry), when all that is
   asked for is painted at once. And when the chip holds more than a phone should (CAP), those not looked at for longest are taken off it again; they come
   back the same way. A picture taken off the chip or lost with it (a long sleep) needs nothing more: it is painted afresh the next time it is drawn. */
const lateOf = new WeakMap(), lateAll = [], used = new WeakMap(), queue = [], fresh = []; let newest = null, peek = 0, dark = false, lateMB = 0, clock = 0, spentMs = 0, frames = 0, bound = null, trimmed = 0, painted = 0, drawing = 0, wrapped = null;
/* a picture's canvas as it is now, without waking it */
export const look = t => { peek++; try { return t.image; } finally { peek--; } };
export const hurry = on => { dark = !!on; };
/* is the chip nearly as full of them as it should get? (whoever sends pictures ahead of need stops there) */
export const crowded = t => lateOf.has(t) && lateMB > CAP * .7;
export const late = t => lateOf.has(t);
/* what it shows has changed (a score, a record): it is painted afresh, whole, the next time it is drawn. False if it is not one of these: paint it yourself */
export const renew = t => { const R = lateOf.get(t); if (!R) return false; R.must = true; t.dispose(); return true; };
const CAP = OLD ? 40 : MID ? 56 : POCKET ? 84 : PHONE ? 120 : 240;   /* (at full quality each picture weighs twice as much: as many of them at once as a tablet keeps) */
/* a new frame: those whose turn it is are taken off the chip, to be painted whole when this frame asks for them; now and then, a look at what the chip holds */
const turn = () => { for (const R of fresh) R.go = false; fresh.length = 0; for (let k = dark ? 24 : 2; k > 0 && queue.length; k--) { const R = queue.shift(); R.wait = false; if (!lateOf.has(R.t)) continue; R.go = true; fresh.push(R); R.t.dispose(); } if (lateMB > CAP && ++frames % 45 === 0) trim(); };
/* three is listened to at two doors: a frame is drawn, a picture is bound. After a long sleep the second door is a new one */
const tap = () => { if (!REN) return; if (wrapped !== REN) { wrapped = REN; const r = REN.render; REN.render = function (...a) { const n = performance.now(); if (n - clock > 10) { clock = n; spentMs = 0; tap(); turn(); } drawing++; try { return r.apply(this, a); } finally { drawing--; } }; }
  const S = REN.state; if (!S || S.bindTexture === bound) return; const b = S.bindTexture; bound = S.bindTexture = function (type, tex, slot) { if (tex) used.set(tex, clock); return b.call(this, type, tex, slot); }; };
const fold = R => { if (R.timer) clearTimeout(R.timer); R.timer = 0; R.cur = null; R.cv.width = R.cv.height = 1; if (R.sm) { R.sm.width = R.sm.height = 1; R.sm = null; } if (newest === R) newest = null; };
const paint = R => { const { cv, w, h } = R; cv.width = w; cv.height = h; R.cur = cv; R.full = true; if (!R.timer) R.timer = setTimeout(fold, 0, R); return cv.getContext('2d'); };
const offer = R => { if (R.cur) return R.cur;   /* asked for more than once in the one sending */
  const now = performance.now();
  if (!drawing || R.go || R.must || (dark ? lateMB <= CAP : spentMs < 4)) { R.must = false; const L = R.group || [R];   /* (asked for outside a frame: somebody wants the picture itself) */
    try { R.draw(...L.map(paint), R.w, R.h); } catch (e) { console.warn('lean: a picture was not painted', e); } for (const q of L) { const c = less(q.cv, q.t); if (c) q.cur = q.sm = c; } painted++; spentMs += performance.now() - now; }
  else { R.cur = R.th; R.full = false; if (!R.timer) R.timer = setTimeout(fold, 0, R); }
  return R.cur; };
const took = R => { const c = R.cur; if (!c) return; const mb = c.width * c.height * 4 * (R.t.generateMipmaps ? 1.34 : 1) / 1e6; lateMB += mb - R.mb; R.mb = mb; R.whole = R.full; R.at = performance.now(); if (!R.full && !R.wait) { R.wait = true; queue.push(R); } };
const trim = () => { const now = performance.now(), L = []; for (let i = lateAll.length - 1; i >= 0; i--) { const t = lateAll[i].deref(), R = t && lateOf.get(t); if (!R) { lateAll.splice(i, 1); continue; } if (!R.mb || R.wait || R.go) continue; const p = REN.properties.get(t), u = Math.max((p.__webglTexture && used.get(p.__webglTexture)) || 0, R.at || 0); if (now - u > 4000) L.push([u, R]); }
  L.sort((a, b) => a[0] - b[0]); for (const [, R] of L) { if (lateMB <= CAP * .8) break; trimmed++; R.t.dispose(); } };
const enrol = (t, cv, R) => { const w = cv.width, h = cv.height, th = document.createElement('canvas'), k = Math.min(1, Math.max(.2, 96 / Math.max(w, h))); th.width = Math.max(1, Math.round(w * k)); th.height = Math.max(1, Math.round(h * k)); try { const g = th.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(cv, 0, 0, th.width, th.height); } catch (e) {}
  /* its canvas stays one step more, as painted: whoever made it may still want to read it (a sky turned into light), and must not have it painted twice */
  Object.assign(R, { t, cv, w, h, th, cur: cv, sm: null, full: true, whole: false, mb: 0, go: false, timer: 0, at: 0, wait: false }); if (newest) fold(newest); newest = R; R.timer = setTimeout(fold, 0, R); lateOf.set(t, R); lateAll.push(new WeakRef(t)); const src = t.source;
  Object.defineProperty(src, 'data', { configurable: true, enumerable: true, get() { return peek ? R.cur || cv : offer(R); }, set(v) { Object.defineProperty(src, 'data', { value: v, writable: true, configurable: true, enumerable: true }); lateOf.delete(t); } });   /* given another picture outright: it is an ordinary one again */
  t.onUpdate = () => took(R); t.addEventListener('dispose', () => { lateMB -= R.mb; R.mb = 0; R.whole = false; }); return t; };
/* t: a picture whose canvas cv has just been painted by draw(ctx, w, h), which can paint it again at any time */
export function later(t, cv, draw) { if (!HAND || !REN || typeof HTMLCanvasElement === 'undefined' || typeof WeakRef === 'undefined' || cv.width * cv.height < 4096) return t; tap(); return enrol(t, cv, { draw }); }
/* a picture made here and now by draw(ctx, w, h), which can paint it again at any time: on a phone nothing of it is kept but that way (later); on other machines
   its canvas goes once the chip has it */
export function picture(THREE, w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); later(t, cv, draw); if (!lateOf.has(t)) once(t); return t; }
/* several pictures painted by the one stroke (a wall and its lights at night): list = [[t, cv], …], draw(ctx1, ctx2, …) paints them all */
export function laterAll(list, draw) { if (!HAND || !REN || typeof HTMLCanvasElement === 'undefined' || typeof WeakRef === 'undefined') return false; tap(); const group = list.map(() => ({ draw })); list.forEach(([t, cv], i) => { group[i].group = group; enrol(t, cv, group[i]); }); return true; }
if (typeof globalThis !== 'undefined') globalThis.vrLate = () => { let n = 0, on = 0, whole = 0, small = 0; for (const w of lateAll) { const t = w.deref(), R = t && lateOf.get(t); if (R) { n++; small += R.th.width * R.th.height * 4 / 1e6; if (R.mb) { on++; if (R.whole) whole++; } } } return { n, on, whole, mb: Math.round(lateMB), cap: CAP, waiting: queue.length, painted, trimmed, small: Math.round(small) }; };

/* A PICTURE PAINTED ONCE AND FOR ALL (a sign, a runway, a sheet of wings): when the chip has taken it, its canvas is let go, the same weight again
   given back. Not for one that is painted again later, nor for one whose copies (clone) are laid down afterwards with other settings. With `again`
   (a way to paint the canvas afresh) the picture comes back by itself if the chip's copy is ever thrown away or lost. */
const lost = new Set();
export function once(t, again = null, own = false) { if (typeof HTMLCanvasElement === 'undefined') return t;   /* Dec 2026: on every machine, no longer the phones alone: a headset kept two copies of each for good */
  t.onUpdate = () => { const c = t.image; if (!(c instanceof HTMLCanvasElement)) return; if (c.width * c.height > 4096) { c.width = c.height = 1; sent.add(t); } else if (again && c.width < 2) { dead.delete(t); again(c); setTimeout(() => { t.dispose(); t.needsUpdate = true; }, 0); } };   /* (the chip's copy, one dot large, is thrown away first: a picture cannot change size where it lies) */   /* (retired, and asked for after all: painted afresh) */
  if (again) { const c = t.image, back = () => { if (dead.has(t)) return; if (c.width < 2) again(c); }; t.addEventListener('dispose', back); if (!c.__back) { c.__back = back; if (own) c.__own = true; else lost.add(c); } } return t; }   /* own: the canvas is this picture's alone and goes with its place. It is held by nothing but its picture (the list of those to wake after a long sleep would keep the whole room alive behind it): sent one dot large, it paints itself afresh (above) */
/* the chip lost everything (a long sleep): what was let go with a way back is painted again before it is asked for */
export function revive() { for (const c of lost) { try { c.__back(); } catch (e) { console.warn('lean: a picture did not come back', e); } } }

/* THE SAME CORNER, WRITTEN ONCE. A shape put together face by face writes each corner again for every face that meets there. Here every corner that
   is the same to the last bit (its place, its facing, its colour, whatever it carries) is kept once and the faces point at it: nothing changes on
   the screen, and a round shape weighs a third of what it did. Left alone when it would save less than a sixth. */
/* On phones a shape made of loose triangles is joined at its shared corners, and its normals and colours are kept as small whole numbers:
   the same picture on screen for about a fifth of the weight, both in the page and on the chip. Positions are left exactly as they were. */
export function slim(THREE, g) { if (!THRIFT || !g || !g.attributes || !g.attributes.position) return g; weld(THREE, g); const n = g.attributes.normal, c = g.attributes.color;
  if (n && n.array instanceof Float32Array && !n.isInterleavedBufferAttribute) { const a = n.array, N = new Int8Array(a.length); for (let i = 0; i < a.length; i++) N[i] = Math.round(Math.max(-1, Math.min(1, a[i])) * 127); g.setAttribute('normal', new THREE.BufferAttribute(N, n.itemSize, true)); }
  if (c && c.array instanceof Float32Array && !c.isInterleavedBufferAttribute) { const a = c.array; let ok = true; for (let i = 0; i < a.length; i++) if (!(a[i] >= 0 && a[i] <= 1)) { ok = false; break; } if (ok) { const K = new Uint16Array(a.length); for (let i = 0; i < a.length; i++) K[i] = Math.round(a[i] * 65535); g.setAttribute('color', new THREE.BufferAttribute(K, c.itemSize, true)); } }
  return g; }
export function weld(THREE, g) { if (g.index || (g.morphAttributes && Object.keys(g.morphAttributes).length)) return g; const names = Object.keys(g.attributes), A = names.map(k => g.attributes[k]); if (!A.length || A.some(a => a.isInterleavedBufferAttribute || a.isInstancedBufferAttribute)) return g;
  const n = A[0].count; if (n < 12 || A.some(a => a.count !== n)) return g;
  const W = A.map(a => { const r = a.array; return r instanceof Float32Array && r.byteOffset % 4 === 0 ? new Uint32Array(r.buffer, r.byteOffset, r.length) : r; }), F = A.map(a => a.array instanceof Float32Array), S = A.map(a => a.itemSize);
  let size = 1; while (size < n * 2) size <<= 1; const mask = size - 1, table = new Int32Array(size).fill(-1), to = new Uint32Array(n), first = new Uint32Array(n); let u = 0;
  for (let i = 0; i < n; i++) { let h = 2166136261; for (let a = 0; a < W.length; a++) { const w = W[a], s = S[a], o = i * s; for (let k = 0; k < s; k++) { let v = w[o + k]; if (F[a] && v === 2147483648) v = 0; h = Math.imul(h ^ v, 16777619); } }
    let slot = (h ^ (h >>> 15)) & mask;
    for (;;) { const j = table[slot]; if (j < 0) { table[slot] = u; first[u] = i; to[i] = u++; break; } const q = first[j]; let same = true; for (let a = 0; a < W.length && same; a++) { const w = W[a], s = S[a], o = i * s, p = q * s; for (let k = 0; k < s; k++) { let x = w[o + k], y = w[p + k]; if (F[a]) { if (x === 2147483648) x = 0; if (y === 2147483648) y = 0; } if (x !== y) { same = false; break; } } } if (same) { to[i] = j; break; } slot = (slot + 1) & mask; } }
  if (u > n * .84) return g;
  names.forEach((k, a) => { const old = A[a], s = S[a], src = old.array, out = new src.constructor(u * s); for (let j = 0; j < u; j++) { const o = first[j] * s, p = j * s; for (let c = 0; c < s; c++) out[p + c] = src[o + c]; } const b = new THREE.BufferAttribute(out, s, old.normalized); b.usage = old.usage; b.name = old.name; if (old.gpuType !== undefined) b.gpuType = old.gpuType; g.setAttribute(k, b); });
  g.setIndex(new THREE.BufferAttribute(u > 65535 ? to : new Uint16Array(to), 1)); return g; }

/* the old iPad draws thirty pictures a second, evenly, rather than forty one moment and twenty the next; and where even that is too
   much, the picture is made a little coarser until it keeps up (a new place starts sharp again). True: this one is skipped */
let drawn = 0, slow = 0, seen = 0, where = null; const TOP = OLD && Math.min(screen.width, screen.height) < 500 ? 1.5 : 1; let grain = TOP;
export function rest(now, renderer, place) { if (!OLD && !MID) return false; const gap = now - drawn; if (gap < 27) return true; drawn = now;
  if (place !== where) { where = place; seen = -60; slow = 0; if (grain !== TOP) renderer.setPixelRatio(grain = TOP); }
  if (gap < 1000 && ++seen > 0) { if (gap > 44) slow++; if (seen >= 60) { if (slow > 36 && grain > TOP * .7) renderer.setPixelRatio(grain = grain > TOP * .9 ? TOP * .85 : TOP * .7); seen = slow = 0; } } return false; }
/* THE CHEAP LIGHT, for the old iPad. A 2015 chip cannot work out a glossy reflection for every dot of the screen. There, a surface only takes
   its colour, how much it faces each lamp, and a little of the room's own colour where it is metal: no gloss, no grain in relief. The words of
   three's own shaders are changed before the first one is built, so every room and every street gets it, whatever else they add of their own.
   And what would be a few dots wide is not drawn at all. */
export function plain(THREE, camera) { if (!OLD && !MID) return; const C = THREE.ShaderChunk;
  const A = 'const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight';
  C.lights_physical_pars_fragment += `
vec3 oldTint( const in PhysicalMaterial m ) { return m.diffuseContribution + m.specularColorBlended * m.metalness * .55; }
void oldDirect( const in IncidentLight directLight, ${A} ) { reflectedLight.directDiffuse += saturate( dot( geometryNormal, directLight.direction ) ) * directLight.color * BRDF_Lambert( oldTint( material ) ); }
void oldAround( const in vec3 irradiance, ${A} ) { reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( oldTint( material ) ); }
void oldMirror( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, ${A} ) { reflectedLight.indirectDiffuse += irradiance * RECIPROCAL_PI * ( material.diffuseContribution + material.specularColorBlended ); }
#undef RE_Direct
#define RE_Direct oldDirect
#undef RE_IndirectDiffuse
#define RE_IndirectDiffuse oldAround
#undef RE_IndirectSpecular
#define RE_IndirectSpecular oldMirror
`;
  C.envmap_physical_pars_fragment = C.envmap_physical_pars_fragment.replace(/(vec3 getIBLRadiance\([^{]*\{)/, '$1\n\treturn vec3( 0.0 );\n');
  C.normal_fragment_maps = '';
  const F = THREE.Frustum.prototype, real = F.intersectsObject, s = new THREE.Sphere(), eye = new THREE.Vector3(); let at = -1;
  F.intersectsObject = function (o) { if (!real.call(this, o)) return false; const b = o.boundingSphere || o.geometry.boundingSphere; if (!b) return true; const n = performance.now(); if (n - at > 8) { at = n; eye.setFromMatrixPosition(camera.matrixWorld); } s.copy(b).applyMatrix4(o.matrixWorld); return s.radius > s.center.distanceTo(eye) * (OLD ? .008 : .004); }; }
/* in each place, only its two strongest lamps are worked out; the soft light all round makes up for the others */
export function dim(THREE, root) { if ((!OLD && !MID) || root.userData.dimmed) return; root.userData.dimmed = true; const L = []; root.traverse(o => { if (o.isPointLight || o.isSpotLight) L.push(o); o.castShadow = false; }); const KEEP = OLD ? 2 : 4; if (L.length <= KEEP) return; L.sort((a, b) => b.intensity * (b.distance || 20) - a.intensity * (a.distance || 20)); for (const l of L.slice(KEEP)) l.layers.disableAll(); root.add(new THREE.AmbientLight(0xfff0e0, OLD ? .5 : .25)); }
