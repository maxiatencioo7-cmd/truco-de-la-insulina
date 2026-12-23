/* Service worker: la app funciona sin internet después de la primera visita.
   Estrategia: red primero para html/js/css/json; caché primero para imágenes y fuentes. */
var CACHE = 'jmj-v3';
var CORE = ['./', './index.html', './app.css', './app.js', './manifest.webmanifest'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  var ok = url.origin === location.origin || /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!ok) return;
  var asset = /\.(webp|png|jpg|woff2?|mp3)$/.test(url.pathname) || url.hostname === 'fonts.gstatic.com';
  e.respondWith(caches.open(CACHE).then(function (c) {
    if (asset) { // imágenes y fuentes: primero caché
      return c.match(req).then(function (hit) {
        return hit || fetch(req).then(function (res) { if (res && (res.ok || res.type === 'opaque')) c.put(req, res.clone()); return res; });
      });
    }
    // html, js, css, json: primero red (así los cambios se ven al instante), caché si no hay internet
    return fetch(req).then(function (res) { if (res && (res.ok || res.type === 'opaque')) c.put(req, res.clone()); return res; })
      .catch(function () { return c.match(req); });
  }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(function (cs) {
    if (cs.length) return cs[0].focus();
    return self.clients.openWindow(self.registration.scope);
  }));
});
