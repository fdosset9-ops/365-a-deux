/* Réseau d'abord ; la copie gardée sert quand il n'y a pas de réseau. */
const N = 'carnet-v1', F = ['./', 'encre.js', 'supabase.js', 'config.js', 'base.js', 'icone.png', 'manifest.webmanifest'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(N).then(c => c.addAll(F))) });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('carnet-') && x !== N).map(x => caches.delete(x)))).then(() => clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || !(u.origin === location.origin || /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))) return;
  e.respondWith(caches.open(N).then(async c => {
    try { const r = await fetch(e.request, u.origin === location.origin ? { cache: 'no-cache' } : {}); if (r.ok || r.type === 'opaque') e.waitUntil(c.put(e.request, r.clone()).catch(() => {})); return r }
    catch (x) { return await c.match(e.request, { ignoreSearch: u.origin === location.origin }) || (e.request.mode === 'navigate' && await c.match('./')) || Response.error() }
  }));
});
