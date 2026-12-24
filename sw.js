/* yuuuuv — Service Worker (offline-first PWA cache) */
const CACHE = 'yuuuuv-v6';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon.svg',
  './icon-maskable.svg',
  './icon-192.png',
  './icon-512.png',
  './css/styles.css',
  './js/util.js',
  './js/icons.js',
  './js/art.js',
  './js/qr.js',
  './js/filters.js',
  './js/music.js',
  './js/store.js',
  './js/sparks-store.js',
  './js/demo-sync.js',
  './js/ui.js',
  './js/app.js',
  './js/views/home.js',
  './js/views/explore.js',
  './js/views/reels.js',
  './js/views/inbox.js',
  './js/views/profile.js',
  './js/views/create.js',
  './js/views/notifications.js',
  './js/views/settings.js',
  './js/views/handler.js',
  './js/views/demo.js',
  './js/views/sparks.js',
  './js/views/auth.js',
  './assets/media/mumbai_sunset.jpg',
  './assets/media/jaipur_palace.jpg',
  './assets/media/kerala_backwaters.jpg',
  './assets/media/hyderabadi_biryani.jpg',
  './assets/media/comedy_stage.jpg'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  e.respondWith(
    caches.match(e.request).then((hit) => {
      const net = fetch(e.request).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
        return res;
      }).catch(() => hit);
      return hit || net;
    })
  );
});
