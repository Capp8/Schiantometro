const CACHE_NAME = 'schiantometro-v1';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './favicon.svg'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      // We log but don't fail installation if caching files fail (offline assets will build dynamically)
      return cache.addAll(ASSETS).catch(err => console.log('Caching error during install:', err));
    })
  );
});

self.addEventListener('fetch', (e) => {
  e.respondWith(
    caches.match(e.request).then((response) => {
      return response || fetch(e.request);
    })
  );
});
