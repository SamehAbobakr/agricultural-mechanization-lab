/* AML service worker: app-shell + runtime cache so the lab keeps working offline after the first visit.
   Strategy: navigations = network-first (fallback to cache); same-origin assets = stale-while-revalidate;
   Wikimedia images & Google Fonts = cache-first (opaque responses allowed). Bump VERSION to invalidate. */
const VERSION = 'aml-v28', ALLOW = ['upload.wikimedia.org', 'commons.wikimedia.org', 'fonts.googleapis.com', 'fonts.gstatic.com']
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(VERSION).then(c => c.addAll(['./', './manifest.webmanifest', './icon.svg']).catch(() => {}))) })
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())))
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url)
  if (r.method !== 'GET') return
  const same = u.origin === location.origin
  if (r.mode === 'navigate') { e.respondWith(fetch(r).then(x => { const c = x.clone(); caches.open(VERSION).then(k => k.put('./', c)); return x }).catch(() => caches.match('./'))); return }
  if (same) { e.respondWith(caches.open(VERSION).then(async c => { const hit = await c.match(r); const net = fetch(r).then(x => { if (x.ok) c.put(r, x.clone()); return x }).catch(() => hit); return hit || net })); return }
  if (ALLOW.some(h => u.hostname === h || u.hostname.endsWith('.' + h)))
    e.respondWith(caches.open(VERSION).then(async c => { const hit = await c.match(r); if (hit) return hit; try { const x = await fetch(r); if (x.ok || x.type === 'opaque') c.put(r, x.clone()); return x } catch { return hit || Response.error() } }))
})
