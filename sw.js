// Verbentrainer 4.01 – Die Startseite und die Lernstände bleiben getrennt.
const home = self.registration.scope;
const index = new URL('index.html', home).href;
const cacheName = 'verben-' + home;
let pending;
function refresh() {
  if (pending) return pending;
  pending = (async () => {
    const response = await fetch(index, {cache:'no-cache'});
    if (!response.ok || response.redirected) throw Error('Startseite fehlt');
    const body = await response.clone().text();
    const version = body.match(/name="caren-build" content="(\d+)\.(\d+)"/);
    if (!version || +version[1]*1000 + +version[2] < 4001 ||
        !body.trimEnd().endsWith('</html>')) throw Error('Startseite unvollständig');
    const cache = await caches.open(cacheName);
    await cache.put(index, response);
  })().finally(() => { pending = null; });
  return pending;
}
self.addEventListener('install', event => event.waitUntil(refresh().then(()=>self.skipWaiting())));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.mode !== 'navigate' || ![home,index].includes(request.url)) return;
  const cached = caches.open(cacheName).then(cache=>cache.match(index)).catch(()=>null);
  event.respondWith(cached.then(page=>page || fetch(request)));
  event.waitUntil(cached.then(page=>page && refresh()).catch(()=>{}));
});
