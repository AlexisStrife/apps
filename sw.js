/* Newest version first, saved copy when offline. Only removes its own old copies:
   all the apps share one address, so they share the cache list too. */
const NOW = 'hub-v1';
const SHELL = ['./', 'app.css', 'app.js', 'apps.js', 'manifest.webmanifest', 'font-500.woff2', 'font-700.woff2', 'icons/ps1-player.png', '../riftbinder/icons/icon-512.png', '../sound-studio/icons/icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(NOW).then(c => Promise.allSettled(SHELL.map(u => c.add(u)))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('hub-') && x !== NOW).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request.url, { cache: 'no-cache' }).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(NOW).then(c => c.put(e.request.url, copy)).catch(() => {})); }
    return r;
  }).catch(async () => await caches.match(e.request.url, { ignoreSearch: true }) || (e.request.mode === 'navigate' && await caches.match('./')) || Response.error()));
});
