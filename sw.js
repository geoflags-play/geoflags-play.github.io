const CACHE_PREFIX = 'geoflags-local:' + self.registration.scope + ':';
const CACHE_NAME = CACHE_PREFIX + 'v8';
const APP_SHELL = ["./", "./index.html", "./manifest.json", "./geoflags.css", "./geoflags-v2.js", "./cloud.js", "./firebase-project.js", "./icon.svg", "./icon-192.svg", "./icon-512.svg"];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) =>
    key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME).map((key) => caches.delete(key))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin || !url.href.startsWith(self.registration.scope)) return;
  if (req.mode === 'navigate') {
    event.respondWith(fetch(req).catch(() => caches.open(CACHE_NAME).then((cache) => cache.match('./index.html'))));
  } else if (APP_SHELL.some((path) => new URL(path, self.registration.scope).href === url.href)) {
    event.respondWith(caches.open(CACHE_NAME).then((cache) => cache.match(req)).then((cached) => cached || fetch(req)));
  }
});
