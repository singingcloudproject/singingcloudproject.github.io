/* INTERMED service worker — app-shell cache (adapted from Aurora's sw.js).
   Network-first for shell files, cache fallback when offline. */
const version = 'intermed-shell-v1';
const shell = [
  './', './index.html', './css/styles.css',
  './js/core.js', './js/i18n.js', './js/store.js', './js/app.js',
  './manifest.webmanifest', './assets/icon-192.png', './assets/icon-512.png'
];
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(version).then((cache) => cache.addAll(shell)).then(() => self.skipWaiting())
  );
});
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('intermed-shell-') && k !== version).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
const urls = new Set(shell.map((p) => new URL(p, self.registration.scope).href));
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET' || !urls.has(event.request.url)) return;
  event.respondWith(fetch(event.request).catch(() => caches.match(event.request)));
});
