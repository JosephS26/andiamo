/* Keeps a copy of the app on the phone, so it opens without internet. VERSION is filled in by build.js */
const V = 'c60875cee9', SHELL = 'andiamo-app-' + V, SOUND = 'andiamo-audio-00b5ef8ba5', FONT = 'andiamo-fonts', FILES = ['./', 'audio/clips.js', 'css/app.css', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'js/app.js', 'js/art.js', 'js/core.js', 'js/course-a.js', 'js/course-b.js', 'js/course-c.js', 'js/games.js', 'js/home.js', 'js/lesson.js', 'js/voice.js', 'manifest.webmanifest'];
self.addEventListener('install', e => e.waitUntil(caches.open(SHELL).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('andiamo-') && ![SHELL, SOUND, FONT].includes(k)).map(k => caches.delete(k)))).then(() => self.clients.claim())));
const first = async (name, req) => { const c = await caches.open(name), hit = await c.match(req, { ignoreVary: true }); if (hit) return hit; const r = await fetch(req); if (r.status === 200) c.put(req, r.clone()); return r; };
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET') return;
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) return e.respondWith(first(FONT, e.request));
  if (u.origin !== location.origin) return;
  if (u.pathname.endsWith('.mp3')) return e.respondWith(first(SOUND, e.request));
  /* the app itself comes from the copy; a new version replaces the copy as a whole */
  e.respondWith(caches.open(SHELL).then(c => c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
