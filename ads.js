/* ---------------------------------------------------------------------------
   PAID OR BORROWED SPACE. Real brands, with their written approval, come from
   one list, ads/ads.json; the picture files lie beside it. See ads/README.md.

   An ad shows from its first day to its last, both included, by the visitor's
   own calendar, and never before its picture has arrived: until then, and
   after, what the place shows of its own is there.

   Children play in the street. What is for grown-ups ("adultes": true: beer,
   energy drinks) shows in the pub, whose door has a password; on the street it
   comes up only for somebody who has been in the pub during this visit (or is Ray), on
   their own screen, and goes when the front page comes back. Keep beer in
   the pub.
   --------------------------------------------------------------------------- */
const STREET = /^(panneau-[1-6]|affiche-[1-5]|metro)$/, PUB = /^(biere-[1-3]|pub-[1-3])$/, HAND = /^canette$/, zone = p => (PUB.test(p) ? 'pub' : HAND.test(p) ? 'main' : 'rue');
let list = null;
/* has this visitor been through the pub's door? Kept for the visit only, never written down */
let grown = false; const told = new Set();
export const setGrown = on => { on = !!on; if (on === grown) return; grown = on; for (const f of told) f(on); };
export const onGrown = f => { told.add(f); f(grown); return () => told.delete(f); };
const placesOf = a => [].concat(a.place);
const day = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); };
const DATE = /^\d{4}-\d\d-\d\d$/;
export function refused(a) {
  if (!a || typeof a !== 'object') return 'pas une publicité';
  const P = placesOf(a), bad = P.find(p => !PUB.test(p) && !STREET.test(p) && !HAND.test(p)); if (!P.length || bad !== undefined) return 'place inconnue : ' + bad;
  if (!/^[\w.-]+\.(png|jpe?g|webp)$/i.test(a.image || '')) return 'nom d’image à corriger : ' + a.image;
  if (typeof a.adultes !== 'boolean') return 'il manque "adultes": true ou false';
  for (const k of ['debut', 'fin']) if (a[k] && !DATE.test(a[k])) return k + ' doit s’écrire AAAA-MM-JJ';
  return '';
}
/* one ad per place for today, with its picture ready: [{ places, name, img, fond }] ; `where`: 'rue' (for everyone), 'rue-adultes' (after the pub's door), 'pub' */
export async function adsToday(where) {
  list ??= fetch(new URL('./ads/ads.json', import.meta.url)).then(r => (r.ok ? r.json() : [])).catch(() => []);
  const now = day(), seen = new Set(), out = [], all = await list;
  for (const a of Array.isArray(all) ? all : []) { const why = refused(a); if (why) { console.warn('publicité laissée de côté :', a && a.nom, '·', why); continue; }
    if (a.actif === false || (a.debut && now < a.debut) || (a.fin && now > a.fin) || (where.startsWith('rue') && a.adultes !== (where === 'rue-adultes'))) continue; const places = placesOf(a).filter(p => zone(p) === where.split('-')[0] && !seen.has(p)); for (const p of places) seen.add(p); if (places.length) out.push({ ...a, places }); }
  return (await Promise.all(out.map(a => new Promise(res => { const img = new Image(); img.onload = () => res({ places: a.places, name: a.nom || '', img, fond: a.fond || '' }); img.onerror = () => { console.warn('publicité sans image :', a.image); res(null); }; img.src = new URL('./ads/' + a.image, import.meta.url).href; })))).filter(Boolean);
}
/* the whole picture, never cropped nor stretched, on its own background colour */
export function fit(g, img, w, h, fond) { if (fond) { g.fillStyle = fond; g.fillRect(0, 0, w, h); } const k = Math.min(w / img.width, h / img.height), a = img.width * k, b = img.height * k; g.imageSmoothingQuality = 'high'; g.drawImage(img, (w - a) / 2, (h - b) / 2, a, b); }
