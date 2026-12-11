// App de validar: abre aunque no haya cobertura. Las llamadas a Google van siempre por red.
const CACHE = 'ensayos-v11';
const ARCHIVOS = ['./', './index.html', './qr.html', './manifest.json', './logo.png', './logo-escudo.png',
  './icon-180.png', './icon-192.png', './icon-512.png', './vendor/qrcode.js'];
// Al instalar se descargan sin pasar por la caché del navegador, para no guardar una copia vieja
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE)
  .then(c => c.addAll(ARCHIVOS.map(u => new Request(u, {cache: 'reload'}))))
  .then(() => self.skipWaiting())));
// Solo borra sus propias copias antiguas (no las de la app de miembros, que comparte web)
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('ensayos-') && k !== CACHE).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
// Red primero (preguntando siempre si hay versión nueva); sin cobertura, la copia guardada
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.includes('/miembros/')) return;          // la app de miembros tiene su propio service worker
  e.respondWith(fetch(e.request, {cache: 'no-cache'})
    .then(r => { const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); return r; })
    .catch(() => caches.match(e.request, {ignoreSearch: true})));
});
