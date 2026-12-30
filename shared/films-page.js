// Kalālokaḥ pages: the moving flyer of the home page, the shelves of films and series, and the page of each title.
import { words, totals, count, stars } from "/shared/film-stats.js";
import { FILMS, GREAT, GREAT_SLIDES, POETS, SOURCES, MOODS, SLOT, OPENS, film, episode, isOpen } from "/shared/films-data.js?v=20261230a";
const DATE = d => new Date(d + "T00:00:00+05:30").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });
const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
const left = d => Math.round((Date.parse(d) - Date.parse(today())) / 864e5);
const status = f => opened(f) ? "Now showing" : f.day ? `Coming soon · ${DATE(f.day)}` : "Coming soon";
const DIR = "Dr. Mantha Srinivasu";
const opened = f => isOpen(f) || !!f.episodes?.some((_, i) => isOpen(episode(f, i + 1)));
const len = m => !m ? "" : m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`;
const kind = f => (f.episodes ? `Series · ${f.episodes.length} episodes` : "Film") + (f.mins ? " · " + len(f.mins) : "");
// At the opening moment a page that is already on the screen loads itself again, spread over a few seconds.
const wait = Date.parse(OPENS) - Date.now();
if (wait > 0 && wait < 2e9) setTimeout(() => { if (![...document.querySelectorAll("video")].some(v => !v.paused)) location.reload(); }, wait + 1500 + Math.random() * 6000);
export const presents = () => `<p class="prs"><img src="/films-art/manthan-logo.webp" alt="" width="240" height="240"><span><b>Sanskrit Manthan Creations</b><i>presents</i></span></p>`;
const wide = (f, eager) => `<img src="/films-art/${f.id}-wide.webp" alt="" width="1600" height="900"${eager ? "" : ' loading="lazy"'}>`;
function when(f) {
  if (opened(f)) return `<p class="when">Now showing</p>`;
  if (!f.day) return `<p class="when">Coming soon<small>Release date to be announced</small></p>`;
  const n = left(f.day);
  return `<p class="when">Coming soon · ${DATE(f.day)}<small>${n > 1 ? n + " days to go. " : n === 1 ? "Tomorrow. " : n === 0 ? "Today. " : ""}${SLOT}</small></p>`;
}
const cal = f => {
  const d = f.day.replace(/-/g, ""), n = new Date(Date.parse(f.day) + 864e5).toISOString().slice(0, 10).replace(/-/g, "");
  return "data:text/calendar;charset=utf-8," + encodeURIComponent(["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//kridalokah.in//films//EN", "BEGIN:VEVENT", `UID:${f.id}@kridalokah.in`, `DTSTAMP:${d}T000000Z`, `DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${n}`, `SUMMARY:${f.sa} · ${f.en}: first screening`, `URL:https://kridalokah.in/films/${f.id}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n"));
};
const remind = f => !opened(f) && f.day && left(f.day) > 0 ? `<a class="btn play" href="${cal(f)}" download="${f.id}.ics">Add to calendar</a>` : "";

