// Offline cache + push handler for the Rise & Shine app.
const CACHE = 'rs-v3';
const FILES = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './logo-light.png', './catalog.csv'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // Network first so catalog updates show right away; cached copy when offline.
  e.respondWith(fetch(e.request).then(r => { if (r.ok && (new URL(e.request.url).origin === location.origin || new URL(e.request.url).hostname.endsWith('docs.google.com'))) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
// Server-sent push (needs a push service + backend to send). Payload: {"title":"...","body":"...","url":"#item-..."}
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json(); } catch (_) { d = { title: 'Rise & Shine', body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Rise & Shine', { body: d.body, icon: 'icon-192.png', data: { url: d.url || './' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.openWindow(e.notification.data.url || './'));
});
