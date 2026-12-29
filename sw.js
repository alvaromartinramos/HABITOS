// EL "AYUDANTE" (service worker)
// Guarda una copia de los archivos de la app en el móvil,
// para que se abra rápido y funcione aunque no tengas internet.

// IMPORTANTE: cada vez que cambies algún archivo de la app y lo
// vuelvas a subir, cambia este número (v1 -> v2 -> v3...).
// Así el móvil sabrá que hay una versión nueva.
const VERSION = "habitos-v1";

const ARCHIVOS = [
  "./",
  "index.html",
  "style.css",
  "app.js",
  "manifest.json",
  "icons/icon-192.png",
  "icons/icon-512.png",
];

// Al instalarse: guarda la copia de los archivos
self.addEventListener("install", (evento) => {
  evento.waitUntil(caches.open(VERSION).then((cache) => cache.addAll(ARCHIVOS)));
  self.skipWaiting();
});

// Al activarse: borra las copias de versiones antiguas
self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    caches.keys().then((nombres) =>
      Promise.all(nombres.filter((n) => n !== VERSION).map((n) => caches.delete(n)))
    )
  );
  self.clients.claim();
});

// Cada vez que la app pide un archivo: primero mira en la copia guardada,
// y si no está, lo descarga de internet.
self.addEventListener("fetch", (evento) => {
  evento.respondWith(
    caches.match(evento.request).then((guardado) => guardado || fetch(evento.request))
  );
});
