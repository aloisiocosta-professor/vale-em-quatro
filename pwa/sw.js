/* Versão injetada no build. Cache isolado deste caminho no GitHub Pages. */
const scope = self.registration.scope;
const prefix = 'vale-em-quatro:' + scope + ':';
const cacheName = prefix + '__BUILD_ID__';
const paths = [
  './', './index.html', './ridge-ui.js', './pwa-register.js',
  './manifest.webmanifest', './icon-192.png', './icon-512.png',
  './llms.txt', './LICENCA-RIDGE.txt', './ridge/fox.png',
  ...Array.from({length: 60}, (_, n) => './ridge/' + n + '.png'),
];
const allow = new Set(paths.map(path => new URL(path, scope).href));
const root = new URL('./', scope);
const index = new URL('./index.html', scope);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    // Se faltar um arquivo, não ativa um cache parcialmente instalado.
    await cache.addAll(paths.map(path => new Request(new URL(path, scope), {cache:'reload'})));
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for(const name of await caches.keys()) {
      if(name.startsWith(prefix) && name !== cacheName) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  if(event.request.method !== 'GET') return;
  const u = new URL(event.request.url);
  const localNav = event.request.mode === 'navigate' && u.origin === root.origin &&
    (u.pathname === root.pathname || u.pathname === index.pathname);
  if(!localNav && !allow.has(u.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return (await cache.match(localNav ? index.href : u.href)) || fetch(event.request);
  })());
});
