"use strict";
// Dhātu Fort — tower defence with verb forms. Forms in levels.js (vidyut-prakriyā); music in ../shared/music.js.
(() => {
  const $ = id => document.getElementById(id);
  const LEVELS = DF_DATA.levels, STAGES = DF_DATA.stages, NAMES = DF_DATA.names;
  const PRAISE = ["साधु!", "उत्तमम्!", "सम्यक्!", "शोभनम्!", "कुशलः!"];
  const RAGAS = ["bhupali", "yaman", "durga", "malkauns", "hamsadhvani"];
  const COLORS = ["blue", "red", "teak", "white"];
  const KEYIX = { l: 3, p: 4, v: 5, pd: 6 };
  const LN = NAMES.l, PUN = ["प्रथम", "मध्यम", "उत्तम"], VAN = ["एक", "द्वि", "बहु"], PDN = ["परस्मैपदम्", "आत्मनेपदम्"];
  // the path, in map pixels (900 × 1600): from the foot of the hill up the stepping stones to the gate
  const WAY = [[440, 1660], [440, 1600], [340, 1540], [264, 1444], [400, 1400], [560, 1344], [700, 1304], [660, 1264], [606, 1252], [440, 1204], [280, 1156], [170, 1104], [200, 1064], [264, 1054], [420, 1010], [580, 964], [710, 924], [680, 900], [634, 894], [480, 850], [320, 810], [190, 776], [200, 744], [252, 734], [400, 690], [560, 644], [690, 604], [650, 580], [606, 574], [460, 524], [320, 484], [240, 456], [276, 434], [400, 390], [500, 350], [550, 314], [596, 260], [610, 224]];
  const PATH = (() => { // Catmull-Rom through WAY, then an arc-length table
    const pts = [];
    for (let i = 0; i < WAY.length - 1; i++) {
      const p0 = WAY[Math.max(0, i - 1)], p1 = WAY[i], p2 = WAY[i + 1], p3 = WAY[Math.min(WAY.length - 1, i + 2)];
      for (let t = 0; t < 1; t += .05) {
        const t2 = t * t, t3 = t2 * t, f = (a, b, c, d) => .5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
        pts.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
      }
    }
    pts.push(WAY[WAY.length - 1]);
    const acc = [0]; for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    return { pts, acc, len: acc[acc.length - 1] };
  })();
  function at(s) { // s in 0..1 → [x%, y%]
    const d = Math.max(0, Math.min(1, s)) * PATH.len, A = PATH.acc; let lo = 0, hi = A.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (A[m] < d) lo = m; else hi = m; }
    const f = (d - A[lo]) / ((A[hi] - A[lo]) || 1), a = PATH.pts[lo], b = PATH.pts[hi];
    return [(a[0] + (b[0] - a[0]) * f) / 9, (a[1] + (b[1] - a[1]) * f) / 16];
  }
  const store = {
    get(k, d = 0) { try { const v = localStorage.getItem("df-" + k); return v === null ? d : Number(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem("df-" + k, String(v)); } catch {} },
    seen(k) { try { return localStorage.getItem("df-tut-" + k) === "1"; } catch { return false; } },
    mark(k) { try { localStorage.setItem("df-tut-" + k, "1"); } catch {} },
    book() { try { return JSON.parse(localStorage.getItem("df-book") || "{}"); } catch { return {}; } },
    addBook(f) { try { const b = store.book(); b[f[0]] = [f[1], f[2], f[3], f[4], f[5], f[6]]; localStorage.setItem("df-book", JSON.stringify(b)); } catch {} }
  };
  let reviewer = false;
  try { reviewer = /(?:^|;\s*)smrev=1/.test(document.cookie); } catch {}
  let unlocked = reviewer ? LEVELS.length - 1 : store.get("unlocked", 0);
  let L = null, lv = 0, mode = "level", imps = [], caught = 0, done = 0, spawned = 0, cracks = 0, wrong = 0, slips = [], state = "play";
  let paused = false, tutQueue = [], tutOn = false, last = 0, test = null, nextSpawn = 0, aim = null, deck = [], nid = 1;

  function show(id) {
    for (const s of ["intro", "help", "play-screen"]) $(s).hidden = s !== id;
    $("home").hidden = id !== "play-screen";
    if (id !== "play-screen") SMAudio.stop();
  }
  function renderMap() {
    const map = $("map"); map.replaceChildren(); let fin = 0;
    STAGES.forEach((st, si) => {
      const h = document.createElement("h3"); h.innerHTML = `<span lang="sa">${si + 1}. ${st.name}</span> · ${st.en}<small>${st.desc}</small>`;
      const row = document.createElement("div"); row.className = "row";
      LEVELS.forEach((l, i) => {
        if (l.stage !== si) return;
        const stars = store.get("stars-" + i, 0), b = document.createElement("button"); if (stars) fin++;
        b.innerHTML = `${i + 1}<small>${"★".repeat(stars) || "&nbsp;"}</small>`;
        b.className = (stars ? "done " : "") + (i === unlocked && !stars ? "next" : "");
        b.disabled = i > unlocked; b.title = `Level ${i + 1} · ${l.n} imps · ${l.towers.length} towers`;
        b.onclick = () => startLevel(i); row.append(b);
      });
      map.append(h, row);
    });
    $("progress").textContent = `Levels finished: ${fin} / ${LEVELS.length} · forms in your book: ${Object.keys(store.book()).length}` + (reviewer ? " · reviewer: all levels open" : "");
  }
  const tname = (key, v) => NAMES[key][String(v)];
  const describe = f => `${f[1]} (${f[2]}) · ${LN[f[3]]} · ${PUN[f[4]]} ${VAN[f[5]]} · ${PDN[f[6]]}`;

  // ---------- towers ----------
  function renderTowers() {
    const portrait = matchMedia("(orientation:portrait),(max-width:900px)").matches;
    const els = L.towers.map((t, i) => {
      const b = document.createElement("button"); b.className = "tower"; b.dataset.i = i;
      b.innerHTML = `<img src="art/tower-${COLORS[i]}.webp" alt=""><span lang="sa">${tname(L.key, t)}</span>`;
      b.onclick = () => fire(i, b); return b;
    });
    if (portrait) { $("towers-l").replaceChildren(...els); $("towers-r").replaceChildren(); $("towers-r").hidden = true; }
    else { const h = Math.ceil(els.length / 2); $("towers-l").replaceChildren(...els.slice(0, h)); $("towers-r").replaceChildren(...els.slice(h)); $("towers-r").hidden = false; }
  }
  // ---------- imps ----------
  function spawn() {
    if (!deck.length) deck = shuf(L.forms.slice());
    const f = deck.pop(), d = document.createElement("div");
    d.className = "imp"; d.innerHTML = `<img src="art/imp-1.webp" alt=""><b lang="sa">${f[0]}</b>`;
    const imp = { id: nid++, f, s: 0, el: d, boost: 0, frame: 0 };
    d.onclick = e => { e.stopPropagation(); aim = imp; target(); };
    $("imps").append(d); imps.push(imp); spawned++; place(imp);
  }
  function place(m) { const [x, y] = at(m.s); m.el.style.left = x + "%"; m.el.style.top = y + "%"; m.el.style.zIndex = Math.round(y * 10); }
  function current() { if (aim && imps.includes(aim)) return aim; aim = null; return imps.reduce((a, b) => (!a || b.s > a.s ? b : a), null); }
  function target() { const c = current(); for (const m of imps) m.el.classList.toggle("target", m === c); }
  function fire(i, btn) {
    if (state !== "play" || paused || tutOn) return;
    const m = current(); if (!m) return;
    btn.classList.add("fire"); setTimeout(() => btn.classList.remove("fire"), 150);
    const want = L.towers[i], val = m.f[KEYIX[L.key]];
    if (want === val) {
      // net flies from the tower to the imp
      const fr = $("field").getBoundingClientRect(), br = btn.getBoundingClientRect(), [x, y] = at(m.s);
      const n = document.createElement("img"); n.src = "art/net.webp"; n.className = "net";
      n.style.left = ((br.left + br.width / 2 - fr.left) / fr.width * 100) + "%"; n.style.top = ((br.top - fr.top) / fr.height * 100) + "%"; n.style.width = "10%";
      $("imps").append(n); requestAnimationFrame(() => { n.style.left = x + "%"; n.style.top = (y - 6) + "%"; n.style.width = "24%"; });
      setTimeout(() => n.remove(), 700);
      imps.splice(imps.indexOf(m), 1); aim = null; caught++; done++;
      setTimeout(() => { m.el.classList.add("caught"); setTimeout(() => m.el.remove(), 520); }, 300);
      store.addBook(m.f); SMAudio.sfx("join");
      toast(`<b>${m.f[0]}</b> · ${describe(m.f)}`);
      if (caught % 5 === 0) praise(PRAISE[Math.floor(Math.random() * PRAISE.length)]);
      if (mode === "test") test.caught++;
      target(); hud(); checkEnd();
    } else {
      wrong++; m.boost = 2.2; m.el.classList.add("fast"); SMAudio.sfx("wrong");
      btn.classList.remove("bad"); void btn.offsetWidth; btn.classList.add("bad");
      slips.push(m.f);
      toast(`<b>${m.f[0]}</b> is ${tname(L.key, val)}, not ${tname(L.key, want)} <small>· ${describe(m.f)}</small>`, 6000);
      queueTut("wrong");
    }
  }
  function breach(m) {
    imps.splice(imps.indexOf(m), 1); m.el.remove(); done++;
    if (mode === "test") { SMAudio.sfx("hurt"); slips.push(m.f); target(); return; }
    cracks++; slips.push(m.f); SMAudio.sfx("hurt");
    const c = document.createElement("img"); c.src = "art/gate.webp"; c.className = "crack"; $("imps").append(c); setTimeout(() => c.remove(), 750);
    toast(`<b>${m.f[0]}</b> reached the gate. It was ${tname(L.key, m.f[KEYIX[L.key]])} <small>· ${describe(m.f)}</small>`, 6000);
    queueTut("gate"); hud(); target();
    if (cracks >= 3) finish("fallen"); else checkEnd();
  }
  function checkEnd() { if (mode === "level" && done >= L.n && state === "play") setTimeout(() => finish("won"), 600); }
  function hud() {
    $("h-level").textContent = mode === "test" ? `TEST · ${Math.ceil(test.left)}s` : `LEVEL ${lv + 1} / ${LEVELS.length}`;
    $("h-stage").textContent = mode === "test" ? "परीक्षा" : STAGES[L.stage].name;
    $("h-caught").textContent = mode === "test" ? `${test.caught}` : `${caught} / ${L.n}`;
    $("h-wall").textContent = mode === "test" ? "∞" : "🧱".repeat(Math.max(0, 3 - cracks)) + "💥".repeat(Math.min(3, cracks));
  }
  let toastT = 0;
  function toast(h, ms = 4800) { $("toast").innerHTML = h; clearTimeout(toastT); if (h) toastT = setTimeout(() => $("toast").innerHTML = "", ms); }
  function praise(t) { const el = $("praise"); el.textContent = t; el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); }
  const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // ---------- tutorial ----------
  const TUT = {
    tap: () => "An imp is climbing to the fort with <b>a verb form</b> on its scroll. The glowing imp is the one nearest the gate. <b>Tap the tower</b> whose name fits its form, and the net catches it.",
    wrong: () => "Wrong tower: the imp now runs <b>faster</b>. Read the message: it says what the form really is.",
    gate: () => "An imp reached the gate and <b>cracked the wall</b>. Three cracks and the fort falls. Tap an imp to aim at it first, if another one is closer to danger."
  };
  function queueTut(k) { if (mode !== "level" || store.seen(k) || tutQueue.includes(k)) return; tutQueue.push(k); if (!tutOn) nextTut(); }
  function nextTut() { const k = tutQueue.shift(); if (!k) { tutOn = false; $("tut").hidden = true; return; } tutOn = true; store.mark(k); $("tut-text").innerHTML = TUT[k](); $("tut").hidden = false; }
  $("tut-ok").onclick = () => nextTut();

  // ---------- flow ----------
  function begin() {
    for (const m of imps) m.el.remove(); $("imps").replaceChildren();
    imps = []; caught = 0; done = 0; spawned = 0; cracks = 0; wrong = 0; slips = []; state = "play"; paused = false; aim = null; deck = [];
    tutQueue = []; tutOn = false; $("tut").hidden = true; $("end").hidden = true; $("bookview").hidden = true;
    show("play-screen"); renderTowers(); hud(); toast(""); nextSpawn = .6;
    SMAudio.unlock(); SMAudio.start(mode === "test" ? "hamsadhvani" : RAGAS[L.stage], mode === "test" ? 100 : 84 + L.stage * 4);
    if (mode === "level" && lv === 0) setTimeout(() => queueTut("tap"), 1400);
  }
  function startLevel(i) { mode = "level"; lv = i; L = LEVELS[i]; test = null; begin(); }
  function startTest() {
    mode = "test"; const base = LEVELS[7];
    test = { left: 180, caught: 0 };
    L = { stage: 0, key: "l", towers: base.towers, n: 9999, speed: 1.3, gap: 2.3, forms: base.forms }; begin();
  }
  function finish(kind) {
    state = kind === "won" ? "won" : "over"; SMAudio.stop(); paused = true;
    const list = $("end-list"); list.replaceChildren();
    const seen = new Set();
    for (const f of slips.slice(-8)) { if (seen.has(f[0])) continue; seen.add(f[0]); const li = document.createElement("li"); li.innerHTML = `<b>${f[0]}</b> · ${describe(f)}`; list.append(li); }
    let tag, title, copy, stars = "", next;
    if (mode === "test") { tag = "TEST COMPLETE"; title = `${test.caught} imp${test.caught === 1 ? "" : "s"} caught`; copy = slips.length ? "Forms to remember:" : "Not a single slip!"; next = "Test again"; SMAudio.sfx("win"); }
    else if (kind === "won") {
      const s = cracks === 0 && wrong <= 1 ? 3 : cracks <= 1 ? 2 : 1;
      store.set("stars-" + lv, Math.max(s, store.get("stars-" + lv, 0)));
      if (lv >= unlocked && lv < LEVELS.length - 1) { unlocked = lv + 1; store.set("unlocked", unlocked); }
      tag = `LEVEL ${lv + 1} · COMPLETE`; title = "The fort stands."; stars = "★".repeat(s) + "☆".repeat(3 - s);
      copy = `${caught} of ${L.n} imps caught.` + (slips.length ? " Forms to remember:" : "");
      next = lv < LEVELS.length - 1 ? `Level ${lv + 2}` : "Back to levels"; SMAudio.sfx("win");
    } else { tag = `LEVEL ${lv + 1}`; title = "The wall has fallen."; copy = "Look at the ending of each form before you tap. These were the forms that got through:"; next = "Try again"; SMAudio.sfx("hurt"); }
    $("end-tag").textContent = tag; $("end-title").textContent = title; $("end-stars").textContent = stars; $("end-copy").textContent = copy;
    $("end-next").textContent = next; $("end-retry").hidden = kind !== "won" || mode === "test"; $("end").hidden = false;
    $("end-next").onclick = () => { if (mode === "test") return startTest(); if (kind === "won") { if (lv < LEVELS.length - 1) startLevel(lv + 1); else { $("end").hidden = true; toMap(); } } else startLevel(lv); };
    $("end-retry").onclick = () => startLevel(lv);
    $("end-map").onclick = () => { $("end").hidden = true; toMap(); };
  }
  function toMap() { renderMap(); show("intro"); }
  function openBook() {
    const b = store.book(), by = new Map();
    for (const [f, v] of Object.entries(b)) { const k = v[0] + "|" + v[1]; if (!by.has(k)) by.set(k, []); by.get(k).push([f, v]); }
    $("book-sum").textContent = `${Object.keys(b).length} forms caught, from ${by.size} dhātus.`;
    $("book-list").innerHTML = [...by.entries()].sort().map(([k, fs]) => { const [d, m] = k.split("|"); return `<section><h3>${d} <small>${m}</small></h3><p>${fs.map(([f, v]) => `<b title="${LN[v[2]]} ${PUN[v[3]]} ${VAN[v[4]]}">${f}</b> <small>${LN[v[2]]}</small>`).join(" · ")}</p></section>`; }).join("") || "<p>No forms yet.</p>";
    $("bookview").hidden = false; if (!$("play-screen").hidden) paused = true;
  }
  $("book-close").onclick = () => { $("bookview").hidden = true; if (state === "play") paused = false; };
  function pauseGame() {
    if (paused || $("play-screen").hidden || state !== "play") return; paused = true; SMAudio.stop();
    $("end-tag").textContent = "PAUSED"; $("end-title").textContent = "The imps wait."; $("end-stars").textContent = ""; $("end-copy").textContent = "Nothing moves until you come back."; $("end-list").replaceChildren();
    $("end-next").textContent = "Resume"; $("end-retry").hidden = false; $("end").hidden = false;
    $("end-next").onclick = () => { $("end").hidden = true; paused = false; SMAudio.start(RAGAS[L.stage], 86); };
    $("end-retry").onclick = () => mode === "test" ? startTest() : startLevel(lv); $("end-map").onclick = () => { $("end").hidden = true; toMap(); };
  }
  const BASE = 0.036; // fraction of the path per second at speed 1 (about 24 s from foot to gate)
  function frame(now) {
    const dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now;
    if (L && !$("play-screen").hidden && !paused && !tutOn && state === "play") {
      nextSpawn -= dt;
      if (nextSpawn <= 0 && spawned < L.n) { spawn(); nextSpawn = L.gap * (mode === "test" ? .9 : 1); target(); }
      let lead = 0;
      for (const m of imps.slice()) {
        m.s += dt * BASE * L.speed * (m.boost > 0 ? 1.8 : 1); if (m.boost > 0) { m.boost -= dt; if (m.boost <= 0) m.el.classList.remove("fast"); }
        m.frame += dt; if (m.frame > .28) { m.frame = 0; const im = m.el.firstChild; im.src = im.src.includes("imp-1") ? "art/imp-2.webp" : "art/imp-1.webp"; }
        place(m); lead = Math.max(lead, m.s);
        if (m.s >= 1) breach(m);
      }
      SMAudio.setTension(lead > .7 ? (lead - .7) / .3 : 0); SMAudio.setHeart(mode === "level" && cracks === 2);
      if (mode === "test") { test.left -= dt; if (test.left <= 0) { test.left = 0; finish("time"); } else if (Math.floor(test.left) !== Math.floor(test.left + dt)) hud(); }
    }
    requestAnimationFrame(frame);
  }
  function soundLabel() { const on = SMAudio.isOn(); $("sound").textContent = on ? "Sound on" : "Sound off"; $("sound").setAttribute("aria-pressed", String(on)); }
  $("sound").onclick = () => { SMAudio.unlock(); SMAudio.toggle(); soundLabel(); };
  $("play").onclick = () => startLevel(Math.min(unlocked, LEVELS.length - 1));
  $("test").onclick = startTest;
  $("how").onclick = () => show("help");
  $("help-close").onclick = () => show("intro");
  $("home").onclick = () => { $("end").hidden = true; toMap(); };
  $("book").onclick = openBook; $("book-intro").onclick = openBook;
  $("pause").onclick = pauseGame;
  document.addEventListener("keydown", e => { if (!$("play-screen").hidden && /^[1-4]$/.test(e.key)) { const b = document.querySelector(`.tower[data-i="${+e.key - 1}"]`); if (b) b.click(); } });
  window.addEventListener("resize", () => { if (!$("play-screen").hidden && L) renderTowers(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) pauseGame(); });
  soundLabel(); renderMap(); show("intro"); requestAnimationFrame(frame);
  window.__df = () => ({ imps, state, caught, cracks, L, current, towerFor: m => L.towers.indexOf(m.f[KEYIX[L.key]]) });
})();
