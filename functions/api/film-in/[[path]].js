// Intake of finished films into the storage. PREVIEW ONLY: works only where the MEDIA bucket is bound; not for the live site.
// It copies only from one pinned commit of this repository, so calling it can do nothing else.
//   /api/film-in/pub       → the public half of a key pair; the private half stays in the private bucket
//   /api/film-in/seal      → opens the sealed parcel (keys, playlists, captions) into the private bucket
//   /api/film-in/take?i=N  → copies parcel N of encrypted pieces into the media bucket, checking each by MD5
const PIN = "dd9938ec212dac346a199f80de8c917ce672fc37";            // commit of branch film-intake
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
  return new Response("Not available", { status: 404 });
}
