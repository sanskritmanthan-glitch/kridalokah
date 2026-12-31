// Views, watch time and stars of the films. Nothing about the viewer is sent: only "one view", seconds, or stars.
const url = (id, t) => `/api/stats/${id}${t ? "?t=" + encodeURIComponent(t) : ""}`;
const NF = new Intl.NumberFormat("en-IN");
export const words = s => [s?.votes ? `★ ${s.stars.toFixed(1)} (${NF.format(s.votes)})` : "", s?.views ? `${NF.format(s.views)} view${s.views === 1 ? "" : "s"}` : ""].filter(Boolean).join(" · ");
export const totals = async () => { try { return await (await fetch("/api/stats")).json(); } catch { return {}; } };

// a view = 20 seconds really watched (10 for a trailer); watch time is sent about once a minute
export function count(v, id, t) {
  const need = id.endsWith("-trailer") ? 10 : 20; let seen = 0, unsent = 0, last = null, viewed = false;
  const send = (o, bye) => { const b = JSON.stringify(o); try { if (bye && navigator.sendBeacon(url(id, t), b)) return; fetch(url(id, t), { method: "POST", body: b, keepalive: true }).catch(() => {}); } catch {} };
  const flush = bye => { if (unsent >= 1) { send({ e: "watch", s: Math.round(unsent) }, bye); unsent = 0; } };
  v.addEventListener("timeupdate", () => {
    const now = performance.now(); if (last !== null && !v.paused && !v.seeking) { const d = Math.min(1.5, (now - last) / 1000); seen += d; unsent += d; } last = v.paused ? null : now;
    if (!viewed && seen >= need) { viewed = true; send({ e: "view" }); }
    if (unsent >= 60) flush();
  });
  for (const e of ["pause", "ended"]) v.addEventListener(e, () => { last = null; if (unsent >= 15) flush(); });
  addEventListener("pagehide", () => flush(true));
}

// what the viewers gave: average, one bar for each number of stars, and the views
export function result(s) {
  const n = s?.votes || 0, w = s?.views || 0, seen = `${NF.format(w)} view${w === 1 ? "" : "s"}`;
  if (!n || !s.bars) return `<p class="rs-n">${w ? seen + " · " : ""}No stars yet. Yours can be the first.</p>`;
  return `<p class="rs-a"><b>★ ${s.stars.toFixed(1)}</b> out of 5 · ${NF.format(n)} rating${n === 1 ? "" : "s"}${w ? " · " + seen : ""}</p>`
    + [5, 4, 3, 2, 1].map(k => { const c = s.bars[k - 1], p = Math.round(c / n * 100); return `<div class="rs-r"><span>${k} ★</span><i role="img" aria-label="${k} star${k > 1 ? "s" : ""}: ${c} of ${n}"><u style="width:${p}%"></u></i><span>${NF.format(c)}</span></div>`; }).join("");
}

// five stars under the film: one vote for each browser, which may be changed
export function stars(after, id, t) {
  const mem = k => { try { return localStorage.getItem(k); } catch { return null; } }, keep = (k, x) => { try { localStorage.setItem(k, x); } catch {} };
  let me = mem("film-voter"); if (!me) keep("film-voter", me = crypto.randomUUID());
  const box = document.createElement("fieldset"); box.className = "stars"; let mine = +mem("film-stars-" + id) || 0;
  box.innerHTML = `<legend>Your stars for this film</legend>${[1, 2, 3, 4, 5].map(n => `<button type="button" data-n="${n}" aria-label="${n} star${n > 1 ? "s" : ""}">★</button>`).join("")}<span role="status"></span>`;
  const res = document.createElement("div"); res.className = "rs"; let sum = {};
  totals().then(x => { sum = { ...x[id], ...(sum.votes ? sum : {}) }; res.innerHTML = result(sum); });
  const say = box.querySelector("span"), paint = n => box.querySelectorAll("button").forEach(b => { b.classList.toggle("on", +b.dataset.n <= n); b.setAttribute("aria-pressed", +b.dataset.n === mine); });
  box.onclick = async e => { const n = +e.target.dataset?.n; if (!n) return;
    try { const r = await fetch(url(id, t), { method: "POST", body: JSON.stringify({ e: "star", n, id: me }) }); if (!r.ok) throw 0; const j = await r.json(); mine = n; keep("film-stars-" + id, n); paint(n); say.textContent = "धन्यवादः। Thank you."; sum = { ...sum, ...j }; res.innerHTML = result(sum); document.getElementById("nums")?.replaceChildren(words(sum)); }
    catch { say.textContent = "Your stars could not be saved. Please try again."; } };
  box.onpointerover = e => e.pointerType === "mouse" && paint(+e.target.dataset?.n || mine); box.onpointerleave = () => paint(mine);
  after.after(box, res); comments(res, id, t, me); paint(mine);
}

// a few words from the viewers: no login; shown only after the owner has read them
function comments(after, id, t, who) {
  const el = document.createElement("section"); el.className = "cm";
  el.innerHTML = `<h3>Comments</h3><form><label>Your comment<textarea name="text" rows="3" maxlength="500" required placeholder="What did you feel about this film?"></textarea></label><label>Your name, if you wish<input name="name" maxlength="40" autocomplete="off"></label><div><button class="btn play">Send</button><span role="status"></span></div><p class="nt">No login. Please do not write phone numbers or other private details. A comment is shown here after it has been read.</p></form><div class="ls"></div>`;
  after.after(el);
  const form = el.querySelector("form"), say = el.querySelector("[role=status]"), ls = el.querySelector(".ls");
  const list = (head, a) => { if (!a?.length) return; const h = document.createElement("h4"); h.textContent = head; ls.append(h);
    for (const c of a) { const q = document.createElement("blockquote"), p = document.createElement("p"), f = document.createElement("footer"); p.textContent = c.text; p.dir = "auto";
      f.textContent = (c.name || "A viewer") + " · " + new Date(c.day + "T00:00:00+05:30").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" }); q.append(p, f); ls.append(q); } };
  fetch("/api/comments/" + id).then(r => r.ok ? r.json() : {}).then(d => { list("Best comments", d.best); list("Latest comments", d.latest); }).catch(() => {});
  form.onsubmit = async e => { e.preventDefault(); const b = form.querySelector("button"); b.disabled = true; say.textContent = "";
    try { const r = await fetch(`/api/comments/${id}?t=${encodeURIComponent(t)}`, { method: "POST", body: JSON.stringify({ text: form.elements.text.value, name: form.elements.name.value, who }) }), j = await r.json();
      if (r.ok) { form.reset(); say.textContent = "धन्यवादः। Thank you. It will be shown after it has been read."; }
      else say.textContent = j.error === "link" ? "Please write without web addresses." : j.error === "many" ? "Thank you, you have already written about this film today." : "It could not be sent. Please load the page again and try once more."; }
    catch { say.textContent = "It could not be sent. Please try again."; } b.disabled = false; };
}
