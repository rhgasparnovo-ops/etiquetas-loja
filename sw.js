const CACHE = 'balcao-v21';
const URLS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './components/header-ux.js',
  './components/drive-tools.js',
  './components/image-manager.js',
  './components/pdf-amanhecer.js',
  './manifest.json',
  './logo-balcao.png',
  './logo-amanhecer.png',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png'
];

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

  // Nunca intercetar chamadas de API, autenticação Google ou CDNs externas
  if (/workers\.dev|accounts\.google|googleapis|googleusercontent|gstatic|jsdelivr|unpkg|cdnjs/.test(url)) return;

  e.respondWith(
    fetch(e.request, { cache: 'no-cache' })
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
