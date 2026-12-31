/* Krīḍālokaḥ service worker
   - Pages and code (HTML, JS, CSS, JSON): network first, so an update is seen at once;
     the saved copy is used when offline (or when the network is too slow).
   - Pictures, fonts and sound: served from the saved copy at once and refreshed in the background.
   - Every game page you open is saved, with the art it names, so it can be played again offline. */
const CORE = "kl-core-v3";        // the shell: home page, offline page, icons
const GAMES = "kl-games";         // grows as games are played; kept across updates
const MAX_ENTRIES = 4000;
const CORE_FILES = [
  "/", "/films", "/stories", "/games", "/offline.html", "/manifest.webmanifest", "/favicon.svg",
  "/shared/app.js",
  "/app/assets.json", "/app/icon-96.png", "/app/icon-192.png", "/app/icon-512.png", "/app/icon-maskable-512.png", "/app/apple-touch-icon.png"
];
const MEDIA = /\.(webp|png|jpe?g|gif|svg|ico|woff2?|ttf|otf|mp3|ogg|wav|m4a)$/i;
const FONT_HOSTS = ["fonts.googleapis.com", "fonts.gstatic.com"];

self.addEventListener("install", e => {
  e.waitUntil((async () => {
    const c = await caches.open(CORE);
    await Promise.all(CORE_FILES.map(u => c.add(new Request(u, { cache: "reload" })).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith("kl-core-") && k !== CORE) await caches.delete(k);
    await self.clients.claim();
  })());
});

const cacheable = r => r && r.ok && r.status === 200 && (r.type === "basic" || r.type === "cors");
let puts = 0;
async function save(key, res) {
  const c = await caches.open(GAMES);
  await c.put(key, res);
  if (++puts % 40 === 0) trim();
}
async function trim() {
  const c = await caches.open(GAMES), keys = await c.keys();
  for (let i = 0; i < keys.length - MAX_ENTRIES; i++) await c.delete(keys[i]);
}
function timeout(ms) { return new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), ms)); }
// A saved response that was redirected cannot answer a page load as it is; copy it.
function clean(res) {
  if (!res || !res.redirected) return res;
  return res.blob().then(b => new Response(b, { status: res.status, statusText: res.statusText, headers: res.headers }));
}
// /x.html and /x are the same page on this host (clean URLs); /x/ is /x/index.html.
function pageKeys(url) {
  const p = url.pathname, o = url.origin, out = [o + p];
  if (p.endsWith(".html")) out.push(o + p.slice(0, -5));
  else if (p.endsWith("/")) { out.push(o + p + "index.html"); if (p.length > 1) out.push(o + p.slice(0, -1)); }
  else if (!/\.[a-z0-9]+$/i.test(p)) { out.push(o + p + ".html"); out.push(o + p + "/"); }
  if (p === "/" || p === "/index.html") out.push(o + "/");
  return out;
}
async function findPage(url) {
  for (const k of pageKeys(url)) {
    const r = (await caches.match(k, { ignoreSearch: true }));
    if (r) return clean(r);
  }
  return null;
}
// Save everything a game uses: the files listed for it in /app/assets.json, plus any file the page names.
let LIST = null, LIST_AT = 0;
async function assetList() {
  if (LIST && Date.now() - LIST_AT < 6e5) return LIST;
  try {
    const r = await fetch("/app/assets.json", { cache: "no-cache" });
    if (cacheable(r)) { await (await caches.open(CORE)).put("/app/assets.json", r.clone()); LIST = await r.json(); LIST_AT = Date.now(); return LIST; }
  } catch (e) {}
  const c = await caches.match("/app/assets.json");
  return LIST = c ? await c.json() : {};
}
async function warm(html, url) {
  const urls = new Set(), key = url.pathname.replace(/\/index\.html$/, "/").replace(/\.html$/, "");
  for (const u of ((await assetList())[key] || [])) urls.add(new URL(u, url.origin).href);
  for (const m of html.matchAll(/["'(]((?:\/[\w.\-]+)+\.(?:webp|png|jpe?g|svg|js|css|json|mp3|ogg))["')?]/gi)) {
    if (urls.size >= 400) break;
    urls.add(new URL(m[1], url.href).href);
  }
  const c = await caches.open(GAMES);
  for (const u of urls) {
    if (await caches.match(u)) continue;
    try { const r = await fetch(u); if (cacheable(r)) await c.put(u, r); } catch (e) { return; }
  }
}

async function page(e, req, url) {
  const saved = findPage(url);
  try {
    const net = fetch(req);
    const res = await Promise.race([net, saved.then(s => s ? timeout(4000) : new Promise(() => {}))]);
    if (cacheable(res)) {
      const copy = res.clone(), key = url.origin + url.pathname;
      e.waitUntil((async () => {
        const text = await copy.clone().text();
        await save(key, copy);
        if (!/^\/(offline\.html)?$/.test(url.pathname)) await warm(text, url);
      })());
    }
    return res;
  } catch (err) {
    return (await saved) || (await caches.match("/offline.html")) ||
      new Response("<h1>Offline</h1>", { headers: { "Content-Type": "text/html; charset=utf-8" } });
  }
}

async function code(e, req) {          // network first, and ask the server whether the browser's own copy is still the newest
  const saved = caches.match(req);
  try {
    const res = await Promise.race([fetch(req, { cache: "no-cache" }), saved.then(s => s ? timeout(4000) : new Promise(() => {}))]);
    if (cacheable(res)) e.waitUntil(save(req, res.clone()));
    return res;
  } catch (err) {
    const s = await saved;
    if (s) return s;
    throw err;
  }
}

async function media(e, req) {         // saved copy first, refreshed in the background
  const hit = await caches.match(req);
  const update = fetch(req).then(res => { if (cacheable(res)) return save(req, res.clone()).then(() => res); return res; });
  if (hit) { e.waitUntil(update.catch(() => {})); return hit; }
  return update;
}

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || req.headers.has("range")) return;
  const url = new URL(req.url);
  const same = url.origin === self.location.origin;
  if (!same && !FONT_HOSTS.includes(url.hostname)) return;
  if (same && (url.pathname === "/sw.js" || url.pathname.startsWith("/api/") || /^\/films-tr(ial|ailer)\//.test(url.pathname))) return;   // films are streamed, never saved
  if (req.mode === "navigate") return e.respondWith(page(e, req, url));
  if (!same || MEDIA.test(url.pathname)) return e.respondWith(media(e, req));
  e.respondWith(code(e, req));
});
