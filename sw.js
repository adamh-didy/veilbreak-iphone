const prefix='veilbreak-'+self.registration.scope, version=prefix+'1.94';
const files=['index.html','manifest.webmanifest','icon180.png','icon192.png','icon512.png'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const cache=await caches.open(version);
  const page=await fetch('./index.html?v=1.94',{cache:'reload'});
  if(!page.ok||!(await page.clone().text()).includes('<title>Veilbreak 1.94 '))throw Error('Version mismatch');
  await cache.addAll(files.slice(1).map(f=>new Request(f,{cache:'reload'})));
  await cache.put('index.html',page);
  await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==version)await caches.delete(k);
  await clients.claim();
})()));
self.addEventListener('fetch',e=>{
  const url=e.request.url.split('?')[0],root=self.registration.scope;
  if(e.request.method!=='GET'||!url.startsWith(root))return;
  const path=url.slice(root.length)||'index.html';
  if(files.includes(path))e.respondWith(caches.open(version).then(c=>c.match(path)).then(r=>r||fetch(e.request)));
});