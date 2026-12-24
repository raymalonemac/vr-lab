/* ---------------------------------------------------------------------------
   PICTURES THE CHIP KEEPS SMALL (Dec 24, 2026). A picture sent to the chip as
   it is takes four bytes a dot, and a third more for its smaller copies: a
   passer-by's, 2048 by 1024, is eleven megabytes. Packed ahead of time as a
   .ktx2 file (Basis Universal, made by tools with ktx2-encoder), it stays
   packed on the chip, in whichever way that chip knows (ASTC on a Quest or an
   iPhone, BC7 on a computer, ETC2 elsewhere): a quarter of the weight, the
   same number of dots.

     setRenderer(renderer)       once, from index.html
     await packed(url, drop, linear)   the picture (linear: a relief map, not colours), or null if it cannot be had this way
                                 (the caller then loads its .webp as before);
                                 drop: how many of its largest sizes to leave out
                                 (a phone or a Quest 2 takes it at half size)

   The unpacker (essai/lib, a small program and its two helpers) is fetched the
   first time a picture is asked for, and let go when none has been asked for
   in a while.
   --------------------------------------------------------------------------- */
import { SRGBColorSpace } from 'three';
const here = u => new URL(u, import.meta.url).href;
let REN = null, K = null, making = null, busy = 0, idle = 0, off = !!(globalThis.vrOld || globalThis.vrMid) || new URLSearchParams(globalThis.location ? location.search : '').get('ktx') === '0';
export const setRenderer = r => { REN = r; };
const loader = () => making || (making = import('./essai/lib/KTX2Loader.js').then(({ KTX2Loader }) => { K = new KTX2Loader().setTranscoderPath(here('essai/lib/')).detectSupport(REN).setWorkerLimit(2); return K; }));
const rest = () => { clearTimeout(idle); idle = setTimeout(() => { if (busy || !K) return; try { K.dispose(); } catch (_) {} K = null; making = null; }, 12000); };
export async function packed(url, drop = 0, linear = false) { if (off || !REN) return null; busy++; clearTimeout(idle);
  try { const k = await loader(), t = await k.loadAsync(url); if (!t || !t.isCompressedTexture || !t.mipmaps || !t.mipmaps.length) { if (t) t.dispose(); return null; }
    const n = Math.min(drop, t.mipmaps.length - 1); if (n > 0) { t.mipmaps = t.mipmaps.slice(n); t.image = { width: t.mipmaps[0].width, height: t.mipmaps[0].height }; }
    if (!linear) t.colorSpace = SRGBColorSpace; t.onUpdate = () => { t.onUpdate = null; for (const m of t.mipmaps) m.data = null; };   /* once the chip has it, the page keeps none of it */ return t; }
  catch (e) { console.warn('ktx', url, e); return null; } finally { busy--; if (!busy) rest(); } }
