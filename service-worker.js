const CACHE_VERSION = "20260822-23";
const CACHE_NAME = `study-scheduler-cache-${CACHE_VERSION}`;
const APP_SHELL = [
  "./index.html",
  "./style.css?v=20260822-23",
  "./data-store.js?v=20260822-23",
  "./app.js?v=20260822-23",
  "./manifest.json?v=20260822-23",
  "./icons/icon-192.png?v=20260822-23",
  "./icons/icon-512.png?v=20260822-23"
];
const APP_SHELL_URLS = new Set(APP_SHELL.map((url) => new URL(url, self.location.href).href));

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => Promise.all(
        cacheNames
          .filter((cacheName) => cacheName.startsWith("study-scheduler-cache-"))
          .filter((cacheName) => cacheName !== CACHE_NAME)
          .map((cacheName) => caches.delete(cacheName))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") {
    self.skipWaiting();
    return;
  }

  if (event.data?.type === "GET_VERSION") {
    event.ports[0]?.postMessage({ version: CACHE_VERSION });
  }
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") {
    return;
  }

  const requestUrl = new URL(event.request.url);

  if (requestUrl.origin !== self.location.origin) {
    return;
  }

  if (event.request.mode === "navigate") {
    event.respondWith(openAppShell(event.request));
    return;
  }

  if (APP_SHELL_URLS.has(requestUrl.href)) {
    event.respondWith(cacheFirst(event.request));
    return;
  }

  event.respondWith(networkFirst(event.request));
});

function openAppShell(request) {
  return caches.match("./index.html")
    .then((cachedPage) => cachedPage || fetch(request, { cache: "no-store" }))
    .catch(() => createOfflineResponse(request));
}

function cacheFirst(request) {
  return caches.match(request)
    .then((cachedResponse) => cachedResponse || fetch(request, { cache: "no-store" }))
    .catch(() => createOfflineResponse(request));
}

function networkFirst(request) {
  return fetch(request, { cache: "no-store" })
    .catch(() => caches.match(request))
    .then((response) => response || createOfflineResponse(request));
}

function createOfflineResponse(request) {
  const acceptsJson = request.headers.get("accept")?.includes("application/json");
  const body = acceptsJson
    ? JSON.stringify({ error: "오프라인이라 요청한 내용을 불러올 수 없습니다." })
    : "오프라인이라 요청한 파일을 불러올 수 없습니다. 인터넷 연결 후 다시 시도해 주세요.";

  return new Response(body, {
    status: 503,
    statusText: "Offline",
    headers: {
      "Content-Type": acceptsJson ? "application/json; charset=UTF-8" : "text/plain; charset=UTF-8",
      "Cache-Control": "no-store",
      "X-Study-Scheduler-Offline": "true"
    }
  });
}
