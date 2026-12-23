/* Ellie’s offline shell. Account traffic goes directly to the sync provider. */
const PREFIX = `ellie:${self.registration.scope}:`;
const CACHE = PREFIX + 'v24';
const ASSETS = [
  './',
  'index.html',
  'styles.css?v=24',
  'app.js?v=24',
  'vaccinations.js?v=24',
  'sync.js?v=24',
  'sync-config.js?v=24',
  'vendor/firebase-browser.min.js?v=24',
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-180.png',
  'icons/icon-maskable-512.png',
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(ASSETS.map(url => new Request(new URL(url, self.registration.scope), { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name !== CACHE && name.startsWith(PREFIX)).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('notificationclick', event => {
  if (event.notification.data?.view !== 'vaccines') return;
  event.notification.close();
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const open = windows.find(client => client.url.startsWith(self.registration.scope));
    if (open) {
      open.postMessage({ view: 'vaccines' });
      await open.focus();
    } else {
      await self.clients.openWindow(new URL('#vaccines', self.registration.scope).href);
    }
  })());
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(request, { cache: 'no-cache' });
      if (response.ok && response.type === 'basic') await cache.put(request, response.clone()).catch(() => {});
      return response;
    } catch {
      const cached = await cache.match(request);
      if (cached) return cached;
      if (request.mode === 'navigate') {
        const home = await cache.match(new URL('./', self.registration.scope));
        if (home) return home;
      }
      return new Response('', { status: 503 });
    }
  })());
});
