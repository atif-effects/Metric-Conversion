const CACHE_NAME = 'metric-conversion-v2';

const CORE_ASSETS = [
  './',
  './index.html',
  './about.html',
  './area.html',
  './calculations.html',
  './length.html',
  './volume.html',
  './temperature.html',
  './mass.html',
  './currency.html',
  './history.html',
  './articles.html',
  './faq.html',
  './contact.html',
  './css/style.css',
  './css/mediaquery.css',
  './css/theme.css',
  './javascript/script.js',
  './manifest.json',
  './images/logo.svg',
  './icon/favicon.png',
  './icon/apple-touch-icon.png',
  './icon/icon-512.png',
  './icon/icon-maskable.png'
];

// Install: Cache files individually so a single missing asset never breaks installation
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(
        CORE_ASSETS.map((url) =>
          cache.add(url).catch((err) => console.warn('[SW] Skipped:', url, err))
        )
      )
    )
  );
  self.skipWaiting();
});

// Activate: Clean up old cache versions
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    )
  );
  self.clients.claim();
});

// Fetch: Network-first with cache update & offline fallback
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200 && response.type === 'basic') {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      })
      .catch(async () => {
        const cached = await caches.match(event.request, { ignoreSearch: true });
        if (cached) return cached;

        if (event.request.mode === 'navigate') {
          return caches.match('./index.html');
        }
      })
  );
});