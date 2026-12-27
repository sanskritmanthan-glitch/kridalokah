// The film service. Films are streamed in short encrypted pieces; there is no film file to download.
//   /api/film/<id>/open         → may this film be played now? if so, a pass valid for six hours
//   /api/film/<id>/<list>.m3u8  → playlists, only with a pass
//   /api/film/<id>/key          → the key that unlocks the pieces, only with a pass
//   /api/film/<id>/<lang>.vtt   → captions, only with a pass
// Settings on Cloudflare (never in this public repository):
//   FILMS        private R2 bucket: <id>/master.m3u8, <id>/v720.m3u8 …, <id>/key.bin, <id>/en.vtt …
//   MEDIA_BASE   public address of the bucket with the encrypted pieces: <MEDIA_BASE>/<id>/…
//   FILM_SECRET  long random text that signs the passes
//   FILM_REVIEW  optional: the owner's code to watch a film before it opens (typed at /films/<id>?private, sent in a header)
// If any of them is missing, every film stays closed.
import { film, isOpen } from "../../../shared/films-data.js";

const HOURS = 6;
const head = (type, extra) => ({ "Content-Type": type, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff", "X-Robots-Tag": "noindex", ...extra });
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: head("application/json; charset=utf-8") });
const deny = (status = 403) => new Response("Not available", { status, headers: head("text/plain; charset=utf-8") });

async function sign(secret, text) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return [...new Uint8Array(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(text)))].map(b => b.toString(16).padStart(2, "0")).join("");
}
const same = (a, b) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
async function valid(secret, id, t) {
  const [exp, mac] = String(t || "").split(".");
  if (!exp || !mac || !(+exp > Date.now())) return false;
  return same(mac, await sign(secret, id + "|" + exp));
}

export async function onRequestGet({ request, env, params }) {
  const url = new URL(request.url), [id, name, more] = params.path || [];
  const f = film(id);
  if (!f || !name || more) return deny(404);
  const ready = env.FILMS && env.MEDIA_BASE && env.FILM_SECRET;
  const site = request.headers.get("Sec-Fetch-Site");
  if (site && site !== "same-origin") return deny();

  if (name === "open") {
    const review = env.FILM_REVIEW && same(request.headers.get("X-Film-Review") || "", env.FILM_REVIEW);
    if (!ready || !(isOpen(f) || review)) return json({ open: false, release: f.release });
    if (!(await env.FILMS.head(id + "/master.m3u8"))) return json({ open: false, release: f.release });
    const exp = Date.now() + HOURS * 36e5, t = exp + "." + await sign(env.FILM_SECRET, id + "|" + exp);
    return json({ open: true, src: `/api/film/${id}/master.m3u8?t=${t}`, t });
  }

  if (!ready) return deny(503);
  const t = url.searchParams.get("t");
  if (!(await valid(env.FILM_SECRET, id, t))) return deny();

  if (name === "key") {
    const o = await env.FILMS.get(id + "/key.bin");
    return o ? new Response(o.body, { headers: head("application/octet-stream") }) : deny(404);
  }
  if (/^[a-z]{2}\.vtt$/.test(name)) {
    const o = await env.FILMS.get(`${id}/${name}`);
    return o ? new Response(o.body, { headers: head("text/vtt; charset=utf-8") }) : deny(404);
  }
  if (/^[\w-]+\.m3u8$/.test(name)) {
    const o = await env.FILMS.get(`${id}/${name}`);
    if (!o) return deny(404);
    const base = env.MEDIA_BASE.replace(/\/$/, "");
    const out = (await o.text()).split("\n").map(l => {
      l = l.trim();
      if (l.startsWith("#EXT-X-KEY")) return l.replace(/URI="[^"]*"/, `URI="/api/film/${id}/key?t=${t}"`);
      if (!l || l[0] === "#") return l;
      return l.endsWith(".m3u8") ? `/api/film/${id}/${l}?t=${t}` : `${base}/${id}/${l}`;
    }).join("\n");
    return new Response(out, { headers: head("application/vnd.apple.mpegurl") });
  }
  return deny(404);
}
