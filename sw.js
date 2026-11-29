const CACHE_NAME = 'itachi-ai-v83-cache';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/main.css',
  './css/theme.css',
  './js/app-core.js',
  './js/knowledge-lab.js',
  './js/mini-gpt.js',
  './js/re-engine.js',
  './js/ui-views.js',
  './js/extensions.js',
  './js/video-editor.js',
  './js/rea-lab.js',
  './js/video-live-preview.js',
  './js/agent-log.js',
  './js/reverse-twin.js',
  './js/vault.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
