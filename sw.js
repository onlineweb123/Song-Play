const CACHE_NAME = 'echosync-v2';
const ASSETS = [
  'index.html',
  'manifest.json',
  'sw.js',
  'icon-128x128.png',
  'icon-144x144.png',
  'icon-192x192.png',
  'icon-256x256.png',
  'icon-512x512.png'
];

// Service Worker இன்ஸ்டால் ஆகும்போது அனைத்து ஃபைல்களையும் சேமிக்கிறது
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS);
    }).then(() => self.skipWaiting())
  );
});

// பழைய கேச் பதிப்புகளை நீக்குகிறது
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// ஆஃப்லைனில் இருந்தாலும் ஆப்பை சீராக இயக்குகிறது
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      return cachedResponse || fetch(event.request).then((fetchResponse) => {
        return caches.open(CACHE_NAME).then((cache) => {
          if (event.request.url.startsWith(self.location.origin)) {
            cache.put(event.request, fetchResponse.clone());
          }
          return fetchResponse;
        });
      });
    })
  );
});