// The moving flyer: every film and series in turn, with its poster below. Both lead to that title on the films page (/films#id).
export function reel(el) {
  el.innerHTML = presents() + `<div class="reel" role="group" aria-roledescription="carousel" aria-label="Films and series"><div class="rs">${FILMS.map((f, i) => `
    <a class="rl" href="/films#${f.id}" aria-label="${f.en}, ${kind(f)}. ${status(f)}">${wide(f, !i)}
      <span class="rt"><small>${kind(f)}</small><b lang="sa">${f.sa}</b><i>${f.en} · ${f.gloss}</i><em>Direction: ${DIR}</em><strong>${status(f)}</strong></span></a>`).join("")}
    <button class="rp" aria-label="Pause"></button></div>
    <div class="rn">${FILMS.map(f => `<a href="/films#${f.id}" aria-label="${f.en}">${wide(f)}</a>`).join("")}</div></div>`;
  const box = el.querySelector(".reel"), sl = [...box.querySelectorAll(".rl")], nav = [...box.querySelectorAll(".rn a")], pb = box.querySelector(".rp");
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
  const box = document.querySelector(`.mov [href="/films/${f.id}"]`), a = box;
  if (!box) return;
  box.classList.add("here"); box.scrollIntoView({ block: box.offsetHeight > innerHeight * .75 ? "start" : "center" }); a.focus({ preventScroll: true });
}
// The films page (the director's arrangement): four titles above, two on each side of the great picture, four below.
// The places are grid areas in films.css, named by the id of each title.
const card = f => `<a class="wc" href="/films/${f.id}" style="grid-area:${f.id}"><img src="/films-art/${f.id}-wide.webp" alt="" width="1600" height="900" loading="lazy">${f.trailer && !opened(f) ? '<span class="tr">Trailer</span>' : ""}<span class="t"><b lang="sa">${f.sa}</b><i>${f.en}</i><small>${opened(f) ? "Now showing" : f.day ? `<span>${DATE(f.day)}</span> <span>${SLOT}</span>` : "Coming soon"}</small><u data-nums="${f.id}"></u></span></a>`;
const great = () => { const f = film(GREAT); return `<a class="great" id="${f.id}" href="/films/${f.id}">${GREAT_SLIDES.map((x, i) => `<img src="${x}" alt=""${i ? ' loading="lazy"' : ' class="on"'}>`).join("")}${f.trailer && !opened(f) ? '<span class="tr">Trailer</span>' : ""}<span class="gt"><b lang="sa">${f.sa}</b><i>${f.en}</i><small>${f.by}</small><strong>${status(f)}</strong></span></a>`; };
export const movies = el => {
  el.innerHTML = great() + FILMS.filter(f => f.id !== GREAT).map(card).join("");
  const im = [...el.querySelectorAll(".great img")];
  if (im.length > 1 && !matchMedia("(prefers-reduced-motion:reduce)").matches) { let n = 0; setInterval(() => { if (!document.hidden) { im[n].classList.remove("on"); im[n = (n + 1) % im.length].classList.add("on"); } }, 6000); }
  nums(el);
};
// ---------- the search: by title, poet, mood, source or character; in Devanagari or in plain English letters
const flat = t => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/ṛ|r̥/g, "r").replace(/[^a-z0-9\u0900-\u0963]+/g, " ").trim();
// the ways one Sanskrit name is typed: Krishna or Kṛṣṇa, Shiva or Śiva, Mricchakatika or Mṛcchakaṭika, Sita or Seetha
const loose = t => flat(t).replace(/chh|cch|ch/g, "c").replace(/sh/g, "s").replace(/ri(?=[^aeiou ])/g, "r").replace(/ee|ii/g, "i").replace(/oo|uu/g, "u").replace(/aa/g, "a").replace(/w/g, "v").replace(/([kgtdbpj])h/g, "$1").replace(/(.)\1/g, "$1");
const TEXT = new Map(FILMS.map(f => [f.id, loose([f.sa, f.en, f.gloss, f.by || "Mahākavi Bhāsa", ...POETS[f.poet], ...SOURCES[f.source], ...f.moods.flatMap(m => MOODS[m]), ...f.cast.flat(), f.rasaEn].join(" ")).split(" ")]));
const found = q => { const w = loose(q).split(" ").filter(x => x && !/^(of|the|by|a|film|films|movie|movies|sanskrit|like)$/.test(x)); return f => w.every(x => TEXT.get(f.id).some(y => y.startsWith(x) || (x.length > 3 && y.includes(x)))); };
const poetOf = f => POETS[f.poet], moodLine = f => f.moods.map(m => MOODS[m][1]).join(" · ");
const tile = f => `<article class="tl"><a class="ti" href="/films/${f.id}" aria-label="${f.en}">${wide(f)}${f.trailer && !opened(f) ? '<span class="tr">Trailer</span>' : ""}</a>
  <div class="tb"><h3><a href="/films/${f.id}"><b lang="sa">${f.sa}</b> <i>${f.en}</i></a></h3><p class="tm">${poetOf(f)[1]} · ${moodLine(f)}${f.mins ? " · " + len(f.mins) : ""}</p><p class="th">${f.hook}</p>
  <div class="tx" id="x-${f.id}" hidden><p>${f.story[0]}</p><p class="tc"><span>Characters</span> ${f.cast.slice(0, 5).map(c => c[1]).join(", ")}</p></div>
  <button class="more" aria-expanded="false" aria-controls="x-${f.id}">More</button></div></article>`;
