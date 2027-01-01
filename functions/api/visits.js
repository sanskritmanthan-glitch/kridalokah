// Visitors of the site, all together (the owner, 1 January 2027). One browser counts once a day. No name, address, IP number or
// other detail is kept: only the number for each day. Shown above the footer by shared/site-footer.js.
//   GET  /api/visits → { n: visitors since the counting began, views: views of the full films }
//   POST /api/visits → counts one, and answers the same
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
const site = r => new URL(r.url).hostname === "kridalokah.in" ? "live" : "preview";
const day = () => new Date(Date.now() + 198e5).toISOString().slice(0, 10);   // the day in India
const MAKE = "CREATE TABLE IF NOT EXISTS visit (site TEXT, day TEXT, n INTEGER DEFAULT 0, PRIMARY KEY (site, day))";
async function sums(d, s) {
  const a = await d.prepare("SELECT COALESCE(SUM(n), 0) n FROM visit WHERE site = ?").bind(s).first();
  let views = 0; try { views = (await d.prepare("SELECT COALESCE(SUM(views), 0) v FROM day WHERE site = ? AND film NOT LIKE '%-trailer'").bind(s).first()).v; } catch {}
  return { n: a.n, views };
}
export async function onRequestGet({ request, env }) {
  if (!env.STATS) return json({});
  await env.STATS.prepare(MAKE).run();
  return json(await sums(env.STATS, site(request)));
}
export async function onRequestPost({ request, env }) {
  if (!env.STATS) return json({});
  const from = request.headers.get("Sec-Fetch-Site"); if (from && from !== "same-origin") return json({}, 403);
  const s = site(request); await env.STATS.prepare(MAKE).run();
  if (!/bot|crawl|spider|slurp|preview|headless|lighthouse/i.test(request.headers.get("User-Agent") || "bot"))
    await env.STATS.prepare("INSERT INTO visit (site, day, n) VALUES (?1, ?2, 1) ON CONFLICT (site, day) DO UPDATE SET n = n + 1").bind(s, day()).run();
  return json(await sums(env.STATS, s));
}
