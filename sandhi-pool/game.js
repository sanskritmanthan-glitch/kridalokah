"use strict";
// Sandhi Pool — two balls carry two words; strike them into the pocket of their sandhi before the sand-glass runs out.
(() => {
  const $ = id => document.getElementById(id);
  const LEVELS = SP_DATA.levels, STAGES = SP_DATA.stages, IT = SP_DATA.items;
  const PRAISE = ["साधु!", "उत्तमम्!", "सम्यक्!", "शोभनम्!", "कुशलः!"];
  const RAGAS = ["bhupali", "yaman", "durga", "malkauns", "hamsadhvani"];
  // pocket centres on the landscape table (percent of width / height)
  const P = { TL: [6.9, 14.5], TM: [50.4, 12.8], TR: [93.9, 14.5], BL: [6.9, 85.5], BM: [50.4, 86.7], BR: [93.9, 85.5] };
  const LAYOUT = { 2: ["TM", "BM"], 3: ["TL", "TR", "BM"], 4: ["TL", "TR", "BL", "BR"], 5: ["TL", "TM", "TR", "BL", "BR"], 6: ["TL", "TM", "TR", "BL", "BM", "BR"] };
  const BONUS = 7, COST = 6;
  const store = {
    get(k, d = 0) { try { const v = localStorage.getItem("sp-" + k); return v === null ? d : Number(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem("sp-" + k, String(v)); } catch {} },
    seen(k) { try { return localStorage.getItem("sp-tut-" + k) === "1"; } catch { return false; } },
    mark(k) { try { localStorage.setItem("sp-tut-" + k, "1"); } catch {} }
  };
  let reviewer = false;
  try { reviewer = /(?:^|;\s*)smrev=1/.test(document.cookie); } catch {}
  let unlocked = reviewer ? LEVELS.length - 1 : store.get("unlocked", 0);
  let L = null, lv = 0, mode = "level", sunk = 0, sand = 0, sandMax = 0, cur = null, bag = [], lastIdx = -1, wrong = 0, streak = 0, best = 0, slips = [], state = "play";
  let paused = false, tutQueue = [], tutOn = false, last = 0, test = null, busy = false, tall = false, pockets = [];

  function show(id) {
    for (const s of ["intro", "help", "play-screen"]) $(s).hidden = s !== id;
    $("home").hidden = id !== "play-screen";
    if (id !== "play-screen") SMAudio.stop();
  }
  function renderMap() {
    const map = $("map"); map.replaceChildren(); let fin = 0;
    STAGES.forEach((st, si) => {
      const h = document.createElement("h3"); h.innerHTML = `<span lang="sa">${si + 1}. ${st.name}</span> · ${st.en}<small>${st.desc}</small>`;
      const r = document.createElement("div"); r.className = "row";
      LEVELS.forEach((l, i) => {
        if (l.stage !== si) return;
        const stars = store.get("stars-" + i, 0), b = document.createElement("button"); if (stars) fin++;
        b.innerHTML = `${i + 1}<small>${"★".repeat(stars) || "&nbsp;"}</small>`;
        b.className = (stars ? "done " : "") + (i === unlocked && !stars ? "next" : "");
        b.disabled = i > unlocked; b.title = `Level ${i + 1} · ${l.pockets.length} pockets · ${l.shots} joins`;
        b.onclick = () => startLevel(i); r.append(b);
      });
      map.append(h, r);
    });
    $("progress").textContent = `Levels finished: ${fin} / ${LEVELS.length}` + (reviewer ? " · reviewer: all levels open" : "");
  }

  // ---------- geometry ----------
  const T = p => tall ? [100 - p[1], p[0]] : p;          // the tall table is the landscape one turned clockwise
  const place = (el, p) => { el.style.left = p[0] + "%"; el.style.top = p[1] + "%"; };
  const toward = (p, f) => [p[0] + (50 - p[0]) * f, p[1] + (50 - p[1]) * f];
  function fitTable() {
    const w = innerWidth, h = innerHeight;
    tall = w < h * .9;
    $("field").classList.toggle("tall", tall);
  }
  // the sound a word ends with, and the sound the next begins with, colour the balls
  const VOW = /^[अआइईउऊऋॠऌएऐओऔ]/;
  const endKind = w => /ः$/.test(w) ? "v" : /्$/.test(w) ? "c" : "a";
  const startKind = w => VOW.test(w) ? "a" : "c";

  // ---------- table ----------
  function layPockets(cats) {
    const box = $("pockets"); box.replaceChildren(); pockets = [];
    const names = LAYOUT[cats.length];
    cats.forEach((c, i) => {
      const pos = T(P[names[i]]);
      const hole = document.createElement("button"); hole.className = "pocket"; hole.setAttribute("aria-label", c); place(hole, pos);
      const plate = document.createElement("div"); plate.className = "plate"; plate.textContent = c; place(plate, toward(pos, tall ? .3 : .24));
      hole.onclick = plate.onclick = () => strike(i);
      box.append(hole, plate); pockets.push({ c, pos, hole, plate });
    });
  }
  function nextItem() {
    const pool = (mode === "test" ? test.L : L).pool;
    if (!bag.length) bag = shuf(pool.slice());
    let i = bag.pop();
    if (i === lastIdx && pool.length > 1) { bag.unshift(i); i = bag.pop(); }
    lastIdx = i; return IT[i];
  }
  function rack() {
    cur = nextItem();
    const box = $("balls"); box.replaceChildren();
    const mk = (w, k, p) => { const b = document.createElement("div"); b.className = "ball " + k; b.innerHTML = `<span>${w}</span>`; place(b, T(p)); box.append(b); return b; };
    cur.b1 = mk(cur.a, endKind(cur.a), [38, 50]); cur.b2 = mk(cur.b, startKind(cur.b), [62, 50]);
    for (const p of pockets) p.plate.classList.remove("ok", "bad");
    hud();
  }
  const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const why = it => `<b>${it.a} + ${it.b} → ${it.o}</b> · ${it.c}<br><small>${it.n} ${it.s}</small>`;

  function hud() {
    $("h-level").textContent = mode === "test" ? `TEST · ${Math.ceil(test.left)}s` : `LEVEL ${lv + 1} / ${LEVELS.length}`;
    $("h-stage").textContent = mode === "test" ? "परीक्षा" : STAGES[L.stage].name;
    $("h-joins").textContent = mode === "test" ? `${sunk}` : `${sunk} / ${L.shots}`;
    drawSand();
  }
  function drawSand() { const f = Math.max(0, sand / sandMax); $("sand").style.width = (f * 100) + "%"; $("sand").classList.toggle("low", f < .25); }
  let toastT = 0;
  function toast(h, ms = 6000) { $("toast").innerHTML = h; clearTimeout(toastT); if (h) toastT = setTimeout(() => $("toast").innerHTML = "", ms); }
  function praise(t) { const el = $("praise"); el.textContent = t; el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); }

  // ---------- play ----------
  function strike(i) {
    if (!cur || state !== "play" || busy || paused || tutOn) return;
    const p = pockets[i], it = cur; busy = true;
    if (p.c === it.c) {
      // the balls meet, become one word and roll into the pocket
      sunk++; streak++; best = Math.max(best, streak);
      sand = Math.min(sandMax, sand + BONUS); SMAudio.sfx("join");
      place(it.b1, T([50, 50])); place(it.b2, T([50, 50]));
      p.plate.classList.add("ok"); toast(why(it), 5200);
      const g = $("glassimg"); g.classList.toggle("turn");
      if (streak % 3 === 0) praise(PRAISE[(streak / 3 - 1) % PRAISE.length]);
      if (mode === "test") test.sunk++;
      setTimeout(() => {
        it.b2.remove(); it.b1.classList.add("join"); it.b1.querySelector("span").textContent = it.o;
        setTimeout(() => {
          place(it.b1, p.pos); it.b1.classList.add("gone");
          setTimeout(() => {
            busy = false;
            if (mode === "level" && sunk >= L.shots) return finish("won");
            rack();
            if (sunk === 1) queueTut("sand");
          }, 480);
        }, 650);
      }, 460);
    } else {
      // they run at the wrong pocket and come back
      streak = 0; wrong++; sand -= COST; SMAudio.sfx("wrong");
      slips.push([p.c, it]);
      const mid = [(50 + p.pos[0]) / 2, (50 + p.pos[1]) / 2], b1 = it.b1.style.cssText, b2 = it.b2.style.cssText;
      place(it.b1, mid); place(it.b2, mid); p.plate.classList.add("bad");
      toast(`Not <b>${p.c}</b> — ${why(it)}`, 7000);
      setTimeout(() => { it.b1.style.cssText = b1; it.b2.style.cssText = b2; }, 420);
      setTimeout(() => { busy = false; p.plate.classList.remove("bad"); hud(); if (sand <= 0) finish("out"); else queueTut("wrong"); }, 900);
    }
    hud();
  }

  // ---------- tutorial ----------
  const TUT = {
    start: () => "Two balls, two words. Their colours tell the meeting sounds: <b>gold</b> a vowel, <b>blue</b> a consonant, <b>red</b> a visarga. <b>Tap the pocket</b> named with the sandhi that joins them.",
    sand: () => "The <b>sand-glass</b> drains all the time. Every right join adds sand; every wrong pocket costs some. Sink the joins shown at the top before it runs out.",
    wrong: () => "The balls came back. The message shows the true join and its <b>sūtra</b>. The same pair will meet you again later in the level."
  };
  function queueTut(k) { if (mode !== "level" || store.seen(k) || tutQueue.includes(k)) return; tutQueue.push(k); if (!tutOn) nextTut(); }
  function nextTut() { const k = tutQueue.shift(); if (!k) { tutOn = false; $("tut").hidden = true; return; } tutOn = true; store.mark(k); $("tut-text").innerHTML = TUT[k](); $("tut").hidden = false; }
  $("tut-ok").onclick = () => nextTut();

  // ---------- flow ----------
  function begin() {
    sunk = 0; wrong = 0; streak = 0; best = 0; slips = []; state = "play"; paused = false; busy = false; bag = []; lastIdx = -1;
    tutQueue = []; tutOn = false; $("tut").hidden = true; $("end").hidden = true;
    sandMax = mode === "test" ? 40 : L.sand; sand = sandMax;
    show("play-screen"); fitTable();
    layPockets(shuf(L.pockets.slice())); rack(); toast("");
    SMAudio.unlock(); SMAudio.start(mode === "test" ? "hamsadhvani" : RAGAS[L.stage], mode === "test" ? 96 : 78 + L.stage * 4);
    if (mode === "level" && lv === 0) setTimeout(() => queueTut("start"), 500);
  }
  function startLevel(i) { mode = "level"; lv = i; L = LEVELS[i]; test = null; begin(); }
  function startTest() {
    mode = "test";
    const cats = [...new Set(IT.map(x => x.c))].filter(c => IT.filter(x => x.c === c).length >= 2);
    const pick = shuf(cats).slice(0, 6), pool = IT.map((x, i) => i).filter(i => pick.includes(IT[i].c));
    test = { left: 180, sunk: 0, L: { stage: 4, pockets: pick, shots: 999, sand: 40, pool } };
    L = test.L; begin();
  }
  function finish(kind) {
    state = kind === "won" ? "won" : "over"; SMAudio.stop(); paused = true;
    const list = $("end-list"); list.replaceChildren(); const seen = new Set();
    for (const [c, it] of slips) { if (seen.has(it.o)) continue; seen.add(it.o); const li = document.createElement("li"); li.innerHTML = `${it.a} + ${it.b} → <b>${it.o}</b> is ${it.c}, not ${c} · <small>${it.n}</small>`; list.append(li); }
    let tag, title, copy, stars = "", next;
    if (mode === "test") { tag = "TEST COMPLETE"; title = `${test.sunk} join${test.sunk === 1 ? "" : "s"} sunk`; copy = slips.length ? "Joins to remember:" : "Not a single wrong pocket!"; next = "Test again"; SMAudio.sfx("win"); }
    else if (kind === "won") {
      const s = wrong === 0 ? 3 : wrong <= 2 ? 2 : 1;
      store.set("stars-" + lv, Math.max(s, store.get("stars-" + lv, 0)));
      if (lv >= unlocked && lv < LEVELS.length - 1) { unlocked = lv + 1; store.set("unlocked", unlocked); }
      tag = `LEVEL ${lv + 1} · COMPLETE`; title = "The table is cleared."; stars = "★".repeat(s) + "☆".repeat(3 - s);
      copy = `Longest run of right pockets: ${best}.` + (slips.length ? " Joins to remember:" : "");
      next = lv < LEVELS.length - 1 ? `Level ${lv + 2}` : "Back to levels"; SMAudio.sfx("win"); praise("विजयः!");
    } else { tag = `LEVEL ${lv + 1}`; title = "The sand ran out."; copy = "Look at the last sound of the first word and the first sound of the next: that decides the sandhi. These were the slips:"; next = "Try again"; SMAudio.sfx("hurt"); }
    $("end-tag").textContent = tag; $("end-title").textContent = title; $("end-stars").textContent = stars; $("end-copy").textContent = copy;
    $("end-next").textContent = next; $("end-retry").hidden = kind !== "won" || mode === "test";
    setTimeout(() => { $("end").hidden = false; }, kind === "won" ? 900 : 300);
    $("end-next").onclick = () => { if (mode === "test") return startTest(); if (kind === "won") { if (lv < LEVELS.length - 1) startLevel(lv + 1); else { $("end").hidden = true; toMap(); } } else startLevel(lv); };
    $("end-retry").onclick = () => startLevel(lv);
    $("end-map").onclick = () => { $("end").hidden = true; toMap(); };
  }
  function toMap() { renderMap(); show("intro"); }
  function pauseGame() {
    if (paused || $("play-screen").hidden || state !== "play") return; paused = true; SMAudio.stop();
    $("end-tag").textContent = "PAUSED"; $("end-title").textContent = "The sand-glass is laid on its side."; $("end-stars").textContent = ""; $("end-copy").textContent = "No sand falls while you are away."; $("end-list").replaceChildren();
    $("end-next").textContent = "Resume"; $("end-retry").hidden = false; $("end").hidden = false;
    $("end-next").onclick = () => { $("end").hidden = true; paused = false; SMAudio.start(RAGAS[L.stage], 82); };
    $("end-retry").onclick = () => mode === "test" ? startTest() : startLevel(lv); $("end-map").onclick = () => { $("end").hidden = true; toMap(); };
  }
  function frame(now) {
    const dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now;
    if (L && !$("play-screen").hidden && !paused && !tutOn && state === "play") {
      sand -= dt; drawSand();
      if (sand <= 0 && !busy) { sand = 0; if (mode === "test") { sand = 15; toast("The glass ran dry; it is turned over once more.", 3000); } else finish("out"); }
      SMAudio.setTension(sand < sandMax * .25 ? 1 - sand / (sandMax * .25) : 0);
      if (mode === "test") { test.left -= dt; if (test.left <= 0) { test.left = 0; finish("time"); } else if (Math.floor(test.left) !== Math.floor(test.left + dt)) hud(); }
    }
    requestAnimationFrame(frame);
  }
  addEventListener("resize", () => {
    if ($("play-screen").hidden || !L) return;
    const was = tall; fitTable(); if (was === tall) return;
    const cats = pockets.map(p => p.c); layPockets(cats);
    if (cur && !busy) { place(cur.b1, T([38, 50])); place(cur.b2, T([62, 50])); }
  });
  function soundLabel() { const on = SMAudio.isOn(); $("sound").textContent = on ? "Sound on" : "Sound off"; $("sound").setAttribute("aria-pressed", String(on)); }
  $("sound").onclick = () => { SMAudio.unlock(); SMAudio.toggle(); soundLabel(); };
  $("play").onclick = () => startLevel(Math.min(unlocked, LEVELS.length - 1));
  $("test").onclick = startTest;
  $("how").onclick = () => show("help");
  $("help-close").onclick = () => show("intro");
  $("home").onclick = () => { $("end").hidden = true; toMap(); };
  $("pause").onclick = pauseGame;
  document.addEventListener("visibilitychange", () => { if (document.hidden) pauseGame(); });
  soundLabel(); renderMap(); show("intro"); requestAnimationFrame(frame);
  window.__sp = () => ({ cur, state, sunk, sand, L, pockets: pockets.map(p => p.c), hitRight: () => strike(pockets.findIndex(p => p.c === cur.c)), hitWrong: () => strike(pockets.findIndex(p => p.c !== cur.c)) });
})();
