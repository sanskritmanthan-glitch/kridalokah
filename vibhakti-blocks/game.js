"use strict";
// Vibhakti Blocks — the page: board, drag and drop, water, guided steps, level map, Test mode, end screens.
// Rules live in logic.js; levels in levels.js; noun forms in data.js; music in ../shared/music.js.
(() => {
  const $ = id => document.getElementById(id);
  const { ROWS, COLS, VIBH } = VB;
  const TILES = ["terracotta", "sandstone", "jade", "lapis"];
  const PRAISE = ["साधु!", "उत्तमम्!", "शोभनम्!", "अतिसुन्दरम्!", "सम्यक्!"];
  const LEVELS = VB_LEVELS.levels, STAGES = VB_LEVELS.stages;
  const store = {
    get(k, d = 0) { try { const v = localStorage.getItem("vb-" + k); return v === null ? d : Number(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem("vb-" + k, String(v)); } catch {} },
    seen(k) { try { return localStorage.getItem("vb-tut-" + k) === "1"; } catch { return false; } },
    mark(k) { try { localStorage.setItem("vb-tut-" + k, "1"); } catch {} }
  };
  let reviewer = false;
  try { reviewer = /(?:^|;\s*)smrev=1/.test(document.cookie); } catch {}
  let unlocked = reviewer ? LEVELS.length - 1 : store.get("unlocked", 0);
  let g = null, mode = "level", lvIndex = 0, paused = false, tutQueue = [], tutOn = false, timeLeft = 0, last = 0, drag = null;

  // ---------- screens ----------
  function show(id) {
    for (const s of ["intro", "help", "play-screen"]) $(s).hidden = s !== id;
    $("home").hidden = id !== "play-screen";
    if (id !== "play-screen") SMAudio.stop();
  }
  function renderMap() {
    const map = $("map"); map.replaceChildren();
    let done = 0;
    STAGES.forEach((st, si) => {
      const h = document.createElement("h3"); h.innerHTML = `<span lang="sa">${st.name}</span><small>${st.en}</small>`;
      const row = document.createElement("div"); row.className = "row";
      LEVELS.filter(l => l.stage === si).forEach(l => {
        const i = l.n - 1, stars = store.get("stars-" + i, 0), b = document.createElement("button");
        if (stars) done++;
        b.innerHTML = `${l.n}<small>${"★".repeat(stars)}</small>`;
        b.className = (stars ? "done " : "") + (i === unlocked && !stars ? "next" : "");
        b.disabled = i > unlocked;
        b.title = `Level ${l.n} · clear ${l.goal} rows` + (l.water ? " · rising water" : "");
        b.onclick = () => startLevel(i);
        row.append(b);
      });
      map.append(h, row);
    });
    $("progress").textContent = `Levels finished: ${done} / ${LEVELS.length}` + (reviewer ? " · reviewer: all levels open" : "");
  }

  // ---------- board ----------
  const pos = n => `calc(var(--inset) + ${n} * var(--cell))`;
  function blockEl(cell) {
    const d = document.createElement("div");
    d.className = "block" + (cell.tile >= 2 ? " light" : "") + (cell.f.length > 9 ? " xlong" : cell.f.length > 6 ? " long" : "");
    d.style.backgroundImage = `url(art/tile-${TILES[cell.tile]}.webp)`;
    d.textContent = cell.f; d.lang = "sa";
    return d;
  }
  function buildLabels() {
    const ol = $("labels"); ol.replaceChildren();
    const SHORT = ["प्र.", "द्वि.", "तृ.", "च.", "पं.", "ष.", "स.", "सं."];
    VIBH.forEach((v, r) => { const li = document.createElement("li"); li.innerHTML = `<span class="lf">${v}</span><span class="ls" title="${v}">${SHORT[r]}</span>`; li.style.top = pos(r); li.style.height = "var(--cell)"; ol.append(li); });
  }
  // Shrink a word only as much as its block needs: words are never split.
  function fit(root) {
    for (const el of root.querySelectorAll(".block")) {
      el.style.fontSize = el.dataset.fs || "";
      const room = el.clientWidth * 0.88;
      if (room && el.scrollWidth > room) el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * room / el.scrollWidth).toFixed(2) + "px";
    }
  }
  function renderBoard(grid = g.grid, vanish = [], fresh = []) {
    const host = $("cells"); host.replaceChildren();
    for (let r = 0; r < ROWS; r++) {
      const s = document.createElement("div"); s.className = "strip"; s.dataset.row = r; s.style.top = pos(r); host.append(s);
    }
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const cell = grid[r][c]; if (!cell) continue;
      const d = blockEl(cell); d.style.left = pos(c); d.style.top = pos(r);
      if (vanish.includes(r)) d.classList.add("vanish");
      else if (fresh.some(([fr, fc]) => fr === r && fc === c)) d.classList.add("pop");
      host.append(d);
    }
    $("water").style.height = `calc(${g.water} * var(--cell))`;
    fit(host);
  }
  function renderTray() {
    const tray = $("tray"); tray.replaceChildren();
    document.documentElement.style.setProperty("--pc", Math.max(34, Math.min(64, Math.round(cellPx()))) + "px");  // tray blocks match the board
    g.offer.forEach((p, slot) => {
      const box = document.createElement("div"); box.className = "piece" + (p && !VB.fitsAnywhere(g, p) ? " cant" : "");
      if (!p) { box.style.width = "var(--pc)"; box.style.height = "var(--pc)"; box.style.visibility = "hidden"; tray.append(box); return; }
      const w = Math.max(...p.cells.map(c => c.dc)) + 1, h = Math.max(...p.cells.map(c => c.dr)) + 1;
      box.style.width = `calc(${w} * var(--pc))`; box.style.height = `calc(${h} * var(--pc))`;
      for (const cell of p.cells) { const d = blockEl(cell); d.style.left = `calc(${cell.dc} * var(--pc))`; d.style.top = `calc(${cell.dr} * var(--pc))`; box.append(d); }
      box.dataset.slot = slot;
      box.addEventListener("pointerdown", e => startDrag(e, slot, box));
      tray.append(box);
    });
    fit(tray);
    $("shuffles").textContent = `(${g.shuffles})`;
    $("shuffle").disabled = g.shuffles <= 0;
    // Guided steps for things the player meets for the first time.
    if (g.offer.some(p => p && (p.kind[0] === "v" || p.kind === "sq"))) queueTut("tall");
    const shared = g.offer.flatMap(p => p ? p.cells : []).find(c => c.rows.length > 1);
    if (shared) queueTut("shared", shared);
  }
  function hud() {
    const l = g.cfg;
    $("lv-stage").textContent = mode === "test" ? "TEST YOURSELF" : `${l.stageEn.toUpperCase()} · LEVEL ${l.n} / ${LEVELS.length}`;
    $("lv-name").textContent = mode === "test" ? "Mixed forms" : l.stageName;
    $("goal").textContent = mode === "test" ? g.cleared : `${g.cleared} / ${l.goal}`;
    $("score").textContent = g.score;
    $("water-box").hidden = !l.water;
    $("water-meter").style.width = `${Math.min(100, (g.water + g.waterClock / (l.water || 1)) / (l.waterMax || 4) * 100)}%`;
    $("timer-box").hidden = mode !== "test";
    if (mode === "test") $("timer").textContent = `${Math.ceil(timeLeft)}s`;
  }
  let toastTimer = 0;
  function toast(text, ms = 2400) { $("toast").textContent = text; clearTimeout(toastTimer); toastTimer = setTimeout(() => $("toast").textContent = "", ms); }
  function praise(text) { const el = $("praise"); el.textContent = text; el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); }

  // ---------- drag and drop ----------
  function cellPx() { return $("board").clientWidth * 0.1045; }
  function boardCell(x, y) {
    const b = $("board").getBoundingClientRect(), inset = b.width * 0.084, cp = b.width * 0.1045;
    return { r: Math.floor((y - b.top - inset) / cp), c: Math.floor((x - b.left - inset) / cp), inside: x >= b.left && x <= b.right && y >= b.top && y <= b.bottom };
  }
  function startDrag(e, slot, box) {
    if (paused || tutOn || g.state === "won" || g.state === "lost" || g.state === "flooded") return;
    e.preventDefault();
    const p = g.offer[slot]; if (!p) return;
    const cp = cellPx(), el = document.createElement("div"); el.className = "drag";
    for (const cell of p.cells) {
      const d = blockEl(cell); d.style.width = d.style.height = `${cp - 3}px`; d.style.fontSize = d.dataset.fs = `${cp * .3}px`;
      d.style.left = `${cell.dc * cp}px`; d.style.top = `${cell.dr * cp}px`; el.append(d);
    }
    document.body.append(el); fit(el);
    const lift = e.pointerType === "touch" ? cp * 1.4 : 0;
    drag = { slot, p, el, cp, lift, box, r: -1, c: -1 };
    box.style.opacity = ".3";
    moveDrag(e);
    window.addEventListener("pointermove", moveDrag);
    window.addEventListener("pointerup", endDrag, { once: true });
    // Rows that accept the first block glow, while hints are on.
    if (g.cfg.hint) for (const s of document.querySelectorAll(".strip")) s.classList.toggle("glow", p.cells[0].rows.includes(+s.dataset.row));
    labelsGlow(g.cfg.hint ? p.cells[0].rows : []);
  }
  function labelsGlow(rows) { [...$("labels").children].forEach((li, r) => li.classList.toggle("glow", rows.includes(r))); }
  function moveDrag(e) {
    if (!drag) return;
    const { el, cp, lift } = drag, x = e.clientX - cp / 2, y = e.clientY - cp / 2 - lift;
    el.style.left = `${x}px`; el.style.top = `${y}px`;
    const at = boardCell(x + cp / 2, y + cp / 2);
    document.querySelectorAll(".ghostcell").forEach(n => n.remove());
    if (at.inside) {
      drag.r = at.r; drag.c = at.c;
      const ok = VB.canPlace(g, drag.p, at.r, at.c).ok;
      for (const cell of drag.p.cells) {
        const rr = at.r + cell.dr, cc = at.c + cell.dc;
        if (rr < 0 || rr >= ROWS || cc < 0 || cc >= COLS) continue;
        const gc = document.createElement("div"); gc.className = "ghostcell " + (ok ? "ok" : "bad"); gc.style.left = pos(cc); gc.style.top = pos(rr); $("cells").append(gc);
      }
    } else { drag.r = drag.c = -1; }
  }
  function endDrag() {
    window.removeEventListener("pointermove", moveDrag);
    document.querySelectorAll(".ghostcell").forEach(n => n.remove());
    document.querySelectorAll(".strip.glow").forEach(n => n.classList.remove("glow")); labelsGlow([]);
    const d = drag; drag = null; if (!d) return;
    d.el.remove(); d.box.style.opacity = "";
    if (d.r < 0) return;
    drop(d.slot, d.r, d.c);
  }
  function drop(slot, r, c) {
    const p = g.offer[slot];
    const before = g.grid.map(row => row.slice());
    const res = VB.place(g, slot, r, c);
    if (!res.ok) {
      if (res.why === "case") {
        SMAudio.sfx("wrong");
        toast(`${res.cell.f} is ${res.cell.rows.map(v => VIBH[v]).join(" / ")} — not ${VIBH[res.row]}`, 3200);
      } else if (res.why === "water") toast("That row is under water.");
      else if (res.why === "full") toast("Those squares are taken.");
      hud(); return;
    }
    SMAudio.sfx("cast");
    const fresh = p.cells.map(cl => [r + cl.dr, c + cl.dc]);
    if (res.cleared.length) {
      const temp = before.map(row => row.slice());
      for (const cl of p.cells) temp[r + cl.dr][c + cl.dc] = { f: cl.f, tile: cl.tile };
      renderBoard(temp, res.cleared, fresh);
      res.cleared.forEach((row, k) => setTimeout(() => splashAt(row), k * 120));
      SMAudio.sfx(res.cleared.length > 1 ? "stage" : "join");
      praise(res.cleared.length > 1 ? `साधु साधु! ×${res.cleared.length}` : g.streak > 1 ? `${PRAISE[0]} ×${g.streak}` : PRAISE[Math.floor(Math.random() * PRAISE.length)]);
      queueTut("clear");
      setTimeout(() => { renderBoard(); }, 460);
    } else renderBoard(g.grid, [], fresh);
    renderTray(); hud(); afterMove();
  }
  function splashAt(row) {
    const s = $("splash"); s.style.top = `calc(${pos(row)} - var(--cell) * 1.2)`;
    s.classList.remove("go"); void s.offsetWidth; s.classList.add("go");
  }
  function afterMove() {
    if (g.state === "won") return setTimeout(() => finish("won"), 700);
    if (g.state === "stuck") { toast("No piece fits. Tap New pieces.", 4000); queueTut("shuffle"); }
    if (g.state === "lost") return setTimeout(() => finish("lost"), 500);
  }

  // ---------- guided steps ----------
  const TUT = {
    drag: () => "Drag a block into the row of its vibhakti. The rows are named at the left: प्रथमा at the top, सम्बोधनम् at the bottom.",
    shared: c => `${c.f} is the same form in ${c.rows.map(v => VIBH[v]).join(", ")}. It fits any of those rows.`,
    tall: () => "A tall piece carries one word down its cases. Each block must land in its own vibhakti's row.",
    clear: () => "A full row washes away! Clear the number of rows shown at the top to finish the level.",
    water: () => "The stepwell's water is rising. Rows under water cannot be used. Every row you clear pushes the water back down — if it climbs four rows, the level is lost.",
    nohint: () => "From here on the rows no longer light up while you drag. Read each form and find its case yourself.",
    shuffle: () => "No piece fits the board now. Tap New pieces for a fresh set. You earn one more for every row you clear."
  };
  function queueTut(key, arg) {
    if (mode === "test" || store.seen(key) || tutQueue.some(t => t.key === key)) return;
    tutQueue.push({ key, arg }); if (!tutOn) nextTut();
  }
  function nextTut() {
    const t = tutQueue.shift(); if (!t) { tutOn = false; $("tut").hidden = true; return; }
    tutOn = true; store.mark(t.key);
    $("tut-text").innerHTML = TUT[t.key](t.arg); $("tut").hidden = false;
    const hand = $("hand"); hand.hidden = t.key !== "drag";
    if (t.key === "drag") pointHand();
  }
  function pointHand() {
    const piece = document.querySelector(".piece:not([style*='hidden'])"), p = g.offer[+piece.dataset.slot], b = $("board").getBoundingClientRect();
    const from = piece.getBoundingClientRect(), row = p.cells[0].rows[0], cp = b.width * .1045;
    const to = { x: b.left + b.width * .084 + cp * 3.5, y: b.top + b.width * .084 + cp * (row + .5) };
    const hand = $("hand"); let flip = false;
    const step = () => { if ($("tut").hidden) return; flip = !flip; const q = flip ? to : { x: from.left + from.width / 2, y: from.top + from.height / 2 }; hand.style.left = `${q.x}px`; hand.style.top = `${q.y}px`; setTimeout(step, 1300); };
    hand.style.left = `${from.left + from.width / 2}px`; hand.style.top = `${from.top + from.height / 2}px`; setTimeout(step, 200);
  }
  $("tut-ok").onclick = () => nextTut();

  // ---------- starting and ending ----------
  function begin(cfg, seed) {
    g = VB.newGame(cfg, seed); paused = false; tutQueue = []; tutOn = false; $("tut").hidden = true; $("end").hidden = true;
    show("play-screen"); buildLabels(); renderBoard(); renderTray(); hud(); toast("");
    SMAudio.unlock(); SMAudio.start(mode === "test" ? "hamsadhvani" : ["yaman", "bhupali", "durga", "malkauns"][cfg.stage % 4], mode === "test" ? 96 : 78 + cfg.stage * 2);
    if (mode === "level") {
      if (cfg.n === 1) queueTut("drag");
      if (cfg.water) queueTut("water");
      if (!cfg.hint) queueTut("nohint");
    }
  }
  function startLevel(i) { mode = "level"; lvIndex = i; begin(LEVELS[i], i * 7919 + Date.now() % 1000); }
  function startTest() {
    mode = "test";
    const stems = [...new Set(LEVELS.slice(0, Math.max(9, unlocked + 1)).flatMap(l => l.stems))];
    timeLeft = 120;
    begin({ n: 0, stage: 0, stageName: "", stageEn: "", stems, vac: [0, 1, 2], shapes: { one: 2, h2: 2, h3: 1, v2: 2, v3: 1 }, goal: 999, hint: false, water: null, waterMax: 4 }, Date.now() % 100000);
  }
  function finish(kind) {
    SMAudio.stop(); paused = true;
    const end = $("end"), list = $("end-list"); list.replaceChildren();
    let tag = "", title = "", copy = "", stars = "", next = "";
    const seen = new Set();
    for (const m of g.mistakes) {
      const key = m.f + m.row; if (seen.has(key)) continue; seen.add(key);
      const li = document.createElement("li"); li.innerHTML = `<b>${m.f}</b> (${m.stem}) is ${m.rows.map(v => VIBH[v]).join(" / ")} — you tried ${VIBH[m.row]}`; list.append(li);
    }
    if (mode === "test") {
      tag = "TEST COMPLETE"; title = `${g.score} points`;
      copy = `You cleared ${g.cleared} rows in two minutes with ${g.mistakes.length} mistake${g.mistakes.length === 1 ? "" : "s"}.` + (g.mistakes.length ? " Your mistakes and the right cases:" : " A clean round!");
      next = "Test again";
      SMAudio.sfx("win");
    } else if (kind === "won") {
      const s = g.mistakes.length === 0 ? 3 : g.mistakes.length <= 2 ? 2 : 1;
      store.set("stars-" + lvIndex, Math.max(s, store.get("stars-" + lvIndex, 0)));
      if (lvIndex >= unlocked && lvIndex < LEVELS.length - 1) { unlocked = lvIndex + 1; store.set("unlocked", unlocked); }
      tag = `LEVEL ${g.cfg.n} · COMPLETE`; title = "The rows are washed clean."; stars = "★".repeat(s) + "☆".repeat(3 - s);
      copy = `${g.cleared} rows, ${g.score} points.` + (g.mistakes.length ? " Forms to remember:" : " Not a single mistake.");
      next = lvIndex < LEVELS.length - 1 ? `Level ${g.cfg.n + 1}` : "Back to levels";
      SMAudio.sfx("win");
    } else {
      tag = `LEVEL ${g.cfg.n}`; title = kind === "flooded" ? "The water rose too high." : "No piece fits any more.";
      copy = kind === "flooded" ? "Clear rows faster to push the water back. Try again!" : "Fill rows that are nearly complete first, and keep space for tall pieces.";
      next = "Try again"; SMAudio.sfx("hurt");
    }
    $("end-tag").textContent = tag; $("end-title").textContent = title; $("end-stars").textContent = stars; $("end-copy").textContent = copy;
    $("end-next").textContent = next; $("end-retry").hidden = kind !== "won" || mode === "test"; end.hidden = false;
    $("end-next").onclick = () => {
      if (mode === "test") return startTest();
      if (kind === "won") { if (lvIndex < LEVELS.length - 1) startLevel(lvIndex + 1); else { end.hidden = true; toMap(); } }
      else startLevel(lvIndex);
    };
    $("end-retry").onclick = () => startLevel(lvIndex);
    $("end-map").onclick = () => { end.hidden = true; toMap(); };
  }
  function toMap() { renderMap(); show("intro"); }
  function pauseGame() {
    if (!g || paused) return; paused = true; SMAudio.stop();
    $("end-tag").textContent = "PAUSED"; $("end-title").textContent = "Take a breath."; $("end-stars").textContent = ""; $("end-copy").textContent = "The water waits while you rest."; $("end-list").replaceChildren();
    $("end-next").textContent = "Resume"; $("end-retry").hidden = false; $("end").hidden = false;
    $("end-next").onclick = () => { $("end").hidden = true; paused = false; SMAudio.start("yaman", 80); };
    $("end-retry").onclick = () => mode === "test" ? startTest() : startLevel(lvIndex);
    $("end-map").onclick = () => { $("end").hidden = true; toMap(); };
  }

  // ---------- loop ----------
  function frame(now) {
    const dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now;
    if (g && !$("play-screen").hidden && !paused && !tutOn) {
      const ev = VB.tick(g, dt);
      if (ev === "rise") { SMAudio.sfx("hurt"); toast("The water rises!", 1800); renderBoard(); renderTray(); }
      if (ev === "flooded") { renderBoard(); finish("flooded"); }
      if (g.state === "stuck" && ev) queueTut("shuffle");
      if (g.state === "lost" && ev) finish("lost");
      if (mode === "test") { timeLeft -= dt; if (timeLeft <= 0) { timeLeft = 0; finish("time"); } }
      const wm = g.cfg.waterMax || 4;
      SMAudio.setTension(g.cfg.water ? (g.water + g.waterClock / g.cfg.water) / wm : (mode === "test" && timeLeft < 20 ? 1 : 0));
      SMAudio.setHeart(g.cfg.water && g.water >= wm - 1);
      hud();
    }
    requestAnimationFrame(frame);
  }

  // ---------- buttons ----------
  function soundLabel() { const on = SMAudio.isOn(); $("sound").textContent = on ? "Sound on" : "Sound off"; $("sound").setAttribute("aria-pressed", String(on)); }
  $("sound").onclick = () => { SMAudio.unlock(); SMAudio.toggle(); soundLabel(); };
  $("play").onclick = () => startLevel(Math.min(unlocked, LEVELS.length - 1));
  $("test").onclick = startTest;
  $("how").onclick = () => show("help");
  $("help-close").onclick = () => show("intro");
  $("home").onclick = () => { $("end").hidden = true; toMap(); };
  $("shuffle").onclick = () => { if (VB.shuffle(g)) { SMAudio.sfx("charge"); renderTray(); hud(); if (g.state === "lost") finish("lost"); } };
  $("pause").onclick = pauseGame;
  document.addEventListener("visibilitychange", () => { if (document.hidden && !$("play-screen").hidden) pauseGame(); });
  soundLabel(); renderMap(); show("intro"); requestAnimationFrame(frame);
  window.__vb = () => g;  // for the automated tests
})();
