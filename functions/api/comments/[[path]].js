// Viewers' comments on the sixteen films (the owner, 1 January 2027). No login, no e-mail, no IP number is kept: only the words,
// a name if the viewer gives one, and a random number made in the viewer's own browser. Nothing is shown before the owner has allowed it.
//   GET  /api/comments/<id>            → for everyone: { best: up to 5 chosen by the owner, latest: 5 others, count }
//   POST /api/comments/<id>?t=<pass>   → { text, name, who }: kept as waiting
//   GET  /api/comments/owner           → for the owner (FILM_REVIEW): the newest 500
//   POST /api/comments/owner           → for the owner: { id, a: "ok" | "best" | "no" }
import { FILMS } from "../../../shared/films-data.js";
import { same, valid } from "../_pass.js";
const json = (o, s = 200, c = "no-store") => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json", "Cache-Control": c } });
const site = r => new URL(r.url).hostname === "kridalokah.in" ? "live" : "preview";
const mine = (r, env) => env.FILM_REVIEW && same(r.headers.get("X-Film-Review") || "", env.FILM_REVIEW);
let made = null;
const db = async env => { made ||= env.STATS.prepare("CREATE TABLE IF NOT EXISTS comment (id INTEGER PRIMARY KEY, site TEXT, film TEXT, who TEXT, name TEXT, text TEXT, day TEXT, state TEXT DEFAULT 'wait')").run().catch(e => { made = null; throw e; }); await made; return env.STATS; };
const tidy = (s, n) => String(s ?? "").normalize("NFC").replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]+/g, " ").replace(/\s+/g, " ").trim().slice(0, n);

export async function onRequestGet({ request, env, params }) {
  if (!env.STATS) return json({}, 503);
  const id = params.path?.[0] || "", s = site(request);
  if (id === "owner") {
    if (!mine(request, env)) return json({ error: "password" }, 403);
    const d = await db(env), r = await d.prepare("SELECT id, film, name, text, day, state FROM comment WHERE site = ? ORDER BY state = 'wait' DESC, id DESC LIMIT 500").bind(s).all();
    return json({ list: r.results });
  }
  if (!FILMS.some(f => f.id === id)) return json({}, 404);
  const d = await db(env), q = (st, n) => d.prepare("SELECT name, text, day FROM comment WHERE site = ? AND film = ? AND state = ? ORDER BY id DESC LIMIT " + n).bind(s, id, st).all();
  const [best, latest, c] = await Promise.all([q("best", 5), q("ok", 5), d.prepare("SELECT COUNT(*) c FROM comment WHERE site = ? AND film = ? AND state IN ('ok', 'best')").bind(s, id).first()]);
  return json({ best: best.results, latest: latest.results, count: c.c }, 200, "public, max-age=30");
}

export async function onRequestPost({ request, env, params }) {
  if (!env.STATS) return json({}, 503);
  const from = request.headers.get("Sec-Fetch-Site"); if (from && from !== "same-origin") return json({}, 403);
  const id = params.path?.[0] || "", s = site(request);
  let b; try { b = JSON.parse((await request.text()).slice(0, 6000)); } catch { return json({}, 400); }
  if (id === "owner") {
    if (!mine(request, env)) return json({ error: "password" }, 403);
    if (!Number.isInteger(b.id) || !["ok", "best", "no"].includes(b.a)) return json({}, 400);
    await (await db(env)).prepare("UPDATE comment SET state = ? WHERE id = ? AND site = ?").bind(b.a, b.id, s).run();
    return json({ ok: 1 });
  }
  if (!FILMS.some(f => f.id === id)) return json({}, 404);
  if (!env.FILM_SECRET || !(await valid(env.FILM_SECRET, id, new URL(request.url).searchParams.get("t")))) return json({}, 403);
  const text = tidy(b.text, 500), name = tidy(b.name, 40), who = String(b.who || "");
  if (text.length < 2 || !/^[a-z0-9-]{16,40}$/.test(who)) return json({}, 400);
  if (/https?:|www\.|\b[\w-]+\.(com|in|net|org|xyz|ru|io|co)\b/i.test(text + " " + name)) return json({ error: "link" }, 400);
  const d = await db(env), day = new Date(Date.now() + 198e5).toISOString().slice(0, 10);
  const n = await d.prepare("SELECT SUM(who = ?1 AND film = ?2 AND day = ?3) a, SUM(state = 'wait') w FROM comment WHERE site = ?4").bind(who, id, day, s).first();
  if ((n.a || 0) >= 3 || (n.w || 0) >= 5000) return json({ error: "many" }, 429);
  await d.prepare("INSERT INTO comment (site, film, who, name, text, day) VALUES (?, ?, ?, ?, ?, ?)").bind(s, id, who, name, text, day).run();
  return json({ ok: 1 });
}
