// PREVIEW ONLY (branch films-upload, never merged): the owner's browser sends the prepared films into the storage.
// The pass is a random text that lies only in the folder on his computer; here is its SHA-256.
const PASS = "b46ac71db768649f32ef663d5170e91361d17b8f747a8163fbee0ae6d860249e";
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
const NAME = /^([a-z]+(?:-[1-9])?-hd)\/([a-z][0-2]_\d{4}\.ts|v[0-2]\.m3u8|master\.m3u8|(sa|en|hi|te|kn|ta|ml|mr|bn|gu|or|pa|de|fr|es|ja)\.vtt|key\.bin)$/;
export async function onRequest({ request, env }) {
  if (!env.MEDIA || !env.FILMS) return json({ error: "storage not connected" }, 503);
  const d = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(request.headers.get("x-pass") || "")));
  if ([...d].map(b => b.toString(16).padStart(2, "0")).join("") !== PASS) return json({ error: "no pass", ready: true }, 403);
  const u = new URL(request.url), name = u.searchParams.get("name") || "";
  if (request.method === "GET") {           // what is already there, so that a stopped upload goes on where it was
    const id = u.searchParams.get("id") || ""; if (!/^[a-z]+(?:-[1-9])?-hd$/.test(id)) return json({ error: "id" }, 400);
    const have = {}; for (const B of [env.MEDIA, env.FILMS]) { let c; do { const l = await B.list({ prefix: id + "/", cursor: c }); for (const o of l.objects) have[o.key] = o.etag; c = l.truncated ? l.cursor : null; } while (c); }
    return json(have);
  }
  if (request.method !== "PUT" || !NAME.test(name)) return json({ error: "name" }, 400);
  const ts = name.endsWith(".ts"), o = await (ts ? env.MEDIA : env.FILMS).put(name, await request.arrayBuffer(), ts ? { httpMetadata: { contentType: "video/mp2t", cacheControl: "public, max-age=31536000, immutable" } } : {});
  return json({ etag: o.etag });
}
