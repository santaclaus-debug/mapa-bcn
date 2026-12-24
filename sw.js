// Guarda la app en el móvil para que abra rápido y también con mala cobertura. El mapa, las calles y los paseos siguen pidiéndose por internet.
const CACHE = 'mapa-bcn-2';
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['./', './transit.json']))); });
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('mapa-bcn-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const fresh = () => fetch(e.request).then((r) => { if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, copy))); } return r; });
  // lo de assets/ lleva la versión en el nombre: lo guardado siempre vale; lo demás, primero lo nuevo
  if (url.pathname.includes('/assets/')) e.respondWith(caches.match(e.request).then((r) => r ?? fresh()));
  else e.respondWith(fresh().catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r ?? (e.request.mode === 'navigate' ? caches.match('./') : undefined)).then((r) => r ?? Response.error())));
});
