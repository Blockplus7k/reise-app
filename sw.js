// Offline: App-Dateien + Bibliotheken cachen, Kartenkacheln beim Ansehen merken
// Bei jedem Update V hier UND die ?v=… in index.html erhöhen (sonst mischt der Browser alte und neue Dateien)
const V = "22", APP = "reise-app-v" + V, FOTOS = "fotos-v1", TILES = "tiles-v1";
const DATEIEN = ["./", "index.html", "app.js?v=" + V, "db.js?v=" + V, "style.css?v=" + V, "manifest.webmanifest", "icon-180.png", "laender.js?v=" + V, "sync.js?v=" + V, "welt.geojson", "web.json", "orte.json", "reisen.json",
  "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css", "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js",
  "https://unpkg.com/leaflet.markercluster@1.5.3/dist/MarkerCluster.css", "https://unpkg.com/leaflet.markercluster@1.5.3/dist/MarkerCluster.Default.css",
  "https://unpkg.com/leaflet.markercluster@1.5.3/dist/leaflet.markercluster.js", "https://cdn.jsdelivr.net/npm/exifr@7.1.3/dist/lite.umd.js"];
self.addEventListener("install", (e) => e.waitUntil(caches.open(APP).then((c) => c.addAll(DATEIEN.map((d) => (d.startsWith("http") ? d : new Request(d, { cache: "reload" }))))).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("reise-app-") && k !== APP).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.hostname.includes("nominatim") || u.hostname === "api.github.com") return;
  if (u.pathname.includes("/fotos/")) { e.respondWith(caches.open(FOTOS).then(async (c) => (await c.match(e.request)) || fetch(e.request).then((r) => { if (r.ok) c.put(e.request, r.clone()); return r; }))); return; }
  if (u.hostname.endsWith("tile.openstreetmap.de")) {
    e.respondWith(caches.open(TILES).then(async (c) => (await c.match(e.request)) || fetch(e.request).then((r) => { if (r.ok) c.put(e.request, r.clone()); return r; })));
    return;
  }
  // App-Dateien: erst Netz (Updates), sonst Cache
  e.respondWith(fetch(e.request, u.origin === location.origin ? { cache: "no-cache" } : {}).then((r) => { if (r.ok) { const k = r.clone(); caches.open(APP).then((c) => c.put(e.request, k)); } return r; }).catch(() => caches.match(e.request)));
});
