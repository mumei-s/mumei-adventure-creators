// Only the self-contained observatory can be saved for offline play. Always
// ask the network first. No account, gallery, application or room responses.
const bucket='atelier-door-offline-1';
const local=file=>new URL(file,self.registration.scope).href;
const allowed=new Set(['observatory/','observatory/game.js','observatory/mirrors.js','observatory/game.css','observatory/dome.webp','journey.js','journey/nav.js','manifest.webmanifest'].map(local));
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys()) if(key.startsWith('atelier-door-offline-')&&key!==bucket) await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const r=e.request, url=new URL(r.url);
 if (r.method!=='GET'||!r.url.startsWith(self.registration.scope)) return;
 url.search='';
 const id=url.href;
 if (!allowed.has(id)&&r.mode!=='navigate') return;
 e.respondWith((async()=>{
   try{
     const res=await fetch(r);
     if(allowed.has(id)&&res.ok&&!res.redirected) {
       const copy=res.clone();
       try{await (await caches.open(bucket)).put(id,copy)}catch{}
     }
     return res;
   }catch{
     if(allowed.has(id)){
       const hit=await caches.match(id,{cacheName:bucket});
       if(hit) return hit;
     }
     if(r.mode!=='navigate')return Response.error();
     const playable=await caches.match(local('observatory/'),{cacheName:bucket});
     return new Response(`<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>魔法の入口</title><body style="font:17px/2 system-ui;color:ivory;background:#071831;text-align:center;padding:12vh 16px"><h1 style="color:wheat">魔法の入口</h1><p>通信が途切れました。電波のよい場所でもう一度お試しください。</p><button onclick="location.reload()" style="padding:1em 2em">再読み込み</button>${playable?'<p><a style="color:wheat" href="'+local('observatory/')+'">天文台で遊ぶ</a></p>':''}</body></html>`,{headers:{'Content-Type':'text/html;charset=utf-8'}});
   }
 })());
});
