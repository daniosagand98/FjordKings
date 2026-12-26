/* FjordKings: odbiera powiadomienia. Niczego nie trzyma w pamięci, więc nowa wersja gry wchodzi od razu. */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch{}
 e.waitUntil(self.registration.showNotification(d.t||'FjordKings',{body:d.b||'',icon:'img/ikona-192.png',badge:'img/karta-96.png',tag:d.k||'gra',renotify:true}))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil((async()=>{const L=await self.clients.matchAll({type:'window',includeUncontrolled:true});for(const c of L)if('focus'in c)return c.focus();return self.clients.openWindow('./')})())});
