// Intake of finished films into the storage. PREVIEW ONLY: works only where the MEDIA bucket is bound; not for the live site.
// It copies only from one pinned commit of this repository, so calling it can do nothing else.
//   /api/film-in/pub       → the public half of a key pair; the private half stays in the private bucket
//   /api/film-in/seal      → opens the sealed parcel (keys, playlists, captions) into the private bucket
//   /api/film-in/take?i=N  → copies parcel N of encrypted pieces into the media bucket, checking each by MD5
const PIN = "c8dcc3a77331d078e2ac09e7d58b27137d757023";            // commit of branch film-intake
const RAW = `https://raw.githubusercontent.com/sanskritmanthan-glitch/kridalokah/${PIN}/`;
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
const KEY = "_intake/key.json", ALG = { name: "RSA-OAEP", hash: "SHA-256" };
const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
export async function onRequestGet({ request, env, params }) {
  if (!env.MEDIA || !env.FILMS) return new Response("Not available", { status: 404 });
  const [what] = params.path || [], url = new URL(request.url);
  if (what === "pub") {
    let k = await (await env.FILMS.get(KEY))?.json();
    if (!k) {
      const p = await crypto.subtle.generateKey({ ...ALG, modulusLength: 3072, publicExponent: new Uint8Array([1, 0, 1]) }, true, ["encrypt", "decrypt"]);
      k = { pub: await crypto.subtle.exportKey("jwk", p.publicKey), prv: await crypto.subtle.exportKey("jwk", p.privateKey) };
      await env.FILMS.put(KEY, JSON.stringify(k));
    }
    return json({ n: k.pub.n, e: k.pub.e });
  }
  if (!PIN) return json({ error: "nothing pinned" }, 409);
  if (what === "seal") {
    const s = await (await fetch(RAW + "seal.json")).json(), k = await (await env.FILMS.get(KEY)).json();
    const prv = await crypto.subtle.importKey("jwk", k.prv, ALG, false, ["decrypt"]);
    const aes = await crypto.subtle.importKey("raw", await crypto.subtle.decrypt(ALG, prv, b64(s.key)), "AES-GCM", false, ["decrypt"]);
    const files = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: b64(s.iv) }, aes, b64(s.data))));
    for (const [name, data] of Object.entries(files)) await env.FILMS.put(name, b64(data));
    return json({ ok: Object.keys(files).length });
  }
  if (what === "take") {
    const m = await (await fetch(RAW + "manifest.json")).json(), i = +url.searchParams.get("i"), p = m[i];
    if (!p) return json({ done: true, parcels: m.length });
    const r = await fetch(RAW + p.file); if (!r.ok) return json({ error: "source " + r.status }, 502);
    const buf = await r.arrayBuffer(); let at = 0, bad = [];
    for (const [name, size, md5] of p.pieces) {
      const o = await env.MEDIA.put(name, new Uint8Array(buf, at, size), { httpMetadata: { contentType: "video/mp2t", cacheControl: "public, max-age=31536000, immutable" } });
      at += size; if (o.etag !== md5) bad.push(name);
    }
    return json({ i, parcels: m.length, put: p.pieces.length, bad });
  }
  // /api/film-in/join?id=<film> → puts the common opening before a film that is already stored; the first list and captions stay as *.film.*
  if (what === "join") {
    const id = url.searchParams.get("id") || "", oj = /^[a-z]+$/.test(id) && await env.FILMS.get(`${id}/opening.json`);
    if (!oj) return json({ error: "no opening for " + id }, 404);
    const o = await oj.json(), done = [];
    const first = async (a, b) => { const k = await env.FILMS.get(b); if (k) return k.text(); const n = await env.FILMS.get(a); if (!n) return null; const t = await n.text(); await env.FILMS.put(b, t); return t; };
    for (const v of ["v0", "v1"]) {
      const t = await first(`${id}/${v}.m3u8`, `${id}/${v}.film.m3u8`);
      if (!t || !/IV=0x/.test(t) || t.includes("DISCONTINUITY")) return json({ error: "list " + v }, 409);
      const n = joinLists(o["o" + v[1]], t); await env.FILMS.put(`${id}/${v}.m3u8`, n); done.push([v, total(t), total(n)]);
    }
    const off = total(o.o0);
    for (const l of ["sa", "en", "hi", "te"]) { const t = await first(`${id}/${l}.vtt`, `${id}/${l}.film.vtt`); if (t) { await env.FILMS.put(`${id}/${l}.vtt`, later(t, off)); done.push([l, (t.match(/-->/g) || []).length]); } }
    return json({ id, off, done });
  }
  return new Response("Not available", { status: 404 });
}
const HEAD = /^#(EXTM3U|EXT-X-(VERSION|TARGETDURATION|MEDIA-SEQUENCE|PLAYLIST-TYPE|ENDLIST|ALLOW-CACHE))/;
export const total = t => Math.round([...t.matchAll(/#EXTINF:([\d.]+)/g)].reduce((a, m) => a + +m[1], 0) * 1000) / 1000;
export function joinLists(a, b) {
  const body = t => t.split("\n").map(l => l.trim()).filter(l => l && !HEAD.test(l)).join("\n"), top = Math.ceil(Math.max(...[...(a + b).matchAll(/#EXTINF:([\d.]+)/g)].map(m => +m[1])));
  return `#EXTM3U\n#EXT-X-VERSION:3\n#EXT-X-TARGETDURATION:${top}\n#EXT-X-MEDIA-SEQUENCE:0\n#EXT-X-PLAYLIST-TYPE:VOD\n${body(a)}\n#EXT-X-DISCONTINUITY\n${body(b)}\n#EXT-X-ENDLIST\n`;
}
export const later = (t, off) => t.replace(/(\d+):(\d\d):(\d\d)\.(\d{3})(?= -->)|(?<=--> )(\d+):(\d\d):(\d\d)\.(\d{3})/g, m => { const [h, n, s] = m.split(":"), x = Math.round((+h * 3600 + +n * 60 + +s + off) * 1000), p = (v, k = 2) => String(v).padStart(k, "0"); return `${p(Math.floor(x / 36e5))}:${p(Math.floor(x / 6e4) % 60)}:${p(Math.floor(x / 1e3) % 60)}.${p(x % 1000, 3)}`; });
