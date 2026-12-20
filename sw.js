/* Service Worker — Carte de France Spots vidéo */
const CACHE = 'spots-video-v1';
const ASSETS = [
  './',
  './index.html',
  './style.css',
  './manifest.json',
  './carteFrance.png',
  './aifaitpapillon.mp4',
  './spots.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-1024.png'
];

// Install : pré-cache
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

// Activate : nettoyage des anciens caches
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// Fetch
self.addEventListener('fetch', e => {
  const { request } = e;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  // spots.json : réseau d'abord, cache en secours
  if (url.pathname.endsWith('spots.json')) {
    e.respondWith(
      fetch(request)
        .then(res => {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(request, copy));
          return res;
        })
        .catch(() => caches.match(request))
    );
    return;
  }

  // Requêtes YouTube (miniatures) : on laisse passer sans cache
  if (url.hostname.includes('ytimg.com')) return;

  // Reste : cache-first, puis réseau
  e.respondWith(
    caches.match(request).then(cached => cached || fetch(request).then(res => {
      if (res.ok && url.origin === location.origin) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(request, copy));
      }
      return res;
    }).catch(() => caches.match('./index.html')))
  );
});