export function search(el, home) {
  const count = (k, v) => FILMS.filter(f => k === "moods" ? f.moods.includes(v) : f[k] === v).length;
  const chips = (k, o) => Object.entries(o).filter(([v]) => count(k, v)).map(([v, t]) => `<button data-k="${k}" data-v="${v}" aria-pressed="false">${k === "poet" ? `<b lang="sa">${t[0]}</b> ` : ""}${t[1]}</button>`).join("");
  el.innerHTML = `<form class="sb" role="search"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 3a7.5 7.5 0 0 1 5.9 12.1l4.8 4.8-1.4 1.4-4.8-4.8A7.5 7.5 0 1 1 10.5 3zm0 2a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11z"/></svg>
    <input type="search" placeholder="Kālidāsa, romantic, Hanumān, चाणक्यः …" aria-label="Search films by title, poet, mood or character" enterkeyhint="search" autocomplete="off"></form>
  <div class="ch" role="group" aria-label="Poet">${chips("poet", POETS)}</div><div class="ch" role="group" aria-label="Mood">${chips("moods", MOODS)}</div>
  <p class="sr" role="status"></p><div class="tls"></div>`;
  const inp = el.querySelector("input"), out = el.querySelector(".tls"), say = el.querySelector(".sr"), pick = { poet: "", moods: "" };
  const run = () => {
    const q = inp.value.trim(), on = q || pick.poet || pick.moods, ok = found(q);
    const L = on ? FILMS.filter(f => (!pick.poet || f.poet === pick.poet) && (!pick.moods || f.moods.includes(pick.moods)) && ok(f)) : [];
    home.hidden = !!on; say.textContent = !on ? "" : L.length ? `${L.length} ${L.length === 1 ? "film" : "films"}` : "No film matches. Try a poet, a mood or a character.";
    out.innerHTML = L.map(tile).join("");
    el.querySelectorAll(".ch button").forEach(b => b.setAttribute("aria-pressed", pick[b.dataset.k] === b.dataset.v));
    try { const u = new URLSearchParams(); if (q) u.set("q", q); if (pick.poet) u.set("poet", pick.poet); if (pick.moods) u.set("mood", pick.moods); history.replaceState(null, "", "/films" + (u.size ? "?" + u : "") + (on ? "" : location.hash)); } catch {}
  };
  inp.addEventListener("input", run); el.querySelector("form").onsubmit = e => { e.preventDefault(); inp.blur(); };
  el.addEventListener("click", e => {
    const c = e.target.closest(".ch button"), m = e.target.closest(".more");
    if (c) { pick[c.dataset.k] = pick[c.dataset.k] === c.dataset.v ? "" : c.dataset.v; run(); }
    if (m) { const x = document.getElementById(m.getAttribute("aria-controls")), o = x.hidden; x.hidden = !o; m.textContent = o ? "Less" : "More"; m.setAttribute("aria-expanded", o); }
  });
  const u = new URLSearchParams(location.search); inp.value = u.get("q") || ""; if (POETS[u.get("poet")]) pick.poet = u.get("poet"); if (MOODS[u.get("mood")]) pick.moods = u.get("mood"); run();
}
const mem = v => { try { if (v === undefined) return localStorage.getItem("film-private") || ""; v ? localStorage.setItem("film-private", v) : localStorage.removeItem("film-private"); } catch { return ""; } };
const ask = stage => new Promise(ok => {
  stage.hidden = false;
  stage.innerHTML = `<form class="priv"><label for="pv">Private viewing. Your password:</label><input id="pv" type="password" autocomplete="current-password" required><button class="btn play">Watch the film</button></form>`;
  stage.firstElementChild.onsubmit = e => { e.preventDefault(); const v = document.getElementById("pv").value.trim(); mem(v); stage.innerHTML = ""; ok(v); };
});
export async function page(id) {
  const f = film(id), q = new URLSearchParams(location.search), n = f.episodes ? Math.min(Math.max(parseInt(q.get("e")) || 1, 1), f.episodes.length) : 0;
  const v = n ? episode(f, n) : f, el = document.getElementById("film"), stage = document.getElementById("stage");
  // After the opening the trailer stays, at /films/<id>?trailer; the plain address always plays the film.
  const both = v.trailer && isOpen(v), asked = both && q.has("trailer"), full = `/films/${id}${n ? "?e=" + n : ""}`;
  el.innerHTML = `<article class="flm one"><div>
    <h2><span lang="sa" style="all:unset">${f.sa}</span><span>${f.en} · ${f.gloss}</span></h2>
    ${f.ready ? `<p class="hook">${f.hook}</p>` : ""}${when(f)}${both ? `<p class="tf">${asked ? `<a class="btn play" href="${full}">Watch the full film</a>` : `<a class="btn ghost" href="${full}${n ? "&" : "?"}trailer">Watch the trailer</a>`}</p>` : ""}<p class="nums" id="nums"></p>
    ${f.ready && f.story ? `<div class="story"><p>${f.story[0]}</p><div id="rest" hidden>${f.story.slice(1).map(p => `<p>${p}</p>`).join("")}<p class="end">${f.end}</p></div><button class="more" id="more" aria-expanded="false" aria-controls="rest">More</button></div>
    <p class="tags"><a href="/films?poet=${f.poet}">${POETS[f.poet][1]}</a>${f.moods.map(m => `<a href="/films?mood=${m}">${MOODS[m][1]}</a>`).join("")}</p>` : ""}
    ${f.ready && f.line ? `<div class="line"><b lang="sa">${f.line}</b><span>${f.lineEn}</span></div>` : ""}
    <dl class="credits"><dt>Poet</dt><dd>${f.by || "Mahākavi Bhāsa"}</dd><dt>Direction and production</dt><dd>${DIR}, in association with Claude (Anthropic)</dd>
      ${f.ready ? `<dt>Language</dt><dd>Sanskrit. Subtitles if you choose them: Sanskrit, English, Hindi, Telugu</dd><dt>Rasa</dt><dd><span lang="sa">${f.rasa}</span> · ${f.rasaEn}</dd>
      ${v.mins ? `<dt>Running time</dt><dd>${f.episodes ? f.episodes.map((x, i) => `Episode ${i + 1}: ${len(x.mins)}`).join(" · ") : len(f.mins)}</dd>` : ""}
      <dt>Characters</dt><dd class="cast">${f.cast.map(c => `<span><b lang="sa">${c[0]}</b> ${c[1]}</span>`).join("")}</dd>${f.text || f.poet === "bhasa" ? `<dt>Text</dt><dd>${f.text || "Trivandrum Sanskrit Series 22, ed. T. Gaṇapati Śāstrī, 1912"}</dd>` : ""}
      <dt>Made with</dt><dd>AI assistance: pictures by ChatGPT (OpenAI) and Kling AI, movement and voices by Kling AI, script preparation and player by Claude (Anthropic)</dd>` : ""}</dl>
    ${n ? eps(f, q.has("e") ? n : 0) : ""}
    <div class="acts">${remind(f)}<button class="btn ghost" id="share">Share</button><a class="btn ghost" href="/films">All films</a></div></div></article>`;
  totals().then(t => document.getElementById("nums").textContent = words(t[v.id]));
  const mo = document.getElementById("more"); if (mo) mo.onclick = () => { const x = document.getElementById("rest"), o = x.hidden; x.hidden = !o; mo.textContent = o ? "Less" : "More"; mo.setAttribute("aria-expanded", o); };
  const s = document.getElementById("share"), url = "https://kridalokah.in/films/" + id;
  s.onclick = async () => { try { if (navigator.share) await navigator.share({ title: f.sa + " · " + f.en, text: f.ready ? f.hook : f.gloss, url }); else { await navigator.clipboard.writeText((f.ready ? f.hook : f.sa + " · " + f.en) + "\n" + url); s.textContent = "Link copied"; } } catch {} };
  // Until the film opens, its trailer.
  const trailer = async () => {
    if (!v.trailer) return;
    stage.hidden = false; stage.insertAdjacentHTML("beforebegin", `<p class="trh" id="trh">Trailer</p>`);
    const { mount } = await import("/shared/film-player.js?v=20261230a");
    await mount(stage, { film: { ...v, id: v.id + "-trailer", art: v.art || v.id, chapters: [], trailer: asked ? "The full film is open now, free to watch." : v.day ? `The film opens on ${DATE(v.day)}, ${SLOT}` : "Coming soon" }, src: `/films-trailer/${v.id}/master.m3u8`, poster: `/films-art/${v.art || v.id}-wide.webp`, subs: l => `/films-trailer/${v.id}/${l}.vtt`, next: asked ? { href: full, en: "Watch the full film" } : null });
    count(stage.querySelector("video"), v.id + "-trailer");
  };
  // Ask the service, not the clock of this device, whether the film is open.
  try {
    if (asked) return await trailer();
    // The owner's private viewing: /films/<id>?private asks for his password and keeps it on this device.
    let review = q.has("private") ? mem() : "";
    if (q.has("private") && !review) review = await ask(stage);
    if (!isOpen(v) && !review && !v.trial) return await trailer();
    const r = await (await fetch(`/api/film/${v.id}/open`, { cache: "no-store", headers: review ? { "X-Film-Review": review } : {} })).json();
    if (!r.open && review) { mem(""); stage.classList.remove("ask"); stage.innerHTML = `<p class="note">The password was not accepted, or the film is not in the storage yet. <a href="?private">Try again</a></p>`; return; }
    if (!r.open) { if (isOpen(v)) { stage.hidden = false; stage.innerHTML = `<p class="note">The film will open here in a few minutes. This page looks again by itself.</p>`; setTimeout(() => location.reload(), 60000 + Math.random() * 30000); } else await trailer(); return; }
    stage.hidden = false;
    const e = n && episode(f, n + 1), after = e && isOpen(e) ? { ...e, href: `/films/${id}?e=${n + 1}` } : [...FILMS.slice(FILMS.indexOf(f) + 1), ...FILMS].find(x => x.id !== id && opened(x));
    const { mount } = await import("/shared/film-player.js?v=20261230a");
    await mount(stage, { film: { ...v, trailer: "" }, src: r.src, t: r.t, poster: `/films-art/${id}-wide.webp`, next: after });
    count(stage.querySelector("video"), v.id, r.t);
    if (Object.keys(await totals()).length || await fetch("/api/stats").then(x => x.headers.get("Cache-Control")?.includes("max-age"))) stars(stage, v.id, r.t);
  } catch (e) { if (isOpen(v)) { stage.hidden = false; stage.innerHTML = `<p class="note">The film could not be reached. Please check your connection and load the page again.</p>`; } }
}
