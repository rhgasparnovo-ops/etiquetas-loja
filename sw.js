const CACHE = 'balcao-v2';
const URLS = ['./', './index.html', './manifest.json'];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(URLS).catch(() => {}))
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = e.request.url;

  // Não interceptar API/Google/CDNs externas
  if (/workers\.dev|accounts\.google|googleapis|googleusercontent|gstatic|jsdelivr|unpkg|cdnjs/.test(url)) return;

  // Network-first: tenta sempre a rede; só usa cache se offline/erro
  e.respondWith(
    fetch(e.request, { cache: 'no-store' })
      .then(net => {
        if (net && net.status === 200 && net.type === 'basic') {
          const clone = net.clone();
          caches.open(CACHE).then(c => c.put(e.request, clone)).catch(() => {});
        }
        return net;
      })
      .catch(() =>
        caches.match(e.request, { ignoreSearch: true })
          .then(cached => cached || (e.request.mode === 'navigate' ? caches.match('./index.html') : null))
          .then(res => res || new Response('', { status: 503 }))
      )
  );
});
