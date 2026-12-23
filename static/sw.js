/* CELL SCOPE service worker: offline app shell for low-connectivity clinics.
   - Pages, CSS, JS and icons are cached so the app opens with no signal.
   - Patient data (/api/*) is NEVER cached: it always goes to the network,
     so no medical data is left in the browser cache. */
const CACHE = 'cellscope-shell-v2';
// '/' is not pre-cached: logged out it is the welcome page, logged in it is the app.
const SHELL = [
  '/static/style.css',
  '/static/js/app.js',
  '/static/js/rural.js',
  '/static/manifest.webmanifest',
  '/static/icons/icon-192.png',
  '/static/icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/') || url.pathname === '/health') return;

  // Network first (always fresh when online), cached copy when offline.
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match('/')).then((hit) => hit || Response.error()))
  );
});
