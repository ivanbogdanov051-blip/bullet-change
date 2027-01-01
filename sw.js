// Service worker: makes the game installable and lets it start without a connection.
// Network first (so updates show up right away), falling back to the cached copy.
// Our own files are fetched with cache: 'no-cache' so the browser always asks the server
// for the newest version (GitHub Pages otherwise lets browsers reuse files for 10 minutes).
const CACHE = 'bullet-change-v11';
const SHELL = ['./', './index.html', './css/style.css', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png',
  './js/main.js', './js/world.js', './js/avatar.js', './js/upgrades.js', './js/upgrades2.js', './js/guns.js', './js/fx.js', './js/audio.js', './js/net.js', './js/icons.js', './js/cosmetics.js', './js/styles.js', './js/knives.js', './js/emotes.js', './js/chat-safe.js', './js/tutorial.js', './js/loader.js',
  './js/i18n.js', './js/lang/text.js', './js/lang/names.js', './js/store.js', './js/site-store.js', './js/demo.js', './js/demo-clock.js'];
const CDN = ['cdn.jsdelivr.net', 'unpkg.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin && !CDN.includes(url.hostname)) return; // PeerJS etc. go straight to the network
  e.respondWith(
    (url.origin === location.origin ? fetch(url.href, { cache: 'no-cache' }) : fetch(req)).then((res) => {
      if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match('./index.html')))
  );
});
