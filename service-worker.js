// Service worker for offline PWA support
const CACHE_NAME = 'english-teacher-v2';
const CORE_ASSETS = [
  './index.html',
  './css/style.css',
  './js/app.js',
  './js/home.js',
  './js/vocabulary.js',
  './js/grammar.js',
  './js/conversation.js',
  './data/vocabulary.data.js',
  './data/grammar.data.js',
  './data/conversation.data.js',
  './pages/vocabulary.html',
  './pages/grammar.html',
  './pages/conversation.html',
  './manifest.json',
  './icons/icon.svg',
  './icons/icon-192.svg',
  './icons/icon-512.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const fetchPromise = fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => cached);
      return cached || fetchPromise;
    })
  );
});
