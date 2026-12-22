const V = 'revelion-13';
const F = ['./', 'index.html', 'style.css', 'calc.js', 'store.js', 'xlsx.js', 'program.js', 'data.js', 'config.js', 'app.js', 'dorinte.html', 'lista.html', 'nota.js', 'nume.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-180.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(F.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V && x.startsWith('revelion-')).map(x => caches.delete(x)))).then(() => self.clients.claim())));
/* fișierele aplicației: din telefon, imediat; versiunea nouă vine odată cu un sw.js nou */
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).catch(() => e.request.mode === 'navigate' ? caches.match('index.html') : Response.error())));
});
