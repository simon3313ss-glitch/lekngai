// Public shell cache only. Account data and authenticated API responses are never cached here.
const CACHE='lekngai-public-v8';
const SHELL=['./','index.html','offline-vault.js','manifest.webmanifest','icon-192-v3.png','icon-512-v3.png','apple-touch-icon-v3.png'];
const urls=new Set(SHELL.map(p=>new URL(p,self.registration.scope).href));
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('lekngai-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||r.headers.has('Authorization')||u.origin!==location.origin||!urls.has(u.href))return;
  e.respondWith(fetch(r,{cache:'no-cache'}).then(async response=>{if(response.ok&&!response.headers.get('Cache-Control')?.includes('no-store')){const cache=await caches.open(CACHE);await cache.put(r,response.clone())}return response}).catch(async()=>{const cached=await caches.open(CACHE).then(c=>c.match(r));return cached||Response.error()}));
});
