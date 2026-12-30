// Offline-Speicher der App (Spezifikation 06, 6.4). Vorlage: vite.config.ts setzt VERSION, FILES und ENTRY beim Bauen ein.
const VERSION = '153f5cf38af4';
const FILES = ["./","assets/index-Bqh-vCU_.js","icon-180-v2.png","icon-512-v2.png","manifest.webmanifest"]; // alle Dateien der App, './' ist die Startseite
const ENTRY = 'assets/index-Bqh-vCU_.js'; // Programmdatei, auf die die Startseite verweisen muss
const PREFIX = 'rechner-v2-offline-';
const CACHE = PREFIX + VERSION;

// ganz oder gar nicht: schlägt eine Datei fehl, bleibt die bisherige Version in Betrieb
async function install() {
  const got = await Promise.all(FILES.map(async f => {
    const r = await fetch(new Request(f, { cache: 'reload' }));
    if (!r.ok) throw new Error(f + ': ' + r.status);
    if (f === './' && !(await r.clone().text()).includes(ENTRY)) throw new Error('Startseite passt nicht zum Programm');
    return [f, r];
  }));
  const c = await caches.open(CACHE);
  await Promise.all(got.map(([f, r]) => c.put(f, r)));
  await self.skipWaiting();
}
async function activate() {
  // nur eigene alte Speicher löschen, nicht den der alten App unter derselben Adresse
  for (const k of await caches.keys()) if (k.startsWith(PREFIX) && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
}
async function answer(req, key) {
  const c = await caches.open(CACHE);
  const hit = await c.match(key, { ignoreSearch: true });
  if (hit) return hit;
  // Speicher fehlt (z. B. vom System geräumt): aus dem Netz holen und wieder ablegen
  const r = await fetch(req);
  if (r.ok) await c.put(key, r.clone());
  return r;
}
self.addEventListener('install', e => e.waitUntil(install()));
self.addEventListener('activate', e => e.waitUntil(activate()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url), scope = self.registration.scope;
  if (e.request.method !== 'GET' || !url.href.startsWith(scope)) return;
  const path = (url.origin + url.pathname).slice(scope.length);
  if (path === 'sw.js') return;
  e.respondWith(answer(e.request, path === '' || path === 'index.html' ? './' : path));
});
