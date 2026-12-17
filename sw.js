// HUNTER CORE · service worker v38
// Página y archivos propios (index.html, hunter.css, hunter.js, hunter-3d.js): primero internet, copia guardada solo si no hay conexión.
// Así nadie se queda con una versión vieja después de que subes cambios a GitHub.
const VERSION = 'hunter-v38-1';
const CORE = ['./', './index.html', './hunter.css', './hunter.js', './hunter-3d.js', './manifest.webmanifest', './icons/icons/icon-192.png', './icons/icons/icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => null)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (/\.supabase\.co$/.test(url.hostname) || url.hostname.endsWith('supabase.in')) return;
  if (/tile\.openstreetmap\.org$/.test(url.hostname)) return;
  if (req.mode === 'navigate' || url.origin === location.origin) {
    const key = req.mode === 'navigate' ? './index.html' : url.pathname;   // sin ?v= para que la copia offline sirva
    e.respondWith(fetch(req).then(r => {
      if (r && r.ok) { const cp = r.clone(); caches.open(VERSION).then(c => c.put(key, cp)); }
      return r;
    }).catch(() => caches.match(key).then(r => r || caches.match(req, { ignoreSearch: true })).then(r => r || caches.match('./index.html'))));
    return;
  }
  const cdn = /(cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com|cdn\.sheetjs\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(url.hostname);
  if (cdn) {
    e.respondWith(caches.open(VERSION).then(async c => {
      const hit = await c.match(req);
      const net = fetch(req).then(r => { if (r && (r.ok || r.type === 'opaque')) c.put(req, r.clone()); return r; }).catch(() => hit);
      return hit || net;
    }));
  }
});
