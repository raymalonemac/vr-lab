/* ---------------------------------------------------------------------------
   PAID OR BORROWED SPACE. Real brands, with their written approval, come from
   one list, ads/ads.json; the picture files lie beside it. See ads/README.md.

   An ad shows from its first day to its last, both included, by the visitor's
   own calendar, and never before its picture has arrived: until then, and
   after, what the place shows of its own is there.

   Children play in the street. What is for grown-ups ("adultes": true: beer,
   energy drinks) is only ever shown in the pub, whose door has a password; on a
   street place it is refused here, whatever the list says.
   --------------------------------------------------------------------------- */
const STREET = /^(panneau-[1-6]|affiche-[1-5])$/, PUB = /^(biere-[1-3]|pub-[1-2])$/;
let list = null;
const day = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); };
const DATE = /^\d{4}-\d\d-\d\d$/;
export function refused(a) {
  if (!a || typeof a !== 'object') return 'pas une publicité';
  const pub = PUB.test(a.place); if (!pub && !STREET.test(a.place)) return 'place inconnue : ' + a.place;
  if (!/^[\w.-]+\.(png|jpe?g|webp)$/i.test(a.image || '')) return 'nom d’image à corriger : ' + a.image;
  if (typeof a.adultes !== 'boolean') return 'il manque "adultes": true ou false';
  if (a.adultes && !pub) return 'réservé aux adultes : seulement dans le pub';
  for (const k of ['debut', 'fin']) if (a[k] && !DATE.test(a[k])) return k + ' doit s’écrire AAAA-MM-JJ';
  return '';
}
/* one ad per place for today, with its picture ready: [{ place, name, img, fond }] ; `where` is 'rue' or 'pub' */
export async function adsToday(where) {
  list ??= fetch(new URL('./ads/ads.json', import.meta.url)).then(r => (r.ok ? r.json() : [])).catch(() => []);
  const now = day(), seen = new Set(), out = [], all = await list;
  for (const a of Array.isArray(all) ? all : []) { const why = refused(a); if (why) { console.warn('publicité laissée de côté :', a && a.nom, '·', why); continue; }
    if (PUB.test(a.place) !== (where === 'pub') || (a.debut && now < a.debut) || (a.fin && now > a.fin) || seen.has(a.place)) continue; seen.add(a.place); out.push(a); }
  return (await Promise.all(out.map(a => new Promise(res => { const img = new Image(); img.onload = () => res({ place: a.place, name: a.nom || '', img, fond: a.fond || '' }); img.onerror = () => { console.warn('publicité sans image :', a.image); res(null); }; img.src = new URL('./ads/' + a.image, import.meta.url).href; })))).filter(Boolean);
}
/* the whole picture, never cropped nor stretched, on its own background colour */
export function fit(g, img, w, h, fond) { if (fond) { g.fillStyle = fond; g.fillRect(0, 0, w, h); } const k = Math.min(w / img.width, h / img.height), a = img.width * k, b = img.height * k; g.imageSmoothingQuality = 'high'; g.drawImage(img, (w - a) / 2, (h - b) / 2, a, b); }
