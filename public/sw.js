const CACHE_NAME = "atelie-graci-v2";
const ASSETS = [
  "/",
  "/index.html",
  "/css/style.css",
  "/js/app.js",
  "/js/engine.js",
  "/js/editor.js",
  "/js/exporter.js",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
});

self.addEventListener("fetch", (e) => {
  if (e.request.url.includes("/api/")) return; // API sempre vai direto ao PostgreSQL
  e.respondWith(caches.match(e.request).then((res) => res || fetch(e.request)));
});
