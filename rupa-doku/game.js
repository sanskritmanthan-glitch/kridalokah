"use strict";
// Rūpa-doku — paradigm grids as Sudoku. Levels and every form in levels.js (vidyut-prakriyā); music in ../shared/music.js.
(() => {
  const $ = id => document.getElementById(id);
  const LEVELS = RD_DATA.levels, STAGES = RD_DATA.stages;
  const COLORS = ["#ff8a5c", "#5cc8ff", "#9be15d"];
  const PRAISE = ["साधु!", "उत्तमम्!", "सम्यक्!", "शोभनम्!", "नक्षत्रवत्!"];
  const store = {
    get(k, d = 0) { try { const v = localStorage.getItem("rd-" + k); return v === null ? d : Number(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem("rd-" + k, String(v)); } catch {} },
    seen(k) { try { return localStorage.getItem("rd-tut-" + k) === "1"; } catch { return false; } },
    mark(k) { try { localStorage.setItem("rd-tut-" + k, "1"); } catch {} }
  };
  let reviewer = false;
  try { reviewer = /(?:^|;\s*)smrev=1/.test(document.cookie); } catch {}
  let unlocked = reviewer ? LEVELS.length - 1 : store.get("unlocked", 0);
  let L = null, lvIndex = 0, mode = "level", filled = null, sel = -1, hearts = 3, mistakes = [], state = "play";
  let paused = false, tutQueue = [], tutOn = false, last = 0, usedHint = false, time = 0, timeMax = 0, test = null, idle = 0;

  function cfgFor(i) {
    const lv = LEVELS[i], si = lv.stage, li = LEVELS.slice(0, i).filter(l => l.stage === si).length;
    const time = (si === 1 && li >= 3) || si >= 2 ? Math.round(150 - si * 12 - li * 3) : 0;
    return { li, time, hint: si === 0 && li < 2 };
  }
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
        const stars = store.get("stars-" + i, 0), b = document.createElement("button");
        if (stars) done++;
        b.innerHTML = `${i + 1}<small>${"★".repeat(stars) || "&nbsp;"}</small>`;
        b.className = (stars ? "done " : "") + (i === unlocked && !stars ? "next" : "");
        b.disabled = i > unlocked; b.title = `Level ${i + 1} · ${l.title}`;
        b.onclick = () => startLevel(i); row.append(b);
      });
      map.append(h, row);
    });
    $("progress").textContent = `Grids solved: ${done} / ${LEVELS.length}` + (reviewer ? " · reviewer: all levels open" : "");
  }

  // ---------- grid ----------
  const latin = () => L.kind === "latin";
  function who(it) { return latin() ? `<span class="who"><i style="background:${COLORS[it]}"></i>${L.items[it].name}</span>` : ""; }
  function renderGrid() {
    const g = $("grid"); g.replaceChildren();
    g.append(Object.assign(document.createElement("div"), { className: "hd" }));
    L.cols.forEach(c => g.append(Object.assign(document.createElement("div"), { className: "hd", textContent: c.replace("वचनम्", "वचनम्") })));
    for (let r = 0; r < 3; r++) {
      g.append(Object.assign(document.createElement("div"), { className: "hd row", textContent: L.rows[r] }));
      for (let c = 0; c < 3; c++) {
        const j = r * 3 + c, cell = L.cells[j], b = document.createElement("button");
        const given = L.givens.includes(j);
        b.className = "cell" + (given ? " given" : filled[j] ? " done" : "") + (j === sel ? " sel" : "");
        b.innerHTML = given || filled[j] ? `<span class="f">${cell.f}</span>${who(cell.it)}` : `<span class="q">?</span>`;
        b.dataset.j = j; b.setAttribute("aria-label", given || filled[j] ? cell.f : `${L.rows[r]} ${L.cols[c]}: empty`);
        if (!given && !filled[j]) b.onclick = () => choose(j);
        g.append(b);
      }
    }
    requestAnimationFrame(fit);
  }
  function fit() {
    for (const el of document.querySelectorAll(".cell .f")) {
      el.style.fontSize = ""; const room = el.parentElement.clientWidth * .86;
      if (el.scrollWidth > room) el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * room / el.scrollWidth).toFixed(2) + "px";
    }
  }
  function legend() {
    $("legend").innerHTML = latin() ? L.items.map((x, i) => `<span><i style="background:${COLORS[i]}"></i>${x.name}</span>`).join("") : `<span>${L.items[0].name} · ${L.lak}</span>`;
  }
  function hud() {
    $("h-level").textContent = mode === "test" ? `TEST · ${test.solved} SOLVED · ${Math.ceil(test.left)}s` : `LEVEL ${lvIndex + 1} / ${LEVELS.length}` + (L.lak && latin() ? ` · ${L.lak}` : "");
    $("h-title").textContent = L.title;
    $("h-hearts").textContent = mode === "test" ? "∞" : "♥".repeat(Math.max(0, hearts)) + "♡".repeat(3 - Math.max(0, hearts));
    $("dawn-box").hidden = !timeMax;
    if (timeMax) { const f = time / timeMax; $("dawn-meter").style.width = (f * 100).toFixed(1) + "%"; $("dawn-meter").parentElement.classList.toggle("low", f < .25); }
  }
  let toastT = 0;
  function toast(html, ms = 4500) { $("toast").innerHTML = html; clearTimeout(toastT); if (html) toastT = setTimeout(() => $("toast").innerHTML = "", ms); }
  function praise(t) { const el = $("praise"); el.textContent = t; el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); }
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [a[i], a[k]] = [a[k], a[i]]; } return a; }

  function choose(j) {
    if (paused || tutOn || state !== "play") return;
    SMAudio.unlock(); idle = 0;
    sel = j; renderGrid();
    const r = Math.floor(j / 3), c = j % 3;
    $("pick-title").innerHTML = `<b>${L.rows[r]} · ${L.cols[c]}</b>: which form?`;
    const box = $("choices"); box.replaceChildren();
    for (const o of shuffle(L.options[j])) {
      const b = document.createElement("button"); b.textContent = o.f; b.onclick = () => answer(j, o, b); box.append(b);
    }
    SMAudio.sfx("charge");
  }
  function inLine(j, it) {
    const r = Math.floor(j / 3), c = j % 3, known = k => L.givens.includes(k) || filled[k];
    for (let k = 0; k < 9; k++) if (k !== j && known(k) && L.cells[k].it === it) {
      if (Math.floor(k / 3) === r) return "row"; if (k % 3 === c) return "column";
    }
    return null;
  }
  function answer(j, o, btn) {
    if (state !== "play") return;
    const cell = L.cells[j], r = Math.floor(j / 3), c = j % 3;
    if (o.f === cell.f) {
      filled[j] = true; sel = -1; SMAudio.sfx("join");
      if (timeMax) time = Math.min(timeMax, time + 8);
      $("choices").replaceChildren(); $("pick-title").textContent = "Tap an empty cell.";
      toast(""); renderGrid(); hud();
      if (filled.every((f, k) => f || L.givens.includes(k))) return win();
      if (Math.random() < .4) praise(PRAISE[Math.floor(Math.random() * PRAISE.length)]);
      return;
    }
    // explain the slip
    let why;
    if (o.lak) why = `<b lang="sa">${o.f}</b> is ${o.lak}; this grid is ${L.lak}.`;
    else if (o.r !== r || o.c !== c) why = `<b lang="sa">${o.f}</b> is ${L.rows[o.r]} ${L.cols[o.c]}, not ${L.rows[r]} ${L.cols[c]}.`;
    else if (latin()) {
      const line = inLine(j, o.it);
      why = line ? `<b lang="sa">${o.f}</b> is a form of ${L.items[o.it].name}, and ${L.items[o.it].name} already stands in this ${line}.`
                 : `<b lang="sa">${o.f}</b> is a form of ${L.items[o.it].name}, but that is not the dhātu this cell needs. Each one stands once in every row and every column: look at what is already placed.`;
    } else why = `<b lang="sa">${o.f}</b> does not fit here.`;
    toast(why, 6500); SMAudio.sfx("wrong");
    btn.disabled = true; btn.style.opacity = ".4";
    const el = document.querySelector(`.cell[data-j="${j}"]`); if (el) { el.classList.remove("bad"); void el.offsetWidth; el.classList.add("bad"); }
    mistakes.push({ f: o.f, right: cell.f, at: `${L.rows[r]} ${L.cols[c]}` });
    if (mode === "level") { hearts--; SMAudio.sfx("hurt"); hud(); if (hearts <= 0) { state = "lost"; setTimeout(() => finish("lost"), 700); } }
  }
  function hintCell() {
    // an empty cell whose answer is forced most simply: the one with the most known neighbours in its row and column
    let best = -1, score = -1;
    for (let j = 0; j < 9; j++) {
      if (filled[j] || L.givens.includes(j)) continue;
      const r = Math.floor(j / 3), c = j % 3; let s = 0;
      for (let k = 0; k < 9; k++) if ((filled[k] || L.givens.includes(k)) && (Math.floor(k / 3) === r || k % 3 === c)) s++;
      if (s > score) { score = s; best = j; }
    }
    return best;
  }
  function showHint() {
    const j = hintCell(); if (j < 0) return;
    const el = document.querySelector(`.cell[data-j="${j}"]`); if (el) el.classList.add("hint");
    if (latin()) {
      const it = L.cells[j].it;
      toast(`Look at the glowing cell: its row and column already hold the other dhātus, so it must be <b lang="sa">${L.items[it].name}</b>.`, 6000);
    } else toast("Start with the glowing cell: read its row (puruṣa) and column (vacana).", 5000);
  }

  // ---------- tutorials ----------
  const TUT = {
    tap: () => `This is the paradigm of <b lang="sa">${L.items[0].name}</b> in ${L.lak}. Rows are the three persons, columns the three numbers. The stone tiles are given. Tap an empty cell and choose its form.`,
    latin: () => `Now three dhātus share the grid: ${L.items.map((x, i) => `<b lang="sa" style="color:${COLORS[i]}">${x.name}</b>`).join(", ")}. Each stands <b>once in every row and once in every column</b>, as in Sudoku. Work out which dhātu a cell must hold, then pick its form.`,
    lakara: () => `New lakāras! One choice in each cell may be the right dhātu and person but the <b>wrong tense</b>. This grid is ${L.lak}.`,
    nouns: () => "Noun grids: rows are three cases, columns the three numbers, and three stems share the grid, each once per row and column.",
    atmane: () => "The ātmanepada and the other gaṇas: एधते, मोदते, नृत्यति, चोरयति… The same Sudoku rule holds.",
    dawn: () => "The night is ending. Finish the grid before the stars fade at dawn; every right cell holds back the light.",
    nohint: () => "From here the grids no longer light up when you wait. Tap Hint if you are stuck (it caps the level at two stars)."
  };
  function queueTut(k) { if (mode === "test" || store.seen(k) || tutQueue.includes(k)) return; tutQueue.push(k); if (!tutOn) nextTut(); }
  function nextTut() { const k = tutQueue.shift(); if (!k) { tutOn = false; $("tut").hidden = true; return; } tutOn = true; store.mark(k); $("tut-text").innerHTML = TUT[k](); $("tut").hidden = false; }
  $("tut-ok").onclick = () => nextTut();

  // ---------- flow ----------
  function begin(level, cfg) {
    L = level; filled = Array(9).fill(false); sel = -1; hearts = 3; mistakes = []; state = "play"; paused = false; usedHint = false; idle = 0;
    tutQueue = []; tutOn = false; $("tut").hidden = true; $("end").hidden = true;
    time = timeMax = cfg.time || 0; L.cfg = cfg;
    show("play-screen"); legend(); renderGrid(); hud(); toast(""); $("choices").replaceChildren(); $("pick-title").textContent = "Tap an empty cell.";
    $("hint").hidden = mode === "test";
    SMAudio.unlock(); SMAudio.start(mode === "test" ? "hamsadhvani" : ["malkauns", "durga", "yaman", "bhupali", "malkauns"][L.stage], mode === "test" ? 96 : 74 + L.stage * 3);
    if (mode === "level") {
      if (L.stage === 0) queueTut("tap");
      if (L.stage === 1) queueTut("latin");
      if (L.stage === 2) queueTut("lakara");
      if (L.stage === 3) queueTut("nouns");
      if (L.stage === 4) queueTut("atmane");
      if (cfg.time) queueTut("dawn");
      if (!cfg.hint && lvIndex >= 2) queueTut("nohint");
    }
  }
  function startLevel(i) { mode = "level"; lvIndex = i; test = null; begin(LEVELS[i], cfgFor(i)); }
  function startTest() { mode = "test"; test = { left: 180, solved: 0, slips: [], order: shuffle(LEVELS.map((_, i) => i).filter(i => LEVELS[i].kind === "latin")) }; nextTest(); }
  function nextTest() { begin(LEVELS[test.order[test.solved % test.order.length]], { time: 0, hint: false }); hearts = 99; }
  function win() {
    state = "won";
    if (mode === "test") { test.solved++; test.slips.push(...mistakes); SMAudio.sfx("stage"); praise("साधु!"); return setTimeout(nextTest, 800); }
    setTimeout(() => finish("won"), 600);
  }
  function finish(kind) {
    SMAudio.stop(); paused = true;
    const list = $("end-list"); list.replaceChildren(); $("end-grid").replaceChildren();
    let tag, title, copy, stars = "", next;
    const slips = mode === "test" ? test.slips.concat(mistakes) : mistakes;
    for (const m of slips.slice(0, 10)) { const li = document.createElement("li"); li.innerHTML = `${m.at}: <b>${m.right}</b> (not ${m.f})`; list.append(li); }
    if (mode === "test") {
      tag = "TEST COMPLETE"; title = `${test.solved} grid${test.solved === 1 ? "" : "s"} in 3 minutes`; copy = slips.length ? "Forms to remember:" : "Not a single slip!"; next = "Test again"; SMAudio.sfx("win");
    } else if (kind === "won") {
      let s = hearts >= 3 ? 3 : hearts === 2 ? 2 : 1; if (usedHint) s = Math.min(s, 2);
      store.set("stars-" + lvIndex, Math.max(s, store.get("stars-" + lvIndex, 0)));
      if (lvIndex >= unlocked && lvIndex < LEVELS.length - 1) { unlocked = lvIndex + 1; store.set("unlocked", unlocked); }
      tag = `LEVEL ${lvIndex + 1} · SOLVED`; title = "The grid is complete."; stars = "★".repeat(s) + "☆".repeat(3 - s);
      copy = (L.note ? L.note + " " : "") + (mistakes.length ? "The full paradigm, and the forms to remember:" : "The full paradigm:");
      const eg = $("end-grid"); eg.innerHTML = `<div></div>` + L.cols.map(c => `<div class="h">${c}</div>`).join("") +
        [0, 1, 2].map(r => `<div class="h">${L.rows[r]}</div>` + [0, 1, 2].map(c => `<div>${L.cells[r * 3 + c].f}</div>`).join("")).join("");
      next = lvIndex < LEVELS.length - 1 ? `Level ${lvIndex + 2}` : "Back to levels"; SMAudio.sfx("win");
    } else {
      tag = `LEVEL ${lvIndex + 1}`; title = kind === "dawn" ? "Dawn has come." : "Out of hearts.";
      copy = kind === "dawn" ? "Fill the cells you are sure of first; each one buys more night." : "Read the row and column labels of the cell before choosing.";
      next = "Try again"; SMAudio.sfx("hurt");
    }
    $("end-tag").textContent = tag; $("end-title").textContent = title; $("end-stars").textContent = stars; $("end-copy").textContent = copy;
    $("end-next").textContent = next; $("end-retry").hidden = kind !== "won" || mode === "test"; $("end").hidden = false;
    $("end-next").onclick = () => { if (mode === "test") return startTest(); if (kind === "won") { if (lvIndex < LEVELS.length - 1) startLevel(lvIndex + 1); else { $("end").hidden = true; toMap(); } } else startLevel(lvIndex); };
    $("end-retry").onclick = () => startLevel(lvIndex);
    $("end-map").onclick = () => { $("end").hidden = true; toMap(); };
  }
  function toMap() { renderMap(); show("intro"); }
  function pauseGame() {
    if (!L || paused || $("play-screen").hidden || state !== "play") return; paused = true; SMAudio.stop();
    $("end-tag").textContent = "PAUSED"; $("end-title").textContent = "The stars wait."; $("end-stars").textContent = ""; $("end-copy").textContent = "Rest a moment."; $("end-list").replaceChildren(); $("end-grid").replaceChildren();
    $("end-next").textContent = "Resume"; $("end-retry").hidden = false; $("end").hidden = false;
    $("end-next").onclick = () => { $("end").hidden = true; paused = false; SMAudio.start("malkauns", 76); };
    $("end-retry").onclick = () => mode === "test" ? startTest() : startLevel(lvIndex);
    $("end-map").onclick = () => { $("end").hidden = true; toMap(); };
  }
  function frame(now) {
    const dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now;
    if (L && !$("play-screen").hidden && !paused && !tutOn && state === "play") {
      idle += dt;
      if (L.cfg.hint && idle > 8 && !document.querySelector(".cell.hint")) showHint();
      if (timeMax) { time -= dt; if (time <= 0) { time = 0; state = "lost"; finish("dawn"); } }
      if (mode === "test") { test.left -= dt; if (test.left <= 0) { test.left = 0; state = "over"; finish("time"); } }
      const f = timeMax ? time / timeMax : mode === "test" ? test.left / 180 : 1;
      SMAudio.setTension(f < .35 ? 1 - f / .35 : 0); SMAudio.setHeart(f < .15 || (mode === "level" && hearts === 1));
      hud();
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
  $("hint").onclick = () => { if (state !== "play") return; usedHint = true; showHint(); };
  $("pause").onclick = pauseGame;
  window.addEventListener("resize", fit);
  document.addEventListener("visibilitychange", () => { if (document.hidden && !$("play-screen").hidden && $("end").hidden) pauseGame(); });
  soundLabel(); renderMap(); show("intro"); requestAnimationFrame(frame);
  window.__rd = () => ({ L, filled, hearts, state });
})();
