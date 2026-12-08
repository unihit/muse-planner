const CACHE_NAME = "muse-planner-shell-v12";
const ALLOWED_PUSH_ACTION_ENDPOINT =
  "https://vetwwxmujaiwwwpjurpr.supabase.co/functions/v1/push-dispatcher";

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
      const tag =
        typeof payload.tag === "string" && payload.tag
          ? payload.tag
          : `muse-push-${Date.now()}`;
      const sanitizedActions = Array.isArray(payload.actions)
        ? payload.actions
            .filter(
              (a) =>
                a &&
                typeof a.action === "string" &&
                typeof a.title === "string" &&
                a.action.trim() &&
                a.title.trim()
            )
            .slice(0, 2)
            .map((a) => ({ action: a.action.trim(), title: a.title.trim() }))
        : [];
      const actionTokens =
        payload.actionTokens && typeof payload.actionTokens === "object"
          ? payload.actionTokens
          : null;
      const actionEndpoint =
        typeof payload.actionEndpoint === "string" ? payload.actionEndpoint : "";

      const options = {
        body:
          typeof payload.body === "string"
            ? payload.body
            : "예정된 일정 알림이 도착했습니다.",
        icon: "./icons/icon-192.png",
        badge: "./icons/icon-192.png",
        tag,
        renotify: true,
        ...(sanitizedActions.length ? { actions: sanitizedActions } : {}),
        data: {
          url: typeof payload.url === "string" && payload.url ? payload.url : "./",
          date: typeof payload.date === "string" ? payload.date : "",
          scheduleId: typeof payload.scheduleId === "string" ? payload.scheduleId : "",
          kind: typeof payload.kind === "string" ? payload.kind : "schedule",
          title,
          tag,
          actionEndpoint,
          actionTokens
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

  const clickedAction = typeof event.action === "string" ? event.action.trim() : "";
  const actionToken =
    clickedAction && data.actionTokens && typeof data.actionTokens[clickedAction] === "string"
      ? data.actionTokens[clickedAction]
      : "";
  const actionEndpoint =
    typeof data.actionEndpoint === "string" ? data.actionEndpoint : "";

  if (
    (clickedAction === "complete" || clickedAction === "snooze10") &&
    actionToken &&
    actionEndpoint.startsWith(ALLOWED_PUSH_ACTION_ENDPOINT)
  ) {
    event.waitUntil(
      (async () => {
        try {
          const res = await fetch(actionEndpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "notification-action", token: actionToken })
          });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const result = await res.json().catch(() => ({}));
          const clients = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
          for (const client of clients) {
            if ((!scope || client.url.startsWith(scope)) && typeof client.postMessage === "function") {
              client.postMessage({
                type: "muse:notification-action-done",
                action: clickedAction,
                scheduleId: typeof data.scheduleId === "string" ? data.scheduleId : "",
                date: typeof result.date === "string" ? result.date : data.date || ""
              });
            }
          }
          if (clickedAction === "snooze10" && !result.skipped) {
            await self.registration.showNotification("⏰ 10분 뒤로 미뤘습니다", {
              body: typeof data.title === "string" ? data.title : "일정 시작 시각을 10분 늦췄습니다.",
              icon: "./icons/icon-192.png",
              badge: "./icons/icon-192.png",
              tag: `${data.tag || "muse"}-snoozed`,
              silent: true,
              data: {
                url: targetUrl,
                date: typeof result.date === "string" ? result.date : data.date || "",
                scheduleId: typeof data.scheduleId === "string" ? data.scheduleId : "",
                kind: "snooze-ack"
              }
            });
          }
          return;
        } catch {
          // Fall through to opening the planner window if action request fails
        }
        const clients = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
        for (const client of clients) {
          if ((!scope || client.url.startsWith(scope)) && "focus" in client) {
            return client.focus();
          }
        }
        if (self.clients.openWindow) {
          return self.clients.openWindow(targetUrl);
        }
      })()
    );
    return;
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
