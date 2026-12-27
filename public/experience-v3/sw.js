// Scope restricted to the fictional experience-v3 preview.
const CACHE='dreem-experience-v3-shell-1';
const shell=new URL('./index.html',self.registration.scope).href;
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.add(shell)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||!u.href.startsWith(self.registration.scope)||e.request.mode!=='navigate')return;
 e.respondWith(fetch(e.request).then(async r=>{if(r.ok){let c=await caches.open(CACHE);await c.put(shell,r.clone())}return r}).catch(async()=>{let c=await caches.open(CACHE);return (await c.match(shell))||new Response('DREEM preview shell unavailable. Reconnect and open the preview once.',{status:503,headers:{'Content-Type':'text/plain'}})}));
});
