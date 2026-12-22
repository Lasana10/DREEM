const entryAssets = html => [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+\.(?:js|css))"/g)].map(match => match[1]);
const CACHE = "dreem-shell-v5";
const ROLE_MANIFESTS = ["school", "teacher", "family", "student", "finance", "driver", "gate"].map((app) => `/manifests/${app}.webmanifest`);
const SHELL = ["/", "/field.html", "/offline.html", "/manifest.webmanifest", "/dreem-icon.svg", ...ROLE_MANIFESTS];

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(SHELL);
    const html = await (await cache.match("/")).text();
    const assets = entryAssets(html);
    if (assets.length) await cache.addAll([...new Set(assets)]);
  })());
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key.startsWith("dreem-shell-") && key !== CACHE).map((key) => caches.delete(key)))));
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  if (event.request.mode === "navigate") {
    event.respondWith((async () => {
      try {
        return await fetch(event.request);
      } catch {
        const cache = await caches.open(CACHE);
        if (["/field.html", "/field", "/field/"].includes(url.pathname)) {
          const sheet = await cache.match("/field.html");
          if (sheet) return new Response(sheet.body, { headers: sheet.headers });
        }
        const home = await cache.match("/");
        if (home) {
          const html = await home.clone().text();
          const assets = entryAssets(html);
          if (assets.length && (await Promise.all(assets.map(path => cache.match(path)))).every(Boolean)) return home;
        }
        const fallback = await cache.match("/offline.html");
        return fallback ? new Response(fallback.body, { headers: fallback.headers }) : Response.error();
      }
    })());
    return;
  }

  if (url.pathname.startsWith("/manifests/") || url.pathname.startsWith("/assets/") && !url.search) {
    event.respondWith((async () => {
      try {
        const response = await fetch(event.request, { cache: "no-cache" });
        if (response.ok) (await caches.open(CACHE)).put(event.request, response.clone());
        return response;
      } catch {
        const cached = await caches.match(event.request);
        if (cached) return cached;
        return Response.error();
      }
    })());
  }
});
