self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  if (event.request.method === 'POST' && url.pathname.endsWith('/share-receiver')) {
    event.respondWith((async () => {
      try {
        const formData = await event.request.formData();
        const file = formData.get('file');

        if (file) {
          const cache = await caches.open('share-target-cache');
          const headers = new Headers({
            'Content-Type': file.type || 'application/octet-stream',
            'X-Filename': encodeURIComponent(file.name || 'project.sb3')
          });
          await cache.put('/shared-file', new Response(file, { headers }));
        }
      } catch (err) {
        console.error('Share receive error:', err);
      }

      // 受け取り完了後、メイン画面へ303リダイレクト
      return Response.redirect('./index.html?shared=1', 303);
    })());
  }
});
