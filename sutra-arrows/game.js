"use strict";
// Sūtra Arrows — the page: board, arrows, prakriyā scroll, guided steps, level map, Test mode, end screens.
// Rules and layouts live in logic.js; derivations in levels.js; music in ../shared/music.js.
(() => {
  const $ = id => document.getElementById(id);
  const LEVELS = SA_DATA.levels, STAGES = SA_DATA.stages, N = SA.N;
  const PRAISE = ["साधु!", "उत्तमम्!", "शोभनम्!", "सम्यक्!", "लक्ष्यभेदः!"];
  const IT = { "1.3.9": "तस्य लोपः", "1.3.2": "उपदेशेऽजनुनासिक इत्", "1.3.3": "हलन्त्यम्" };
  const ROT = { r: 0, l: 180, d: 90, u: -90 }, TROT = { r: 0, l: 180, d: 180, u: 0 };
  const store = {
    get(k, d = 0) { try { const v = localStorage.getItem("sa-" + k); return v === null ? d : Number(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem("sa-" + k, String(v)); } catch {} },
    seen(k) { try { return localStorage.getItem("sa-tut-" + k) === "1"; } catch { return false; } },
    mark(k) { try { localStorage.setItem("sa-tut-" + k, "1"); } catch {} }
  };
  let reviewer = false;
  try { reviewer = /(?:^|;\s*)smrev=1/.test(document.cookie); } catch {}
  let unlocked = reviewer ? LEVELS.length - 1 : store.get("unlocked", 0);
  let g = null, mode = "level", lvIndex = 0, paused = false, tutQueue = [], tutOn = false, last = 0, idle = 0, usedHint = false;
  let test = null;   // {left, solved, mistakes:[]}

  // Per-level settings: decoys from the fourth level of stage 1; the sun sets from stage 2.
  function cfgFor(i) {
    const lv = LEVELS[i], si = lv.stage, li = LEVELS.slice(0, i).filter(l => l.stage === si).length;
    const decoys = si === 0 ? (li < 3 ? 0 : li < 7 ? 1 : 2) : (li < 2 ? 1 : 2);
    const time = si === 0 ? 0 : Math.round(30 + lv.arrows.length * (11 - si));
    return { n: i + 1, li, stage: si, decoys, time, bonus: 5, hint: (si === 0 && li < 3) || li === 0 };
  }

  // ---------- screens ----------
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
        b.innerHTML = `${i + 1}<small>${l.goal}</small>`;
        b.className = (stars ? "done " : "") + (i === unlocked && !stars ? "next" : "");
        b.disabled = i > unlocked;
        b.title = `Level ${i + 1} · ${l.goal} · ${l.arrows.length} steps` + (stars ? " · " + "★".repeat(stars) : "");
        b.onclick = () => startLevel(i);
        row.append(b);
      });
      map.append(h, row);
    });
    $("progress").textContent = `Derivations completed: ${done} / ${LEVELS.length}` + (reviewer ? " · reviewer: all levels open" : "");
  }

  // ---------- board ----------
  const cellPx = () => $("board").clientWidth * 0.086;
  // Centre of a run of cells, in % of the board.
  function centre(cells) {
    const r = cells.reduce((s, x) => s + x[0], 0) / cells.length, c = cells.reduce((s, x) => s + x[1], 0) / cells.length;
    return { x: 7 + (c + .5) * 8.6, y: 7 + (r + .5) * 8.6 };
  }
  function arrowEl(a) {
    const d = document.createElement("div"), p = centre(SA.body(a));
    d.className = "arrow" + (a.kind === "decoy" ? " decoy" : ""); d.dataset.id = a.id;
    d.style.left = p.x + "%"; d.style.top = p.y + "%"; d.style.width = `calc(${a.len} * var(--cell))`;
    d.style.setProperty("--rot", ROT[a.dir] + "deg"); d.style.setProperty("--trot", TROT[a.dir] + "deg");
    d.innerHTML = `<i class="shaft"></i><span class="tag" lang="sa"></span>`;
    d.querySelector(".tag").textContent = a.state;
    d.setAttribute("role", "button"); d.setAttribute("aria-label", `Arrow: ${a.state}`);
    d.addEventListener("click", () => onTap(a.id, d));
    return d;
  }
  // Shrink a label only as much as its arrow needs.
  function fit() {
    const cp = cellPx();
    for (const el of document.querySelectorAll(".arrow")) {
      const t = el.querySelector(".tag"), a = g.arrows.find(x => x.id === +el.dataset.id), room = a.len * cp * .8;
      t.style.fontSize = "";
      if (t.offsetWidth > room) t.style.fontSize = (parseFloat(getComputedStyle(t).fontSize) * room / t.offsetWidth).toFixed(2) + "px";
    }
  }
  function renderBoard() {
    const host = $("arrows"); host.replaceChildren();
    for (const a of g.arrows) if (!g.gone.has(a.id)) host.append(arrowEl(a));
    requestAnimationFrame(fit);
  }
  function stepLine(a) {
    const extra = (a.more || []).filter(c => IT[c]).map(c => ` · ${c} ${IT[c]}`).join("");
    return `<b>${a.state}</b><small>${a.code} ${a.sutra}${extra}</small>`;
  }
  function renderSteps() {
    const ol = $("steps"); ol.replaceChildren(); ol.start = 0;
    const s = document.createElement("li"); s.className = "start"; s.innerHTML = `<b>${g.level.start}</b><small>${g.level.tag}</small>`; ol.append(s);
    g.level.arrows.slice(0, g.next).forEach((a, i) => { const li = document.createElement("li"); li.innerHTML = stepLine(a); if (i === g.next - 1) li.className = "new"; ol.append(li); });
    if (g.state === "won") { const li = document.createElement("li"); li.className = "goal"; li.innerHTML = `<b>= ${g.level.goal}</b>`; ol.append(li); }
    ol.parentElement.scrollTop = ol.parentElement.scrollHeight;
  }
  function hud() {
    $("h-start").textContent = g.level.start; $("h-tag").textContent = g.level.tag; $("h-goal").textContent = g.level.goal;
    $("h-level").textContent = mode === "test" ? `TEST · ${test.solved} DONE · ${Math.ceil(test.left)}s` : `LEVEL ${lvIndex + 1} / ${LEVELS.length} · BUILD`;
    $("h-hearts").textContent = mode === "test" ? "∞" : "♥".repeat(Math.max(0, g.hearts)) + "♡".repeat(3 - Math.max(0, g.hearts));
    $("sun-box").hidden = !g.cfg.time;
    if (g.cfg.time) { const f = g.time / g.timeMax; $("sun-meter").style.width = (f * 100).toFixed(1) + "%"; $("sun-meter").parentElement.classList.toggle("low", f < .25); }
  }
  let toastT = 0;
  function toast(html, ms = 3800) { $("toast").innerHTML = html; clearTimeout(toastT); if (html) toastT = setTimeout(() => $("toast").innerHTML = "", ms); }
  function praise(text) { const el = $("praise"); el.textContent = text; el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); }

  // ---------- play ----------
  function onTap(id, el) {
    if (paused || tutOn || !g || g.state !== "play") return;
    SMAudio.unlock(); idle = 0; clearHint();
    const res = SA.tap(g, id);
    if (res.ok) return fly(res.a, el);
    SMAudio.sfx("wrong");
    if (res.why === "blocked") {
      const [dr, dc] = SA.DIRS[res.a.dir], [hr, hc] = SA.head(res.a), dist = Math.max(Math.abs(res.at[0] - hr), Math.abs(res.at[1] - hc)) - .55, cp = cellPx();
      el.style.setProperty("--bx", `${dc * dist * cp}px`); el.style.setProperty("--by", `${dr * dist * cp}px`);
      // the bounce moves in screen space; undo the rotation by animating `translate`, which is applied before it
      el.classList.remove("bounce"); void el.offsetWidth; el.classList.add("bounce");
      markCell(res.at);
      toast(`Blocked! <b lang="sa">${res.by.state}</b> lies in its path. Clear the way first.`);
    } else if (res.why === "decoy") {
      el.classList.add("crack");
      toast(`<b lang="sa">${res.a.state}</b> (${res.a.code}) is not a step of <b lang="sa">${g.level.goal}</b>: it belongs to <b lang="sa">${res.a.from}</b> (${res.a.fromTag}).`, 6500);
      queueTut("decoy");
    } else {
      el.classList.remove("shake"); void el.offsetWidth; el.classList.add("shake");
      toast(`Not yet. <b lang="sa">${res.a.state}</b> comes after <b lang="sa">${res.need.state}</b>: some steps must come first.`, 5000);
    }
    if (mode === "test") { g.hearts = 99; test.mistakes.push({ goal: g.level.goal, ...res }); }
    else if (g.hearts > 0) SMAudio.sfx("hurt");
    hud();
    if (g.state === "lost") setTimeout(() => finish("lost"), 700);
  }
  function markCell([r, c]) {
    const m = document.createElement("i"); m.className = "blockmark";
    m.style.left = 7 + (c + .5) * 8.6 + "%"; m.style.top = 7 + (r + .5) * 8.6 + "%";
    $("arrows").append(m); setTimeout(() => m.remove(), 950);
  }
  function fly(a, el) {
    SMAudio.sfx("cast");
    const [dr, dc] = SA.DIRS[a.dir], p = centre(SA.body(a));
    const tr = document.createElement("i"); tr.className = "trail";
    tr.style.left = (p.x + dc * a.len * 4.3) + "%"; tr.style.top = (p.y + dr * a.len * 4.3) + "%";
    tr.style.width = `calc(${a.len + 2} * var(--cell))`; tr.style.setProperty("--rot", ROT[a.dir] + "deg");
    $("arrows").append(tr); setTimeout(() => tr.remove(), 800);
    el.classList.add("fly"); el.style.left = (p.x + dc * 120) + "%"; el.style.top = (p.y + dr * 120) + "%";
    setTimeout(() => el.remove(), 600);
    renderSteps(); hud();
    if (g.state === "won") { SMAudio.sfx("join"); setTimeout(() => finish("won"), 900); }
    else { if (Math.random() < .45) praise(PRAISE[Math.floor(Math.random() * PRAISE.length)]); SMAudio.sfx("join"); }
    if (mode === "level" && g.next === 1 && g.cfg.n > 1 && g.cfg.stage > 0 && g.level.arrows[0].more) queueTut("merged");
  }
  let hintEl = null;
  function showHint() {
    const a = SA.solution(g); if (!a) return;
    hintEl = document.querySelector(`.arrow[data-id="${a.id}"]`); if (hintEl) hintEl.classList.add("hint");
  }
  function clearHint() { if (hintEl) hintEl.classList.remove("hint"); hintEl = null; }

  // ---------- guided steps ----------
  const TUT = {
    start: () => `You start from <b lang="sa">${g.level.start}</b> and must build <b lang="sa">${g.level.goal}</b>. Each arrow carries the word after one sūtra. Tap the arrow for the <b>first</b> step: <b lang="sa">${g.level.arrows[0].state}</b>.`,
    path: () => "An arrow flies off the way it points, but only on a clear path. If another arrow lies ahead, it bounces back and you lose a heart. So an arrow that is blocked can never be the next step!",
    order: () => "The scroll on the right records each step with its sūtra. Keep going in the order Pāṇini's rules apply until the word is built.",
    decoy: () => "That was a silver arrow: a real step, but from another form of the same word. Silver arrows never fly. Leave them alone.",
    sun: () => "From this stage the sun is setting. Every right arrow buys you a little more light. Don't let the meter run out!",
    merged: () => "From here on, an arrow that adds a suffix also drops its इत् letters in the same move (1.3.9 तस्य लोपः), so each arrow is one clear change.",
    nohint: () => "Arrows no longer light up when you wait. Work out the next step yourself (or tap Hint, for fewer stars)."
  };
  function queueTut(key) {
    if (mode === "test" || store.seen(key) || tutQueue.includes(key)) return;
    tutQueue.push(key); if (!tutOn) nextTut();
  }
  function nextTut() {
    const k = tutQueue.shift(); if (!k) { tutOn = false; $("tut").hidden = true; return; }
    tutOn = true; store.mark(k);
    $("tut-text").innerHTML = TUT[k](); $("tut").hidden = false;
    const hand = $("hand"); hand.hidden = k !== "start";
    if (k === "start") pointHand();
  }
  function pointHand() {
    const a = SA.solution(g), el = a && document.querySelector(`.arrow[data-id="${a.id}"]`); if (!el) return;
    const b = el.getBoundingClientRect(), hand = $("hand");
    hand.style.left = `${b.left + b.width / 2 - 12}px`; hand.style.top = `${b.top + b.height / 2}px`; el.classList.add("hint"); hintEl = el;
  }
  $("tut-ok").onclick = () => nextTut();

  // ---------- starting and ending ----------
  function begin(level, cfg, seed) {
    g = SA.newGame(level, seed, cfg); paused = false; idle = 0; usedHint = false; tutQueue = []; tutOn = false; clearHint();
    $("tut").hidden = true; $("end").hidden = true; show("play-screen");
    renderBoard(); renderSteps(); hud(); toast("");
    SMAudio.unlock();
    SMAudio.start(mode === "test" ? "hamsadhvani" : ["yaman", "durga", "bhupali", "malkauns", "hamsadhvani"][cfg.stage % 5], mode === "test" ? 98 : 84 + cfg.stage * 3);
    $("hint").hidden = mode === "test";
    if (mode === "level") {
      if (cfg.n === 1) setTimeout(() => { queueTut("start"); queueTut("path"); queueTut("order"); }, 350);
      if (cfg.time) queueTut("sun");
      if (!cfg.hint && cfg.n > 3) queueTut("nohint");
    }
  }
  function startLevel(i) { mode = "level"; lvIndex = i; test = null; begin(LEVELS[i], cfgFor(i), i * 7919 + Date.now() % 100000); }
  function startTest() { mode = "test"; test = { left: 180, solved: 0, mistakes: [], order: shuffled() }; nextTest(); }
  function shuffled() { const a = LEVELS.map((_, i) => i); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function nextTest() {
    const i = test.order[test.solved % test.order.length];
    begin(LEVELS[i], { n: 0, stage: LEVELS[i].stage, decoys: 1, time: 0, hint: false }, Date.now() % 100000);
    g.hearts = 99;
  }
  function finish(kind) {
    if (mode === "test" && kind === "won") { test.solved++; SMAudio.sfx("stage"); praise("साधु!"); return setTimeout(nextTest, 700); }
    SMAudio.stop(); paused = true;
    const list = $("end-list"); list.replaceChildren(); $("end-steps").replaceChildren();
    let tag, title, copy, stars = "", next;
    if (mode === "test") {
      tag = "TEST COMPLETE"; title = `${test.solved} derivation${test.solved === 1 ? "" : "s"} in 3 minutes`;
      copy = test.mistakes.length ? `${test.mistakes.length} slip${test.mistakes.length === 1 ? "" : "s"}. Steps to remember:` : "Not a single slip!";
      for (const m of test.mistakes.slice(0, 12)) {
        const li = document.createElement("li");
        li.innerHTML = m.why === "decoy" ? `<b>${m.a.state}</b> belongs to ${m.a.from}, not ${m.goal}` : m.why === "blocked" ? `<b>${m.a.state}</b> was blocked by ${m.by.state}` : `<b>${m.a.state}</b> (${m.goal}) comes after ${m.need.state}`;
        list.append(li);
      }
      next = "Test again"; SMAudio.sfx("win");
    } else if (kind === "won") {
      let s = g.hearts >= 3 ? 3 : g.hearts === 2 ? 2 : 1; if (usedHint) s = Math.min(s, 2);
      store.set("stars-" + lvIndex, Math.max(s, store.get("stars-" + lvIndex, 0)));
      if (lvIndex >= unlocked && lvIndex < LEVELS.length - 1) { unlocked = lvIndex + 1; store.set("unlocked", unlocked); }
      tag = `LEVEL ${lvIndex + 1} · DERIVED`; title = `${g.level.goal}`; stars = "★".repeat(s) + "☆".repeat(3 - s);
      copy = "The complete prakriyā:";
      const ol = $("end-steps"); ol.start = 0; const st = document.createElement("li"); st.style.listStyle = "none"; st.innerHTML = `<b>${g.level.start}</b> <small>${g.level.tag}</small>`; ol.append(st);
      g.level.arrows.forEach(a => { const li = document.createElement("li"); li.innerHTML = stepLine(a).replace("<small>", " <small>· "); ol.append(li); });
      next = lvIndex < LEVELS.length - 1 ? `Level ${lvIndex + 2}` : "Back to levels";
      SMAudio.sfx("win");
    } else {
      tag = `LEVEL ${lvIndex + 1}`; title = kind === "timeout" ? "The sun has set." : "Out of hearts.";
      copy = kind === "timeout" ? "Read the start and the goal, then find each next step. Every right arrow buys more light." : "Look at what changes from one arrow to the next, and check each path before you loose an arrow.";
      next = "Try again"; SMAudio.sfx("hurt");
    }
    $("end-tag").textContent = tag; $("end-title").textContent = title; $("end-stars").textContent = stars; $("end-copy").textContent = copy;
    $("end-title").lang = kind === "won" && mode !== "test" ? "sa" : "en";
    $("end-next").textContent = next; $("end-retry").hidden = kind !== "won" || mode === "test"; $("end").hidden = false;
    $("end-next").onclick = () => {
      if (mode === "test") return startTest();
      if (kind === "won") { if (lvIndex < LEVELS.length - 1) startLevel(lvIndex + 1); else { $("end").hidden = true; toMap(); } }
      else startLevel(lvIndex);
    };
    $("end-retry").onclick = () => startLevel(lvIndex);
    $("end-map").onclick = () => { $("end").hidden = true; toMap(); };
  }
  function toMap() { renderMap(); show("intro"); }
  function pauseGame() {
    if (!g || paused || $("play-screen").hidden) return; paused = true; SMAudio.stop();
    $("end-tag").textContent = "PAUSED"; $("end-title").textContent = "Rest the bow."; $("end-title").lang = "en"; $("end-stars").textContent = "";
    $("end-copy").textContent = "The sun waits while you rest."; $("end-list").replaceChildren(); $("end-steps").replaceChildren();
    $("end-next").textContent = "Resume"; $("end-retry").hidden = false; $("end").hidden = false;
    $("end-next").onclick = () => { $("end").hidden = true; paused = false; SMAudio.start("yaman", 84); };
    $("end-retry").onclick = () => mode === "test" ? startTest() : startLevel(lvIndex);
    $("end-map").onclick = () => { $("end").hidden = true; toMap(); };
  }

  // ---------- loop ----------
  function frame(now) {
    const dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now;
    if (g && !$("play-screen").hidden && !paused && !tutOn && g.state === "play") {
      SA.tick(g, dt); idle += dt;
      if (g.cfg.hint && idle > 7 && !hintEl) showHint();
      if (g.state === "timeout") finish("timeout");
      if (mode === "test") { test.left -= dt; if (test.left <= 0) { test.left = 0; g.state = "over"; finish("time"); } }
      const f = g.cfg.time ? g.time / g.timeMax : mode === "test" ? test.left / 180 : 1;
      SMAudio.setTension(f < .35 ? 1 - f / .35 : 0); SMAudio.setHeart(f < .15 || (mode === "level" && g.hearts === 1));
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
  $("hint").onclick = () => { if (!g || g.state !== "play") return; usedHint = true; clearHint(); showHint(); toast("The glowing arrow is the next step. (Hints cap this level at two stars.)"); };
  $("pause").onclick = pauseGame;
  window.addEventListener("resize", () => { if (g && !$("play-screen").hidden) fit(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden && !$("play-screen").hidden && $("end").hidden) pauseGame(); });
  soundLabel(); renderMap(); show("intro"); requestAnimationFrame(frame);
  window.__sa = () => g;   // for the automated tests
})();
