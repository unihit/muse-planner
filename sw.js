const CACHE_NAME = "muse-planner-shell-v10";

self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  if (event.request.cache === "no-store") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  if (url.searchParams.has("deploy-check")) return;

  const isNavigation = event.request.mode === "navigate";
  const cacheKey = isNavigation ? `${url.origin}${url.pathname}` : event.request;

  // Network-first so deployed updates apply immediately, with cache fallback when offline
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        const cacheControl = (res.headers.get("cache-control") || "").toLowerCase();
        if (
          res &&
          res.status === 200 &&
          res.type === "basic" &&
          (isNavigation || !cacheControl.includes("no-store"))
        ) {
          const copy = res.clone();
          event.waitUntil(
            caches.open(CACHE_NAME).then((cache) => cache.put(cacheKey, copy)).catch(() => {})
          );
        }
        return res;
      })
      .catch(async () => {
        const cached = await caches.match(cacheKey);
        if (cached) return cached;
        if (isNavigation) {
          const fallback = (await caches.match("./index.html")) || (await caches.match("./"));
          if (fallback) return fallback;
        }
        return new Response("Offline", {
          status: 503,
          statusText: "Service Unavailable",
          headers: { "Content-Type": "text/plain; charset=utf-8" }
        });
      })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
      const scope = self.registration?.scope || "";
      for (const client of clients) {
        if ((!scope || client.url.startsWith(scope)) && "focus" in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow("./");
      }
    })
  );
});
