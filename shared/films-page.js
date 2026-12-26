// Dṛśyalokaḥ pages: one poster per film, its details, and the player when the film is open.
import { FILMS, film, isOpen } from "/shared/films-data.js";
const DATE = d => new Date(d + "T00:00:00+05:30").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });
const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
const left = d => Math.round((Date.parse(d) - Date.parse(today())) / 864e5);
const status = f => isOpen(f) ? "Now showing" : f.day ? `Coming soon · ${DATE(f.day)}` : "Coming soon";
const poster = (f, tag = "a", eager) => `<${tag} class="pst${f.first || f.id === "dutavakyam" ? "" : " dusk"}"${tag === "a" ? ` href="/films/${f.id}"` : ""}><img src="/films-art/${f.id}-poster.webp" alt="" width="720" height="1080"${eager ? "" : ' loading="lazy"'}>
  <span class="t"><b lang="sa">${f.sa}</b><i>${f.en}</i><em>Bhāsa's play · Direction: Dr. Mantha Srinivasu</em><strong>${status(f)}</strong></span></${tag}>`;
function when(f) {
  if (isOpen(f)) return `<p class="when">Now showing</p>`;
  if (!f.day) return `<p class="when">Coming soon<small>Release date to be announced</small></p>`;
  const n = left(f.day);
  return `<p class="when">Coming soon · ${DATE(f.day)}<small>${n > 1 ? n + " days to go. " : n === 1 ? "Tomorrow. " : n === 0 ? "Today. " : ""}${f.release ? new Date(f.release).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" }) + " IST" : "Time to be announced"}</small></p>`;
}
const cal = f => {
  const d = f.day.replace(/-/g, ""), n = new Date(Date.parse(f.day) + 864e5).toISOString().slice(0, 10).replace(/-/g, "");
  return "data:text/calendar;charset=utf-8," + encodeURIComponent(["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//kridalokah.in//films//EN", "BEGIN:VEVENT", `UID:${f.id}@kridalokah.in`, `DTSTAMP:${d}T000000Z`, `DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${n}`, `SUMMARY:${f.sa} · ${f.en}: first screening`, `URL:https://kridalokah.in/films/${f.id}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n"));
};
const remind = f => !isOpen(f) && f.day && left(f.day) > 0 ? `<a class="btn play" href="${cal(f)}" download="${f.id}.ics">Add to calendar</a>` : "";

// भासनाटकचक्रम्: Bhāsa at the hub, four films in the four quarters, the thirteen plays on the rim.
const PLAYS = ["कर्णभारम्", "स्वप्नवासवदत्तम्", "मध्यमव्यायोगः", "अभिषेकनाटकम्", "प्रतिमानाटकम्", "अविमारकम्", "दूतवाक्यम्", "प्रतिज्ञायौगन्धरायणम्", "चारुदत्तम्", "दूतघटोत्कचम्", "पञ्चरात्रम्", "बालचरितम्", "ऊरुभङ्गम्"];
const QUARTER = { karnabharam: [0, 0, 1, 76, 889, 500, "wide"], madhyamavyayoga: [1, 0, 502, 40, 420], dutavakyam: [1, 1, 502, 560, 420], dutaghatotkacam: [0, 1, 78, 480, 420] };
export function wheel(el) {
  const lit = new Set(FILMS.map(f => f.sa)), n = PLAYS.length;
  const rim = PLAYS.map((p, i) => `<text transform="rotate(${(i * 360 / n - 45).toFixed(2)} 500 500)" x="500" y="50" class="${lit.has(p) ? "lit" : ""}">${p}</text><circle transform="rotate(${((i + .5) * 360 / n - 45).toFixed(2)} 500 500)" cx="500" cy="42" r="4"/>`).join("");
  const q = FILMS.map(f => {
    const [r, b, x, y, w, h = w * 1.5, art = "poster"] = QUARTER[f.id], cx = r ? 752 : 248;
    const box = `M500 500H${r ? 922 : 78}A422 422 0 0 ${r === b ? 1 : 0} 500 ${b ? 922 : 78}Z`;
    return `<a href="/films/${f.id}" aria-label="${f.en}. ${status(f)}"><clipPath id="q-${f.id}"><path d="${box}"/></clipPath><g clip-path="url(#q-${f.id})">
      <image href="/films-art/${f.id}-${art}.webp" x="${x}" y="${y}" width="${w}" height="${h}" class="${f.first || f.id === "dutavakyam" ? "" : "dusk"}"/>
      <rect x="${r ? 500 : 78}" y="${b ? 500 : 78}" width="422" height="422" fill="url(#sh${b})"/></g>
      <text x="${cx}" y="${b ? 562 : 432}" class="ti${f.sa.length > 10 ? " s" : ""}">${f.sa}</text><text x="${cx}" y="${b ? 594 : 464}" class="da">${isOpen(f) ? "Now showing" : f.day ? DATE(f.day) : "Coming soon"}</text></a>`;
  }).join("");
  el.innerHTML = `<svg class="cakra" viewBox="0 0 1000 1000" role="group" aria-label="Bhāsa-nāṭaka-cakra: Bhāsa and four of his plays as films">
    <defs><linearGradient id="sh0" x2="0" y2="1"><stop offset=".45" stop-color="#090305" stop-opacity="0"/><stop offset=".82" stop-color="#090305" stop-opacity=".9"/></linearGradient>
    <linearGradient id="sh1" x2="0" y2="1"><stop offset=".2" stop-color="#090305" stop-opacity=".9"/><stop offset=".5" stop-color="#090305" stop-opacity="0"/></linearGradient>
    <radialGradient id="hub"><stop offset="0" stop-color="#7c2417"/><stop offset="1" stop-color="#2a0a08"/></radialGradient>
    <linearGradient id="gd" x2="1" y2="1"><stop stop-color="#ffe9ae"/><stop offset=".5" stop-color="#c98a2b"/><stop offset="1" stop-color="#ffdf94"/></linearGradient></defs>
    <circle cx="500" cy="500" r="494" fill="#1d0a0a" stroke="url(#gd)" stroke-width="6"/><g class="rim">${rim}</g>${q}
    <g class="fr" fill="none" stroke="url(#gd)"><circle cx="500" cy="500" r="424" stroke-width="7"/><path d="M500 78.5V922M78 500.5H922" stroke-width="6"/></g>
    <g class="hub"><circle cx="500" cy="500" r="116" fill="url(#hub)" stroke="url(#gd)" stroke-width="7"/><circle cx="500" cy="500" r="102" fill="none" stroke="#e9b85a" stroke-width="1.5" stroke-dasharray="2 7" stroke-linecap="round"/>
    <text x="500" y="462" class="h1">महाकविः</text><text x="500" y="530" class="h2">भासः</text><text x="500" y="566" class="h1">नाटकचक्रम्</text></g></svg>`;
}
export function list(el) {
  el.innerHTML = FILMS.map(f => `<article class="row"><h2><a href="/films/${f.id}"><span lang="sa">${f.sa}</span> <small>${f.en} · ${f.gloss}</small></a></h2><p>${f.hook}</p><p class="st">${status(f)}</p></article>`).join("");
}
export async function page(id) {
  const f = film(id), el = document.getElementById("film"), stage = document.getElementById("stage");
  el.innerHTML = `<article class="flm first">${poster(f, "div", true)}<div>
    <h2><span lang="sa" style="all:unset">${f.sa}</span><span>${f.en} · ${f.gloss}</span></h2>
    <p class="hook">${f.hook}</p>${when(f)}
    <div class="story">${f.story.map(p => `<p>${p}</p>`).join("")}<p class="end">${f.end}</p></div>
    ${f.line ? `<div class="line"><b lang="sa">${f.line}</b><span>${f.lineEn}</span></div>` : ""}
    <dl class="credits"><dt>Play</dt><dd>Mahākavi Bhāsa</dd><dt>Direction</dt><dd>Dr. Mantha Srinivasu</dd><dt>Language</dt><dd>Sanskrit</dd><dt>Rasa</dt><dd><span lang="sa">${f.rasa}</span> · ${f.rasaEn}</dd>
      <dt>Characters</dt><dd>${f.cast.map(c => c[1]).join(" · ")}</dd><dt>Text</dt><dd>Trivandrum Sanskrit Series 22, ed. T. Gaṇapati Śāstrī, 1912</dd>
      <dt>Made with</dt><dd>AI assistance: pictures by ChatGPT (OpenAI) and Kling AI, movement and voices by Kling AI, script preparation and player by Claude (Anthropic)</dd></dl>
    <div class="acts">${remind(f)}<button class="btn ghost" id="share">Share</button><a class="btn ghost" href="/films">All films</a></div></div></article>`;
  const s = document.getElementById("share"), url = "https://kridalokah.in/films/" + id;
  s.onclick = async () => { try { if (navigator.share) await navigator.share({ title: f.sa + " · " + f.en, text: f.hook, url }); else { await navigator.clipboard.writeText(f.hook + "\n" + url); s.textContent = "Link copied"; } } catch {} };
  // Ask the service, not the clock of this device, whether the film is open.
  try {
    const review = new URLSearchParams(location.search).get("review");
    if (!isOpen(f) && !review && !f.trial) return;
    const r = await (await fetch(`/api/film/${id}/open${review ? "?review=" + encodeURIComponent(review) : ""}`, { cache: "no-store" })).json();
    if (!r.open) { if (isOpen(f)) { stage.hidden = false; stage.innerHTML = `<p class="note">The film will open here in a few minutes. Please load the page again.</p>`; } return; }
    stage.hidden = false;
    const { mount } = await import("/shared/film-player.js");
    await mount(stage, { film: f, src: r.src, t: r.t, poster: `/films-art/${id}-wide.webp`, next: FILMS.find(x => x.id !== id && isOpen(x)) });
  } catch (e) { if (isOpen(f)) { stage.hidden = false; stage.innerHTML = `<p class="note">The film could not be reached. Please check your connection and load the page again.</p>`; } }
}
