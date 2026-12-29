'use strict';
/* 咒术回战 GitHub Pages: cache-first static shell, background refresh for HTML. */
const VERSION = 'd5a3c0b7addf';
const CACHE = 'xxjz-web-' + VERSION;
const PRECACHE = ["index.html","js/step-08.js?v=b8f0b7cf9c","js/step-09.js?v=fbcee31f54","js/step-10.js?v=a5ccac6f62","js/step-11.js?v=62b43a0e01","js/step-12.js?v=b34ae83416","js/step-13.js?v=8695e85479","js/step-14.js?v=7039266586","js/step-15.js?v=c8c223dac9","js/step-16.js?v=f4614d3647","js/step-17.js?v=6cced85f86","js/step-18.js?v=938a9ef1c0","js/step-19.js?v=29f32d8e07","js/step-20.js?v=7d9be07c2c","js/step-21.js?v=0e8ebce93a","js/step-22.js?v=bab7b29558","js/step-23.js?v=d76e8f9b45","js/step-24.js?v=905bb5e8c7","js/step-25.js?v=9cdbadfa38","js/step-26.js?v=64abafed9a","js/step-27.js?v=d2dedff465","js/step-28.js?v=55c6e95793","js/step-29.js?v=bcb21ddebc","js/step-30.js?v=4b0c9e72c1","js/step-31.js?v=bdba1438b1","js/step-32.js?v=0cb889119b","js/step-33.js?v=04fc5679ab","js/step-34.js?v=7dce0ddd81","js/step-35.js?v=3d82c588f6","js/step-36.js?v=7ad26a40ce","js/step-37.js?v=77f202009c","js/step-38.js?v=a2ca33fd2d","js/step-39.js?v=033068be82","js/step-40.js?v=1f938e9141","js/step-41.js?v=850113e141","js/step-42.js?v=bfcdf6184c","js/step-43.js?v=23b44a661a","js/step-44.js?v=69fe86a1d4","js/step-45.js?v=da39a3ee5e","js/step-46.js?v=6b2a9d057d","js/step-47.js?v=177d9d61a8","js/step-48.js?v=1ca5823384"];
const SCOPE = self.registration.scope;
const INDEX = new URL('index.html', SCOPE).href;
function abs(p) { return new URL(p, SCOPE).href; }

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    /* Core: HTML + all game JS. By now they are in the HTTP cache on a first install. */
    await Promise.all(PRECACHE.map(async p => {
      try { await cache.add(abs(p)); } catch (e) {}
    }));
    self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.indexOf('xxjz-web-') === 0 && k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  const data = event.data || {};
  if (data.type === 'CACHE_URLS' && Array.isArray(data.urls)) {
    event.waitUntil((async () => {
      const cache = await caches.open(CACHE);
      for (const raw of data.urls.slice(0, 240)) {
        try {
          const u = new URL(raw, SCOPE);
          if (u.origin !== location.origin) continue;
          if (await cache.match(u.href, {ignoreSearch: true})) continue;
          const res = await fetch(u.href, {credentials: 'same-origin'});
          if (res && res.status === 200 && res.type === 'basic') await cache.put(u.href, res.clone());
        } catch (e) {}
      }
    })());
  } else if (data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  /* Range requests (audio) are also served from the cached full 200 response when present; a cache miss still goes to network. */

  if (req.mode === 'navigate') {
    /* Start everything synchronously so event.waitUntil is registered during dispatch. */
    const cacheReady = caches.open(CACHE);
    const cachedReady = cacheReady.then(cache => cache.match(INDEX));
    const networkReady = fetch(req).then(res => {
      if (res && res.status === 200) {
        cacheReady.then(cache => cache.put(INDEX, res.clone())).catch(() => {});
      }
      return res;
    }).catch(() => null);
    event.waitUntil(networkReady.then(() => null));
    event.respondWith((async () => {
      const cached = await cachedReady;
      if (cached) return cached; /* Instantly show cached HTML; networkReady refreshes it in the background. */
      const fresh = await networkReady;
      if (fresh) return fresh;
      return new Response('Offline — please reconnect once to install the game cache.', {
        status: 503, headers: {'Content-Type': 'text/plain; charset=utf-8'}
      });
    })());
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(req, {ignoreSearch: true});
    if (cached) return cached;
    try {
      const res = await fetch(req);
      if (res && res.status === 200 && res.type === 'basic') {
        cache.put(req, res.clone()).catch(() => {});
      }
      return res;
    } catch (e) {
      return new Response('', {status: 504, statusText: 'Offline'});
    }
  })());
});
