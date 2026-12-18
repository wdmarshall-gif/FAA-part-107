const CACHE = 'part107-prep-v9.0.1';
const ROOT = new URL('./', self.location.href);
const SHELL = ROOT.href;
const ASSETS = ['./','pro.css','pro.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','maskable-512.png','charts/fig20.webp','charts/fig21.webp','charts/fig22.webp','charts/fig23.webp','charts/fig24.webp','charts/fig25.webp','charts/fig26.webp','charts/fig59.webp','charts/legend1.webp'].map(x=>new URL(x,ROOT).href);
self.addEventListener('install', event => {
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    for (const url of ASSETS) {
      const response=await fetch(url,{cache:'reload',credentials:'same-origin',redirect:'error'});
      if(!response.ok || (url===SHELL && !(response.headers.get('content-type')||'').includes('text/html'))) throw new Error('Offline download failed');
      if (url===SHELL && !(await response.clone().text()).includes('src="./pro.js"')) throw new Error('Not the trainer');
      await cache.put(url,response);
    }
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    await Promise.all((await caches.keys()).filter(x=>x.startsWith('part107-prep-')&&x!==CACHE).map(x=>caches.delete(x)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  const request=event.request; const url=new URL(request.url);
  if(request.method!=='GET'||url.origin!==ROOT.origin) return;
  if(request.mode==='navigate' && (url.pathname===ROOT.pathname||url.pathname===new URL('index.html',ROOT).pathname)){
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE);
      const shell=await cache.match(SHELL);
      return shell||fetch(request);
    })());return;
  }
  if(ASSETS.includes(url.href)){
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE);
      return (await cache.match(url.href))||fetch(request);
    })());
  }
});
