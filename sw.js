/* Keeps nothing. For the lab's own pages and code it asks the server, every time, whether the file has changed
   ('no-cache': an unchanged file costs a short "same as before", not a download). So a home-screen icon opens the newest. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || r.headers.has('range') || r.cache === 'no-store') return;
  if (r.mode !== 'navigate' && !/\.(js|mjs|css|html|json)$/.test(u.pathname)) return;
  e.respondWith(fetch(r.url, { cache: 'no-cache', credentials: 'same-origin' }).catch(() => fetch(r)));
});
