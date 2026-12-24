// Lets Gains open without internet after the first visit.
// It tries the website first, and uses its saved copy of the app's files when that fails.
// It never sees your entries: those stay in the browser's own storage, encrypted.
// Other apps share einst3inm.github.io, so it only ever opens and deletes caches whose names start with "gains-".
const PREFIX = 'gains-', CACHE = PREFIX + 'v2';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png', './icon-512-maskable.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.registration.scope)) return;
  const saved = () => caches.open(CACHE).then((c) => c.match(req, { ignoreSearch: true }).then((hit) => hit || (req.mode === 'navigate' ? c.match('./index.html') : undefined)));
  // Weak gym signal: after 3 seconds, open the saved copy instead of waiting
  e.respondWith(new Promise((done) => {
    const late = setTimeout(() => saved().then((r) => r && done(r)), 3000);
    fetch(req).then((res) => {
      clearTimeout(late);
      if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(req, copy))); }
      done(res);
    }).catch(() => { clearTimeout(late); saved().then((r) => done(r || Response.error())); });
  }));
});
