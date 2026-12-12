/* Proov service worker: keeps the app itself on the phone so it opens without signal.
   Data (projects, photos, sign-in) never passes through here: requests to other hosts
   such as Supabase are left alone. Served at /sw.js on proov.hostio.ba. */
const VERSION = '41';
const CACHE = 'proov-shell';
const SHELL = '/';
const EXTRA = ['/proov/vendor/leaflet/leaflet.js', '/proov/vendor/leaflet/leaflet.css', '/proov/icon.svg', '/proov/icon-192.png'];

const assetsIn = html => [...html.matchAll(/(?:src|href)="(\/(?:proov|assets)\/[^"]+)"/g)].map(m => m[1]);

async function cacheShell(res) {
  const c = await caches.open(CACHE);
  const html = await res.clone().text();
  await c.put(SHELL, res);
  const keep = new Set([...assetsIn(html), ...EXTRA, '/assets/fonts/fonts.css'].map(u => new URL(u, self.location.origin).href));
  await Promise.all([...keep].map(async u => { if (!(await c.match(u))) await c.add(u).catch(() => {}); }));
  // Fonts referenced from fonts.css.
  try {
    const css = await (await c.match(new URL('/assets/fonts/fonts.css', self.location.origin).href)).text();
    for (const m of css.matchAll(/url\(["']?([^"')]+\.woff2)["']?\)/g)) {
      const u = new URL(m[1], new URL('/assets/fonts/', self.location.origin)).href; keep.add(u);
      if (!(await c.match(u))) await c.add(u).catch(() => {});
    }
  } catch (_) { /* fonts are optional */ }
  // Drop files from older versions.
  for (const req of await c.keys()) { if (req.url !== new URL(SHELL, self.location.origin).href && !keep.has(req.url) && !req.url.includes('/proov/vendor/')) await c.delete(req); }
}

self.addEventListener('install', e => {
  e.waitUntil(fetch(SHELL, { cache: 'no-cache' }).then(r => (r.ok ? cacheShell(r) : null)).catch(() => {}).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

const timeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.mode === 'navigate' && (url.pathname === '/' || url.pathname === '/index.html')) {
    // Newest app when online, the saved copy when there is no signal or it is too slow.
    e.respondWith((async () => {
      try {
        const res = await timeout(fetch(req, { cache: 'no-cache' }), 6000);
        if (res.ok) e.waitUntil(cacheShell(res.clone()));
        return res;
      } catch (_) {
        const c = await caches.open(CACHE);
        return (await c.match(SHELL)) || new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain' } });
      }
    })());
    return;
  }
  if (url.pathname.startsWith('/proov/') || url.pathname.startsWith('/assets/fonts/')) {
    // Files carry a version (?v=) so a saved copy is always the right one.
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      const hit = await c.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok) c.put(req, res.clone()).catch(() => {});
      return res;
    })());
  }
});
