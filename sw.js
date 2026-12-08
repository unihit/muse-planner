const CACHE_NAME = "muse-planner-shell-v13";
const ALLOWED_PUSH_ACTION_ENDPOINT =
  "https://vetwwxmujaiwwwpjurpr.supabase.co/functions/v1/push-dispatcher";

async function pruneOldVersionedAssets(cache, currentUrl) {
  if (!currentUrl.searchParams.has("v")) return;
  const basePath = `${currentUrl.origin}${currentUrl.pathname}`;
  const requests = await cache.keys();
  for (const req of requests) {
    try {
      const reqUrl = new URL(req.url);
      if (`${reqUrl.origin}${reqUrl.pathname}` === basePath && reqUrl.href !== currentUrl.href) {
        await cache.delete(req);
      }
    } catch {
      // ignore invalid cache URL
    }
  }
}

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

  // Network-first so deployed updates apply immediately, with cache fallback when offline or on 5xx
  event.respondWith(
    fetch(event.request)
      .then(async (res) => {
        if (res && res.status >= 500) {
          const cached = await caches.match(cacheKey);
          if (cached) return cached;
          return res;
        }
        const cacheControl = (res.headers.get("cache-control") || "").toLowerCase();
        if (
          res &&
          res.status === 200 &&
          res.type === "basic" &&
          (isNavigation || !cacheControl.includes("no-store"))
        ) {
          const copy = res.clone();
          event.waitUntil(
            caches
              .open(CACHE_NAME)
              .then(async (cache) => {
                await cache.put(cacheKey, copy);
                if (!isNavigation) {
                  await pruneOldVersionedAssets(cache, url);
                }
              })
              .catch(() => {})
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
          const parsed = event.data.json();
          payload = parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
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
    if (resolved.href.startsWith(scope)) {
      targetUrl = resolved.toString();
    }
  } catch {
    targetUrl = scope;
  }

  async function focusOrOpenPlanner(urlToOpen, navData) {
    const clients = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const client of clients) {
      let isStatsPage = false;
      try {
        isStatsPage = new URL(client.url).pathname.endsWith("/stats.html");
      } catch {
        isStatsPage = false;
      }
      if (!isStatsPage && (!scope || client.url.startsWith(scope)) && "focus" in client) {
        await client.focus();
        if (typeof client.postMessage === "function") {
          client.postMessage({
            type: "muse:notification-click",
            url: urlToOpen,
            date: typeof navData.date === "string" ? navData.date : "",
            scheduleId: typeof navData.scheduleId === "string" ? navData.scheduleId : "",
            kind: typeof navData.kind === "string" ? navData.kind : ""
          });
        }
        return client;
      }
    }
    if (self.clients.openWindow) {
      return self.clients.openWindow(urlToOpen);
    }
    return null;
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
    actionEndpoint === ALLOWED_PUSH_ACTION_ENDPOINT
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
          const resolvedDate =
            typeof result.date === "string" && result.date ? result.date : data.date || "";
          const clients = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
          for (const client of clients) {
            if ((!scope || client.url.startsWith(scope)) && typeof client.postMessage === "function") {
              client.postMessage({
                type: "muse:notification-action-done",
                action: clickedAction,
                scheduleId: typeof data.scheduleId === "string" ? data.scheduleId : "",
                date: resolvedDate
              });
            }
          }
          if (clickedAction === "snooze10" && !result.skipped) {
            let ackUrl = targetUrl;
            if (resolvedDate) {
              const focusParam =
                typeof data.scheduleId === "string" && data.scheduleId
                  ? `&focus=${encodeURIComponent(data.scheduleId)}`
                  : "";
              try {
                ackUrl = new URL(
                  `./?date=${encodeURIComponent(resolvedDate)}${focusParam}`,
                  scope
                ).toString();
              } catch {
                ackUrl = targetUrl;
              }
            }
            await self.registration.showNotification("⏰ 10분 뒤로 미뤘습니다", {
              body: typeof data.title === "string" ? data.title : "일정 시작 시각을 10분 늦췄습니다.",
              icon: "./icons/icon-192.png",
              badge: "./icons/icon-192.png",
              tag: `${data.tag || "muse"}-snoozed`,
              silent: true,
              data: {
                url: ackUrl,
                date: resolvedDate,
                scheduleId: typeof data.scheduleId === "string" ? data.scheduleId : "",
                kind: "snooze-ack"
              }
            });
          }
          return;
        } catch {
          // Fall through to opening the planner window if action request fails
        }
        return focusOrOpenPlanner(targetUrl, data);
      })()
    );
    return;
  }

  event.waitUntil(focusOrOpenPlanner(targetUrl, data));
});
