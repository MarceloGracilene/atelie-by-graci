const CACHE_NAME = "atelie-graci-network-first";

self.addEventListener("install", () => {
  self.skipWaiting(); // Ativa a nova versão imediatamente sem esperar fechar abas
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.map((k) => caches.delete(k)))),
  );
  self.clients.claim();
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || e.request.url.includes("/api/")) return;

  // Sempre tenta buscar a versão mais nova na rede/servidor primeiro
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        const clone = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(e.request, clone));
        return res;
      })
      .catch(() => caches.match(e.request)), // Só usa o cache se estiver 100% offline
  );
});
