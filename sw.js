/* Service worker: cangkang aplikasi tersedia offline. Permintaan ke server data tidak pernah disimpan di sini. */
var CACHE = 'doit-v6.1.4', FONTS = 'doit-fonts-1';
var SHELL = ['./theme-gen.css?v=6.1.4', './theme.css?v=6.1.4', './ev6.css?v=6.1.4', './ev6.js?v=6.1.4', './cari.css?v=6.1.4', './cari.js?v=6.1.4', './panduan.js?v=6.1.4', './panduan.css?v=6.1.4', './latihan-backend.js', './latihan-steps.js', './', 'index.html', 'style.css', 'core.js', 'core2.js', 'i18n.js', 'i18n2.js', 'i18n3.js', 'jpg.js', 'app.js', 'chart.js', 'plan.js', 'port.js', 'analisis.js', 'lap.js', 'foto.js', 'ikon.js', 'logo.js', 'viz.js', 'desk.js', 'calc.js', 'saldo.js', 'v35.js', 'ubah.js', 'v36.js', 'v361.js', 'v37.js', 'v371.js', 'v400.js', 'v405ce.js', 'v422c.js', 'v405t.js', 'v405o.js', 'v405w.js', 'v42.js', 'v42p.js', 'v42r.js', 'v42k.js', 'v453.js', 'v480.js', 'v490.js', 'v50.js', 'v520.js', 'a525.js', 'f526.js', 'u527.js', 'b528.js', 'e529.js', 'g530.js', 'k566.js', 'k567.js', 's530.js', 'n532.js', 'n534.js', 'p550.js', 'q590.js', 'dk591.js', 'r596.js', 'g1m.js', 'g2m.js', 'g3m.js', 'g4m.js', 'g1m.css', 'g2m.css', 'g3m.css', 'g4m.css', 'v50.css', 'v51.css', 'a525.css', 'q590.css', 'dk591.css', 'r596.css', 'v405.css', 'v422c.css', 'v405t.css', 'v405w.css', 'v42.css', 'v453.css', 'v400.css', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL.map(function (u) { return new Request(u, {cache: 'reload'}); })); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE && k !== FONTS; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request, url = new URL(req.url);
  if (req.method === 'GET' && /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {   // font: simpan agar tetap tampil saat offline
    e.respondWith(caches.open(FONTS).then(function (c) { return c.match(req).then(function (hit) {
      var net = fetch(req).then(function (res) { if (res && (res.ok || res.type === 'opaque')) c.put(req, res.clone()); return res; }).catch(function () { return hit; });
      return hit || net; }); }));
    return;
  }
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;   // data (Apps Script) tidak lewat sini
  // Jaringan dulu (selalu file terbaru dari server), cadangan cache bila offline atau server lambat (> 4 detik).
  e.respondWith(new Promise(function (resolve) {
    var done = false, fromCache = function () { return caches.match(req, {ignoreSearch: true}).then(function (hit) { return hit || (req.mode === 'navigate' ? caches.match('index.html') : undefined); }); };
    var timer = setTimeout(function () { fromCache().then(function (hit) { if (hit && !done) { done = true; resolve(hit); } }); }, 4000);
    fetch(req.url, {cache: 'no-cache', credentials: 'same-origin'}).then(function (res) {
      if (res && res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); }
      if (!done) { done = true; clearTimeout(timer); resolve(res); }
    }).catch(function () { fromCache().then(function (hit) { if (!done) { done = true; clearTimeout(timer); resolve(hit || Response.error()); } }); });
  }));
});
