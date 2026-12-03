// Offline support. Network-first, so a new deploy shows up on the next load;
// the cache is only used when the network is unavailable.
// Fonts and icons never change, so they are served cache-first.

const CACHE = 'benchmark-v1';
const STATIC = /\/assets\/(fonts|icons)\//;

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE).then(c => c.addAll(['./', './index.html', './css/app.css', './js/app.js', './manifest.webmanifest'])).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;

  const put = res => {
    if (res.ok) caches.open(CACHE).then(c => c.put(req, res.clone()));
    return res;
  };

  if (STATIC.test(req.url)) {
    event.respondWith(caches.match(req).then(hit => hit || fetch(req).then(put)));
    return;
  }
  event.respondWith(
    fetch(req).then(put).catch(() => caches.match(req).then(hit => hit || caches.match('./index.html')))
  );
});
