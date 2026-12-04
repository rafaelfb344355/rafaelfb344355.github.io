/* Service worker: avisos push e abertura do app pelo aviso. Sem cache offline do app (sempre a versão mais nova). */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('push', (event) => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch (e) { data = { title: 'Vôlei em Grupo', body: event.data ? event.data.text() : '' }; }
  const title = data.title || 'Vôlei em Grupo';
  event.waitUntil(self.registration.showNotification(title, {
    body: data.body || '',
    icon: '/icons/icon-192.png',
    badge: '/icons/badge-96.png',
    tag: data.tag || undefined,
    data: { url: data.url || '/' },
  }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = new URL((event.notification.data && event.notification.data.url) || '/', self.location.origin).href;
  event.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of all) {
      if ('focus' in c) { await c.focus(); if ('navigate' in c) return c.navigate(url); return; }
    }
    return self.clients.openWindow(url);
  })());
});

// Comprovante compartilhado pelo app do banco (Android): guarda o arquivo e abre a tela de envio
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'POST' || url.origin !== self.location.origin || url.pathname !== '/share-receipt') return;
  event.respondWith((async () => {
    try {
      const form = await event.request.formData();
      const file = form.getAll('file').find((f) => f && typeof f === 'object');
      if (file) {
        const cache = await caches.open('volei-shared');
        await cache.put('/shared-receipt', new Response(file, {
          headers: { 'Content-Type': file.type || 'application/octet-stream', 'X-File-Name': encodeURIComponent(file.name || 'comprovante') },
        }));
      }
    } catch (e) { /* segue para a tela mesmo assim */ }
    return Response.redirect('/finance/send?shared=1', 303);
  })());
});
