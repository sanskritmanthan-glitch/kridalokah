// Stars, views and watch time. No names, no addresses, no IP numbers are kept: only counts, and for the stars a
// random number made in the viewer's own browser, so that one browser has one vote and can change it.
//   GET  /api/stats               → for everyone: views and stars of each film
//   GET  /api/stats/owner         → for the owner (FILM_REVIEW): views, watch time and stars by day, live site and preview
//   POST /api/stats/<id>?t=<pass> → { e: "view" } | { e: "watch", s: seconds } | { e: "star", n: 1-5, id: "…" }
//        (trailers need no pass: /api/stats/<id>-trailer, view and watch only)
// Needs the D1 database STATS; without it nothing is counted and the pages show nothing.
import { film } from "../../../shared/films-data.js";
import { same, valid } from "../_pass.js";
const json = (o, s = 200, c = "no-store") => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json", "Cache-Control": c } });
const sums = b => { const c = b.reduce((t, x) => t + x, 0); return { stars: Math.round(b.reduce((t, x, i) => t + x * (i + 1), 0) / c * 10) / 10, votes: c, bars: b }; };
const site = r => new URL(r.url).hostname === "kridalokah.in" ? "live" : "preview";
let made = null;
const db = async env => { made ||= env.STATS.batch([
  env.STATS.prepare("CREATE TABLE IF NOT EXISTS day (site TEXT, film TEXT, day TEXT, views INTEGER DEFAULT 0, secs INTEGER DEFAULT 0, PRIMARY KEY (site, film, day))"),
  env.STATS.prepare("CREATE TABLE IF NOT EXISTS star (site TEXT, film TEXT, id TEXT, n INTEGER, PRIMARY KEY (site, film, id))")
]).catch(e => { made = null; throw e; }); await made; return env.STATS; };

export async function onRequestGet({ request, env, params }) {
  if (!env.STATS) return json({});
  const d = await db(env), what = params.path?.[0];
  if (what === "owner") {
    if (!env.FILM_REVIEW || !same(request.headers.get("X-Film-Review") || "", env.FILM_REVIEW)) return json({ error: "password" }, 403);
    const [a, b] = await d.batch([d.prepare("SELECT * FROM day ORDER BY day DESC LIMIT 5000"), d.prepare("SELECT site, film, n, COUNT(*) c FROM star GROUP BY site, film, n")]);
    return json({ day: a.results, star: b.results });
  }
  if (what) return json({}, 404);
  const s = site(request), [a, b] = await d.batch([d.prepare("SELECT film, SUM(views) v FROM day WHERE site = ? AND film NOT LIKE '%-trailer' GROUP BY film").bind(s), d.prepare("SELECT film, n, COUNT(*) c FROM star WHERE site = ? GROUP BY film, n").bind(s)]), o = {};
  for (const r of a.results) (o[r.film] ||= {}).views = r.v;
  // bars: how many gave 1, 2, 3, 4 and 5 stars
  for (const r of b.results) ((o[r.film] ||= {}).bars ||= [0, 0, 0, 0, 0])[r.n - 1] = r.c;
  for (const k in o) if (o[k].bars) Object.assign(o[k], sums(o[k].bars));
  return json(o, 200, "public, max-age=30");
}

export async function onRequestPost({ request, env, params }) {
  if (!env.STATS) return json({}, 202);
  const from = request.headers.get("Sec-Fetch-Site"); if (from && from !== "same-origin") return json({}, 403);
  const id = params.path?.[0] || "", tr = id.endsWith("-trailer"), f = film(id.replace(/-trailer$/, "")); if (!f || params.path.length > 1) return json({}, 404);
  let b; try { b = JSON.parse((await request.text()).slice(0, 300)); } catch { return json({}, 400); }
  if (tr ? !f.trailer || b.e === "star" : !env.FILM_SECRET || !(await valid(env.FILM_SECRET, id, new URL(request.url).searchParams.get("t")))) return json({}, 403);
  const d = await db(env), s = site(request), day = new Date(Date.now() + 198e5).toISOString().slice(0, 10);
  if (b.e === "view" || b.e === "watch") {
    const v = b.e === "view" ? 1 : 0, w = v ? 0 : Math.min(180, Math.max(0, Math.round(+b.s || 0)));
    if (v || w) await d.prepare("INSERT INTO day (site, film, day, views, secs) VALUES (?1, ?2, ?3, ?4, ?5) ON CONFLICT (site, film, day) DO UPDATE SET views = views + ?4, secs = secs + ?5").bind(s, id, day, v, w).run();
    return json({ ok: 1 });
  }
  if (b.e === "star" && Number.isInteger(b.n) && b.n >= 1 && b.n <= 5 && /^[a-z0-9-]{16,40}$/.test(b.id || "")) {
    await d.prepare("INSERT INTO star (site, film, id, n) VALUES (?1, ?2, ?3, ?4) ON CONFLICT (site, film, id) DO UPDATE SET n = ?4").bind(s, id, b.id, b.n).run();
    const r = await d.prepare("SELECT n, COUNT(*) c FROM star WHERE site = ? AND film = ? GROUP BY n").bind(s, id).all(), bars = [0, 0, 0, 0, 0];
    for (const x of r.results) bars[x.n - 1] = x.c;
    return json(sums(bars));
  }
  return json({}, 400);
}
