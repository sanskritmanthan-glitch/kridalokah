// Signing and checking of the passes (no route: it exports no handler).
export async function sign(secret, text) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return [...new Uint8Array(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(text)))].map(b => b.toString(16).padStart(2, "0")).join("");
}
export const same = (a, b) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
export async function valid(secret, id, t) {
  const [exp, mac] = String(t || "").split(".");
  if (!exp || !mac || !(+exp > Date.now())) return false;
  return same(mac, await sign(secret, id + "|" + exp));
}
