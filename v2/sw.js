/* sw.js — keeps the game on the phone. Written by tools/make-web.cjs, do not edit in the website. */
const NAME = 'zelij-v2', CORE = NAME + '-b753a946ad', MUSIC = NAME + '-music-0738779486', FILES = ["./","css/style.css","fonts/baloo-arabic.woff2","fonts/baloo-latin.woff2","fonts/tifinagh.woff2","icons/apple.png","icons/icon-192.png","icons/icon-512.png","icons/mask-512.png","img/fennec-annaba.webp","img/fennec-bechar.webp","img/fennec-biskra.webp","img/fennec-eloued.webp","img/fennec-guelma.webp","img/fennec-jijel.webp","img/fennec-mostaganem.webp","img/fennec-setif.webp","img/fennec-tamanrasset.webp","img/fennec-tipaza.webp","js/art.js","js/audio.js","js/content.js","js/game.js","js/geo.js","js/guide.js","js/levels.js","js/main.js","js/patterns.js","js/pictures.js","js/places.js","js/scene.js","js/stops.js","js/ui.js","js/web.js","js/world.js","lib/three.min.js","manifest.webmanifest"];
self.addEventListener('install', e => e.waitUntil(caches.open(CORE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
/* the two journeys share one address: each one only clears its own old copies */
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(NAME + '-') && k !== CORE && k !== MUSIC).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin || r.headers.has('range')) return;
  const page = r.mode === 'navigate', key = page ? './' : r;
  e.respondWith((async () => {
    const hit = await (await caches.open(CORE)).match(key, { ignoreSearch: true }); if (hit) return hit;
    /* a melody is kept the first time its city is visited */
    if (u.pathname.endsWith('.mp3')) { const c = await caches.open(MUSIC), old = await c.match(r); if (old) return old; const f = await fetch(r); if (f.status === 200) e.waitUntil(c.put(r, f.clone())); return f; }
    return fetch(r);
  })());
});
