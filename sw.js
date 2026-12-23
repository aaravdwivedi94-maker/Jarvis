// Service worker for Jarvis and the Shop Manager.
// Online: always fetches the newest page and keeps a copy. Offline: shows the last copy, so the shop software still opens without internet.
// Only pages and files from this same site are kept. Nothing from Google, Supabase or any other site is ever stored.
const CACHE = "app-v2";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== self.location.origin) return;
  e.respondWith((async () => {
    try {
      const res = await fetch(r);
      if (res.ok && res.type === "basic") { const c = await caches.open(CACHE); c.put(r, res.clone()).catch(() => {}); }
      return res;
    } catch (err) {
      const hit = await caches.match(r, {ignoreSearch: true, ignoreVary: true});
      if (hit) return hit;
      throw err;
    }
  })());
});
// The page asks us to keep a copy of itself right away, so it works offline from its first visit.
self.addEventListener("message", e => {
  const u = e.data && e.data.cache;
  if (typeof u !== "string" || new URL(u, self.location.href).origin !== self.location.origin) return;
  e.waitUntil(caches.open(CACHE).then(c => c.add(new Request(u, {cache: "reload"}))).catch(() => {}));
});
