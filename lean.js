/* ---------------------------------------------------------------------------
   KEEPING LIGHT ON A PHONE. An iPhone shuts a page down, without a word, when
   it holds about a gigabyte, and opens it again from the start: to the person
   inside, that is being thrown out. Every painted picture is held twice, the
   canvas it was painted on and the graphics chip's own copy, and only the
   second is looked at. So, on phones and tablets: a street picture goes to the chip as soon as it is
   painted and its canvas is let go (letGo), what is out of sight gives up its
   copies (drop), and a room left behind is taken down whole (dismantle).
   --------------------------------------------------------------------------- */
export const PHONE = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches && !/OculusBrowser|Quest/.test(navigator.userAgent);
/* A picture just painted goes to the chip at once and its canvas is let go, before the next one is painted: an iPhone also
   allows a page only so much canvas at a time (some 384 MB), and past it every new one comes out black. One step behind,
   so whoever asked for it can still say how it repeats. Not for a picture that is painted again later (userData.keep). */
let wait = null;
const send = () => { const o = wait; wait = null; if (!o || o.t.userData.keep || o.t.mapping !== 300 || o.cv.width * o.cv.height < 40000) return; try { o.renderer.initTexture(o.t); o.cv.width = o.cv.height = 1; } catch (e) { console.warn('lean: kept a canvas', e); } };
export function letGo(t, cv, renderer) { if (!PHONE || !renderer) return t; send(); wait = { t, cv, renderer }; setTimeout(send, 0); return t; }
const each = (root, fn) => root.traverse(o => { for (const m of Array.isArray(o.material) ? o.material : o.material ? [o.material] : []) { for (const v of Object.values(m)) if (v && v.isTexture) fn(v, o, m); for (const u of Object.values(m.uniforms || {})) if (u && u.value && u.value.isTexture) fn(u.value, o, m); } });
/* out of sight for now: the chip's copies go, and come back by themselves the next time it is looked at */
export function drop(root) { if (!PHONE) return 0; const seen = new Set(); each(root, t => { if (!t.isRenderTargetTexture && !seen.has(t)) { seen.add(t); t.dispose(); } }); return seen.size; }
/* left for good: everything goes (the next visit builds it again) */
export function dismantle(root) { const seen = new Set(); each(root, t => { if (!seen.has(t)) { seen.add(t); t.dispose(); const c = t.image; if (typeof HTMLCanvasElement !== 'undefined' && c instanceof HTMLCanvasElement) c.width = c.height = 1; } });
  root.traverse(o => { if (o.userData && o.userData.free) o.userData.free(); if (o.geometry) o.geometry.dispose(); for (const m of Array.isArray(o.material) ? o.material : o.material ? [o.material] : []) m.dispose(); if (o.isInstancedMesh) o.dispose(); }); root.removeFromParent(); }
