// Obsługuj tylko kartkę w jej własnym katalogu GitHub Pages.
const base = self.registration.scope;
const page = new URL('index.html', base).href;
const cacheName = 'kartka-dla-nikoli-' + base + '-v1';

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.add(new Request(page, {cache: 'reload'}));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.mode !== 'navigate') return;
  const url = new URL(request.url);
  url.search = '';
  url.hash = '';
  if (url.href !== base && url.href !== page) return;

  // Pobierz aktualny wierszyk, a bez połączenia pokaż poprzednio zapisaną kartkę.
  const online = fetch(request);
  event.waitUntil(online.then(async response => {
    if (response.ok && !response.redirected && response.headers.get('content-type')?.includes('text/html')) {
      const copy = response.clone();
      const cache = await caches.open(cacheName);
      await cache.put(page, copy);
    }
  }).catch(() => {}));
  event.respondWith(online.catch(async () => {
    const cache = await caches.open(cacheName);
    return (await cache.match(page)) || Response.error();
  }));
});
