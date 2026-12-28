'use strict';
/* 咒术回战 GitHub Pages: cache-first static shell, background refresh for HTML. */
const VERSION = '6dd05c7993f8';
const CACHE = 'xxjz-web-' + VERSION;
const PRECACHE = ["index.html","js/step-08.js?v=da3f6a25f6","js/step-09.js?v=fbcee31f54","js/step-10.js?v=1685a83564","js/step-11.js?v=8c94dbc7fa","js/step-12.js?v=8261c289ef","js/step-13.js?v=7758d5df98","js/step-14.js?v=c9496817d1","js/step-15.js?v=8a2a7f04e3","js/step-16.js?v=f4614d3647","js/step-17.js?v=622b0685ce","js/step-18.js?v=8c62f3fd42","js/step-19.js?v=41a70c2db2","js/step-20.js?v=e90694d462","js/step-21.js?v=3237ad2188","js/step-22.js?v=771e52c0e6","js/step-23.js?v=b21ef32912","js/step-24.js?v=d4b00df0bb","js/step-25.js?v=4fd55c471b","js/step-26.js?v=65c2e8814d","js/step-27.js?v=e969e3bb5f","js/step-28.js?v=261c9a959d","js/step-29.js?v=9e896316ad","js/step-30.js?v=b10a43562a","js/step-31.js?v=52bf759592","js/step-32.js?v=9233433688","js/step-33.js?v=a9c1622c83","js/step-34.js?v=2910c8b557","js/step-35.js?v=3d82c588f6","js/step-36.js?v=7ad26a40ce","js/step-37.js?v=c84e5443d3","js/step-38.js?v=e742b928dd","js/step-39.js?v=4bc9109f59","js/step-40.js?v=48ff672676","js/step-41.js?v=f71a4fe217","js/step-42.js?v=898f0d1b32","js/step-43.js?v=7c2f48807a","js/step-44.js?v=d1966c2e33","js/step-45.js?v=431e647aa7","js/step-46.js?v=177d9d61a8","js/step-47.js?v=1bb21f1644"];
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
