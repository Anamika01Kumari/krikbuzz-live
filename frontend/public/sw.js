const shell='krikbuzz-v2'
async function update(){
 const cache=await caches.open(shell)
 const page=await fetch('/',{cache:'no-cache'})
 if(!page.ok)throw Error()
 const html=await page.clone().text()
 await cache.addAll(['/icon.svg','/manifest.webmanifest',...Array.from(html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g),m=>m[1])])
 await cache.put('/',page.clone())
 return page.clone()
}
self.addEventListener('install',e=>e.waitUntil(update().then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 const r=e.request
 if(r.mode==='navigate')e.respondWith(update().catch(()=>caches.open(shell).then(cache=>cache.match('/'))))
 else if(new URL(r.url).origin===location.origin&&!r.url.includes('/api/'))e.respondWith(caches.match(r).then(x=>x||fetch(r)))
})
self.addEventListener('push',e=>{
 const seq=e.data.json().seq
 e.waitUntil(self.registration.showNotification('Wicket! · Krikbuzz Live',{body:'A wicket fell on delivery '+seq,tag:'wicket-'+seq,icon:'/icon.svg'}))
})
self.addEventListener('notificationclick',e=>{
 e.notification.close()
 e.waitUntil(self.clients.openWindow('/live'))
})
