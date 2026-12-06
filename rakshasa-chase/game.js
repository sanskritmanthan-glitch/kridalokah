"use strict";
// Rākṣasa Chase — at every crossing of the garden maze, fly through the gate whose upasarga gives the called meaning.
(() => {
  const $ = id => document.getElementById(id);
  const LEVELS = RK_DATA.levels, STAGES = RK_DATA.stages, F = RK_DATA.forms; // [upasarga, dhātu, word, meaning]
  const PRAISE = ["साधु!", "उत्तमम्!", "सम्यक्!", "शोभनम्!", "शुकः उड्डीयते!"];
  const RAGAS = ["bhupali", "yaman", "durga", "malkauns", "hamsadhvani"];
  const store = {
    get(k, d = 0) { try { const v = localStorage.getItem("rk-" + k); return v === null ? d : Number(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem("rk-" + k, String(v)); } catch {} },
    seen(k) { try { return localStorage.getItem("rk-tut-" + k) === "1"; } catch { return false; } },
    mark(k) { try { localStorage.setItem("rk-tut-" + k, "1"); } catch {} }
  };
  let reviewer = false;
  try { reviewer = /(?:^|;\s*)smrev=1/.test(document.cookie); } catch {}
  let unlocked = reviewer ? LEVELS.length - 1 : store.get("unlocked", 0);
  let L = null, lv = 0, mode = "level", cross = null, got = 0, near = 0, wrong = 0, slow = 0, streak = 0, best = 0, slips = [], state = "play";
  let paused = false, tutQueue = [], tutOn = false, last = 0, test = null, bag = [], gap = 0, step = 0;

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
        b.disabled = i > unlocked; b.title = `Level ${i + 1} · ${l.goal} crossings`;
        b.onclick = () => startLevel(i); r.append(b);
      });
      map.append(h, r);
    });
    $("progress").textContent = `Levels finished: ${fin} / ${LEVELS.length}` + (reviewer ? " · reviewer: all levels open" : "");
  }

  // ---------- forms ----------
  const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const word = i => F[i][2];
  const label = i => `${F[i][0]} + ${F[i][1]}`;
  const why = i => `<b>${word(i)}</b> = ${label(i)} · “${F[i][3]}”`;
  function nextAnswer() { if (!bag.length) bag = shuf(L.pool.slice()); return bag.pop(); }
  function decoys(a, n) {
    // the same dhātu with other upasargas first: that is the whole point; then any form of the level
    const out = [], used = new Set([word(a)]);
    const all = F.map((_, i) => i);
    const tiers = [all.filter(i => F[i][1] === F[a][1]), L.pool.filter(i => F[i][0] === F[a][0]), L.pool];
    for (const t of tiers) for (const i of shuf(t.slice())) { if (out.length >= n) break; if (used.has(word(i))) continue; used.add(word(i)); out.push(i); }
    return out;
  }

  // ---------- maze ----------
  function newCrossing() {
    const a = nextAnswer(), opts = shuf([a, ...decoys(a, L.opts - 1)]);
    const box = $("gates"); box.replaceChildren();
    cross = { a, t: 0, done: false, items: opts.map(f => {
      const el = document.createElement("button"); el.className = "gate"; el.setAttribute("aria-label", word(f));
      el.innerHTML = `<img src="art/gate-closed.webp" alt=""><span>${word(f)}</span>`;
      const it = { f, el, tried: false }; el.onclick = () => choose(it); box.append(el); return it;
    }) };
    $("call").innerHTML = `${F[a][1]}<small>“${F[a][3]}”</small>`;
    $("call").classList.remove("flash"); void $("call").offsetWidth; $("call").classList.add("flash");
    const p = $("parrot"); p.classList.remove("through"); p.style.left = "50%"; p.style.top = "66%";
  }
  function drawRakshasa(lunge) {
    const k = near / L.max; // 0 far … 1 caught
    const r = $("rakshasa");
    r.style.setProperty("--rx", (14 + k * 30).toFixed(1) + "%");
    r.style.setProperty("--rw", (30 + k * 20).toFixed(1) + "%");
    if (lunge) { r.classList.remove("lunge"); void r.offsetWidth; r.classList.add("lunge"); }
  }
  function hud() {
    $("h-level").textContent = mode === "test" ? `TEST · ${Math.ceil(test.left)}s` : `LEVEL ${lv + 1} / ${LEVELS.length}`;
    $("h-stage").textContent = mode === "test" ? "परीक्षा" : STAGES[L.stage].name;
    $("h-got").textContent = mode === "test" ? `${got}` : `${got} / ${L.goal}`;
    const left = L.max - near;
    $("h-snake").textContent = left <= 0 ? "!" : `${left} step${left === 1 ? "" : "s"}`;
    $("h-snake").style.color = left <= 1 ? "#ff8a6b" : "";
    $("maze").style.setProperty("--by", mode === "test" ? `${100 - (got * 7) % 100}%` : `${100 - got / L.goal * 100}%`);
  }
  let toastT = 0;
  function toast(h, ms = 6000) { $("toast").innerHTML = h; clearTimeout(toastT); if (h) toastT = setTimeout(() => $("toast").innerHTML = "", ms); }
  function praise(t) { const el = $("praise"); el.textContent = t; el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); }

  // ---------- play ----------
  function choose(it) {
    if (!cross || cross.done || it.tried || state !== "play" || paused || tutOn) return;
    if (it.f === cross.a) {
      cross.done = true; got++; streak++; best = Math.max(best, streak); SMAudio.sfx("join");
      it.el.classList.add("ok"); it.el.querySelector("img").src = "art/gate-open.webp";
      for (const o of cross.items) if (o !== it) o.el.classList.add("fade");
      const r = it.el.getBoundingClientRect(), m = $("maze").getBoundingClientRect(), p = $("parrot");
      p.style.left = ((r.left + r.width / 2 - m.left) / m.width * 100) + "%"; p.style.top = ((r.top + r.height * .45 - m.top) / m.height * 100) + "%";
      setTimeout(() => p.classList.add("through"), 420);
      if (near > 0) near--; drawRakshasa();
      toast(why(it.f), 5000);
      if (streak % 3 === 0) praise(PRAISE[(streak / 3 - 1) % PRAISE.length]);
      if (mode === "test") test.got++;
      hud();
      if (mode === "level" && got >= L.goal) return finish("won");
      gap = 1.1; if (got === 1) queueTut("rakshasa");
    } else {
      it.tried = true; it.el.classList.add("bad"); wrong++; streak = 0; SMAudio.sfx("wrong");
      slips.push([it.f, cross.a]);
      toast(`${why(it.f)}<br>The call wants “${F[cross.a][3]}”.`, 7000);
      closer(); queueTut("wrong");
    }
  }
  function closer() {
    near++; drawRakshasa(true); hud();
    if (near >= L.max) {
      if (mode === "test") { near = 1; setTimeout(() => drawRakshasa(), 600); toast("The rākṣasa trips over a hedge and falls behind.", 3000); }
      else finish("caught");
    }
  }

  // ---------- tutorial ----------
  const TUT = {
    start: () => "The <b>call</b> gives a dhātu and a meaning. Every gate carries that dhātu with a different upasarga. <b>Tap the gate</b> whose verb has the called meaning, and the parrot flies through.",
    rakshasa: () => "Each right gate puts a step between the parrot and the <b>rākṣasa</b>. A wrong gate, or waiting until the bar at the top runs out, lets him take a step nearer.",
    wrong: () => "That gate stays shut. Read the message: it gives the meaning that upasarga really brings."
  };
  function queueTut(k) { if (mode !== "level" || store.seen(k) || tutQueue.includes(k)) return; tutQueue.push(k); if (!tutOn) nextTut(); }
  function nextTut() { const k = tutQueue.shift(); if (!k) { tutOn = false; $("tut").hidden = true; return; } tutOn = true; store.mark(k); $("tut-text").innerHTML = TUT[k](); $("tut").hidden = false; }
  $("tut-ok").onclick = () => nextTut();

  // ---------- flow ----------
  function begin() {
    got = 0; near = 0; wrong = 0; slow = 0; streak = 0; best = 0; slips = []; state = "play"; paused = false; bag = []; gap = 0; step = 0;
    tutQueue = []; tutOn = false; $("tut").hidden = true; $("end").hidden = true;
    show("play-screen"); drawRakshasa(); newCrossing(); hud(); toast("");
    SMAudio.unlock(); SMAudio.start(mode === "test" ? "hamsadhvani" : RAGAS[L.stage], mode === "test" ? 96 : 80 + L.stage * 4);
    if (mode === "level" && lv === 0) setTimeout(() => queueTut("start"), 500);
  }
  function startLevel(i) { mode = "level"; lv = i; L = LEVELS[i]; test = null; begin(); }
  function startTest() {
    mode = "test"; const b = LEVELS[LEVELS.length - 1];
    test = { left: 180, got: 0, L: { stage: 4, opts: 4, time: 8, goal: 999, max: 4, pool: b.pool } };
    L = test.L; begin();
  }
  function finish(kind) {
    state = kind === "won" ? "won" : "over"; SMAudio.stop(); paused = true;
    const list = $("end-list"); list.replaceChildren(); const seen = new Set();
    for (const [w, a] of slips) { const k = w + ":" + a; if (seen.has(k)) continue; seen.add(k); const li = document.createElement("li"); li.innerHTML = w < 0 ? `${label(a)} → <b>${word(a)}</b> “${F[a][3]}” (time ran out)` : `<b>${word(w)}</b> is “${F[w][3]}”; “${F[a][3]}” is <b>${word(a)}</b>`; list.append(li); }
    let tag, title, copy, stars = "", next;
    const errs = wrong + slow;
    if (mode === "test") { tag = "TEST COMPLETE"; title = `${test.got} crossing${test.got === 1 ? "" : "s"} passed`; copy = slips.length ? "Meanings to remember:" : "Not a single wrong gate!"; next = "Test again"; SMAudio.sfx("win"); }
    else if (kind === "won") {
      const s = errs === 0 ? 3 : errs <= 2 ? 2 : 1;
      store.set("stars-" + lv, Math.max(s, store.get("stars-" + lv, 0)));
      if (lv >= unlocked && lv < LEVELS.length - 1) { unlocked = lv + 1; store.set("unlocked", unlocked); }
      tag = `LEVEL ${lv + 1} · COMPLETE`; title = "The parrot reaches the golden pavilion; the rākṣasa is lost in the hedges."; stars = "★".repeat(s) + "☆".repeat(3 - s);
      copy = `Longest run of right gates: ${best}.` + (slips.length ? " Meanings to remember:" : "");
      next = lv < LEVELS.length - 1 ? `Level ${lv + 2}` : "Back to levels"; SMAudio.sfx("win"); praise("स्वस्ति!");
      near = 0; drawRakshasa();
    } else { tag = `LEVEL ${lv + 1}`; title = "The rākṣasa has caught up!"; copy = "He only wanted to ask the way. Try again: think of what the upasarga adds to the dhātu. These were the slips:"; next = "Try again"; SMAudio.sfx("hurt"); }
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
    $("end-tag").textContent = "PAUSED"; $("end-title").textContent = "The rākṣasa has sat down for a snack."; $("end-stars").textContent = ""; $("end-copy").textContent = "He will wait until you come back."; $("end-list").replaceChildren();
    $("end-next").textContent = "Resume"; $("end-retry").hidden = false; $("end").hidden = false;
    $("end-next").onclick = () => { $("end").hidden = true; paused = false; SMAudio.start(RAGAS[L.stage], 82); };
    $("end-retry").onclick = () => mode === "test" ? startTest() : startLevel(lv); $("end-map").onclick = () => { $("end").hidden = true; toMap(); };
  }
  function frame(now) {
    const dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now;
    if (L && !$("play-screen").hidden && !paused && !tutOn && state === "play" && cross) {
      step += dt; if (step > .35) { step = 0; const r = $("rakshasa"); r.src = r.src.includes("-1.") ? "art/rakshasa-2.webp" : "art/rakshasa-1.webp"; }
      if (!cross.done) {
        cross.t += dt; const f = Math.max(0, 1 - cross.t / L.time);
        $("timer").style.width = (f * 100) + "%"; $("timer").classList.toggle("low", f < .3);
        if (cross.t >= L.time) { cross.t = 0; slow++; streak = 0; slips.push([-1, cross.a]); toast("Too slow at this crossing: the rākṣasa takes a step nearer.", 2500); closer(); }
      } else { gap -= dt; if (gap <= 0 && state === "play") newCrossing(); }
      SMAudio.setTension(near >= L.max - 1 ? 1 : 0);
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
    if (!cross || cross.done || $("play-screen").hidden) return;
    const n = Number(e.key); if (n >= 1 && n <= cross.items.length) choose(cross.items[n - 1]);
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden) pauseGame(); });
  soundLabel(); renderMap(); show("intro"); requestAnimationFrame(frame);
  window.__rk = () => ({ state, got, near, L, cross: cross && { a: word(cross.a), opts: cross.items.map(i => word(i.f)), done: cross.done },
    hitRight: () => { if (cross && !cross.done) choose(cross.items.find(i => i.f === cross.a)); },
    hitWrong: () => { if (cross && !cross.done) { const i = cross.items.find(i => i.f !== cross.a && !i.tried); if (i) choose(i); } } });
})();
