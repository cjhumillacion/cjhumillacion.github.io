// App de miembros: abre aunque no haya cobertura (los datos se guardan aparte en el móvil).
const CACHE = 'miembros-v26';
const ARCHIVOS = ['./', './index.html', './manifest.json', './logo.png', './icon-180.png', './icon-192.png', './icon-512.png', '../vendor/qrcode.js'];
// Al instalar se descargan de GitHub sin pasar por la caché del navegador (cache:'reload'),
// para no guardar una copia vieja
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE)
  .then(c => c.addAll(ARCHIVOS.map(u => new Request(u, {cache: 'reload'}))))
  .then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('miembros-') && k !== CACHE).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
// Primero la red, preguntando siempre a GitHub si hay versión nueva (cache:'no-cache');
// sin cobertura, la copia guardada
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;   // la hoja de Google va siempre por red
  e.respondWith(fetch(e.request, {cache: 'no-cache'})
    .then(r => { const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); return r; })
    .catch(() => caches.match(e.request, {ignoreSearch: true})));
});
