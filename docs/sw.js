// Bump for each release. Keep caches separate from other Pages projects on the same host.
const prefix='coconuts-cafe-v'
const cacheName=prefix+'2'
const shell=['./','index.html','app.js','menu.js','style.css','cafe.webp','house.svg','manifest.webmanifest','icon.png']
self.addEventListener('install', e=>e.waitUntil((async()=>{
  const cache=await caches.open(cacheName)
  await cache.addAll(shell.map(path=>new Request(path,{cache:'reload'})))
  // v2 changes only the UI. Retain photos saved for offline use in v1.
  const oldName=prefix+'1'
  if(await caches.has(oldName)){
    const old=await caches.open(oldName)
    for(const req of await old.keys()){
      if(req.url.startsWith(self.registration.scope) && /\/(p|large)\/\d+\.webp$/.test(req.url)){
        await cache.put(req,await old.match(req))
      }
    }
  }
  await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const key of await caches.keys()){
    if(key.startsWith(prefix) && key!==cacheName) await caches.delete(key)
  }
  await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
  const req=e.request
  if(req.method!=='GET'||!req.url.startsWith(self.registration.scope)) return
  const local=req.url.slice(self.registration.scope.length).split('?')[0]
  if(!shell.includes(local||'./')&&!/^(p|large)\/\d+\.webp$/.test(local)) return
  e.respondWith((async()=>{
    const cache=await caches.open(cacheName)
    const hit=await cache.match(req,{ignoreSearch:true})
    if(hit) return hit
    const result=await fetch(req)
    if(result.ok && result.headers.get('content-type')?.startsWith('image/')){
      try {await cache.put(req,result.clone())} catch {}
    }
    return result
  })())
})
self.addEventListener('message',event=>{
  if(event.data==='cacheName') event.ports[0].postMessage(cacheName)
})
