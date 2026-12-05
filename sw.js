// Heatabix offline: bewaart de game op je telefoon zodat je zonder internet kunt spelen.
// Met internet haalt hij altijd eerst de nieuwste versie op.
const CACHE = 'heatabix-v2';
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // De game zelf: eerst internet (nieuwste versie), zonder internet de bewaarde versie
  if (url.pathname.endsWith('version.json')) { e.respondWith(fetch(req, { cache: 'no-store' }).catch(() => new Response('{}'))); return; } // versie altijd vers ophalen
  if (req.mode === 'navigate' || (url.origin === location.origin)) {
    e.respondWith(
      fetch(req, { cache: 'no-store' }).then(r => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req.mode === 'navigate' ? './index.html' : req, cp)); } return r; })
        .catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('./index.html')))
    );
    return;
  }
  // Lettertypes: bewaren zodra ze één keer geladen zijn
  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); return r; }).catch(() => hit)));
  }
});
