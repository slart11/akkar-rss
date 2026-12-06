const CACHE_NAME = 'akkar-pwa-v9';
const PRECACHE_ASSETS = ['./app.js', './icon-512-any.png', './icon-192-any.png', './icon-512.png', './icon-192.png', './starfish-spinner.png', './helm-icon.png', './waves-menu-icon.png', './conch-icon.png', './shell-pearl-icon.png', './anchor-icon.png', './compass-icon.png', './lighthouse-icon.png', './sun-waves-icon.png', './moon-waves-icon.png', './empty-ocean-squid.png', './manifest.webmanifest'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Network-first so GitHub Pages updates appear immediately when online
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
