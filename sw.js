// Service worker: guarda la app para usarla sin internet.
const VERSION = 'ukulu-v1';
const ASSETS = [
  './',
  "css/app.css",
  "fonts/bagel-fat-one.woff2",
  "fonts/lexend.woff2",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/maskable-512.png",
  "index.html",
  "js/audio.js",
  "js/components.js",
  "js/data/chords.js",
  "js/data/lessons.js",
  "js/data/music.js",
  "js/diagram.js",
  "js/listen.js",
  "js/main.js",
  "js/mic.js",
  "js/progress.js",
  "js/ui.js",
  "js/views/chords.js",
  "js/views/games.js",
  "js/views/learn.js",
  "js/views/practice.js",
  "js/views/tuner.js",
  "manifest.webmanifest",
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// Primero la caché; en segundo plano se actualiza desde la red
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    caches.open(VERSION).then(async cache => {
      const cached = await cache.match(e.request, { ignoreSearch: true });
      const network = fetch(e.request).then(res => {
        if (res.ok) cache.put(e.request, res.clone());
        return res;
      }).catch(() => cached);
      return cached || network;
    })
  );
});
