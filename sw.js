/* Akhar Awaaz service worker — offline app shell + cached sounds.
   Bump CACHE when you change app files so browsers fetch fresh copies. */
const CACHE = 'akhar-awaaz-v3';
const SHELL = [
  'index.html', 'manifest.json', 'icon.svg'
];

self.addEventListener('install', e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate', e=>{
  e.waitUntil(caches.keys().then(keys=>Promise.all(
    keys.filter(k=>k!==CACHE).map(k=>caches.delete(k))
  )).then(()=>self.clients.claim()));
});
// Network-first for same-origin GETs so edits show immediately when online;
// falls back to the cache when offline (keeps the app + sounds working).
self.addEventListener('fetch', e=>{
  const req = e.request;
  if(req.method!=='GET' || new URL(req.url).origin!==location.origin) return;
  e.respondWith(
    fetch(req).then(res=>{
      const copy = res.clone();
      caches.open(CACHE).then(c=>c.put(req, copy)).catch(()=>{});
      return res;
    }).catch(()=>caches.match(req))
  );
});
