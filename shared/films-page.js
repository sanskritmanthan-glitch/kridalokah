// Kalālokaḥ pages: the moving flyer of the home page, the shelves of films and series, and the page of each title.
import { words, totals, count, stars } from "/shared/film-stats.js?v=20270101e";
import { TRAILER_SECS, FILMS, NAVADURGA, POETS, MOODS, SLOT, OPENS, film, episode, isOpen, subsOf } from "/shared/films-data.js?v=20270101e";
const DATE = d => new Date(d + "T00:00:00+05:30").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });
const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
const left = d => Math.round((Date.parse(d) - Date.parse(today())) / 864e5);
const status = f => opened(f) ? "Now showing" : f.day ? `Coming soon · ${DATE(f.day)}` : "Coming soon";
const DIR = "Dr. Mantha Srinivasu";
const opened = f => isOpen(f) || !!f.episodes?.some((_, i) => isOpen(episode(f, i + 1)));
const len = m => !m ? "" : m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`;
const kind = f => (f.episodes ? `${f.episodes.length} films` : "Film") + (f.mins ? " · " + len(f.mins) : "");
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
const READY = FILMS.filter(f => f.ready); // a film still being made is shown on the films page only
export function reel(el) {
  el.innerHTML = presents() + `<div class="reel" role="group" aria-roledescription="carousel" aria-label="Films and series"><div class="rs">${READY.map((f, i) => `
    <a class="rl" href="/films#${f.id}" aria-label="${f.en}, ${kind(f)}. ${status(f)}">${wide(f, !i)}
      <span class="rt"><small>${kind(f)}</small><b lang="sa">${f.sa}</b><i>${f.en} · ${f.gloss}</i><em>Direction: ${DIR}</em><strong>${status(f)}</strong></span></a>`).join("")}
    <button class="rp" aria-label="Pause"></button></div>
    <div class="rn">${READY.map(f => `<a href="/films#${f.id}" aria-label="${f.en}">${wide(f)}</a>`).join("")}</div></div>`;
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
const pic = v => `/films-art/${v.series ? v.id : (v.art || v.id) + "-wide"}.webp`;
const eps = (f, now) => `<ol class="eps">${f.episodes.map((_, i) => { const e = episode(f, i + 1), o = isOpen(e);
  return `<li${now === i + 1 ? ' aria-current="true"' : ""}><a href="/films/${f.id}?e=${i + 1}"><img src="/films-art/${e.id}.webp" alt="" loading="lazy" width="640" height="360"><span><small>${f.unit || "Episode"} ${i + 1}</small><b lang="sa">${e.sa}</b><i>${e.en}</i><strong>${o ? "Watch" : "Coming soon"}${e.mins ? " · " + len(e.mins) : ""}</strong></span></a></li>`; }).join("")}</ol>`;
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
// The films page (the director's arrangement, 30 Dec 2026): sixteen equal boxes, four by four; in the middle Śivatāṇḍava and
// Daśāvatāra above, Sundarakāṇḍa and Gajendramokṣa below.
// The places are grid areas in films.css, named by the id of each title.
const card = f => `<a class="wc" href="/films/${f.id}" style="grid-area:${f.id}"><img src="/films-art/${f.id}-wide.webp" alt="" width="1600" height="900" loading="lazy">${f.trailer && !opened(f) ? '<span class="tr">Trailer</span>' : ""}<span class="t"><b lang="sa">${f.sa}</b><i>${f.en}</i><small>${opened(f) ? "Now showing" : f.day ? `<span>${DATE(f.day)}</span> <span>${SLOT}</span>` : "Coming soon"}</small><u data-nums="${f.id}"></u></span></a>`;
export const movies = el => {
  el.innerHTML = FILMS.map(card).join("");
  nums(el);
};
// The nine Durgās, three by three, between the two Telugu lines.
export const nine = el => {
  el.innerHTML = NAVADURGA.episodes.map((e, i) => `<a class="wc" href="/films/navadurga?e=${i + 1}"><img src="/films-art/navadurga-${i + 1}.webp" alt="" width="1280" height="720" loading="lazy"><span class="t"><b lang="sa">${e.sa}</b><i>${e.en}</i></span></a>`).join("");
};
// ---------- the finder: poets (five in the first line, six in the second) and genres, no search box (the owner, 31 Dec 2026)
const poetOf = f => POETS[f.poet], moodLine = f => f.moods.map(m => MOODS[m][1]).join(" · ");
const tile = f => `<article class="tl"><a class="ti" href="/films/${f.id}" aria-label="${f.en}">${wide(f)}${f.trailer && !opened(f) ? '<span class="tr">Trailer</span>' : ""}</a>
  <div class="tb"><h3><a href="/films/${f.id}"><b lang="sa">${f.sa}</b> <i>${f.en}</i></a></h3><p class="tm">${poetOf(f)[1]} · ${moodLine(f)}${f.mins ? " · " + len(f.mins) : ""}</p><p class="th">${f.hook || f.gloss}</p>
  ${f.story ? `<div class="tx" id="x-${f.id}" hidden><p>${f.story[0]}</p><p class="tc"><span>Characters</span> ${f.cast.slice(0, 5).map(c => c[1]).join(", ")}</p></div>
  <button class="more" aria-expanded="false" aria-controls="x-${f.id}">More</button>` : ""}</div></article>`;
export function search(el, home) {
  const has = (f, k, v) => k === "moods" ? f.moods.includes(v) : f[k] === v;
  const chips = (k, o) => Object.entries(o).map(([v, t]) => [v, t, FILMS.filter(f => has(f, k, v)).length]).filter(x => x[2])
    .map(([v, t, n], i) => `${k === "poet" && i === 5 ? '<i class="nl"></i>' : ""}<button data-k="${k}" data-v="${v}" aria-pressed="false"><b lang="sa">${t[0]}</b> ${t[1]}${k === "moods" ? ` <small>${n}</small>` : ""}</button>`).join("");
  el.innerHTML = `<div class="ch" role="group" aria-label="Poet">${chips("poet", POETS)}</div><div class="ch" role="group" aria-label="Genre, with the number of films">${chips("moods", MOODS)}</div>
  <p class="sr" role="status"></p><div class="tls"></div>`;
  const out = el.querySelector(".tls"), say = el.querySelector(".sr");
  let k = "", v = ""; // one button at a time, a poet or a genre, so a choice always has films
  const run = () => {
    const L = k ? FILMS.filter(f => has(f, k, v)) : [];
    home.hidden = !!k; out.innerHTML = L.map(tile).join("");
    say.innerHTML = k ? `${L.length} ${L.length === 1 ? "film" : "films"} <button class="all">Show all ${FILMS.length}</button>` : "";
    el.querySelectorAll(".ch button").forEach(b => b.setAttribute("aria-pressed", b.dataset.k === k && b.dataset.v === v));
    try { history.replaceState(null, "", "/films" + (k ? `?${k === "moods" ? "mood" : k}=${v}` : location.hash)); } catch {}
  };
  el.addEventListener("click", e => {
    const c = e.target.closest(".ch button"), m = e.target.closest(".more");
    if (c) { const same = c.dataset.k === k && c.dataset.v === v; k = same ? "" : c.dataset.k; v = same ? "" : c.dataset.v; run(); }
    if (e.target.closest(".all")) { k = v = ""; run(); }
    if (m) { const x = document.getElementById(m.getAttribute("aria-controls")), o = x.hidden; x.hidden = !o; m.textContent = o ? "Less" : "More"; m.setAttribute("aria-expanded", o); }
  });
  const u = new URLSearchParams(location.search), p = u.get("poet"), g = u.get("mood");
  if (Object.hasOwn(POETS, p)) { k = "poet"; v = p; } else if (Object.hasOwn(MOODS, g)) { k = "moods"; v = g; }
  run();
}
const mem = v => { try { if (v === undefined) return localStorage.getItem("film-private") || ""; v ? localStorage.setItem("film-private", v) : localStorage.removeItem("film-private"); } catch { return ""; } };
const ask = stage => new Promise(ok => {
  stage.hidden = false;
  stage.innerHTML = `<form class="priv"><label for="pv">Private viewing. Your password:</label><input id="pv" type="password" autocomplete="current-password" required><button class="btn play">Watch the film</button></form>`;
  stage.firstElementChild.onsubmit = e => { e.preventDefault(); const v = document.getElementById("pv").value.trim(); mem(v); stage.innerHTML = ""; ok(v); };
});
const tlen = v => { const s = TRAILER_SECS[v.id]; return s ? ` · ${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` : ""; };
// Once the film is open: a "Watch trailer" button under it. The trailer has its own screen in the same place, so the film keeps its place.
function besides(stage, v, poster) {
  if (!v.trailer) return;
  const tr = document.createElement("div"), row = document.createElement("div"); let ready = null;
  tr.className = "stage"; tr.hidden = true; row.className = "trb";
  row.innerHTML = `<button class="btn ghost" type="button"></button>`; stage.after(tr, row);
  const b = row.firstElementChild, name = () => { b.className = tr.hidden ? "btn ghost" : "btn play"; b.textContent = tr.hidden ? `▶ Watch trailer${tlen(v)}` : "▶ Watch the full movie"; };
  const leave = async () => { if (document.fullscreenElement || document.webkitFullscreenElement) try { await (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch {} };
  const show = x => { stage.hidden = x === tr; tr.hidden = x !== tr; name(); x.scrollIntoView({ block: "nearest" }); };
  const toFull = async () => {
    tr.querySelector("video")?.pause(); await leave(); show(stage);
    if (stage.querySelector(".fp-msg")?.hidden) stage.querySelector("video")?.play().catch(() => {});   // if the film is asking "Continue?", leave the choice to the viewer
  };
  const toTrailer = async () => {
    stage.querySelector("video")?.pause(); await leave(); show(tr);
    ready ||= (async () => {
      const { mount } = await import("/shared/film-player.js?v=20270102a");
      await mount(tr, { film: { ...v, id: v.id + "-trailer", art: v.art || v.id, chapters: [], subs: subsOf(v, true), trailer: v.mins ? `Full movie: ${len(v.mins)}` : " " }, src: `/films-trailer/${v.id}/master.m3u8`, poster, subs: l => `/films-trailer/${v.id}/${l}.vtt`, full: toFull });
      count(tr.querySelector("video"), v.id + "-trailer");
    })().catch(() => { ready = null; });
    await ready; const m = tr.querySelector("video"); if (m && !tr.hidden) { if (m.ended) m.currentTime = 0; m.play().catch(() => {}); }
  };
  b.onclick = () => tr.hidden ? toTrailer() : toFull(); name();
}
export async function page(id) {
  const f = film(id), q = new URLSearchParams(location.search), n = f.episodes ? Math.min(Math.max(parseInt(q.get("e")) || 1, 1), f.episodes.length) : 0;
  const v = n ? episode(f, n) : f, el = document.getElementById("film"), stage = document.getElementById("stage");
  el.innerHTML = `<article class="flm one"><div>
    <h2><span lang="sa" style="all:unset">${v.sa}</span><span>${n ? `${v.en} · ${f.en}` : `${f.en} · ${f.gloss}`}</span></h2>
    ${f.ready ? `<p class="hook">${f.hook}</p>` : ""}${when(f)}<p class="nums" id="nums"></p>
    ${f.ready && f.story ? `<div class="story"><p>${f.story[0]}</p><div id="rest" hidden>${f.story.slice(1).map(p => `<p>${p}</p>`).join("")}<p class="end">${f.end}</p></div><button class="more" id="more" aria-expanded="false" aria-controls="rest">More</button></div>
    <p class="tags"><a href="/films?poet=${f.poet}">${POETS[f.poet][1]}</a>${f.moods.map(m => `<a href="/films?mood=${m}">${MOODS[m][1]}</a>`).join("")}</p>` : ""}
    ${f.ready && f.line ? `<div class="line"><b lang="sa">${f.line}</b><span>${f.lineEn}</span></div>` : ""}
    <dl class="credits">${f.poet ? `<dt>Poet</dt><dd>${f.by || "Mahākavi Bhāsa"}</dd>` : ""}<dt>Direction and production</dt><dd>${DIR}, in association with Claude (Anthropic)</dd>${f.voice ? `<dt>Śloka recitation and voice guidance</dt><dd>${f.voice}</dd>` : ""}
      ${f.ready ? `<dt>Language</dt><dd>Sanskrit${f.subs.length ? ". Subtitles if you choose them, in sixteen languages" : ", without subtitles"}</dd><dt>Rasa</dt><dd><span lang="sa">${f.rasa}</span> · ${f.rasaEn}</dd>
      ${v.mins ? `<dt>Running time</dt><dd>${f.episodes ? f.episodes.map((x, i) => `${x.en || "Episode " + (i + 1)}: ${len(x.mins)}`).join(" · ") : len(f.mins)}</dd>` : ""}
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
    if (!v.trailer) { stage.hidden = false; stage.innerHTML = `<img src="${pic(v)}" alt="" style="display:block;width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:14px">`; return; }
    stage.hidden = false; stage.insertAdjacentHTML("beforebegin", `<p class="trh" id="trh">Trailer${tlen(v)}</p>`);
    const { mount } = await import("/shared/film-player.js?v=20270102a");
    await mount(stage, { film: { ...v, id: v.id + "-trailer", art: v.art || v.id, chapters: [], subs: subsOf(v, true), trailer: v.day ? `The film opens on ${DATE(v.day)}, ${SLOT}` : "Coming soon" }, src: `/films-trailer/${v.id}/master.m3u8`, poster: `/films-art/${v.art || v.id}-wide.webp`, subs: l => `/films-trailer/${v.id}/${l}.vtt` });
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
    if (!r.open) { if (isOpen(v)) { stage.hidden = false; stage.innerHTML = `<p class="note">The film will open here in a few minutes. This page looks again by itself.</p>`; setTimeout(() => location.reload(), 60000 + Math.random() * 30000); } else await trailer(); return; }
    stage.hidden = false;
    const e = n && episode(f, n + 1), after = e && isOpen(e) ? { ...e, href: `/films/${id}?e=${n + 1}` } : [...FILMS.slice(FILMS.indexOf(f) + 1), ...FILMS].find(x => x.id !== id && opened(x));
    const { mount } = await import("/shared/film-player.js?v=20270102a");
    await mount(stage, { film: { ...v, subs: subsOf(v) }, src: r.src, t: r.t, poster: pic(v), next: after });
    count(stage.querySelector("video"), v.id, r.t);
    besides(stage, v, pic(v));
    // Stars: for the sixteen films only, below "Made with" (the owner, 1 January 2027).
    if (FILMS.includes(f) && (Object.keys(await totals()).length || await fetch("/api/stats").then(x => x.headers.get("Cache-Control")?.includes("max-age")))) stars(el.querySelector(".credits"), v.id, r.t);
  } catch (e) { if (isOpen(v)) { stage.hidden = false; stage.innerHTML = `<p class="note">The film could not be reached. Please check your connection and load the page again.</p>`; } }
}
