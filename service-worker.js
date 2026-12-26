"use strict";
const CACHE_PREFIX = "minecraft2d-static-";
const CACHE_NAME = CACHE_PREFIX + "v45";
const CORE_ASSETS = [
  "./", "./index.html", "./style.css", "./city.css", "./world.js",
  "./survival.js", "./community.js", "./script.js", "./city.js",
  "./feedback.js", "./manifest.webmanifest", "./pwa.js", "./fonts/NotoSansArabic-Regular.ttf", "./fonts/NotoSansArabic-Bold.ttf",
  "./icons/icon-192.png", "./icons/icon-512.png", "./guide/step-1.svg", "./guide/step-2.svg", "./guide/step-3.svg", "./guide/step-4.svg", "./guide/step-5.svg", "./guide/step-6.svg", "./guide/city-guide-1.svg", "./guide/city-guide-2.svg", "./guide/city-guide-3.svg", "./guide/city-guide-4.svg", "./guide/city-guide-5.svg", "./guide/city-guide-6.svg"
];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    // Core resources are required; optional icons can be added without making install fail.
    const required = CORE_ASSETS.slice(0, 12);
    await cache.addAll(required);
    await Promise.all(CORE_ASSETS.slice(12).map(async url => {
      try { const response = await fetch(url, { cache: "reload" }); if (response.ok) await cache.put(url, response); } catch (_) {}
    }));
  })());
});

self.addEventListener("message", event => {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => (name.startsWith(CACHE_PREFIX) || name.startsWith("minecraft-web-")) && name !== CACHE_NAME).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.mode === "navigate") {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response && response.ok) {
          const cache = await caches.open(CACHE_NAME);
          cache.put("./index.html", response.clone()).catch(() => {});
        }
        return response;
      } catch (_) {
        const cached = await caches.match("./index.html");
        return cached || new Response("برای اجرای آفلاین، ابتدا بازی را با اینترنت باز و منابع آن را دریافت کنید.", {
          status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" }
        });
      }
    })());
    return;
  }
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request, { ignoreSearch: true });
    if (cached) return cached;
    try {
      const response = await fetch(request);
      if (response && response.ok && response.type === "basic") cache.put(request, response.clone()).catch(() => {});
      return response;
    } catch (_) {
      return new Response("این منبع هنوز برای استفادهٔ آفلاین ذخیره نشده است.", {
        status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" }
      });
    }
  })());
});
