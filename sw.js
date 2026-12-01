// Service worker CALCCHO: app offline; API Open Food Facts sempre in rete
const CACHE='calccho-v12.25';
const CORE=['./','./index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png',
 'https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js',
 'https://cdn.jsdelivr.net/npm/tesseract.js@5.0.0/dist/tesseract.min.js',
 'https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(CORE.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url);
 if(u.hostname.endsWith('openfoodfacts.org'))return; // sempre rete
 const isNav=r.mode==='navigate';
 e.respondWith((isNav?fetch(r).then(res=>{caches.open(CACHE).then(c=>c.put('./index.html',res.clone()));return res}).catch(()=>caches.match('./index.html'))
  :caches.match(r).then(h=>h||fetch(r).then(res=>{if(res.ok&&(u.origin===location.origin||u.hostname==='cdn.jsdelivr.net')){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return res})))
  .catch(()=>caches.match('./index.html')));
});

// Tocco su una notifica (promemoria): riporta in primo piano l'app
self.addEventListener('notificationclick',e=>{
 e.notification.close();
 e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cl=>{
  for(const c of cl){ if('focus' in c) return c.focus(); }
  if(self.clients.openWindow) return self.clients.openWindow('./index.html');
 }));
});
