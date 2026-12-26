/* FjordKings: powiadomienia i pamięć plików gry.
   Pliki z numerem wersji (?v=), biblioteki, czcionki i obrazki są brane z telefonu. Strona główna zawsze najpierw z sieci,
   a gdy sieć milczy dłużej niż 4 s, z telefonu. Dzięki temu gra rusza też przy słabym internecie. */
const C='fjordkings',CDN=/^https:\/\/(cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com)\//,HOME=new URL('./',self.registration.scope).href,ver=u=>new URL(u).searchParams.get('v');
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
const files=t=>[...t.matchAll(/<script[^>]+src="([^"]+)"/g)].map(m=>new URL(m[1],HOME).href),num=v=>v.split('.').reduce((a,b)=>a*1e4+ +b,0);
/* cors, bo inaczej nie widać, czy pobranie się udało */
const grab=async(c,u)=>{const r=await fetch(u,{mode:'cors',credentials:'omit'});if(r.ok)await c.put(u,r.clone());return r};
const file=async u=>{const c=await caches.open(C);return await c.match(u)||grab(c,u)};
/* nowa strona: od razu pobiera swoje pliki, zostają dwie ostatnie wersje */
const keep=async r=>{const c=await caches.open(C),t=await r.clone().text();if(!t.includes('</html>'))return;const L=files(t);await Promise.all(L.map(async u=>{if(!await c.match(u))await grab(c,u)}));await c.put(HOME,r);const K=await c.keys(),V=[...new Set(K.map(k=>ver(k.url)).filter(Boolean))].sort((a,b)=>num(b)-num(a)).slice(2);for(const k of K)if(V.includes(ver(k.url)))await c.delete(k)};
const page=e=>{const net=fetch(HOME,{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;e.waitUntil(keep(r.clone()).catch(()=>{}));return r});e.waitUntil(net.catch(()=>{}));
 const old=async()=>(await caches.open(C)).match(HOME);return new Promise((ok,no)=>{let d=0;const t=setTimeout(async()=>{const o=await old();if(o&&!d){d=1;ok(o)}},4e3);net.then(r=>{if(!d){d=1;clearTimeout(t);ok(r)}},async x=>{clearTimeout(t);if(d)return;const o=await old();d=1;o?ok(o):no(x)})})};
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;const own=u.origin===location.origin;
 if(q.mode==='navigate'&&own&&u.pathname===new URL(HOME).pathname)return e.respondWith(page(e));
 if(CDN.test(q.url)||own&&(u.searchParams.has('v')||u.pathname.includes('/img/')))e.respondWith(file(q.url))});
/* po pierwszym uruchomieniu odkłada całą grę na później */
self.addEventListener('message',e=>{if(e.data==='zapas')e.waitUntil(fetch(HOME,{cache:'no-cache'}).then(keep).catch(()=>{}))});
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch{}
 e.waitUntil(self.registration.showNotification(d.t||'FjordKings',{body:d.b||'',icon:'img/ikona-192.png',badge:'img/karta-96.png',tag:d.k||'gra',renotify:true}))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil((async()=>{const L=await self.clients.matchAll({type:'window',includeUncontrolled:true});for(const c of L)if('focus'in c)return c.focus();return self.clients.openWindow('./')})())});
