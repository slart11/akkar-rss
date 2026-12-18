const CACHE_NAME = 'akkar-pwa-v44';
const PRECACHE_ASSETS = ['./app.js?v=44', './icon-512-any.png', './icon-192-any.png', './icon-512.png', './icon-192.png', './starfish-spinner.png', './conch-icon.png?v=27', './treasure-chest-icon.png', './treasure-chest-open-icon.png?v=40', './squid-avatar-icon.png', './folder-wave-icon.png', './anglerfish-light-on.png', './anglerfish-dark-off.png', './refresh-fish-icon.png?v=23', './share-bottle-icon.png?v=28', './search-spyglass-icon.png?v=28', './add-hook-icon.png?v=28', './filter-compass-icon.png?v=28', './read-wave-check-icon.png?v=28', './new-folder-wave-icon.png?v=28', './trash-barrel-icon.png?v=29', './fish-eye-show-icon.png?v=30', './fish-eye-hide-icon.png?v=30', './rope-sliders-icon.png?v=33', './anchor-icon.png?v=36', './sea-urchin-icon.png?v=44', './manifest.webmanifest'];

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
