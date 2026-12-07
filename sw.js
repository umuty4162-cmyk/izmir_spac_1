const CACHE_NAME = 'izmir-spak-v1';
const ASSETS = ['./', './index.html', './manifest.json', './icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method === 'POST' && url.pathname.endsWith('/share-target')) {
    e.respondWith((async () => {
      try {
        const formData = await e.request.formData();
        const file = formData.get('kmz_file');
        if (file) {
          const cache = await caches.open('spak-shared-files');
          const headers = new Headers({
            'Content-Type': file.type || 'application/vnd.google-earth.kmz',
            'X-File-Name': encodeURIComponent(file.name || 'paylasilan.kmz')
          });
          await cache.put('/shared-kmz-file', new Response(file, { headers }));
        }
      } catch (err) {}
      return Response.redirect('./index.html?shared_kmz=1', 303);
    })());
    return;
  }

  e.respondWith(
    fetch(e.request).catch(() => caches.match(e.request))
  );
});