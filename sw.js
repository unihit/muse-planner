const CACHE_NAME = "muse-planner-shell-v11";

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

self.addEventListener("push", (event) => {
  event.waitUntil(
    (async () => {
      let payload = {};
      if (event.data) {
        try {
          payload = event.data.json();
        } catch {
          try {
            const text = event.data.text();
            payload = text ? { body: text } : {};
          } catch {
            payload = {};
          }
        }
      }

      const title =
        typeof payload.title === "string" && payload.title.trim()
          ? payload.title.trim()
          : "🔔 Muse Planner";
      const options = {
        body:
          typeof payload.body === "string"
            ? payload.body
            : "예정된 일정 알림이 도착했습니다.",
        icon: "./icons/icon-192.png",
        badge: "./icons/icon-192.png",
        tag:
          typeof payload.tag === "string" && payload.tag
            ? payload.tag
            : `muse-push-${Date.now()}`,
        renotify: true,
        data: {
          url: typeof payload.url === "string" && payload.url ? payload.url : "./",
          date: typeof payload.date === "string" ? payload.date : "",
          scheduleId: typeof payload.scheduleId === "string" ? payload.scheduleId : "",
          kind: typeof payload.kind === "string" ? payload.kind : "schedule"
        }
      };

      await self.registration.showNotification(title, options);
    })()
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const data = event.notification?.data || {};
  const scope = self.registration?.scope || `${self.location.origin}/`;
  let targetUrl = scope;
  try {
    const resolved = new URL(typeof data.url === "string" && data.url ? data.url : "./", scope);
    if (resolved.origin === self.location.origin) {
      targetUrl = resolved.toString();
    }
  } catch {
    targetUrl = scope;
  }

  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(async (clients) => {
      for (const client of clients) {
        if ((!scope || client.url.startsWith(scope)) && "focus" in client) {
          await client.focus();
          if (typeof client.postMessage === "function") {
            client.postMessage({
              type: "muse:notification-click",
              url: targetUrl,
              date: typeof data.date === "string" ? data.date : "",
              scheduleId: typeof data.scheduleId === "string" ? data.scheduleId : "",
              kind: typeof data.kind === "string" ? data.kind : ""
            });
          }
          return client;
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});
