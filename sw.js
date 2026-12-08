const CACHE="progres-v3-mxez1dgw";
const FILES=["apple-touch-icon.png","assets/index-B33jCGt1.js","assets/index-CgJOWjfE.css","favicon.svg","index.html","manifest.json","pwa-192.png","pwa-512-maskable.png","pwa-512.png"];
self.addEventListener('install',(event)=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    const scope=self.registration.scope;
    await cache.addAll(FILES.map((file)=>new URL(file, scope).toString()));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',(event)=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter((key)=>key!==CACHE).map((key)=>caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',(event)=>{
  const request=event.request;
  if(request.method!=='GET') return;
  const url=new URL(request.url);
  if(url.origin!==self.location.origin) return;
  if(url.pathname.endsWith('/sw.js')) return;
  event.respondWith((async()=>{
    if(request.mode==='navigate'){
      try { return await fetch(request); }
      catch {
        const cache=await caches.open(CACHE);
        const fallback=await cache.match(new URL('index.html', self.registration.scope).toString());
        return fallback || Response.error();
      }
    }
    const cached=await caches.match(request);
    if(cached) return cached;
    try {
      const response=await fetch(request);
      if(response.ok){
        const cache=await caches.open(CACHE);
        await cache.put(request, response.clone());
      }
      return response;
    } catch { return Response.error(); }
  })());
});
