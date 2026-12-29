// The film service. Films are streamed in short encrypted pieces; there is no film file to download.
//   /api/film/<id>/open         → may this film be played now? if so, a pass valid for six hours
//   /api/film/<id>/<list>.m3u8  → playlists, only with a pass
//   /api/film/<id>/key          → the key that unlocks the pieces, only with a pass
//   /api/film/<id>/<lang>.vtt   → captions, only with a pass
// Settings on Cloudflare (never in this public repository):
//   FILMS        private R2 bucket: <id>-hd/master.m3u8, <id>-hd/v0.m3u8 …, <id>/key.bin, <id>/key2.bin, <id>/en.vtt …
//   MEDIA_BASE   public address of the bucket with the encrypted pieces: <MEDIA_BASE>/<id>/…
//   FILM_SECRET  long random text that signs the passes
//   FILM_REVIEW  optional: the owner's code to watch a film before it opens (typed at /films/<id>?private, sent in a header)
// If any of them is missing, every film stays closed.
import { film, isOpen, store } from "../../../shared/films-data.js";
import { sign, same, valid } from "../_pass.js";

const HOURS = 6;
const head = (type, extra) => ({ "Content-Type": type, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff", "X-Robots-Tag": "noindex", ...extra });
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: head("application/json; charset=utf-8") });
const deny = (status = 403) => new Response("Not available", { status, headers: head("text/plain; charset=utf-8") });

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
    if (!(await env.FILMS.head(store(id) + "/master.m3u8"))) return json({ open: false, release: f.release });
    const exp = Date.now() + HOURS * 36e5, t = exp + "." + await sign(env.FILM_SECRET, id + "|" + exp);
    return json({ open: true, src: `/api/film/${id}/master.m3u8?t=${t}`, t });
  }

  if (!ready) return deny(503);
  const t = url.searchParams.get("t");
  if (!(await valid(env.FILM_SECRET, id, t))) return deny();

  if (name === "key" || name === "key2") {     // key2 unlocks the common opening that stands before the film
    const o = await env.FILMS.get(`${store(id)}/${name}.bin`);
    return o ? new Response(o.body, { headers: head("application/octet-stream") }) : deny(404);
  }
  if (/^[a-z]{2}\.vtt$/.test(name)) {
    const o = await env.FILMS.get(`${store(id)}/${name}`);
    return o ? new Response(o.body, { headers: head("text/vtt; charset=utf-8") }) : deny(404);
  }
  if (/^[\w-]+\.m3u8$/.test(name)) {
    const o = await env.FILMS.get(`${store(id)}/${name}`);
    if (!o) return deny(404);
    const base = env.MEDIA_BASE.replace(/\/$/, "");
    const out = (await o.text()).split("\n").map(l => {
      l = l.trim();
      if (l.startsWith("#EXT-X-KEY")) return l.replace(/URI="([^"]*)"/, (_, k) => `URI="/api/film/${id}/${k === "key2" ? k : "key"}?t=${t}"`);
      if (!l || l[0] === "#") return l;
      return l.endsWith(".m3u8") ? `/api/film/${id}/${l}?t=${t}` : `${base}/${store(id)}/${l}`;
    }).join("\n");
    return new Response(out, { headers: head("application/vnd.apple.mpegurl") });
  }
  return deny(404);
}
