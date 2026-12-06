"use strict";
// Śabda Wheel — swipe akṣara discs to fill an Amarakośa crossword. Puzzles in levels.js (from Śabdakrīḍā); music in ../shared/music.js.
(() => {
  const $ = id => document.getElementById(id);
  const LEVELS = SW_DATA.levels, STAGES = SW_DATA.stages;
  const PRAISE = ["साधु!", "उत्तमम्!", "सम्यक्!", "शोभनम्!", "कुशलः!"];
  const RAGAS = ["bhupali", "yaman", "durga", "malkauns", "hamsadhvani"];
  const HINT_COST = 3;
  const store = {
    get(k, d = 0) { try { const v = localStorage.getItem("sw-" + k); return v === null ? d : Number(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem("sw-" + k, String(v)); } catch {} },
    seen(k) { try { return localStorage.getItem("sw-tut-" + k) === "1"; } catch { return false; } },
    mark(k) { try { localStorage.setItem("sw-tut-" + k, "1"); } catch {} },
    book() { try { return JSON.parse(localStorage.getItem("sw-book") || "{}"); } catch { return {}; } },
    addBook(w, m) { try { const b = store.book(); b[w] = m; localStorage.setItem("sw-book", JSON.stringify(b)); } catch {} }
  };
  let reviewer = false;
  try { reviewer = /(?:^|;\s*)smrev=1/.test(document.cookie); } catch {}
  let unlocked = reviewer ? LEVELS.length - 1 : store.get("unlocked", 0);
  let coins = store.get("coins", 5);
  let L = null, lv = 0, mode = "level", found = new Set(), extras = new Set(), revealed = new Set(), hintsUsed = 0, state = "play";
  let paused = false, tutQueue = [], tutOn = false, last = 0, test = null, glass = 0, glassMax = 0, path = [], discPos = [], order = [];

  function show(id) {
    for (const s of ["intro", "help", "play-screen"]) $(s).hidden = s !== id;
    $("home").hidden = id !== "play-screen";
    if (id !== "play-screen") SMAudio.stop();
  }
  // ---------- map: one card per stage ----------
  function renderMap() {
    const map = $("map"); map.replaceChildren(); let done = 0;
    STAGES.forEach((st, si) => {
      let d = 0; for (let i = st.start; i < st.start + st.n; i++) if (store.get("stars-" + i, 0)) d++; done += d;
      const open = unlocked >= st.start, card = document.createElement("div");
      card.className = "stagecard" + (open ? "" : " locked");
      const next = Math.min(Math.max(unlocked, st.start), st.start + st.n - 1);
      const opts = []; for (let i = st.start; i <= Math.min(unlocked, st.start + st.n - 1); i++) opts.push(`<option value="${i}"${i === next ? " selected" : ""}>${i - st.start + 1}${store.get("stars-" + i, 0) ? " ★" + store.get("stars-" + i, 0) : ""}</option>`);
      card.innerHTML = `<h3><span lang="sa">${si + 1}. ${st.name}</span> · ${st.en}<small>${st.desc} · ${d} / ${st.n} wheels</small></h3>
        <div class="go">${open ? `<select aria-label="Wheel">${opts.join("")}</select><button class="primary">Play</button>` : "🔒"}</div><div class="pbar"><i style="width:${d / st.n * 100}%"></i></div>`;
      if (open) card.querySelector("button").onclick = () => startLevel(+card.querySelector("select").value);
      map.append(card);
    });
    $("progress").textContent = `Wheels finished: ${done} / ${LEVELS.length} · words in your book: ${Object.keys(store.book()).length} · coins: ${coins}` + (reviewer ? " · reviewer: all wheels open" : "");
  }

  // ---------- crossword ----------
  const key = w => w.join("");
  const cellsOf = (L, i) => { const [wi, r, c, d] = L.g.find(g => g[0] === i); return L.w[wi][0].map((a, k) => [d ? r + k : r, d ? c : c + k, a]); };
  function renderGrid() {
    const g = $("grid"); g.style.gridTemplateColumns = `repeat(${L.C},1fr)`;
    const map = new Map();
    L.w.forEach((w, i) => cellsOf(L, i).forEach(([r, c, a]) => { const k = r + "," + c; if (!map.has(k)) map.set(k, { a, ws: [] }); map.get(k).ws.push(i); }));
    const out = [];
    for (let r = 0; r < L.R; r++) for (let c = 0; c < L.C; c++) {
      const k = r + "," + c, m = map.get(k), d = document.createElement("div");
      if (!m) { d.className = "cell void"; out.push(d); continue; }
      const on = m.ws.some(i => found.has(i)), rev = revealed.has(k);
      d.className = "cell" + (on ? " on" : "") + (!on && rev ? " hintc" : ""); d.dataset.k = k;
      d.innerHTML = on || rev ? `<span>${m.a}</span>` : "";
      out.push(d);
    }
    g.replaceChildren(...out);
    requestAnimationFrame(fitCells);
  }
  function fitCells() {
    const c = document.querySelector(".cell:not(.void)"); if (!c) return;
    const fs = c.clientWidth * .42;
    for (const s of document.querySelectorAll(".cell span")) { s.style.fontSize = fs + "px"; const room = s.parentElement.clientWidth * .86; if (s.scrollWidth > room) s.style.fontSize = (fs * room / s.scrollWidth).toFixed(1) + "px"; }
  }
  // ---------- wheel ----------
  function layoutDiscs() {
    const n = order.length, R = n <= 4 ? 30 : n <= 6 ? 33 : 35;
    discPos = order.map((_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [50 + R * Math.cos(a), 50 + R * Math.sin(a)]; });
    const box = $("discs"); box.replaceChildren();
    order.forEach((li, i) => {
      const d = document.createElement("div"); d.className = "disc"; d.dataset.i = i; d.textContent = L.l[li];
      d.style.left = discPos[i][0] + "%"; d.style.top = discPos[i][1] + "%";
      if (n >= 7) d.style.width = "22%";
      box.append(d);
    });
    requestAnimationFrame(() => { for (const d of document.querySelectorAll(".disc")) { d.style.fontSize = ""; const room = d.clientWidth * .7; if (d.scrollWidth > room || d.scrollHeight > d.clientHeight) d.style.fontSize = (parseFloat(getComputedStyle(d).fontSize) * Math.min(1, room / d.scrollWidth)).toFixed(1) + "px"; } });
  }
  function drawPath(pt) {
    const pts = path.map(i => discPos[i]); const box = $("wheel").getBoundingClientRect();
    if (pt) pts.push([(pt.x - box.left) / box.width * 100, (pt.y - box.top) / box.height * 100]);
    $("lines").setAttribute("viewBox", "0 0 100 100");
    $("lines").innerHTML = pts.length > 1 ? `<polyline vector-effect="non-scaling-stroke" points="${pts.map(p => p.join(",")).join(" ")}"/>` : "";
    document.querySelectorAll(".disc").forEach((d, i) => d.classList.toggle("on", path.includes(i)));
    $("word").textContent = path.map(i => L.l[order[i]]).join(""); $("word").className = "word";
  }
  function discAt(x, y) {
    for (const d of document.querySelectorAll(".disc")) { const r = d.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; if (Math.hypot(x - cx, y - cy) < r.width * .45) return +d.dataset.i; }
    return -1;
  }
  let dragging = false, moved = false;
  $("wheel").addEventListener("pointerdown", e => {
    if (state !== "play" || paused || tutOn) return;
    const i = discAt(e.clientX, e.clientY); if (i < 0) return;
    e.preventDefault(); $("wheel").setPointerCapture(e.pointerId); SMAudio.unlock();
    if (path.length && !dragging) { // tap mode: add or step back
      if (path[path.length - 1] === i) path.pop(); else if (!path.includes(i)) path.push(i);
      dragging = true; moved = false; drawPath(); SMAudio.sfx("charge"); return;
    }
    path = [i]; dragging = true; moved = false; drawPath(); SMAudio.sfx("charge");
  });
  $("wheel").addEventListener("pointermove", e => {
    if (!dragging) return;
    const i = discAt(e.clientX, e.clientY);
    if (i >= 0) {
      if (path.length > 1 && path[path.length - 2] === i) { path.pop(); moved = true; }
      else if (!path.includes(i)) { path.push(i); moved = true; SMAudio.sfx("charge"); }
    }
    drawPath({ x: e.clientX, y: e.clientY });
  });
  const up = () => { if (!dragging) return; dragging = false; if (moved && path.length) submit(); else drawPath(); };
  $("wheel").addEventListener("pointerup", up); $("wheel").addEventListener("pointercancel", up);
  $("word").onclick = () => { if (path.length) submit(); };

  // ---------- words ----------
  function submit() {
    const w = path.map(i => L.l[order[i]]), s = key(w); path = []; drawPath();
    if (!s) return;
    $("word").textContent = s;
    const i = L.w.findIndex(x => key(x[0]) === s);
    if (i >= 0 && !found.has(i)) {
      found.add(i); const [, sa, en] = L.w[i]; store.addBook(s, sa + (en ? " · " + en : ""));
      $("word").className = "word ok"; SMAudio.sfx("join");
      toast(`<b>${s}</b> = ${sa}${en ? ` <small>· ${en}</small>` : ""}`);
      if (glassMax) glass = Math.min(glassMax, glass + 6);
      renderGrid(); hud();
      if (found.size === L.w.length) setTimeout(() => mode === "test" ? nextTest() : finish("won"), 700);
      else if (found.size % 3 === 0) praise(PRAISE[Math.floor(Math.random() * PRAISE.length)]);
      return;
    }
    if (i >= 0 || extras.has(s)) { $("word").className = "word old"; toast(`<b>${s}</b> is already found.`, 2500); return; }
    if (L.x.includes(s)) {
      extras.add(s); coins++; store.set("coins", coins); $("word").className = "word ok"; SMAudio.sfx("stage");
      toast(`<b>${s}</b> is a real word, but not in this crossword: an <b>extra word</b>, +1 coin.`, 4000); hud(); queueTut("extra"); return;
    }
    $("word").className = "word bad"; SMAudio.sfx("wrong");
    toast(w.length < 2 ? "A word needs at least two akṣaras." : `<b>${s}</b> is not a word of this wheel.`, 2600);
  }
  function hint() {
    if (state !== "play") return;
    if (coins < HINT_COST) { toast(`A hint costs ${HINT_COST} coins. Find extra words to earn coins.`, 3500); return; }
    const empty = [];
    L.w.forEach((w, i) => { if (found.has(i)) return; cellsOf(L, i).forEach(([r, c]) => { const k = r + "," + c; if (!revealed.has(k) && !L.w.some((x, j) => found.has(j) && cellsOf(L, j).some(([rr, cc]) => rr === r && cc === c))) empty.push(k); }); });
    if (!empty.length) return;
    revealed.add(empty[Math.floor(Math.random() * empty.length)]); coins -= HINT_COST; hintsUsed++; store.set("coins", coins);
    SMAudio.sfx("charge"); renderGrid(); hud();
  }
  function hud() {
    $("h-level").textContent = mode === "test" ? `TEST · ${Math.ceil(test.left)}s` : `WHEEL ${lv - STAGES[L.s].start + 1} / ${STAGES[L.s].n}`;
    $("h-stage").textContent = mode === "test" ? "परीक्षा" : STAGES[L.s].name;
    $("h-words").textContent = mode === "test" ? `${test.words + found.size}` : `${found.size} / ${L.w.length}`;
    $("h-coins").textContent = "● " + coins;
    $("x-n").textContent = extras.size ? `(${extras.size})` : "";
    $("glassbox").hidden = !glassMax;
    if (glassMax) { const f = Math.max(0, glass / glassMax); $("glass").style.width = (f * 100) + "%"; $("glass").className = f < .25 ? "low" : ""; }
  }
  let toastT = 0;
  function toast(h, ms = 5200) { $("toast").innerHTML = h; clearTimeout(toastT); if (h) toastT = setTimeout(() => $("toast").innerHTML = "", ms); }
  function praise(t) { const el = $("praise"); el.textContent = t; el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); }

  // ---------- tutorial ----------
  const TUT = {
    swipe: () => "<b>Swipe</b> from disc to disc to spell a word, then lift your finger. Try <b lang=\"sa\">न</b> → <b lang=\"sa\">रः</b> for <b lang=\"sa\">नरः</b>, a man. You can also tap the discs one by one and tap the word above the plate.",
    extra: () => "That was an <b>extra word</b>: real, but not in this crossword. Each one earns a coin; 3 coins buy a <b>Hint</b>, which shows one akṣara.",
    glass: () => "Stage 5 runs against the <b>ghaṭikā</b>, the sand-glass. Each word you find adds a few seconds. Finish before the sand runs out."
  };
  function queueTut(k) { if (mode !== "level" || store.seen(k) || tutQueue.includes(k)) return; tutQueue.push(k); if (!tutOn) nextTut(); }
  function nextTut() { const k = tutQueue.shift(); if (!k) { tutOn = false; $("tut").hidden = true; return; } tutOn = true; store.mark(k); $("tut-text").innerHTML = TUT[k](); $("tut").hidden = false; }
  $("tut-ok").onclick = () => nextTut();

  // ---------- flow ----------
  const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function setup() {
    found = new Set(); extras = new Set(); revealed = new Set(); hintsUsed = 0; path = [];
    order = shuf(L.l.map((_, i) => i)); layoutDiscs(); renderGrid(); drawPath(); toast("");
  }
  function begin() {
    state = "play"; paused = false; tutQueue = []; tutOn = false; $("tut").hidden = true; $("end").hidden = true; $("bookview").hidden = true;
    glassMax = mode === "level" && L.s === 4 ? 50 + L.w.length * 22 : 0; glass = glassMax;
    show("play-screen"); setup(); hud();
    SMAudio.unlock(); SMAudio.start(mode === "test" ? "hamsadhvani" : RAGAS[L.s], mode === "test" ? 96 : 78 + L.s * 4);
    if (mode === "level") { if (lv === 0) setTimeout(() => queueTut("swipe"), 300); if (L.s === 4) queueTut("glass"); }
  }
  function startLevel(i) { mode = "level"; lv = i; L = LEVELS[i]; test = null; begin(); }
  function startTest() {
    mode = "test"; const pool = LEVELS.filter(l => l.s >= 1 && l.s <= 3);
    test = { left: 180, words: 0, wheels: 0, pool: shuf(pool.slice()) }; L = test.pool.pop(); begin();
  }
  function nextTest() { test.words += found.size; test.wheels++; praise("साधु!"); SMAudio.sfx("stage"); L = test.pool.pop(); setup(); hud(); }
  function finish(kind) {
    state = kind === "won" ? "won" : "over"; SMAudio.stop(); paused = true;
    const list = $("end-list"); list.replaceChildren();
    let tag, title, copy, stars = "", next;
    if (mode === "test") {
      const n = test.words + found.size; tag = "TEST COMPLETE"; title = `${n} word${n === 1 ? "" : "s"} found`;
      copy = `${test.wheels} wheel${test.wheels === 1 ? "" : "s"} completed in three minutes.`; next = "Test again"; SMAudio.sfx("win");
    } else if (kind === "won") {
      const s = hintsUsed === 0 ? 3 : hintsUsed <= 2 ? 2 : 1;
      store.set("stars-" + lv, Math.max(s, store.get("stars-" + lv, 0)));
      if (lv >= unlocked && lv < LEVELS.length - 1) { unlocked = lv + 1; store.set("unlocked", unlocked); }
      tag = `WHEEL ${lv - STAGES[L.s].start + 1} · COMPLETE`; title = "The crossword is full."; stars = "★".repeat(s) + "☆".repeat(3 - s);
      copy = "Words of this wheel:"; next = lv < LEVELS.length - 1 ? "Next wheel" : "Back to stages"; SMAudio.sfx("win");
      for (const [w, sa, en] of L.w) { const li = document.createElement("li"); li.innerHTML = `<b>${key(w)}</b> · ${sa}${en ? ` <small>· ${en}</small>` : ""}`; list.append(li); }
    } else {
      tag = `WHEEL ${lv - STAGES[L.s].start + 1}`; title = "The sand has run out."; copy = "Try again: start with the shortest words, they open the crossings."; next = "Try again"; SMAudio.sfx("hurt");
    }
    $("end-tag").textContent = tag; $("end-title").textContent = title; $("end-stars").textContent = stars; $("end-copy").textContent = copy;
    $("end-next").textContent = next; $("end-retry").hidden = kind !== "won" || mode === "test"; $("end").hidden = false;
    $("end-next").onclick = () => { if (mode === "test") return startTest(); if (kind === "won") { if (lv < LEVELS.length - 1) startLevel(lv + 1); else { $("end").hidden = true; toMap(); } } else startLevel(lv); };
    $("end-retry").onclick = () => startLevel(lv);
    $("end-map").onclick = () => { $("end").hidden = true; toMap(); };
  }
  function toMap() { renderMap(); show("intro"); }
  function openBook(which) {
    if (which === "extras") {
      $("book-title").textContent = "Extra words · this wheel";
      $("book-sum").textContent = `${extras.size} of ${L.x.length} extra words found.`;
      $("book-list").innerHTML = L.x.map(x => `<div><b>${extras.has(x) ? x : "?".repeat(1)}</b></div>`).join("");
    } else {
      const b = store.book(), ks = Object.keys(b).sort((a, c) => a.localeCompare(c, "hi"));
      $("book-title").textContent = "शब्दकोशः · My words";
      $("book-sum").textContent = `${ks.length} words found, each with its Amarakośa meaning.`;
      $("book-list").innerHTML = ks.map(k => `<div><b>${k}</b><small>${b[k]}</small></div>`).join("") || "<p>No words yet.</p>";
    }
    $("bookview").hidden = false; if (!$("play-screen").hidden) paused = true;
  }
  $("book-close").onclick = () => { $("bookview").hidden = true; if (state === "play") paused = false; };
  function pauseGame() {
    if (paused || $("play-screen").hidden || state !== "play") return; paused = true; SMAudio.stop();
    $("end-tag").textContent = "PAUSED"; $("end-title").textContent = "The wheel waits."; $("end-stars").textContent = ""; $("end-copy").textContent = "Your words stay where they are."; $("end-list").replaceChildren();
    $("end-next").textContent = "Resume"; $("end-retry").hidden = false; $("end").hidden = false;
    $("end-next").onclick = () => { $("end").hidden = true; paused = false; SMAudio.start(RAGAS[L.s], 82); };
    $("end-retry").onclick = () => mode === "test" ? startTest() : startLevel(lv); $("end-map").onclick = () => { $("end").hidden = true; toMap(); };
  }
  function frame(now) {
    const dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now;
    if (L && !$("play-screen").hidden && !paused && !tutOn && state === "play") {
      if (glassMax) { glass -= dt; if (glass <= 0) { glass = 0; hud(); finish("sand"); } else if (Math.floor(glass) !== Math.floor(glass + dt)) hud(); SMAudio.setTension(glass / glassMax < .3 ? 1 - glass / glassMax / .3 : 0); }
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
  $("book-intro").onclick = () => openBook("words");
  $("extras").onclick = () => openBook("extras");
  $("hint").onclick = hint;
  $("shuffle").onclick = () => { if (state !== "play") return; path = []; order = shuf(order); layoutDiscs(); drawPath(); };
  $("pause").onclick = pauseGame;
  window.addEventListener("resize", () => { if (!$("play-screen").hidden) requestAnimationFrame(fitCells); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) pauseGame(); });
  soundLabel(); renderMap(); show("intro"); requestAnimationFrame(frame);
  window.__sw = () => ({ L, found, extras, state, order, coins, submitWord: w => { const used = []; path = w.map(a => { const i = order.findIndex((li, k) => L.l[li] === a && !used.includes(k)); used.push(i); return i; }); submit(); } });
})();
