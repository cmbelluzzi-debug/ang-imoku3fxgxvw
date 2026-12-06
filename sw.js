/* Angolon service worker: offline support for the site's own files only.
   - Caches site pages and assets from this origin (stale-while-revalidate; pages network-first).
   - Never caches other origins, video, range requests or anything but GET. Student answers, progress and feedback live in the browser's localStorage and are never touched or cached here.
   - A new version activates immediately; pages show a "new version ready" notice. Bump SW_VERSION on every release (tools/stamp_build.py does it). */
const SW_VERSION = 'angolon-sw-20261205-15', CORE = ['./', 'classroom/', 'classroom/classroom.css?v=1', 'classroom/classroom.js?v=1', 'shared/js/voice-hub.js', 'shared/js/search.js', 'shared/css/search.css', 'data/search-index.js', 'offline.html', 'shared/css/angolon.css', 'shared/css/identity.css?v=7', 'shared/css/platform.css', 'shared/css/home-v2.css', 'shared/css/nav2.css', 'shared/css/chrisler-voice.css', 'shared/js/mini-teach.js', 'shared/css/mini2.css', 'shared/js/chrisler-voice.js', 'shared/media/angolon-logo-original.webp', 'shared/media/chrisler-original.webp', 'shared/media/mini-original.webp', 'shared/js/angolon.js', 'shared/js/titan-kb.js', 'shared/js/titan.js', 'shared/js/audio-registry.js', 'config/site.config.js', 'i18n/i18n.bundle.js', 'data/site-index.js', 'shared/media/angolon-logo-v3-sm.webp', 'shared/icons/icon-192.png', 'manifest.webmanifest'];
self.addEventListener('install', e => { e.waitUntil(caches.open(SW_VERSION).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => null)))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('angolon-sw-') && k !== SW_VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || r.headers.has('range') || /\.(mp4|webm)$/i.test(u.pathname) || u.pathname.endsWith('/sw.js') || u.pathname.endsWith('version.json')) return;
  const isPage = r.mode === 'navigate' || /\.html?$/i.test(u.pathname) || u.pathname.endsWith('/') || /\.json$/i.test(u.pathname) || /\/audio\//.test(u.pathname);  /* network-first: new recordings and the audio library list show up at once */
  if (isPage) { e.respondWith(fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(SW_VERSION).then(ch => ch.put(r, c)); } return res; }).catch(() => caches.match(r).then(m => m || caches.match('offline.html')))); return; }
  e.respondWith(caches.match(r).then(m => { const net = fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(SW_VERSION).then(ch => ch.put(r, c)); } return res; }).catch(() => m); return m || net; }));
});
