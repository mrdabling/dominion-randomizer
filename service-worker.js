const VERSION='dominion-iphone-11';
const PRECACHE=[
  "./",
  "./index.html",
  "./rules.js",
  "./manifest.webmanifest",
  "./fonts/Cinzel.ttf",
  "./fonts/CormorantGaramond.ttf",
  "./fonts/SourceSans3.ttf",
  "./Icons/107px-Alchemy_icon.png",
  "./Icons/111px-Potion.png",
  "./Icons/120px-Stash_icon.png",
  "./Icons/144px-Governor_icon.png",
  "./Icons/151px-Dark_Ages_icon.png",
  "./Icons/151px-Guilds_icon.png",
  "./Icons/152px-Adventures_icon.png",
  "./Icons/152px-Seaside_icon.png",
  "./Icons/161px-Envoy_icon.png",
  "./Icons/162px-Icon.png",
  "./Icons/162px-VP.png",
  "./Icons/163px-Plunder_(expansion)_icon.png",
  "./Icons/164px-Intrigue_icon.png",
  "./Icons/167px-Nocturne_icon.png",
  "./Icons/168px-Allies_icon.png",
  "./Icons/170px-Cornucopia_icon.png",
  "./Icons/171px-Prince_icon.png",
  "./Icons/171px-Prosperity_icon.png",
  "./Icons/172px-Menagerie_(expansion)_icon.png",
  "./Icons/173px-Walled_Village_icon.png",
  "./Icons/177px-Promo_icon.png",
  "./Icons/180px-Base_Cards_icon.png",
  "./Icons/180px-Black_Market_icon.png",
  "./Icons/180px-Coin.png",
  "./Icons/180px-Coin0.png",
  "./Icons/180px-Coin0star.png",
  "./Icons/180px-Coin1.png",
  "./Icons/180px-Coin10.png",
  "./Icons/180px-Coin11.png",
  "./Icons/180px-Coin12.png",
  "./Icons/180px-Coin13.png",
  "./Icons/180px-Coin14.png",
  "./Icons/180px-Coin15.png",
  "./Icons/180px-Coin16.png",
  "./Icons/180px-Coin17.png",
  "./Icons/180px-Coin18.png",
  "./Icons/180px-Coin19.png",
  "./Icons/180px-Coin2.png",
  "./Icons/180px-Coin20.png",
  "./Icons/180px-Coin2plus.png",
  "./Icons/180px-Coin2star.png",
  "./Icons/180px-Coin3.png",
  "./Icons/180px-Coin3plus.png",
  "./Icons/180px-Coin3star.png",
  "./Icons/180px-Coin4.png",
  "./Icons/180px-Coin4plus.png",
  "./Icons/180px-Coin4star.png",
  "./Icons/180px-Coin5.png",
  "./Icons/180px-Coin5star.png",
  "./Icons/180px-Coin6.png",
  "./Icons/180px-Coin6star.png",
  "./Icons/180px-Coin7.png",
  "./Icons/180px-Coin7star.png",
  "./Icons/180px-Coin8.png",
  "./Icons/180px-Coin8star.png",
  "./Icons/180px-Coin9.png",
  "./Icons/180px-CoinQ.png",
  "./Icons/180px-CoinY.png",
  "./Icons/180px-Coinx.png",
  "./Icons/180px-Cornucopia_&_Guilds_icon.png",
  "./Icons/180px-Dominion_icon.png",
  "./Icons/180px-Dominion_old_icon.png",
  "./Icons/180px-Empires_icon.png",
  "./Icons/180px-Hinterlands_icon.png",
  "./Icons/180px-Hinterlands_old_icon.png",
  "./Icons/180px-Intrigue_old_icon.png",
  "./Icons/180px-Prosperity_old_icon.png",
  "./Icons/180px-Renaissance_icon.png",
  "./Icons/180px-Rising_Sun_icon.png",
  "./Icons/180px-Seaside_old_icon.png",
  "./Icons/Debt.png",
  "./Icons/Debt0.png",
  "./Icons/Debt1.png",
  "./Icons/Debt2.png",
  "./Icons/Debt3.png",
  "./Icons/Debt4.png",
  "./Icons/Debt40.png",
  "./Icons/Debt5.png",
  "./Icons/Debt6.png",
  "./Icons/Debt8.png",
  "./Icons/DebtX.png",
  "./Icons/Sun.png",
  "./Icons/apple-touch-icon.png",
  "./Icons/icon-192.png",
  "./Icons/icon-512.png",
  "./Icons/icon-maskable-512.png",
  "./splash/dark-1125x2436.png",
  "./splash/dark-1170x2532.png",
  "./splash/dark-1179x2556.png",
  "./splash/dark-1206x2622.png",
  "./splash/dark-1290x2796.png",
  "./splash/dark-1320x2868.png",
  "./splash/dark-750x1334.png",
  "./splash/dark-828x1792.png",
  "./splash/light-1125x2436.png",
  "./splash/light-1170x2532.png",
  "./splash/light-1179x2556.png",
  "./splash/light-1206x2622.png",
  "./splash/light-1290x2796.png",
  "./splash/light-1320x2868.png",
  "./splash/light-750x1334.png",
  "./splash/light-828x1792.png",
  "./splash/light-1284x2778.png",
  "./splash/dark-1284x2778.png",
  "./splash/light-1242x2688.png",
  "./splash/dark-1242x2688.png",
  "./splash/light-1242x2208.png",
  "./splash/dark-1242x2208.png",
  "./splash/light-640x1136.png",
  "./splash/dark-640x1136.png"
];
self.addEventListener('message',function(e){if(e.data&&e.data.type==='skip')self.skipWaiting()});
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(VERSION).then(function(cache){return cache.addAll(PRECACHE)}).then(function(){return self.skipWaiting()}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){return k!==VERSION}).map(function(k){return caches.delete(k)}));
  }).then(function(){return self.clients.claim()}));
});
function fresh(req){
    return fetch(req,{cache:'no-store'}).then(function(res){
    if(res&&res.ok){var copy=res.clone();caches.open(VERSION).then(function(cache){cache.put(req,copy)})}
    return res;
  });
}
self.addEventListener('fetch',function(e){
  if(e.request.method!=='GET')return;
  var url=new URL(e.request.url);
  if(url.origin!==self.location.origin)return;
  var path=url.pathname;
  var updateFirst=e.request.mode==='navigate'||/\/(index\.html|rules\.js|manifest\.webmanifest|service-worker\.js)?$/.test(path)||/\.(html|js|webmanifest)$/.test(path);
  if(updateFirst){
    e.respondWith(fresh(e.request).catch(function(){
      return caches.match(e.request).then(function(hit){return hit||caches.match('./index.html')||caches.match('./')});
    }));
    return;
  }
  e.respondWith(caches.match(e.request).then(function(hit){
    var net=fresh(e.request).catch(function(){return hit});
    return hit||net;
  }));
});
