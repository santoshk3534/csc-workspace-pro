const CACHE_NAME = 'csc-workspace-pro-v1';
const APP_SHELL = [
  './',
  './index.html',
  './styles.css',
  './api_bridge.js',
  './js_core.js',
  './js_admin.js',
  './js_dm.js',
  './js_credentials.js',
  './manifest.json',
  './image001.png'
];

// Install: pre-cache entire UI shell for instant 0.5s launch
self.addEventListener('install', function (event) {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(APP_SHELL).catch(function () {});
    })
  );
});

// Activate: remove any older caches and take control immediately
self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (k) { return k !== CACHE_NAME; }).map(function (k) { return caches.delete(k); })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

// Fetch: Stale-While-Revalidate for UI & fonts (instant open + silent auto-update), never cache Apps Script API calls
self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;

  var url = new URL(req.url);
  if (url.hostname.indexOf('script.google.com') !== -1 || url.hostname.indexOf('script.googleusercontent.com') !== -1) {
    return;
  }

  var isLocal = url.origin === self.location.origin;
  var isFontOrIcon = url.hostname === 'cdnjs.cloudflare.com' || url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (!isLocal && !isFontOrIcon) return;

  event.respondWith(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.match(req).then(function (cached) {
        var networkFetch = fetch(req, isLocal ? { cache: 'no-cache' } : {}).then(function (netRes) {
          if (netRes && (netRes.status === 200 || netRes.type === 'opaque')) {
            cache.put(req, netRes.clone());
          }
          return netRes;
        }).catch(function () {
          if (req.mode === 'navigate') return cache.match('./index.html');
          return cached;
        });

        return cached || networkFetch;
      });
    })
  );
});
