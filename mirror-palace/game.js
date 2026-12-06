"use strict";
// Mirror Palace — pick the mirror that shows the sentence truly in the other voice, before the lamp burns down.
(() => {
  const $ = id => document.getElementById(id);
  const LEVELS = MP_DATA.levels, STAGES = MP_DATA.stages, I = MP_DATA.items; // [voice from, sentence, voice to, answer, [[wrong, why]…]]
  const PRAISE = ["साधु!", "उत्तमम्!", "सम्यक्!", "शोभनम्!", "दीप्यते!"];
  const RAGAS = ["bhupali", "yaman", "durga", "malkauns", "hamsadhvani"];
  const GAIN = .3, COST = .2;
  const store = {
    get(k, d = 0) { try { const v = localStorage.getItem("mp-" + k); return v === null ? d : Number(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem("mp-" + k, String(v)); } catch {} },
    seen(k) { try { return localStorage.getItem("mp-tut-" + k) === "1"; } catch { return false; } },
    mark(k) { try { localStorage.setItem("mp-tut-" + k, "1"); } catch {} }
  };
  let reviewer = false;
  try { reviewer = /(?:^|;\s*)smrev=1/.test(document.cookie); } catch {}
  let unlocked = reviewer ? LEVELS.length - 1 : store.get("unlocked", 0);
  let L = null, lv = 0, mode = "level", cur = null, got = 0, oil = 1, wrong = 0, streak = 0, best = 0, slips = [], state = "play";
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
        b.disabled = i > unlocked; b.title = `Level ${i + 1} · ${l.goal} reflections`;
        b.onclick = () => startLevel(i); r.append(b);
      });
      map.append(h, r);
    });
    $("progress").textContent = `Levels finished: ${fin} / ${LEVELS.length}` + (reviewer ? " · reviewer: all levels open" : "");
  }

  const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const lines = s => s.split(" ").map(w => `<span>${w}</span>`).join("");
  function next() {
    if (!bag.length) bag = shuf(L.pool.slice());
    const k = bag.pop(), it = I[k];
    const wrongs = shuf(it[4].slice()).slice(0, L.opts - 1);
    const opts = shuf([{ s: it[3], ok: true }, ...wrongs.map(w => ({ s: w[0], why: w[1] }))]);
    cur = { k, it, opts, done: false };
    $("voice").innerHTML = `<b lang="sa">${it[0]}</b> → reflect in <b lang="sa">${it[2]}</b>`;
    $("sent").textContent = it[1];
    const box = $("mirrors"); box.replaceChildren();
    opts.forEach((o, n) => {
      const el = document.createElement("button"); el.className = "mirror"; el.setAttribute("aria-label", o.s);
      el.innerHTML = `<div>${lines(o.s)}</div><span class="k">${n + 1}</span>`; el.onclick = () => choose(o); o.el = el; box.append(el);
    });
  }
  function hud() {
    $("h-level").textContent = mode === "test" ? `TEST · ${Math.ceil(test.left)}s` : `LEVEL ${lv + 1} / ${LEVELS.length}`;
    $("h-stage").textContent = mode === "test" ? "परीक्षा" : STAGES[L.stage].name;
    $("h-got").textContent = mode === "test" ? `${got}` : `${got} / ${L.goal}`;
    drawOil();
  }
  function drawOil() {
    $("oil").style.width = (Math.max(0, oil) * 100) + "%"; $("oil").classList.toggle("low", oil < .25);
    $("lamp").src = oil > .6 ? "art/lamp-full.webp" : oil > .25 ? "art/lamp-medium.webp" : "art/lamp-low.webp";
  }
  let toastT = 0;
  function toast(h, ms = 6000) { $("toast").innerHTML = h; clearTimeout(toastT); if (h) toastT = setTimeout(() => $("toast").innerHTML = "", ms); }
  function praise(t) { const el = $("praise"); el.textContent = t; el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); }

  function choose(o) {
    if (!cur || cur.done || state !== "play" || paused || tutOn) return;
    if (o.ok) {
      cur.done = true; got++; streak++; best = Math.max(best, streak); SMAudio.sfx("join");
      oil = Math.min(1, oil + GAIN); o.el.classList.add("ok");
      for (const p of cur.opts) if (p !== o) p.el.classList.add("fade");
      toast(`<b>${cur.it[1]}</b> (${cur.it[0]}) = <b>${cur.it[3]}</b> (${cur.it[2]})`, 4500);
      if (streak % 3 === 0) praise(PRAISE[(streak / 3 - 1) % PRAISE.length]);
      if (mode === "test") test.got++;
      hud();
      if (mode === "level" && got >= L.goal) return finish("won");
      gap = 1.3; if (got === 1) queueTut("lamp");
    } else {
      wrong++; streak = 0; SMAudio.sfx("wrong"); oil -= COST; o.el.classList.add("bad");
      slips.push([cur.it, o]);
      toast(`Not this one: ${o.why}.`, 6500); hud(); queueTut("wrong");
      if (oil <= 0) out();
    }
  }
  function out() { if (mode === "test") { oil = .5; toast("The flame went out; a servant refills the lamp.", 2500); hud(); } else finish("dark"); }

  const TUT = {
    start: () => "The <b>sentence</b> at the top is in one voice; the label says which voice its reflection must be in. <b>Tap the mirror</b> that shows the true reflection. Each of the others hides one slip.",
    lamp: () => "The <b>lamp</b> burns down all the time. Each true reflection adds oil; each wrong mirror takes some. If the flame goes out, the level is lost.",
    wrong: () => "That mirror clouded over. Read the message: it names the slip, a case or a verb that does not fit the new voice."
  };
  function queueTut(k) { if (mode !== "level" || store.seen(k) || tutQueue.includes(k)) return; tutQueue.push(k); if (!tutOn) nextTut(); }
  function nextTut() { const k = tutQueue.shift(); if (!k) { tutOn = false; $("tut").hidden = true; return; } tutOn = true; store.mark(k); $("tut-text").innerHTML = TUT[k](); $("tut").hidden = false; }
  $("tut-ok").onclick = () => nextTut();

  function begin() {
    got = 0; oil = 1; wrong = 0; streak = 0; best = 0; slips = []; state = "play"; paused = false; bag = []; gap = 0;
    tutQueue = []; tutOn = false; $("tut").hidden = true; $("end").hidden = true;
    show("play-screen"); next(); hud(); toast("");
    SMAudio.unlock(); SMAudio.start(mode === "test" ? "hamsadhvani" : RAGAS[L.stage], mode === "test" ? 92 : 76 + L.stage * 4);
    if (mode === "level" && lv === 0) setTimeout(() => queueTut("start"), 400);
  }
  function startLevel(i) { mode = "level"; lv = i; L = LEVELS[i]; test = null; begin(); }
  function startTest() {
    mode = "test"; const b = LEVELS[LEVELS.length - 1];
    test = { left: 180, got: 0, L: { stage: 4, opts: 4, burn: 1 / 12, goal: 999, pool: b.pool } };
    L = test.L; begin();
  }
  function finish(kind) {
    state = kind === "won" ? "won" : "over"; SMAudio.stop(); paused = true;
    const list = $("end-list"); list.replaceChildren(); const seen = new Set();
    for (const [it, o] of slips) { if (seen.has(it[1])) continue; seen.add(it[1]); const li = document.createElement("li"); li.innerHTML = `${it[1]} → <b>${it[3]}</b> (${it[2]}); not ${o.s}`; list.append(li); }
    let tag, title, copy, stars = "", next;
    if (mode === "test") { tag = "TEST COMPLETE"; title = `${test.got} true reflection${test.got === 1 ? "" : "s"}`; copy = slips.length ? "Reflections to remember:" : "Not a single clouded mirror!"; next = "Test again"; SMAudio.sfx("win"); }
    else if (kind === "won") {
      const s = wrong === 0 ? 3 : wrong <= 2 ? 2 : 1;
      store.set("stars-" + lv, Math.max(s, store.get("stars-" + lv, 0)));
      if (lv >= unlocked && lv < LEVELS.length - 1) { unlocked = lv + 1; store.set("unlocked", unlocked); }
      tag = `LEVEL ${lv + 1} · COMPLETE`; title = "A thousand mirrors shine with one true flame."; stars = "★".repeat(s) + "☆".repeat(3 - s);
      copy = `Longest run of true reflections: ${best}.` + (slips.length ? " Reflections to remember:" : "");
      next = lv < LEVELS.length - 1 ? `Level ${lv + 2}` : "Back to levels"; SMAudio.sfx("win"); praise("दीप्यते!");
    } else { tag = `LEVEL ${lv + 1}`; title = "The lamp has gone out."; copy = "Ask three questions of each mirror: what case is the doer in, what case is the object in, and whom does the verb agree with? These were the slips:"; next = "Try again"; SMAudio.sfx("hurt"); }
    $("end-tag").textContent = tag; $("end-title").textContent = title; $("end-stars").textContent = stars; $("end-copy").textContent = copy;
    $("end-next").textContent = next; $("end-retry").hidden = kind !== "won" || mode === "test";
    setTimeout(() => { $("end").hidden = false; }, kind === "won" ? 1000 : 500);
    $("end-next").onclick = () => { if (mode === "test") return startTest(); if (kind === "won") { if (lv < LEVELS.length - 1) startLevel(lv + 1); else { $("end").hidden = true; toMap(); } } else startLevel(lv); };
    $("end-retry").onclick = () => startLevel(lv);
    $("end-map").onclick = () => { $("end").hidden = true; toMap(); };
  }
  function toMap() { renderMap(); show("intro"); }
  function pauseGame() {
    if (paused || $("play-screen").hidden || state !== "play") return; paused = true; SMAudio.stop();
    $("end-tag").textContent = "PAUSED"; $("end-title").textContent = "The lamp is shaded."; $("end-stars").textContent = ""; $("end-copy").textContent = "No oil burns while you are away."; $("end-list").replaceChildren();
    $("end-next").textContent = "Resume"; $("end-retry").hidden = false; $("end").hidden = false;
    $("end-next").onclick = () => { $("end").hidden = true; paused = false; SMAudio.start(RAGAS[L.stage], 80); };
    $("end-retry").onclick = () => mode === "test" ? startTest() : startLevel(lv); $("end-map").onclick = () => { $("end").hidden = true; toMap(); };
  }
  function frame(now) {
    const dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now;
    if (L && !$("play-screen").hidden && !paused && !tutOn && state === "play" && cur) {
      if (!cur.done) { oil -= L.burn * dt; drawOil(); if (oil <= 0) out(); }
      else { gap -= dt; if (gap <= 0 && state === "play") next(); }
      SMAudio.setTension(oil < .3 ? 1 - oil / .3 : 0);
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
    if (!cur || cur.done || $("play-screen").hidden) return;
    const n = Number(e.key); if (n >= 1 && n <= cur.opts.length) choose(cur.opts[n - 1]);
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden) pauseGame(); });
  soundLabel(); renderMap(); show("intro"); requestAnimationFrame(frame);
  window.__mp = () => ({ state, got, oil, L, cur: cur && { q: cur.it[1], a: cur.it[3], done: cur.done },
    hitRight: () => { if (cur && !cur.done) choose(cur.opts.find(o => o.ok)); },
    hitWrong: () => { if (cur && !cur.done) { const o = cur.opts.find(o => !o.ok && !o.el.classList.contains("bad")); if (o) choose(o); } } });
})();
