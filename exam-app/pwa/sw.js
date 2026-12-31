/* Deadline Dost service worker: offline app shell, fresh date feed, background checks. */
const VERSION = "ea-v36";
try { importScripts("data.js"); } catch {} // exam names for background notifications
// The "boot" feature modules (MODS.boot in index.html) load right after first paint, so they are precached with the shell.
// Guide/Study modules and their data files (mods/*.js) are cached by the fetch handler below the first time they load.
const SHELL = ["./", "index.html", "data.js", "syllabus.js", "careers.js", "cutoffs.js", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-180.png", "icons/upi-qr.jpg",
  "mods/kit.js", "mods/facts-data.js", "mods/apply.js", "mods/exam-tools.js", "mods/paths-guide.js", "mods/today.js", "mods/examday.js"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== "ea-state").map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin || url.pathname.startsWith("/api/")) return; // live server answers, never cached
  // The static exam pages, About page, sitemap and robots.txt are for search and sharing: always fetched fresh,
  // so an old copy can never show an out-of-date exam date.
  if (/^\/(exam|about|privacy|widget|sd)\//.test(url.pathname) || /^\/(sitemap\.xml|robots\.txt|llms\.txt)$/.test(url.pathname)) return;
  if (url.pathname.endsWith("/updates.json")) {
    // Network first, so new dates show at once; fall back to the last copy offline.
    e.respondWith(fetch(e.request).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(VERSION).then(c => c.put("updates.json", copy)); }
      return r;
    }).catch(() => caches.match("updates.json").then(r => r || new Response("offline", { status: 503 })))); // no saved copy: the page falls back to its own
    return;
  }
  // App files: cache first, refresh in the background. boards/*.js and guides/*.js (topic explanations) are
  // not precached: each is stored here the first time a student opens that subject, so it works offline after.
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => {
    const net = fetch(e.request).then(r => {
      // Pages opened with a query are not stored in the cache.
      if (r.ok && !url.search) { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); }
      return r;
    }).catch(() => hit || caches.match("index.html"));
    return hit || net;
  }));
});

/* Background check (Android Chrome, installed app, periodic sync allowed). */
async function checkDates() {
  const stRes = await caches.open("ea-state").then(c => c.match("state.json"));
  if (!stRes) return;
  const st = await stRes.json();
  const follows = new Set(st.follows || []), seen = new Set(st.seen || []);
  if (!follows.size) return;
  const r = await fetch("updates.json", { cache: "no-cache" });
  if (!r.ok) return;
  const feed = await r.json();
  const fresh = (Array.isArray(feed.updates) ? feed.updates : []).filter(u => u && follows.has(u.exam) && !seen.has(u.id));
  for (const u of fresh.slice(0, 5)) {
    const ex = (self.EXAMS || []).find(x => x.id === u.exam);
    await self.registration.showNotification(ex ? `${ex.n}: new date announced` : "New exam date announced", {
      body: String(u.text || "").slice(0, 160), tag: String(u.id), icon: "icons/icon-192.png", data: { url: "./#alerts" }
    });
    seen.add(u.id);
  }
  st.seen = [...seen];
  await caches.open("ea-state").then(c => c.put("state.json", new Response(JSON.stringify(st), { headers: { "Content-Type": "application/json" } })));
}
self.addEventListener("periodicsync", e => { if (e.tag === "check-dates") e.waitUntil(checkDates().catch(() => {})); });

/* Real push (phase 2, Firebase Cloud Messaging or Web Push): show what the server sends. */
self.addEventListener("push", e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(String(d.title || "Deadline Dost"), {
    body: String(d.body || "A new exam date was announced."), icon: "icons/icon-192.png", data: { url: "./#alerts" }
  }));
});

self.addEventListener("notificationclick", e => {
  e.notification.close();
  const target = new URL((e.notification.data && e.notification.data.url) || "./#alerts", self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
    for (const c of list) if (c.url.startsWith(self.registration.scope)) { c.navigate(target); return c.focus(); }
    return self.clients.openWindow(target);
  }));
});
