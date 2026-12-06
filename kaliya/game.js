"use strict";
// Kāliya — lotuses carrying taddhita forms float down the Yamunā; pick the called one before the serpent reaches the boat.
(() => {
  const $ = id => document.getElementById(id);
  const LEVELS = KL_DATA.levels, STAGES = KL_DATA.stages, F = KL_DATA.forms; // [base, suffix, word, meaning, sūtra no., sūtra]
  const PRAISE = ["साधु!", "उत्तमम्!", "सम्यक्!", "शोभनम्!", "कृष्णः!"];
  const RAGAS = ["bhupali", "yaman", "durga", "malkauns", "hamsadhvani"];
  const TOP = 30, BOT = 80, HEAD0 = 10, STEP = 12.5; // lotus path (% of height) and serpent geometry (% of width)
  const store = {
    get(k, d = 0) { try { const v = localStorage.getItem("kl-" + k); return v === null ? d : Number(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem("kl-" + k, String(v)); } catch {} },
    seen(k) { try { return localStorage.getItem("kl-tut-" + k) === "1"; } catch { return false; } },
    mark(k) { try { localStorage.setItem("kl-tut-" + k, "1"); } catch {} }
  };
  let reviewer = false;
  try { reviewer = /(?:^|;\s*)smrev=1/.test(document.cookie); } catch {}
  let unlocked = reviewer ? LEVELS.length - 1 : store.get("unlocked", 0);
  let L = null, lv = 0, mode = "level", wave = null, got = 0, len = 1, wrong = 0, missed = 0, streak = 0, best = 0, slips = [], state = "play";
  let paused = false, tutQueue = [], tutOn = false, last = 0, test = null, bag = [], gap = 0;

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
        b.disabled = i > unlocked; b.title = `Level ${i + 1} · gather ${l.goal} lotuses`;
        b.onclick = () => startLevel(i); r.append(b);
      });
      map.append(h, r);
    });
    $("progress").textContent = `Levels finished: ${fin} / ${LEVELS.length}` + (reviewer ? " · reviewer: all levels open" : "");
  }

  // ---------- forms ----------
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const word = i => F[i][2];
  const label = i => `${F[i][0]} + ${F[i][1]}`;
  const why = i => `<b>${word(i)}</b> = ${label(i)} · ${F[i][3]}<br><small>${F[i][4]} ${F[i][5]}</small>`;
  function nextAnswer() {
    if (!bag.length) bag = shuf(L.pool.slice());
    return bag.pop();
  }
  function decoys(a, n) {
    const out = [], used = new Set([word(a)]);
    // same base with another suffix, then the same suffix on another base, then anything in the level
    const tiers = [L.pool.filter(i => F[i][0] === F[a][0]), L.pool.filter(i => F[i][1] === F[a][1]), L.pool];
    for (const t of tiers) for (const i of shuf(t.slice())) { if (out.length >= n) break; if (used.has(word(i))) continue; used.add(word(i)); out.push(i); }
    return out;
  }

  // ---------- river ----------
  const lanes = n => n === 3 ? [22, 50, 78] : [15, 38, 62, 85];
  function launch() {
    const a = nextAnswer(), opts = shuf([a, ...decoys(a, L.opts - 1)]), xs = lanes(opts.length);
    const box = $("lotuses"); box.replaceChildren();
    wave = { a, t: 0, done: false, items: opts.map((f, k) => {
      const el = document.createElement("button"); el.className = "lotus"; el.setAttribute("aria-label", word(f));
      el.innerHTML = `<img class="leaf" src="art/lotus-leaf.webp" alt=""><img class="fl" src="art/lotus.webp" alt=""><span>${word(f)}</span>`;
      const it = { f, el, x: xs[k] + (Math.random() * 4 - 2), wob: Math.random() * 6, dead: false };
      el.onclick = () => pickLotus(it); box.append(el); return it;
    }) };
    $("call").innerHTML = `${label(a)}<small>${F[a][3]}</small>`;
    $("call").classList.remove("flash"); void $("call").offsetWidth; $("call").classList.add("flash");
    drawWave();
  }
  function drawWave() {
    if (!wave) return;
    const p = Math.min(1, wave.t / L.drift), y = TOP + (BOT - TOP) * p, s = .62 + .42 * p;
    for (const it of wave.items) {
      if (it.dead) continue;
      it.el.style.left = (it.x + Math.sin(wave.t * 1.3 + it.wob) * 1.2) + "%"; it.el.style.top = y + "%"; it.el.style.setProperty("--s", s.toFixed(3));
    }
  }
  function drawSerpent(cls) {
    const box = $("serpent"); box.replaceChildren();
    const hx = HEAD0 + len * STEP;
    const add = (src, c, x) => { const im = document.createElement("img"); im.src = src; im.className = c; im.style.left = x + "%"; box.append(im); };
    add("art/s-tail.webp", "t", hx - len * STEP - 15);
    for (let k = len; k >= 1; k--) add("art/s-body.webp", "b", hx - k * STEP + 2);
    add("art/s-head.webp", "h", hx);
    if (cls) { box.classList.remove("lunge", "back"); void box.offsetWidth; box.classList.add(cls); }
  }
  function hud() {
    $("h-level").textContent = mode === "test" ? `TEST · ${Math.ceil(test.left)}s` : `LEVEL ${lv + 1} / ${LEVELS.length}`;
    $("h-stage").textContent = mode === "test" ? "परीक्षा" : STAGES[L.stage].name;
    $("h-got").textContent = mode === "test" ? `${got}` : `${got} / ${L.goal}`;
    const left = L.max - len;
    $("h-snake").textContent = left <= 0 ? "!" : `${left} away`;
    $("h-snake").style.color = left <= 1 ? "#ff8a6b" : "";
  }
  let toastT = 0;
  function toast(h, ms = 6000) { $("toast").innerHTML = h; clearTimeout(toastT); if (h) toastT = setTimeout(() => $("toast").innerHTML = "", ms); }
  function praise(t) { const el = $("praise"); el.textContent = t; el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); }

  // ---------- play ----------
  function pickLotus(it) {
    if (!wave || wave.done || it.dead || state !== "play" || paused || tutOn) return;
    if (it.f === wave.a) {
      wave.done = true; got++; streak++; best = Math.max(best, streak); SMAudio.sfx("join");
      it.el.classList.add("got"); it.el.style.left = "82%"; it.el.style.top = "90%";
      for (const o of wave.items) if (o !== it) o.el.classList.add("gone");
      if (len > 0) { len--; drawSerpent("back"); }
      toast(why(it.f), 5000);
      if (streak % 3 === 0) praise(PRAISE[(streak / 3 - 1) % PRAISE.length]);
      if (mode === "test") test.got++;
      hud();
      if (mode === "level" && got >= L.goal) return finish("won");
      gap = .7; if (got === 1) queueTut("serpent");
    } else {
      it.dead = true; it.el.classList.add("bad"); wrong++; streak = 0; SMAudio.sfx("wrong");
      slips.push([it.f, wave.a]);
      toast(`${why(it.f)}<br>The call wants <b>${word(wave.a)}</b>.`, 7000);
      grow(); queueTut("wrong");
    }
  }
  function grow() {
    len++; drawSerpent("lunge"); hud();
    if (len >= L.max) {
      if (mode === "test") { len = 2; setTimeout(() => drawSerpent("back"), 600); toast("Kāliya reached the boat; Kṛṣṇa's flute sends him back.", 3000); }
      else finish("caught");
    }
  }
  function slipPast() {
    wave.done = true; missed++; streak = 0; slips.push([-1, wave.a]);
    for (const o of wave.items) o.el.classList.add("gone");
    toast(`The lotus floated past: ${why(wave.a)}`, 6000);
    gap = .8; grow();
  }

  // ---------- tutorial ----------
  const TUT = {
    start: () => "Lotuses float down the river. The <b>call</b> at the top names a base and a taddhita suffix. <b>Tap the lotus</b> whose word is that form before it floats past the boat.",
    serpent: () => "Each right lotus drives <b>Kāliya</b> back one length. Each wrong lotus, or a right one let slip past, brings him one length nearer the boat.",
    wrong: () => "That lotus closed and sank. Read the message: it says what that word really is, with its sūtra."
  };
  function queueTut(k) { if (mode !== "level" || store.seen(k) || tutQueue.includes(k)) return; tutQueue.push(k); if (!tutOn) nextTut(); }
  function nextTut() { const k = tutQueue.shift(); if (!k) { tutOn = false; $("tut").hidden = true; return; } tutOn = true; store.mark(k); $("tut-text").innerHTML = TUT[k](); $("tut").hidden = false; }
  $("tut-ok").onclick = () => nextTut();

  // ---------- flow ----------
  function begin() {
    got = 0; len = 1; wrong = 0; missed = 0; streak = 0; best = 0; slips = []; state = "play"; paused = false; bag = []; gap = 0;
    tutQueue = []; tutOn = false; $("tut").hidden = true; $("end").hidden = true;
    show("play-screen"); drawSerpent(); launch(); hud(); toast("");
    SMAudio.unlock(); SMAudio.start(mode === "test" ? "hamsadhvani" : RAGAS[L.stage], mode === "test" ? 96 : 78 + L.stage * 4);
    if (mode === "level" && lv === 0) setTimeout(() => queueTut("start"), 500);
  }
  function startLevel(i) { mode = "level"; lv = i; L = LEVELS[i]; test = null; begin(); }
  function startTest() {
    mode = "test"; const b = LEVELS[LEVELS.length - 1];
    test = { left: 180, got: 0, L: { stage: 4, opts: 4, drift: 7, goal: 999, max: 5, pool: b.pool } };
    L = test.L; begin();
  }
  function finish(kind) {
    state = kind === "won" ? "won" : "over"; SMAudio.stop(); paused = true;
    const list = $("end-list"); list.replaceChildren(); const seen = new Set();
    for (const [w, a] of slips) { const k = w + ":" + a; if (seen.has(k)) continue; seen.add(k); const li = document.createElement("li"); li.innerHTML = w < 0 ? `${label(a)} is <b>${word(a)}</b> (it floated past)` : `<b>${word(w)}</b> is ${label(w)}; ${label(a)} is <b>${word(a)}</b>`; list.append(li); }
    let tag, title, copy, stars = "", next;
    const errs = wrong + missed;
    if (mode === "test") { tag = "TEST COMPLETE"; title = `${test.got} lotus${test.got === 1 ? "" : "es"} gathered`; copy = slips.length ? "Forms to remember:" : "Not a single slip!"; next = "Test again"; SMAudio.sfx("win"); }
    else if (kind === "won") {
      const s = errs === 0 ? 3 : errs <= 2 ? 2 : 1;
      store.set("stars-" + lv, Math.max(s, store.get("stars-" + lv, 0)));
      if (lv >= unlocked && lv < LEVELS.length - 1) { unlocked = lv + 1; store.set("unlocked", unlocked); }
      tag = `LEVEL ${lv + 1} · COMPLETE`; title = "The boat is full of lotuses, and Kāliya slinks away."; stars = "★".repeat(s) + "☆".repeat(3 - s);
      copy = `Longest run of right lotuses: ${best}.` + (slips.length ? " Forms to remember:" : "");
      next = lv < LEVELS.length - 1 ? `Level ${lv + 2}` : "Back to levels"; SMAudio.sfx("win"); praise("कालियदमनम्!");
      len = 0; drawSerpent("back");
    } else { tag = `LEVEL ${lv + 1}`; title = "Kāliya reached the boat."; copy = "Read the suffix in the call before you tap: it decides the ending and whether the first vowel grows. These were the slips:"; next = "Try again"; SMAudio.sfx("hurt"); }
    $("end-tag").textContent = tag; $("end-title").textContent = title; $("end-stars").textContent = stars; $("end-copy").textContent = copy;
    $("end-next").textContent = next; $("end-retry").hidden = kind !== "won" || mode === "test";
    setTimeout(() => { $("end").hidden = false; }, kind === "won" ? 1100 : 500);
    $("end-next").onclick = () => { if (mode === "test") return startTest(); if (kind === "won") { if (lv < LEVELS.length - 1) startLevel(lv + 1); else { $("end").hidden = true; toMap(); } } else startLevel(lv); };
    $("end-retry").onclick = () => startLevel(lv);
    $("end-map").onclick = () => { $("end").hidden = true; toMap(); };
  }
  function toMap() { renderMap(); show("intro"); }
  function pauseGame() {
    if (paused || $("play-screen").hidden || state !== "play") return; paused = true; SMAudio.stop();
    $("end-tag").textContent = "PAUSED"; $("end-title").textContent = "The river stands still."; $("end-stars").textContent = ""; $("end-copy").textContent = "The lotuses wait while you are away."; $("end-list").replaceChildren();
    $("end-next").textContent = "Resume"; $("end-retry").hidden = false; $("end").hidden = false;
    $("end-next").onclick = () => { $("end").hidden = true; paused = false; SMAudio.start(RAGAS[L.stage], 82); };
    $("end-retry").onclick = () => mode === "test" ? startTest() : startLevel(lv); $("end-map").onclick = () => { $("end").hidden = true; toMap(); };
  }
  function frame(now) {
    const dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now;
    if (L && !$("play-screen").hidden && !paused && !tutOn && state === "play" && wave) {
      if (!wave.done) {
        wave.t += dt; drawWave();
        if (wave.t >= L.drift) slipPast();
      } else if (state === "play") { gap -= dt; if (gap <= 0) launch(); }
      SMAudio.setTension(len >= L.max - 1 ? 1 : 0);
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
    if (!wave || wave.done || $("play-screen").hidden) return;
    const n = Number(e.key); if (n >= 1 && n <= wave.items.length) pickLotus(wave.items[n - 1]);
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden) pauseGame(); });
  soundLabel(); renderMap(); show("intro"); requestAnimationFrame(frame);
  window.__kl = () => ({ state, got, len, L, wave: wave && { a: word(wave.a), opts: wave.items.map(i => word(i.f)), done: wave.done },
    hitRight: () => { if (wave && !wave.done) pickLotus(wave.items.find(i => i.f === wave.a)); },
    hitWrong: () => { if (wave && !wave.done) { const i = wave.items.find(i => i.f !== wave.a && !i.dead); if (i) pickLotus(i); } } });
})();
