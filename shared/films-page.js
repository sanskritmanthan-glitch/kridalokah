// Kalālokaḥ pages: the moving flyer of the home page, the shelves of films and series, and the page of each title.
import { words, totals, count, stars } from "/shared/film-stats.js";
import { FILMS, NEXT, SOON, SLOT, film, episode, isOpen } from "/shared/films-data.js?v=20261228c";
const DATE = d => new Date(d + "T00:00:00+05:30").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });
const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
const left = d => Math.round((Date.parse(d) - Date.parse(today())) / 864e5);
const status = f => opened(f) ? "Now showing" : f.day ? `Coming soon · ${DATE(f.day)}` : "Coming soon";
const DIR = "Dr. Mantha Srinivasu";
const opened = f => isOpen(f) || !!f.episodes?.some((_, i) => isOpen(episode(f, i + 1)));
const len = m => !m ? "" : m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`;
const kind = f => (f.episodes ? `Series · ${f.episodes.length} episodes` : "Film") + (f.mins ? " · " + len(f.mins) : "");
const poster = (f, tag = "a", eager) => `<${tag} class="pst"${tag === "a" ? ` href="/films/${f.id}"` : ""}><img src="/films-art/${f.id}-poster.webp" alt="" width="720" height="1080"${eager ? "" : ' loading="lazy"'}>
  ${f.trailer && !opened(f) ? '<span class="tr">Trailer</span>' : ""}<span class="t"><b lang="sa"${f.sa.length > 10 ? ' class="s"' : ""}>${f.sa}</b><i>${f.en}</i><em>Direction: ${DIR}</em><strong>${status(f)}</strong>${f.mins ? `<small class="mn">${len(f.mins)}${f.day && !opened(f) ? " · " + SLOT : ""}</small>` : ""}<u data-nums="${f.id}"></u></span></${tag}>`;
function when(f) {
  if (opened(f)) return `<p class="when">Now showing</p>`;
  if (!f.day) return `<p class="when">Coming soon<small>Release date to be announced</small></p>`;
  const n = left(f.day);
  return `<p class="when">Coming soon · ${DATE(f.day)}<small>${n > 1 ? n + " days to go. " : n === 1 ? "Tomorrow. " : n === 0 ? "Today. " : ""}${f.release ? new Date(f.release).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" }) + " IST" : SLOT}</small></p>`;
}
const cal = f => {
  const d = f.day.replace(/-/g, ""), n = new Date(Date.parse(f.day) + 864e5).toISOString().slice(0, 10).replace(/-/g, "");
  return "data:text/calendar;charset=utf-8," + encodeURIComponent(["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//kridalokah.in//films//EN", "BEGIN:VEVENT", `UID:${f.id}@kridalokah.in`, `DTSTAMP:${d}T000000Z`, `DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${n}`, `SUMMARY:${f.sa} · ${f.en}: first screening`, `URL:https://kridalokah.in/films/${f.id}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n"));
};
const remind = f => !opened(f) && f.day && left(f.day) > 0 ? `<a class="btn play" href="${cal(f)}" download="${f.id}.ics">Add to calendar</a>` : "";

// The moving flyer: every film and series in turn, with its poster below. Both lead to that title on the films page (/films#id).
export function reel(el) {
  el.innerHTML = `<div class="reel" role="group" aria-roledescription="carousel" aria-label="Films and series"><div class="rs">${FILMS.map((f, i) => `
    <a class="rl" href="/films#${f.id}" aria-label="${f.en}, ${kind(f)}. ${status(f)}"><picture><source media="(max-width:620px)" srcset="/films-art/${f.id}-poster.webp"><img src="/films-art/${f.id}-wide.webp" alt="" width="1600" height="900"${i ? ' loading="lazy"' : ""}></picture>
      <span class="rt"><small>${kind(f)}</small><b lang="sa">${f.sa}</b><i>${f.en} · ${f.gloss}</i><em>Direction: ${DIR}</em><strong>${status(f)}</strong></span></a>`).join("")}
    <button class="rp" aria-label="Pause"></button></div>
    <div class="rn">${FILMS.map(f => `<a href="/films#${f.id}" aria-label="${f.en}"><img src="/films-art/${f.id}-poster.webp" alt="" loading="lazy" width="720" height="1080"></a>`).join("")}</div></div>`;
  const box = el.firstElementChild, sl = [...box.querySelectorAll(".rl")], nav = [...box.querySelectorAll(".rn a")], pb = box.querySelector(".rp");
  let at = 0, held = matchMedia("(prefers-reduced-motion:reduce)").matches, over = false, x0 = null, swiped = false;
  const go = n => { at = (n + sl.length) % sl.length; sl.forEach((s, i) => { s.classList.toggle("on", i === at); s.inert = i !== at; }); nav.forEach((b, i) => i === at ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current")); };
  const mark = () => { pb.textContent = held ? "▶" : "❚❚"; pb.setAttribute("aria-label", held ? "Play the flyer" : "Pause the flyer"); box.classList.toggle("held", held); };
  let timer; const run = () => { clearInterval(timer); timer = setInterval(() => { if (!held && !over && !document.hidden) go(at + 1); }, 6000); };
  nav.forEach((b, i) => b.onpointerenter = e => { if (e.pointerType === "mouse") { go(i); run(); } }); // a poster shows its film above; a click goes to it on the films page
  pb.onclick = () => { held = !held; mark(); };
  box.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") over = true; }); box.addEventListener("pointerleave", () => over = false);
  box.addEventListener("focusin", e => over = e.target.matches(":focus-visible")); box.addEventListener("focusout", () => over = false);
  const rs = box.querySelector(".rs");
  rs.addEventListener("dragstart", e => e.preventDefault());
  rs.addEventListener("pointerdown", e => { x0 = e.clientX; swiped = false; });
  rs.addEventListener("pointerup", e => { if (x0 !== null && Math.abs(e.clientX - x0) > 45) { swiped = true; go(at + (e.clientX < x0 ? 1 : -1)); run(); } x0 = null; });
  rs.addEventListener("pointercancel", () => x0 = null);
  rs.addEventListener("click", e => { if (swiped) { e.preventDefault(); swiped = false; } }, true);
  go(0); mark(); run();
}
const eps = (f, now) => `<ol class="eps">${f.episodes.map((_, i) => { const e = episode(f, i + 1), o = isOpen(e);
  return `<li${now === i + 1 ? ' aria-current="true"' : ""}><a href="/films/${f.id}?e=${i + 1}"><img src="/films-art/${e.id}.webp" alt="" loading="lazy" width="640" height="360"><span><small>Episode ${i + 1}</small><b lang="sa">${e.sa}</b><i>${e.en}</i><strong>${o ? "Watch" : "Coming soon"}${e.mins ? " · " + len(e.mins) : ""}</strong></span></a></li>`; }).join("")}</ol>`;
// "★ 4.8 (12) · 340 views" on the posters, as soon as there is something to show
const nums = async el => { const t = await totals(); el.querySelectorAll("[data-nums]").forEach(u => u.textContent = words(t[u.dataset.nums])); };
// Coming from the home page (/films#id): bring that title into view and mark it.
export function here() {
  const id = decodeURIComponent(location.hash.slice(1)), f = film(id);
  document.querySelectorAll(".here").forEach(x => x.classList.remove("here"));
  if (!f) return;
  const box = document.querySelector(`.mov a[href="/films/${f.id}"]`), a = box;
  if (!box) return;
  box.classList.add("here"); box.scrollIntoView({ block: box.offsetHeight > innerHeight * .75 ? "start" : "center" }); a.focus({ preventScroll: true });
}
// The films page (the director's arrangement): four titles above, two on each side of the great picture, four below.
// The places are grid areas in films.css, named by the id of each title.
const card = f => `<a class="wc" href="/films/${f.id}" style="grid-area:${f.id}"><img src="/films-art/${f.id}-wide.webp" alt="" width="1600" height="900" loading="lazy">${f.trailer && !opened(f) ? '<span class="tr">Trailer</span>' : ""}<span class="t"><b lang="sa">${f.sa}</b><i>${f.en}</i><small>${opened(f) ? "Now showing" : f.day ? `<span>${DATE(f.day)}</span> <span>${SLOT}</span>` : "Coming soon"}</small><u data-nums="${f.id}"></u></span></a>`;
const soon = f => `<div class="wc no" style="grid-area:${f.id};background:linear-gradient(160deg,${f.color})"><span class="tr">Coming soon</span><span class="t"><b lang="sa">${f.sa}</b><i>${f.en}</i><small>Direction: <span>${DIR}</span></small></span></div>`;
const great = () => `<div class="great" id="${NEXT.id}">${NEXT.slides.map((s, i) => `<img src="${s}" alt=""${i ? ' loading="lazy"' : ' class="on"'}>`).join("")}<span class="gt"><b lang="sa">${NEXT.sa}</b><i>${NEXT.en}</i><small>${NEXT.gloss}</small><em>Direction: ${DIR}</em><strong>Coming soon</strong></span></div>`;
export const movies = el => {
  el.innerHTML = great() + SOON.map(soon).join("") + FILMS.map(card).join("");
  const im = [...el.querySelectorAll(".great img")];
  if (im.length > 1 && !matchMedia("(prefers-reduced-motion:reduce)").matches) { let n = 0; setInterval(() => { if (!document.hidden) { im[n].classList.remove("on"); im[n = (n + 1) % im.length].classList.add("on"); } }, 6000); }
  nums(el);
};
const mem = v => { try { if (v === undefined) return localStorage.getItem("film-private") || ""; v ? localStorage.setItem("film-private", v) : localStorage.removeItem("film-private"); } catch { return ""; } };
const ask = stage => new Promise(ok => {
  stage.hidden = false;
  stage.innerHTML = `<form class="priv"><label for="pv">Private viewing. Your password:</label><input id="pv" type="password" autocomplete="current-password" required><button class="btn play">Watch the film</button></form>`;
  stage.firstElementChild.onsubmit = e => { e.preventDefault(); const v = document.getElementById("pv").value.trim(); mem(v); stage.innerHTML = ""; ok(v); };
});
export async function page(id) {
  const f = film(id), q = new URLSearchParams(location.search), n = f.episodes ? Math.min(Math.max(parseInt(q.get("e")) || 1, 1), f.episodes.length) : 0;
  const v = n ? episode(f, n) : f, el = document.getElementById("film"), stage = document.getElementById("stage");
  el.innerHTML = `<article class="flm first">${poster(f, "div", true)}<div>
    <h2><span lang="sa" style="all:unset">${f.sa}</span><span>${f.en} · ${f.gloss}</span></h2>
    ${f.ready ? `<p class="hook">${f.hook}</p>` : ""}${when(f)}<p class="nums" id="nums"></p>
    ${f.ready && f.story ? `<div class="story">${f.story.map(p => `<p>${p}</p>`).join("")}<p class="end">${f.end}</p></div>` : ""}
    ${f.ready && f.line ? `<div class="line"><b lang="sa">${f.line}</b><span>${f.lineEn}</span></div>` : ""}
    <dl class="credits"><dt>Play</dt><dd>${f.by || "Mahākavi Bhāsa"}</dd><dt>Direction and production</dt><dd>${DIR}, in association with Claude (Anthropic)</dd>
      ${f.ready ? `<dt>Language</dt><dd>Sanskrit, with Sanskrit, English, Hindi and Telugu subtitles</dd><dt>Rasa</dt><dd><span lang="sa">${f.rasa}</span> · ${f.rasaEn}</dd>
      ${v.mins ? `<dt>Running time</dt><dd>${f.episodes ? f.episodes.map((x, i) => `Episode ${i + 1}: ${len(x.mins)}`).join(" · ") : len(f.mins)}</dd>` : ""}
      <dt>Characters</dt><dd>${f.cast.map(c => c[1]).join(" · ")}</dd><dt>Text</dt><dd>${f.text || "Trivandrum Sanskrit Series 22, ed. T. Gaṇapati Śāstrī, 1912"}</dd>
      <dt>Made with</dt><dd>AI assistance: pictures by ChatGPT (OpenAI) and Kling AI, movement and voices by Kling AI, script preparation and player by Claude (Anthropic)</dd>` : ""}</dl>
    ${n ? eps(f, q.has("e") ? n : 0) : ""}
    <div class="acts">${remind(f)}<button class="btn ghost" id="share">Share</button><a class="btn ghost" href="/films">All films and series</a></div></div></article>`;
  totals().then(t => document.getElementById("nums").textContent = words(t[v.id]));
  const s = document.getElementById("share"), url = "https://kridalokah.in/films/" + id;
  s.onclick = async () => { try { if (navigator.share) await navigator.share({ title: f.sa + " · " + f.en, text: f.ready ? f.hook : f.gloss, url }); else { await navigator.clipboard.writeText((f.ready ? f.hook : f.sa + " · " + f.en) + "\n" + url); s.textContent = "Link copied"; } } catch {} };
  // Until the film opens, one śloka of it as a trailer.
  const trailer = async () => {
    if (!v.trailer) return;
    stage.hidden = false; stage.insertAdjacentHTML("beforebegin", `<p class="trh" id="trh">Trailer: one śloka from the film</p>`);
    const { mount } = await import("/shared/film-player.js");
    await mount(stage, { film: { ...v, id: v.id + "-trailer", art: v.art || v.id, chapters: [], trailer: v.day ? `The film opens on ${DATE(v.day)}` : "Coming soon" }, src: `/films-trailer/${v.id}/master.m3u8`, poster: `/films-art/${v.art || v.id}-wide.webp`, subs: l => `/films-trailer/${v.id}/${l}.vtt` });
    count(stage.querySelector("video"), v.id + "-trailer");
  };
  // Ask the service, not the clock of this device, whether the film is open.
  try {
    // The owner's private viewing: /films/<id>?private asks for his password and keeps it on this device.
    let review = q.has("private") ? mem() : "";
    if (q.has("private") && !review) review = await ask(stage);
    if (!isOpen(v) && !review && !v.trial) return await trailer();
    const r = await (await fetch(`/api/film/${v.id}/open`, { cache: "no-store", headers: review ? { "X-Film-Review": review } : {} })).json();
    if (!r.open && review) { mem(""); stage.classList.remove("ask"); stage.innerHTML = `<p class="note">The password was not accepted, or the film is not in the storage yet. <a href="?private">Try again</a></p>`; return; }
    if (!r.open) { if (isOpen(v)) { stage.hidden = false; stage.innerHTML = `<p class="note">The film will open here in a few minutes. Please load the page again.</p>`; } else await trailer(); return; }
    stage.hidden = false;
    const e = n && episode(f, n + 1), after = e && isOpen(e) ? { ...e, href: `/films/${id}?e=${n + 1}` } : [...FILMS.slice(FILMS.indexOf(f) + 1), ...FILMS].find(x => x.id !== id && opened(x));
    const { mount } = await import("/shared/film-player.js");
    await mount(stage, { film: v, src: r.src, t: r.t, poster: `/films-art/${id}-wide.webp`, next: after });
    count(stage.querySelector("video"), v.id, r.t);
    if (Object.keys(await totals()).length || await fetch("/api/stats").then(x => x.headers.get("Cache-Control")?.includes("max-age"))) stars(stage, v.id, r.t);
  } catch (e) { if (isOpen(v)) { stage.hidden = false; stage.innerHTML = `<p class="note">The film could not be reached. Please check your connection and load the page again.</p>`; } }
}
