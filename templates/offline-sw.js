/* R37-047: offline field-dashboard service worker (consumer-served).
 *
 * Contour owns the connectivity chrome (c-offline states); the consumer
 * serves this worker at their origin/scope and owns the edit queue. Strategy:
 *   - App shell (same-origin GET, navigations + static assets): cache-first,
 *     then network, cache the result.
 *   - Tile-like GETs (path contains /tiles/ or ends .pbf/.png/.jpg/.webp):
 *     stale-while-revalidate so maps keep rendering offline.
 *   - Everything else: network-first, no caching (API/auth must stay fresh).
 * Bump CACHE_VERSION on shell changes; activate deletes old caches.
 */
const CACHE_VERSION = "contour-field-v1";
const TILE_RE = /\/(tiles?)\/|\.(pbf|png|jpe?g|webp)(\?|$)/i;

self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (TILE_RE.test(url.pathname)) {
    event.respondWith(
      caches.open(CACHE_VERSION).then(async (cache) => {
        const cached = await cache.match(request);
        const network = fetch(request).then((res) => {
          if (res.ok) cache.put(request, res.clone());
          return res;
        }).catch(() => cached);
        return cached || network;
      })
    );
    return;
  }

  event.respondWith(
    caches.open(CACHE_VERSION).then(async (cache) => {
      const cached = await cache.match(request);
      if (cached) return cached;
      const res = await fetch(request);
      if (res.ok) cache.put(request, res.clone());
      return res;
    })
  );
});
