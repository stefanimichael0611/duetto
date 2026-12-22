// TammTamm Service Worker: holt immer die neueste Version, ohne Internet die gespeicherte.
const CACHE = 'tammtamm-v1-7-3';
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(['./', './index.html', './manifest.json', './icon-180.png', './icon-192.png', './icon-512.png']);
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith('duetto-') && k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const req = event.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  event.respondWith((async () => {
    try {
      const res = await fetch(req);
      if (res && res.ok) { const c = await caches.open(CACHE); await c.put(req, res.clone()); }
      return res;
    } catch (e) {
      const cached = await caches.match(req) || await caches.match('./index.html');
      if (cached) return cached;
      return new Response('TammTamm ist gerade offline. Bitte Internetverbindung prüfen.', {status: 503, headers: {'Content-Type': 'text/plain; charset=utf-8'}});
    }
  })());
});
