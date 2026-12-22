const scope = new URL(self.registration.scope);
const prefix = 'akkar-rss:' + scope.pathname + ':';
const cacheName = prefix + '47.1';
const assets = ['./','./index.html','./vendor.js?v=46','./styles.css?v=47.1','./app.js?v=47.1','./manifest.webmanifest',
  ["./folder-wave-icon.png","./icon-192.png","./icon-512.png","./squid-avatar-icon.png","./anglerfish-light-on.png","./anglerfish-dark-off.png","./add-hook-icon.png?v=28","./new-folder-wave-icon.png?v=28","./rope-sliders-icon.png?v=33","./treasure-chest-open-icon.png?v=40","./filter-compass-icon.png?v=28","./search-spyglass-icon.png?v=28","./refresh-fish-icon.png?v=23","./trash-barrel-icon.png?v=29","./anchor-icon.png?v=36","./read-wave-check-icon.png?v=28","./share-bottle-icon.png?v=28","./conch-icon.png?v=27","./sea-urchin-icon.png?v=45"],
  './icon-512-any.png','./icon-192-any.png','./icon-512.png','./icon-192.png','./starfish-spinner.png','./fish-eye-hide-icon.png?v=30','./fish-eye-show-icon.png?v=30','./treasure-chest-icon.png?v=28','./treasure-chest-icon.png','./helm-icon.png'
].flat();
const urls = new Set(assets.map(asset=>new URL(asset,scope).href));
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache = await caches.open(cacheName);
  await cache.addAll([...urls].map(url=>new Request(url,{cache:'reload',integrity:url.endsWith('/app.js?v=47.1')?'sha256-FtPRfPUhugDUje9k/OH1AVrQ6GeZMNtmY4PRLRe1Qg8=':''})));
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys()){
    if((key.startsWith(prefix) && key!==cacheName) || /^akkar-pwa-v\d+$/.test(key)) await caches.delete(key);
  }
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET') return;
  const u=new URL(req.url);
  // Stop old, still-open tabs from forwarding URLs during the upgrade.
  if(['api.allorigins.win','api.codetabs.com','corsproxy.io','api.rss2json.com','feedsearch.dev'].includes(u.hostname)){
    event.respondWith(Response.error());
    return;
  }
  if(u.origin!==scope.origin) return;
  const home=req.mode==='navigate' && [scope.pathname,scope.pathname+'index.html'].includes(u.pathname);
  if(!home && !urls.has(u.href)) return;
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    return (await cache.match(home?scope.href:req)) || fetch(req);
  })());
});
