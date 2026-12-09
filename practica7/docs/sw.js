const CACHE_NAME = "pokedex-pwa-v1";
const ASSETS = [
  "./",
  "./index.html",
  "./style.css",
  "./script.js",
  "./manifest.json"
];

// Instalación del Service Worker y almacenamiento en caché de los recursos estáticos
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS);
    })
  );
  self.skipWaiting();
});

// Activación y limpieza de cachés antiguas
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Interceptar peticiones: Cache First para estáticos, Network First para la API
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  // Si la petición es hacia tu API externa o local de backend
  if (url.pathname.startsWith("/api/") || url.hostname.includes("onrender.com")) {
    event.respondWith(
      fetch(event.request).catch(() => {
        // Respuesta alternativa si está offline al intentar consultar la API
        return new Response(
          JSON.stringify({ error: "Estás offline. Conéctate a internet para obtener nuevos retos." }),
          { headers: { "Content-Type": "application/json" } }
        );
      })
    );
    return;
  }

  // Para los archivos estáticos de la app
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      return cachedResponse || fetch(event.request);
    })
  );
});