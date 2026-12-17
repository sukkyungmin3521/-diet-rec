// 인터넷이 되면 최신 파일을, 안 되면 저장해 둔 파일을 보여 준다. 식단 기록은 여기서 다루지 않는다.
const CACHE = "diet-rec-files-v1";
const FILES = ["./", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(e.request);
      if (res.ok) await cache.put(e.request, res.clone());
      return res;
    } catch {
      return await cache.match(e.request, { ignoreSearch: true })
        || (e.request.mode === "navigate" && await cache.match("./")) || Response.error();
    }
  })());
});
