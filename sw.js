// Garde l'app disponible hors connexion (les photos, elles, viennent toujours de Supabase)
const CACHE = '365-a-deux-v12';
const FICHIERS = ['./', './index.html', './styles.css', './app.js', './config.js', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => Promise.all(FICHIERS.map((f) => c.add(f).catch(() => {}))))); self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('365-a-deux-v') && k !== CACHE).map((k) => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.endsWith('version.json')) return;
  // réseau d'abord (pour avoir les mises à jour), cache si pas de réseau
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then((r) => { const copie = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copie)); return r; }).catch(() => caches.match(e.request)));
});

// Affiche la notification envoyée par Supabase
self.addEventListener('push', (e) => {
  let n = {};
  try { n = e.data.json().notification || {}; } catch { /* message illisible : on affiche quand même quelque chose */ }
  e.waitUntil(Promise.all([
    self.registration.showNotification(n.title || '365 à deux', { body: n.body || 'Ta photo du jour ?', icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: n.tag || 'rappel', renotify: true, lang: 'fr' }),
    self.clients.matchAll({ type: 'window' }).then((l) => l.forEach((c) => c.postMessage('maj')))
  ]));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((tous) => tous.filter((c) => c.url.startsWith(self.registration.scope))).then((liste) => (liste.length ? liste[0].focus() : self.clients.openWindow(e.notification.data?.url || './'))));
});
