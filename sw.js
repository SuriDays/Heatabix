// Heatabix offline: bewaart de game op je telefoon zodat je zonder internet kunt spelen.
// Met internet haalt hij altijd eerst de nieuwste versie op — langs de GitHub-cache heen (Ricky 14-12: vrienden altijd de nieuwste update).
const CACHE = 'heatabix-v4';
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).catch(() => {}).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

function fresh(req) { // unieke query = de CDN van GitHub Pages geeft geen oude kopie
  const u = new URL(req.url); u.searchParams.set('_cb', Date.now());
  return fetch(u.toString(), { cache: 'no-store', credentials: 'same-origin' });
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin && url.pathname.indexOf('/site/') >= 0) return; // website: gewoon van het net, niet in de game-cache
  if (url.pathname.endsWith('version.json')) { e.respondWith(fresh(req).catch(() => new Response('{}'))); return; } // versie altijd vers
  if (req.mode === 'navigate' || (url.origin === location.origin && /(\/|\.html)$/.test(url.pathname))) {
    e.respondWith(
      fresh(req).then(r => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put('./index.html', cp)); } return r; })
        .catch(() => caches.match('./index.html').then(r => r || caches.match(req, { ignoreSearch: true })))
    );
    return;
  }
  if (url.origin === location.origin) {
    e.respondWith(fetch(req, { cache: 'no-store' }).then(r => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); } return r; }).catch(() => caches.match(req, { ignoreSearch: true })));
    return;
  }
  // Lettertypes: bewaren zodra ze één keer geladen zijn
  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); return r; }).catch(() => hit)));
  }
});
