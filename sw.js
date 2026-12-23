/* Keeps nothing of its own. For the lab's own pages it asks the server, every time, whether the file has changed ('no-cache': an unchanged file costs
   a short "same as before", not a download). So a home-screen icon opens the newest.
   Code comes with its fingerprint in the address (?h=…, written by tools/stamp.js): the copy the phone holds is good for ever, and is used without asking.
   Whatever arrives is measured; if it is not the file the page was published with (the host hands out old copies for a while after a push), it is asked
   for again, past every cache. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
const mark = async b => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].slice(0, 5).map(v => v.toString(16).padStart(2, '0')).join('');
const sure = async (url, h) => { let last = null; for (let i = 0; i < 4; i++) { if (i) await new Promise(ok => setTimeout(ok, i * 700)); try { const r = await fetch(i ? url + '&again=' + Date.now() : url, { cache: i ? 'no-store' : 'force-cache', credentials: 'same-origin' }); if (!r.ok) { last = last || r; continue; } const b = await r.arrayBuffer(); last = new Response(b, { status: 200, headers: { 'content-type': r.headers.get('content-type') || 'text/javascript' } }); if (await mark(b) === h) return last; } catch (e) { if (i === 3 && !last) throw e; } } return last; };
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || r.headers.has('range') || r.cache === 'no-store') return;
  if (r.mode !== 'navigate' && !/\.(js|mjs|css|html|json)$/.test(u.pathname)) return;
  const h = u.searchParams.get('h'); if (h && /\.m?js$/.test(u.pathname)) return e.respondWith(sure(r.url, h).catch(() => fetch(r)));
  e.respondWith(fetch(r.url, { cache: 'no-cache', credentials: 'same-origin' }).catch(() => fetch(r)));
});
