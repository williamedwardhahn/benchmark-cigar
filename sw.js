// Offline support. Network-first, so a new deploy shows up on the next load;
// the cache is only used when the network is unavailable.
// Fonts and icons never change, so they are served cache-first.
//
// PRECACHE must list every file the app needs. `node scripts/check.mjs`
// fails if this list and the files on disk disagree.

const CACHE = 'benchmark-v2';
const STATIC = /\/assets\/(fonts|icons)\//;
const PRECACHE = [
  './',
  './assets/fonts/cormorant-400-italic.woff2',
  './assets/fonts/cormorant-500-italic.woff2',
  './assets/fonts/cormorant-500.woff2',
  './assets/fonts/inter-var.woff2',
  './assets/icons/icon-180.png',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/icon.svg',
  './css/app.css',
  './index.html',
  './js/app.js',
  './js/components/cigar.js',
  './js/data/cuba.js',
  './js/data/guide.js',
  './js/data/index.js',
  './js/data/new-world.js',
  './js/store.js',
  './js/ui.js',
  './js/views/cigar.js',
  './js/views/discover.js',
  './js/views/guide.js',
  './js/views/house.js',
  './js/views/houses.js',
  './js/views/journal.js',
  './js/views/mine.js',
  './js/views/search.js',
  './manifest.webmanifest'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(c => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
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
    fetch(req).then(put).catch(() => caches.match(req, { ignoreSearch: true }).then(hit => hit || caches.match('./index.html')))
  );
});
