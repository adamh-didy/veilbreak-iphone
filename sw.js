const prefix='veilbreak-'+self.registration.scope, version=prefix+'1.89';
const files=['index.html','manifest.webmanifest','icon180.png','icon192.png','icon512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(cache=>cache.addAll(files.map(f=>new Request(f,{cache:'reload'}))))));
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