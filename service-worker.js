const VERSION = 'dominion-iphone-34';
const PRECACHE = [
  "./",
  "./index.html",
  "./styles.css",
  "./data.js",
  "./js/core.js",
  "./js/migrations.js",
  "./js/storage.js",
  "./js/engine.js",
  "./js/scoreboard.js",
  "./js/sheets.js",
  "./js/header.js",
  "./js/app.js",
  "./rules.js",
  "./manifest.webmanifest",
  "./fonts/Cinzel.woff2",
  "./fonts/CormorantGaramond.woff2",
  "./fonts/SourceSans3.woff2",
  "./Icons/107px-Alchemy_icon.png",
  "./Icons/111px-Potion.png",
  "./Icons/151px-Dark_Ages_icon.png",
  "./Icons/152px-Adventures_icon.png",
  "./Icons/152px-Seaside_icon.png",
  "./Icons/162px-VP.png",
  "./Icons/163px-Plunder_(expansion)_icon.png",
  "./Icons/164px-Intrigue_icon.png",
  "./Icons/167px-Nocturne_icon.png",
  "./Icons/168px-Allies_icon.png",
  "./Icons/171px-Prosperity_icon.png",
  "./Icons/172px-Menagerie_(expansion)_icon.png",
  "./Icons/180px-Coin0.png",
  "./Icons/180px-Coin1.png",
  "./Icons/180px-Coin10.png",
  "./Icons/180px-Coin12.png",
  "./Icons/180px-Coin13.png",
  "./Icons/180px-Coin14.png",
  "./Icons/180px-Coin2.png",
  "./Icons/180px-Coin2plus.png",
  "./Icons/180px-Coin3.png",
  "./Icons/180px-Coin3plus.png",
  "./Icons/180px-Coin4.png",
  "./Icons/180px-Coin4plus.png",
  "./Icons/180px-Coin5.png",
  "./Icons/180px-Coin5star.png",
  "./Icons/180px-Coin6.png",
  "./Icons/180px-Coin6star.png",
  "./Icons/180px-Coin7.png",
  "./Icons/180px-Coin8.png",
  "./Icons/180px-Coin8star.png",
  "./Icons/180px-Coin9.png",
  "./Icons/180px-Cornucopia_Guilds_icon.png",
  "./Icons/180px-Dominion_icon.png",
  "./Icons/180px-Empires_icon.png",
  "./Icons/180px-Hinterlands_icon.png",
  "./Icons/180px-Renaissance_icon.png",
  "./Icons/180px-Rising_Sun_icon.png",
  "./Icons/Debt.png",
  "./Icons/Debt3.png",
  "./Icons/Debt4.png",
  "./Icons/Debt5.png",
  "./Icons/Debt6.png",
  "./Icons/Debt8.png",
  "./Icons/Sun.png",
  "./Icons/apple-touch-icon.png",
  "./Icons/icon-192.png",
  "./Icons/icon-512.png",
  "./Icons/icon-maskable-512.png"
];

self.addEventListener('message', function (e) {
  if (e.data && e.data.type === 'skip') self.skipWaiting();
});

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(VERSION)
      .then(function (cache) { return cache.addAll(PRECACHE); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

function fresh(req) {
  return fetch(req, { cache: 'no-store' }).then(function (res) {
    if (!res || !res.ok) throw new Error('HTTP ' + (res ? res.status : 0));
    var copy = res.clone();
    caches.open(VERSION).then(function (cache) { cache.put(req, copy); });
    return res;
  });
}

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  var url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;
  var path = url.pathname;
  var isRules = /\/rules\.js$/.test(path);
  var updateFirst = !isRules && (e.request.mode === 'navigate' ||
    /\.(html|css|js|webmanifest)$/.test(path));
  if (updateFirst) {
    e.respondWith(
      fresh(e.request).catch(function () {
        return caches.match(e.request).then(function (hit) {
          return hit || caches.match('./index.html') || caches.match('./');
        });
      })
    );
    return;
  }
  e.respondWith(
    caches.match(e.request).then(function (hit) {
      var net = fresh(e.request).catch(function () { return hit; });
      return hit || net;
    })
  );
});
