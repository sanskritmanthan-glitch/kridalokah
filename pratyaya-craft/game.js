"use strict";
// Pratyaya Craft — a merge game of kṛt and taddhita. Words in levels.js; music in ../shared/music.js.
(() => {
  const $ = id => document.getElementById(id);
  const LEVELS = PC_DATA.levels, STAGES = PC_DATA.stages;
  const COLS = 7, ROWS = 9, NS = COLS * ROWS;
  const PRAISE = ["साधु!", "उत्तमम्!", "सम्यक्!", "शोभनम्!", "कुशलः!"];
  // every word the workshop knows, by its two parts
  const PAIR = new Map(), ALL = new Map();
  for (const L of LEVELS) for (const w of L.words) { PAIR.set(w.base + "|" + w.p, w); ALL.set(w.w, w); }
  const store = {
    get(k, d = 0) { try { const v = localStorage.getItem("pc-" + k); return v === null ? d : Number(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem("pc-" + k, String(v)); } catch {} },
    seen(k) { try { return localStorage.getItem("pc-tut-" + k) === "1"; } catch { return false; } },
    mark(k) { try { localStorage.setItem("pc-tut-" + k, "1"); } catch {} },
    book() { try { return new Set(JSON.parse(localStorage.getItem("pc-book") || "[]")); } catch { return new Set(); } },
    addBook(w) { try { const b = store.book(); b.add(w); localStorage.setItem("pc-book", JSON.stringify([...b])); } catch {} }
  };
  let reviewer = false;
  try { reviewer = /(?:^|;\s*)smrev=1/.test(document.cookie); } catch {}
  let unlocked = reviewer ? LEVELS.length - 1 : store.get("unlocked", 0);
  let L = null, lv = 0, mode = "level", tiles = [], orders = [], served = 0, hearts = 3, slips = [], state = "play", nextId = 1;
  let paused = false, tutQueue = [], tutOn = false, last = 0, test = null, idle = 0, drag = null;

  function show(id) {
    for (const s of ["intro", "help", "play-screen"]) $(s).hidden = s !== id;
    $("home").hidden = id !== "play-screen";
    if (id !== "play-screen") SMAudio.stop();
  }
  function renderMap() {
    const map = $("map"); map.replaceChildren(); let done = 0;
    STAGES.forEach((st, si) => {
      const h = document.createElement("h3"); h.innerHTML = `<span lang="sa">${si + 1}. ${st.name}</span><small>${st.desc}</small>`;
      const row = document.createElement("div"); row.className = "row";
      LEVELS.forEach((l, i) => {
        if (l.stage !== si) return;
        const stars = store.get("stars-" + i, 0), b = document.createElement("button"); if (stars) done++;
        b.innerHTML = `${i + 1}<small>${"★".repeat(stars) || "&nbsp;"}</small>`;
        b.className = (stars ? "done " : "") + (i === unlocked && !stars ? "next" : "");
        b.disabled = i > unlocked; b.title = `Level ${i + 1} · ${l.goal} orders`;
        b.onclick = () => startLevel(i); row.append(b);
      });
      map.append(h, row);
    });
    $("progress").textContent = `Levels finished: ${done} / ${LEVELS.length} · words in your book: ${store.book().size}` + (reviewer ? " · reviewer: all levels open" : "");
  }

  // ---------- board ----------
  const pos = s => [6.47 + 12.42 * (s % COLS + .5), 6.42 + 9.67 * (Math.floor(s / COLS) + .5)];
  const free = () => { const used = new Set(tiles.map(t => t.s)); const f = []; for (let s = 0; s < NS; s++) if (!used.has(s)) f.push(s); return f; };
  function spawn(kind, text, at) {
    const f = free(); if (!f.length) return null;
    const s = at ?? f[Math.floor(Math.random() * f.length)];
    const t = { id: nextId++, kind, text, s, fresh: true }; tiles.push(t); return t;
  }
  function tileEl(t) {
    const d = document.createElement("div"), [x, y] = pos(t.s);
    d.className = "tile " + t.kind + (t.fresh ? " new" : ""); t.fresh = false;
    d.style.left = x + "%"; d.style.top = y + "%"; d.textContent = t.text; d.lang = "sa"; d.dataset.id = t.id;
    d.addEventListener("pointerdown", e => startDrag(e, t, d));
    return d;
  }
  function render() {
    const host = $("tiles"); host.replaceChildren(...tiles.map(tileEl));
    requestAnimationFrame(fit); hud();
  }
  function fit() {
    for (const el of document.querySelectorAll(".tile")) {
      el.style.fontSize = ""; const room = el.clientWidth * .82;
      if (el.scrollWidth > room) el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * room / el.scrollWidth).toFixed(2) + "px";
    }
  }
  function renderOrders() {
    const box = $("orders"); box.replaceChildren();
    orders.forEach((o, i) => {
      const d = document.createElement("div"); d.className = "order"; d.dataset.i = i;
      const hint = L.hint ? `from ${o.w.base}` : "";
      d.innerHTML = `<b>${o.w.w}</b><small>${hint}</small>` + (o.max ? `<span class="pat"><i></i></span>` : "");
      box.append(d);
    });
    patience();
  }
  function patience() {
    document.querySelectorAll(".order").forEach((d, i) => {
      const o = orders[i], bar = d.querySelector(".pat i"); if (!o || !bar) return;
      const f = Math.max(0, o.left / o.max); bar.style.width = (f * 100) + "%"; bar.className = f < .25 ? "low" : f < .55 ? "mid" : "";
    });
  }
  function hud() {
    $("h-level").textContent = mode === "test" ? `TEST · ${Math.ceil(test.left)}s` : `LEVEL ${lv + 1} / ${LEVELS.length}`;
    $("h-stage").textContent = STAGES[L.stage].name;
    $("h-goal").textContent = mode === "test" ? `${served}` : `${served} / ${L.goal}`;
    $("h-hearts").textContent = mode === "test" ? "∞" : "♥".repeat(Math.max(0, hearts)) + "♡".repeat(3 - Math.max(0, hearts));
    $("book-count").textContent = `(${store.book().size})`;
  }
  let toastT = 0;
  function toast(h, ms = 4200) { $("toast").innerHTML = h; clearTimeout(toastT); if (h) toastT = setTimeout(() => $("toast").innerHTML = "", ms); }
  function praise(t) { const el = $("praise"); el.textContent = t; el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); }
  function sparkAt(s) { const [x, y] = pos(s), d = document.createElement("i"); d.className = "spark"; d.style.left = x + "%"; d.style.top = y + "%"; $("tiles").append(d); setTimeout(() => d.remove(), 750); }

  // ---------- orders ----------
  function pool() { return mode === "test" ? test.words : L.words; }
  function newOrder() {
    const taken = new Set(orders.map(o => o.w.w).concat(L.done || []));
    const cand = pool().filter(w => !taken.has(w.w));
    const w = (cand.length ? cand : pool())[Math.floor(Math.random() * (cand.length || pool().length))];
    const max = mode === "test" ? 0 : L.patience;
    const o = { w, max, left: max }; ensureParts(w); return o;
  }
  function ensureParts(w) {
    const has = (k, t) => tiles.some(x => x.kind === k && x.text === t) || tiles.some(x => x.kind === "word" && x.text === w.w);
    if (!has("base", w.base)) spawn("base", w.base);
    if (!has("p", w.p)) spawn("p", w.p);
  }
  function fillOrders() { const want = Math.min(3, (mode === "test" ? 99 : L.goal - served)); while (orders.length < want) orders.push(newOrder()); renderOrders(); render(); }

  // ---------- dragging ----------
  function startDrag(e, t, el) {
    if (paused || tutOn || state !== "play") return;
    e.preventDefault(); SMAudio.unlock(); idle = 0; clearHint();
    el.setPointerCapture(e.pointerId); el.classList.add("drag");
    const b = $("board").getBoundingClientRect();
    drag = { t, el, b, x0: e.clientX, y0: e.clientY };
    const move = ev => {
      const x = (ev.clientX - b.left) / b.width * 100, y = (ev.clientY - b.top) / b.height * 100;
      el.style.left = x + "%"; el.style.top = y + "%";
      document.querySelectorAll(".order,.forge").forEach(d => { const r = d.getBoundingClientRect(); d.classList.toggle("drop", ev.clientX > r.left && ev.clientX < r.right && ev.clientY > r.top && ev.clientY < r.bottom); });
    };
    const up = ev => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up); document.querySelectorAll(".drop").forEach(d => d.classList.remove("drop")); drop(ev, t, el); drag = null; };
    el.addEventListener("pointermove", move); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
  }
  function hitOf(sel, ev) { for (const d of document.querySelectorAll(sel)) { const r = d.getBoundingClientRect(); if (ev.clientX > r.left && ev.clientX < r.right && ev.clientY > r.top && ev.clientY < r.bottom) return d; } return null; }
  function drop(ev, t, el) {
    el.classList.remove("drag");
    const ord = hitOf(".order", ev);
    if (ord) return deliver(t, +ord.dataset.i);
    if (hitOf(".forge", ev)) { tiles = tiles.filter(x => x !== t); SMAudio.sfx("hurt"); toast(`<b lang="sa">${t.text}</b> melted down in the forge.`, 2200); return render(); }
    const b = $("board").getBoundingClientRect();
    const c = Math.floor(((ev.clientX - b.left) / b.width * 100 - 6.47) / 12.42), r = Math.floor(((ev.clientY - b.top) / b.height * 100 - 6.42) / 9.67);
    if (c < 0 || c >= COLS || r < 0 || r >= ROWS) return render();
    const s = r * COLS + c, other = tiles.find(x => x.s === s && x !== t);
    if (!other) { t.s = s; return render(); }
    merge(t, other);
  }
  function merge(a, b) {
    const base = a.kind === "base" ? a : b.kind === "base" ? b : null, p = a.kind === "p" ? a : b.kind === "p" ? b : null;
    if (!base || !p) { swap(a, b); return; }
    const w = PAIR.get(base.text + "|" + p.text);
    if (!w) {
      SMAudio.sfx("wrong"); render(); bounce(a);
      return toast(`<b lang="sa">${base.text} + ${p.text}</b> does not make a word this workshop uses. ${p.text === "इञ्" || p.text === "अण्" || p.text === "ढक्" ? "For a descendant: अ-stems such as दशरथ take इञ् (4.1.95), feminine stems such as गङ्गा take ढक् (4.1.120), and other stems such as पाण्डु and रघु, and ṛṣis and clans such as वसिष्ठ and कुरु (4.1.114), take अण्." : "Try another pratyaya."}`, 6500);
    }
    const s = b.s; tiles = tiles.filter(x => x !== a && x !== b);
    const nt = spawn("word", w.w, s); nt.w = w; sparkAt(s); SMAudio.sfx("join");
    store.addBook(w.w);
    toast(`<b lang="sa">${w.base} + ${w.p} = ${w.w}</b> · ${w.mean}`, 3500);
    queueTut("deliver");
    // keep the bench supplied
    const pick = pool()[Math.floor(Math.random() * pool().length)]; if (Math.random() < .5) spawn("base", pick.base); else spawn("p", pick.p);
    orders.forEach(o => ensureParts(o.w));
    render();
  }
  function swap(a, b) { const s = a.s; a.s = b.s; b.s = s; render(); }
  function bounce(t) { const el = document.querySelector(`.tile[data-id="${t.id}"]`); if (el) { el.classList.remove("bounce"); void el.offsetWidth; el.classList.add("bounce"); } }
  function deliver(t, i) {
    const o = orders[i], card = document.querySelectorAll(".order")[i];
    if (!o) return render();
    if (t.kind !== "word") { render(); bounce(t); return toast("Merge it into a word first: drag a clay tablet onto a copper one.", 3500); }
    if (t.text === o.w.w) {
      tiles = tiles.filter(x => x !== t); served++; SMAudio.sfx("stage");
      (L.done = L.done || []).push(o.w.w);
      card.classList.add("done"); praise(PRAISE[Math.floor(Math.random() * PRAISE.length)]);
      toast(`<b lang="sa">${o.w.w}</b> = ${o.w.base} + ${o.w.p} · ${o.w.mean} · ${o.w.sutra} ${o.w.st}`, 6000);
      setTimeout(() => { orders.splice(orders.indexOf(o), 1); if (mode === "level" && served >= L.goal) return finish("won"); fillOrders(); }, 520);
      render(); return;
    }
    // wrong word
    const w = t.w || ALL.get(t.text);
    SMAudio.sfx("wrong"); card.classList.remove("bad"); void card.offsetWidth; card.classList.add("bad");
    slips.push({ made: t.text, wanted: o.w });
    toast(`<b lang="sa">${t.text}</b> is ${w ? `${w.base} + ${w.p} (${w.mean})` : "another word"}; this order wants <b lang="sa">${o.w.w}</b>.`, 6500);
    loseHeart(); render();
  }
  function loseHeart() { if (mode === "test") return; hearts--; SMAudio.sfx("hurt"); hud(); if (hearts <= 0) { state = "lost"; setTimeout(() => finish("lost"), 600); } }
  let hintEl = [];
  function clearHint() { hintEl.forEach(e => e.classList.remove("hint")); hintEl = []; }
  function showHint() {
    const o = orders[0]; if (!o) return;
    const word = tiles.find(t => t.kind === "word" && t.text === o.w.w);
    const want = word ? [word] : tiles.filter(t => (t.kind === "base" && t.text === o.w.base) || (t.kind === "p" && t.text === o.w.p)).slice(0, 2);
    hintEl = want.map(t => document.querySelector(`.tile[data-id="${t.id}"]`)).filter(Boolean); hintEl.forEach(e => e.classList.add("hint"));
  }

  // ---------- tutorials ----------
  const TUT = {
    merge: () => `The order wants <b lang="sa">${orders[0].w.w}</b>. It is made from <b lang="sa">${orders[0].w.base}</b> (a clay tablet) and <b lang="sa">${orders[0].w.p}</b> (a copper tablet). Drag one onto the other to merge them.`,
    deliver: () => "A silver tablet is a finished word. Drag it onto the order that wants it.",
    patience: () => "From here, orders lose patience: the bar under each order runs down. An order that runs out costs a heart.",
    taddhita: () => "Taddhita pratyayas make new words from nouns: <b lang=\"sa\">दशरथ + इञ् = दाशरथिः</b> (son of Daśaratha), <b lang=\"sa\">धन + मतुप् = धनवान्</b> (wealthy), <b lang=\"sa\">गुरु + त्व = गुरुत्वम्</b> (weight, greatness).",
    forge: () => "The bench is filling up. Drag any tablet you don't need into the forge to melt it down."
  };
  function queueTut(k) { if (mode !== "level" || store.seen(k) || tutQueue.includes(k)) return; tutQueue.push(k); if (!tutOn) nextTut(); }
  function nextTut() { const k = tutQueue.shift(); if (!k) { tutOn = false; $("tut").hidden = true; return; } tutOn = true; store.mark(k); $("tut-text").innerHTML = TUT[k](); $("tut").hidden = false; }
  $("tut-ok").onclick = () => nextTut();

  // ---------- flow ----------
  function begin() {
    tiles = []; orders = []; served = 0; hearts = 3; slips = []; state = "play"; paused = false; idle = 0; nextId = 1; L.done = [];
    tutQueue = []; tutOn = false; $("tut").hidden = true; $("end").hidden = true; $("bookview").hidden = true;
    const ws = pool(); const bases = [...new Set(ws.map(w => w.base))], ps = [...new Set(ws.map(w => w.p))];
    bases.forEach(b => spawn("base", b)); ps.forEach(p => spawn("p", p));
    for (let k = 0; k < 6; k++) { const w = ws[Math.floor(Math.random() * ws.length)]; spawn(k % 2 ? "base" : "p", k % 2 ? w.base : w.p); }
    show("play-screen"); fillOrders(); toast("");
    SMAudio.unlock(); SMAudio.start(mode === "test" ? "hamsadhvani" : ["bhupali", "yaman", "durga", "malkauns", "hamsadhvani"][L.stage], mode === "test" ? 96 : 82 + L.stage * 3);
    if (mode === "level") {
      if (lv === 0) setTimeout(() => queueTut("merge"), 300);
      if (L.patience) queueTut("patience");
      if (L.stage === 3) queueTut("taddhita");
    }
  }
  function startLevel(i) { mode = "level"; lv = i; L = LEVELS[i]; test = null; begin(); }
  function startTest() {
    mode = "test"; const words = [...ALL.values()];
    test = { left: 180, words: words.sort(() => Math.random() - .5).slice(0, 14) };
    L = { stage: 4, words: test.words, goal: 999, patience: 0, hint: false }; begin();
  }
  function finish(kind) {
    state = kind === "won" ? "won" : "over"; SMAudio.stop(); paused = true;
    const list = $("end-list"); list.replaceChildren();
    for (const s of slips.slice(-8)) { const li = document.createElement("li"); li.innerHTML = `wanted <b>${s.wanted.w}</b> = ${s.wanted.base} + ${s.wanted.p} (made ${s.made})`; list.append(li); }
    let tag, title, copy, stars = "", next;
    if (mode === "test") { tag = "TEST COMPLETE"; title = `${served} order${served === 1 ? "" : "s"} filled`; copy = slips.length ? "Words to remember:" : "Not a single slip!"; next = "Test again"; SMAudio.sfx("win"); }
    else if (kind === "won") {
      const s = hearts >= 3 ? 3 : hearts === 2 ? 2 : 1;
      store.set("stars-" + lv, Math.max(s, store.get("stars-" + lv, 0)));
      if (lv >= unlocked && lv < LEVELS.length - 1) { unlocked = lv + 1; store.set("unlocked", unlocked); }
      tag = `LEVEL ${lv + 1} · COMPLETE`; title = "Every order filled."; stars = "★".repeat(s) + "☆".repeat(3 - s);
      copy = `Your collection book now holds ${store.book().size} words.` + (slips.length ? " Words to remember:" : "");
      next = lv < LEVELS.length - 1 ? `Level ${lv + 2}` : "Back to levels"; SMAudio.sfx("win");
    } else { tag = `LEVEL ${lv + 1}`; title = "The customers have gone."; copy = "Read each order: which dhātu or stem, and which pratyaya? The collection book shows every word you have made."; next = "Try again"; SMAudio.sfx("hurt"); }
    $("end-tag").textContent = tag; $("end-title").textContent = title; $("end-stars").textContent = stars; $("end-copy").textContent = copy;
    $("end-next").textContent = next; $("end-retry").hidden = kind !== "won" || mode === "test"; $("end").hidden = false;
    $("end-next").onclick = () => { if (mode === "test") return startTest(); if (kind === "won") { if (lv < LEVELS.length - 1) startLevel(lv + 1); else { $("end").hidden = true; toMap(); } } else startLevel(lv); };
    $("end-retry").onclick = () => startLevel(lv);
    $("end-map").onclick = () => { $("end").hidden = true; toMap(); };
  }
  function toMap() { renderMap(); show("intro"); }
  function openBook() {
    const have = store.book(), all = [...ALL.values()], by = new Map();
    for (const w of all) { if (!by.has(w.p)) by.set(w.p, []); by.get(w.p).push(w); }
    $("book-sum").textContent = `${have.size} of ${all.length} words made. Words not yet made are shown faint.`;
    $("book-list").innerHTML = [...by.entries()].map(([p, ws]) => `<h3>${p} · ${ws[0].mean}</h3>` + ws.map(w => `<div class="${have.has(w.w) ? "" : "locked"}"><b>${have.has(w.w) ? w.w : "?"}</b> <small>${w.base} + ${w.p}${have.has(w.w) ? ` · ${w.sutra} ${w.st}` : ""}</small></div>`).join("")).join("");
    $("bookview").hidden = false; if (mode === "level" && !$("play-screen").hidden) paused = true;
  }
  $("book-close").onclick = () => { $("bookview").hidden = true; if (state === "play") paused = false; };
  function pauseGame() {
    if (paused || $("play-screen").hidden || state !== "play") return; paused = true; SMAudio.stop();
    $("end-tag").textContent = "PAUSED"; $("end-title").textContent = "The forge waits."; $("end-stars").textContent = ""; $("end-copy").textContent = "Your orders will wait for you."; $("end-list").replaceChildren();
    $("end-next").textContent = "Resume"; $("end-retry").hidden = false; $("end").hidden = false;
    $("end-next").onclick = () => { $("end").hidden = true; paused = false; SMAudio.start("yaman", 84); };
    $("end-retry").onclick = () => mode === "test" ? startTest() : startLevel(lv); $("end-map").onclick = () => { $("end").hidden = true; toMap(); };
  }
  function frame(now) {
    const dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now;
    if (L && !$("play-screen").hidden && !paused && !tutOn && state === "play") {
      idle += dt;
      if (L.hint && idle > 8 && !hintEl.length) showHint();
      let low = 1;
      for (const o of orders.slice()) if (o.max) {
        o.left -= dt; low = Math.min(low, o.left / o.max);
        if (o.left <= 0) { toast(`The order for <b lang="sa">${o.w.w}</b> (${o.w.base} + ${o.w.p}) ran out of patience.`, 5000); slips.push({ made: "nothing", wanted: o.w }); orders.splice(orders.indexOf(o), 1); loseHeart(); if (state === "play") fillOrders(); }
      }
      patience();
      if (free().length < 8) queueTut("forge");
      if (mode === "test") { test.left -= dt; if (test.left <= 0) { test.left = 0; finish("time"); } hud(); }
      SMAudio.setTension(low < .35 ? 1 - low / .35 : 0); SMAudio.setHeart(mode === "level" && hearts === 1);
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
  $("draw").onclick = () => { if (state !== "play") return; const ws = pool(); for (let k = 0; k < 2; k++) { const w = ws[Math.floor(Math.random() * ws.length)]; if (k) spawn("base", w.base); else spawn("p", w.p); } SMAudio.sfx("charge"); render(); };
  $("pause").onclick = pauseGame;
  window.addEventListener("resize", fit);
  document.addEventListener("visibilitychange", () => { if (document.hidden) pauseGame(); });
  soundLabel(); renderMap(); show("intro"); requestAnimationFrame(frame);
  window.__pc = () => ({ tiles, orders, served, hearts, state, L, merge, deliver });
})();
