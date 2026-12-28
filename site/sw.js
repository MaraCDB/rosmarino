const CACHE = 'rosmarino-1';
const FILES = [
  './', 'data.js', 'device.js', 'frame.js', 'game.js', 'index.html', 'logo.svg', 'manifest.webmanifest', 'rules.js', 'save.js', 'style.css',
  'art/album.js', 'art/draw.js', 'art/food.js', 'art/kitchen.js', 'art/people.js', 'art/places.js',
  'screens/album.js', 'screens/character.js', 'screens/dining.js', 'screens/garden.js', 'screens/kitchen.js', 'screens/pantry.js', 'screens/shops.js', 'screens/title.js', 'screens/words.js',
  'font/LICENZA-bagel-fat-one.txt', 'font/LICENZA-lexend.txt', 'font/bagel-fat-one.woff2', 'font/lexend.woff2',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE)
    .then((cache) => cache.addAll(FILES.map((file) => new Request(file, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((key) => key.startsWith('rosmarino-') && key !== CACHE).map((key) => caches.delete(key))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith(caches.open(CACHE).then(async (cache) => {
    const saved = await cache.match(request, { ignoreSearch: true });
    const fresh = fetch(request, { cache: 'no-cache' }).then(async (response) => {
      if (response.ok) await cache.put(request, response.clone());
      return response;
    });
    if (!saved) return fresh;
    event.waitUntil(fresh.catch(() => {}));
    return saved;
  }));
});
