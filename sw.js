const home = self.registration.scope;
const index = new URL('index.html', home).href;
const cacheName = 'verben-' + home;
self.addEventListener('install', e => e.waitUntil(
  caches.open(cacheName).then(cache => cache.add(new Request(index,{cache:'reload'})))
));
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.mode !== 'navigate' || ![home,index].includes(req.url)) return;
  e.respondWith((async () => {
    try {
      const response = await fetch(req);
      if (response.ok && !response.redirected) {
        const copy = response.clone();
        await caches.open(cacheName).then(cache => cache.put(index,copy)).catch(()=>{});
      }
      return response;
    } catch (error) {
      return (await caches.match(index,{cacheName})) || Response.error();
    }
  })());
});
