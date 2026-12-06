"use strict";
// Dhātu Yantra — crates of derived verbs ride a belt; send each into its machine: sannanta, ṇijanta, yaṅanta or nāmadhātu.
(() => {
  const $ = id => document.getElementById(id);
  const LEVELS = DY_DATA.levels, STAGES = DY_DATA.stages, F = DY_DATA.forms, M = DY_DATA.machines; // form: [machine, base, suffix, word, meaning, lakāra, sūtra no., sūtra]
  const PRAISE = ["साधु!", "उत्तमम्!", "सम्यक्!", "शोभनम्!", "यन्त्रराजः!"];
  const RAGAS = ["bhupali", "yaman", "durga", "malkauns", "hamsadhvani"];
  const X0 = -8, X1 = 104; // belt run, % of width
  const store = {
    get(k, d = 0) { try { const v = localStorage.getItem("dy-" + k); return v === null ? d : Number(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem("dy-" + k, String(v)); } catch {} },
    seen(k) { try { return localStorage.getItem("dy-tut-" + k) === "1"; } catch { return false; } },
    mark(k) { try { localStorage.setItem("dy-tut-" + k, "1"); } catch {} }
  };
  let reviewer = false;
  try { reviewer = /(?:^|;\s*)smrev=1/.test(document.cookie); } catch {}
  let unlocked = reviewer ? LEVELS.length - 1 : store.get("unlocked", 0);
  let L = null, lv = 0, mode = "level", crates = [], mach = [], sel = null, got = 0, lives = 3, wrong = 0, lost = 0, streak = 0, best = 0, slips = [], state = "play";
  let paused = false, tutQueue = [], tutOn = false, last = 0, test = null, spawnT = 0, bags = {}, mbag = [];

  function show(id) {
    for (const s of ["intro", "help", "play-screen"]) $(s).hidden = s !== id;
    $("home").hidden = id !== "play-screen";
    if (id !== "play-screen") SMAudio.stop();
  }
  function renderMap() {
    const map = $("map"); map.replaceChildren(); let fin = 0;
    STAGES.forEach((st, si) => {
      const h = document.createElement("h3"); h.innerHTML = `<span lang="sa">${si + 1}. ${st.name}</span> · ${st.en}<small lang="sa">${st.desc}</small>`;
      const r = document.createElement("div"); r.className = "row";
      LEVELS.forEach((l, i) => {
        if (l.stage !== si) return;
        const stars = store.get("stars-" + i, 0), b = document.createElement("button"); if (stars) fin++;
        b.innerHTML = `${i + 1}<small>${"★".repeat(stars) || "&nbsp;"}</small>`;
        b.className = (stars ? "done " : "") + (i === unlocked && !stars ? "next" : "");
        b.disabled = i > unlocked; b.title = `Level ${i + 1} · sort ${l.goal} crates`;
        b.onclick = () => startLevel(i); r.append(b);
      });
      map.append(h, r);
    });
    $("progress").textContent = `Levels finished: ${fin} / ${LEVELS.length}` + (reviewer ? " · reviewer: all levels open" : "");
  }

  // ---------- forms ----------
  const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const word = i => F[i][3];
  const label = i => `${F[i][1]} + ${F[i][2]}`;
  const why = i => `<b>${word(i)}</b> = ${label(i)} · ${F[i][5]} · ${F[i][4]}<br><small>${F[i][6]} ${F[i][7]}</small>`;
  function nextForm() {
    // each machine gets its fair share of crates, whatever the size of its list
    if (!mbag.length) mbag = shuf(L.machines.flatMap(m => [m, m]));
    const m = mbag.pop();
    if (!bags[m] || !bags[m].length) bags[m] = shuf(L.pool.filter(i => F[i][0] === m));
    const onBelt = new Set(crates.map(c => c.f));
    let f = bags[m].pop(); if (onBelt.has(f) && bags[m].length) f = bags[m].pop();
    return f;
  }

  // ---------- workshop ----------
  function buildMachines() {
    const box = $("machines"); box.replaceChildren(); mach = [];
    L.machines.forEach((m, k) => {
      const el = document.createElement("button"); el.className = "machine"; el.setAttribute("aria-label", M[m].sa);
      el.innerHTML = `<img src="art/${M[m].img}.webp" alt=""><b>${M[m].sa}</b><small>${M[m].en}</small>`;
      const mc = { m, el, jam: 0 }; el.onclick = () => feed(mc, k); box.append(el); mach.push(mc);
    });
  }
  function spawn() {
    const f = nextForm(); if (f === undefined) return;
    const el = document.createElement("button"); el.className = "crate"; el.innerHTML = `<span>${word(f)}</span>`; el.setAttribute("aria-label", word(f));
    const c = { f, el, x: X0, gone: false }; el.onclick = () => pick(c);
    el.style.left = c.x + "%"; $("crates").append(el); crates.push(c);
  }
  function pick(c) {
    if (c.gone || state !== "play" || paused || tutOn) return;
    if (sel) sel.el.classList.remove("sel");
    sel = sel === c ? null : c; if (sel) sel.el.classList.add("sel");
  }
  const frontmost = () => crates.filter(c => !c.gone).sort((a, b) => b.x - a.x)[0];
  function feed(mc, k) {
    if (state !== "play" || paused || tutOn || mc.jam > 0) return;
    const c = sel || frontmost(); if (!c) return;
    sel = null; c.el.classList.remove("sel");
    if (F[c.f][0] === mc.m) {
      c.gone = true; got++; streak++; best = Math.max(best, streak); SMAudio.sfx("join");
      const r = mc.el.getBoundingClientRect(), s = $("shop").getBoundingClientRect();
      c.el.classList.add("fly"); c.el.style.left = ((r.left + r.width / 2 - s.left) / s.width * 100) + "%"; c.el.style.top = ((r.top + r.height * .55 - s.top) / s.height * 100) + "%"; c.el.style.width = "8%";
      setTimeout(() => c.el.remove(), 500);
      mc.el.classList.remove("puff"); void mc.el.offsetWidth; mc.el.classList.add("puff");
      toast(why(c.f), 5000);
      if (streak % 4 === 0) praise(PRAISE[(streak / 4 - 1) % PRAISE.length]);
      if (mode === "test") test.got++;
      hud();
      if (mode === "level" && got >= L.goal) return finish("won");
      if (got === 1) queueTut("belt");
    } else {
      wrong++; streak = 0; SMAudio.sfx("wrong"); slips.push([c.f, mc.m]);
      mc.jam = 1.4; mc.el.classList.add("jam");
      c.el.classList.add("back"); setTimeout(() => c.el.classList.remove("back"), 900);
      toast(`${M[mc.m].sa} cannot take <b>${word(c.f)}</b>: ${label(c.f)} is ${M[F[c.f][0]].sa}.`, 6000);
      loseLife(); queueTut("wrong");
    }
  }
  function loseLife() {
    lives--; hud();
    if (lives <= 0) { if (mode === "test") { lives = 3; toast("Three gears broke; the smith fits new ones.", 2500); hud(); } else finish("broken"); }
  }
  function hud() {
    $("h-level").textContent = mode === "test" ? `TEST · ${Math.ceil(test.left)}s` : `LEVEL ${lv + 1} / ${LEVELS.length}`;
    $("h-stage").textContent = mode === "test" ? "परीक्षा" : STAGES[L.stage].name;
    $("h-got").textContent = mode === "test" ? `${got}` : `${got} / ${L.goal}`;
    $("h-lives").textContent = "⚙".repeat(Math.max(0, lives)) + "·".repeat(Math.max(0, 3 - lives));
    $("h-lives").style.color = lives <= 1 ? "#ff8a6b" : "";
  }
  let toastT = 0;
  function toast(h, ms = 6000) { $("toast").innerHTML = h; clearTimeout(toastT); if (h) toastT = setTimeout(() => $("toast").innerHTML = "", ms); }
  function praise(t) { const el = $("praise"); el.textContent = t; el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); }

  // ---------- tutorial ----------
  const TUT = {
    start: () => "Crates of verbs ride the belt. <b>Tap a crate</b>, then <b>tap the machine</b> that makes that kind of verb: सन्नन्त for wishing, णिजन्त for causing. Tapping a machine with no crate picked sends the crate nearest the end.",
    belt: () => "Crates that fall off the end of the belt cost one of your three <b>gears</b>, and so does a jam. The belt gets faster level by level.",
    wrong: () => "That machine jammed and the crate went back on the belt. Read the message: it gives the base and the suffix of the word."
  };
  function queueTut(k) { if (mode !== "level" || store.seen(k) || tutQueue.includes(k)) return; tutQueue.push(k); if (!tutOn) nextTut(); }
  function nextTut() { const k = tutQueue.shift(); if (!k) { tutOn = false; $("tut").hidden = true; $("belt").classList.add("run"); return; } tutOn = true; store.mark(k); $("tut-text").innerHTML = TUT[k](); $("tut").hidden = false; $("belt").classList.remove("run"); }
  $("tut-ok").onclick = () => nextTut();

  // ---------- flow ----------
  function begin() {
    got = 0; lives = L.lives; wrong = 0; lost = 0; streak = 0; best = 0; slips = []; state = "play"; paused = false; sel = null; bags = {}; mbag = []; spawnT = L.spawn * .6;
    tutQueue = []; tutOn = false; $("tut").hidden = true; $("end").hidden = true;
    $("crates").replaceChildren(); crates = [];
    show("play-screen"); buildMachines(); hud(); toast(""); $("belt").classList.add("run");
    SMAudio.unlock(); SMAudio.start(mode === "test" ? "hamsadhvani" : RAGAS[L.stage], mode === "test" ? 96 : 82 + L.stage * 4);
    if (mode === "level" && lv === 0) setTimeout(() => queueTut("start"), 400);
  }
  function startLevel(i) { mode = "level"; lv = i; L = LEVELS[i]; test = null; begin(); }
  function startTest() {
    mode = "test"; const b = LEVELS[LEVELS.length - 1];
    test = { left: 180, got: 0, L: { stage: 4, machines: [0, 1, 2, 3], cross: 9, spawn: 2.4, goal: 999, lives: 3, pool: b.pool } };
    L = test.L; begin();
  }
  function finish(kind) {
    state = kind === "won" ? "won" : "over"; SMAudio.stop(); paused = true; $("belt").classList.remove("run");
    const list = $("end-list"); list.replaceChildren(); const seen = new Set();
    for (const [f, m] of slips) { if (seen.has(f)) continue; seen.add(f); const li = document.createElement("li"); li.innerHTML = `<b>${word(f)}</b> = ${label(f)} → ${M[F[f][0]].sa}` + (m >= 0 ? ` (not ${M[m].sa})` : " (fell off the belt)"); list.append(li); }
    let tag, title, copy, stars = "", next;
    const errs = wrong + lost;
    if (mode === "test") { tag = "TEST COMPLETE"; title = `${test.got} crate${test.got === 1 ? "" : "s"} sorted`; copy = slips.length ? "Forms to remember:" : "Not a single slip!"; next = "Test again"; SMAudio.sfx("win"); }
    else if (kind === "won") {
      const s = errs === 0 ? 3 : errs <= 2 ? 2 : 1;
      store.set("stars-" + lv, Math.max(s, store.get("stars-" + lv, 0)));
      if (lv >= unlocked && lv < LEVELS.length - 1) { unlocked = lv + 1; store.set("unlocked", unlocked); }
      tag = `LEVEL ${lv + 1} · COMPLETE`; title = "The day's work is done; the machines hum contentedly."; stars = "★".repeat(s) + "☆".repeat(3 - s);
      copy = `Longest run of right crates: ${best}.` + (slips.length ? " Forms to remember:" : "");
      next = lv < LEVELS.length - 1 ? `Level ${lv + 2}` : "Back to levels"; SMAudio.sfx("win"); praise("यन्त्रराजः!");
    } else { tag = `LEVEL ${lv + 1}`; title = "The gears are broken; the workshop stops."; copy = "Look at the front of the word: a doubled syllable with -इष/-स- is सन्, -अय- is णिच्, a doubled syllable with -यते is यङ्. These were the slips:"; next = "Try again"; SMAudio.sfx("hurt"); }
    $("end-tag").textContent = tag; $("end-title").textContent = title; $("end-stars").textContent = stars; $("end-copy").textContent = copy;
    $("end-next").textContent = next; $("end-retry").hidden = kind !== "won" || mode === "test";
    setTimeout(() => { $("end").hidden = false; }, kind === "won" ? 1000 : 500);
    $("end-next").onclick = () => { if (mode === "test") return startTest(); if (kind === "won") { if (lv < LEVELS.length - 1) startLevel(lv + 1); else { $("end").hidden = true; toMap(); } } else startLevel(lv); };
    $("end-retry").onclick = () => startLevel(lv);
    $("end-map").onclick = () => { $("end").hidden = true; toMap(); };
  }
  function toMap() { renderMap(); show("intro"); }
  function pauseGame() {
    if (paused || $("play-screen").hidden || state !== "play") return; paused = true; SMAudio.stop(); $("belt").classList.remove("run");
    $("end-tag").textContent = "PAUSED"; $("end-title").textContent = "The belt is stopped."; $("end-stars").textContent = ""; $("end-copy").textContent = "Nothing moves while you are away."; $("end-list").replaceChildren();
    $("end-next").textContent = "Resume"; $("end-retry").hidden = false; $("end").hidden = false;
    $("end-next").onclick = () => { $("end").hidden = true; paused = false; $("belt").classList.add("run"); SMAudio.start(RAGAS[L.stage], 84); };
    $("end-retry").onclick = () => mode === "test" ? startTest() : startLevel(lv); $("end-map").onclick = () => { $("end").hidden = true; toMap(); };
  }
  function frame(now) {
    const dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now;
    if (L && !$("play-screen").hidden && !paused && !tutOn && state === "play") {
      spawnT += dt; if (spawnT >= L.spawn) { spawnT = 0; spawn(); }
      const v = (X1 - X0) / L.cross;
      let near = 0;
      for (const c of crates) {
        if (c.gone) continue;
        c.x += v * dt; c.el.style.left = c.x + "%"; near = Math.max(near, c.x);
        if (c.x >= 96) {
          c.gone = true; if (sel === c) sel = null; c.el.classList.add("drop"); setTimeout(() => c.el.remove(), 800);
          lost++; streak = 0; slips.push([c.f, -1]); SMAudio.sfx("hurt");
          toast(`A crate fell off the belt: ${why(c.f)}`, 5000); loseLife();
          if (state !== "play") break;
        }
      }
      crates = crates.filter(c => !c.gone || c.el.isConnected);
      for (const mc of mach) if (mc.jam > 0) { mc.jam -= dt; if (mc.jam <= 0) mc.el.classList.remove("jam"); }
      SMAudio.setTension(near > 80 ? (near - 80) / 16 : 0);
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
  $("pause").onclick = pauseGame;
  document.addEventListener("keydown", e => {
    if ($("play-screen").hidden) return;
    const n = Number(e.key); if (n >= 1 && n <= mach.length) feed(mach[n - 1], n - 1);
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden) pauseGame(); });
  soundLabel(); renderMap(); show("intro"); requestAnimationFrame(frame);
  window.__dy = () => ({ state, got, lives, L, belt: crates.filter(c => !c.gone).map(c => word(c.f)),
    hitRight: () => { const c = frontmost(); if (!c) return; sel = c; const k = mach.findIndex(m => m.m === F[c.f][0]); feed(mach[k], k); },
    hitWrong: () => { const c = frontmost(); if (!c) return; sel = c; const k = mach.findIndex(m => m.m !== F[c.f][0] && m.jam <= 0); if (k >= 0) feed(mach[k], k); } });
})();
