// لمرابط — يحفظ ملفات التطبيق ليعمل دون إنترنت (عدا التسميع بالصوت والاستماع)
const CACHE = 'lumrabutt-v5';
const FILES = ['./', './index.html', './warsh.json', './suras.json', './warsh.woff2',
  './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png',
  './fonts/amiri-arabic-400.woff2', './fonts/amiri-arabic-700.woff2', './fonts/amiri-latin-400.woff2', './fonts/amiri-latin-700.woff2', './fonts/plex-arabic-300.woff2', './fonts/plex-arabic-400.woff2', './fonts/plex-arabic-600.woff2', './fonts/plex-arabic-700.woff2', './fonts/plex-latin-300.woff2', './fonts/plex-latin-400.woff2', './fonts/plex-latin-600.woff2', './fonts/plex-latin-700.woff2', './fonts/ruqaa-arabic-700.woff2', './fonts/ruqaa-latin-700.woff2'];
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(path => new Request(path, {cache:'reload'})))));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('lumrabutt-') && k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const mine = url.origin === location.origin, font = FONT_HOSTS.includes(url.hostname);
  if (!mine && !font) return;               // recitation audio and everything else go straight to the network
  e.respondWith(
    caches.open(CACHE).then(c => c.match(e.request, {ignoreSearch: true})).then(hit => hit || fetch(e.request).then(res => {
      if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.open(CACHE).then(c => c.match('./index.html'))))
  );
});
