"use strict";
// Dāvānala — a forest fire spreads tile by tile; rain falls on the burning tree that carries the called kṛt form.
(() => {
  const $ = id => document.getElementById(id);
  const LEVELS = DV_DATA.levels, STAGES = DV_DATA.stages, F = DV_DATA.forms; // [root, pre, pratyaya, word, meaning, sūtra no., sūtra]
  const PRAISE = ["साधु!", "उत्तमम्!", "सम्यक्!", "शोभनम्!", "वृष्टिः!"];
  const RAGAS = ["bhupali", "yaman", "durga", "malkauns", "hamsadhvani"];
  // tile art geometry, in pixels of the 512-px tile: half-width and half-height of the top face, and its centre
  const HW = 239, HH = 133, CX = 256, CY = 308;
  const store = {
    get(k, d = 0) { try { const v = localStorage.getItem("dv-" + k); return v === null ? d : Number(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem("dv-" + k, String(v)); } catch {} },
    seen(k) { try { return localStorage.getItem("dv-tut-" + k) === "1"; } catch { return false; } },
    mark(k) { try { localStorage.setItem("dv-tut-" + k, "1"); } catch {} }
  };
  let reviewer = false;
  try { reviewer = /(?:^|;\s*)smrev=1/.test(document.cookie); } catch {}
  let unlocked = reviewer ? LEVELS.length - 1 : store.get("unlocked", 0);
  let L = null, lv = 0, mode = "level", tiles = [], call = -1, saved = 0, ash = 0, wrong = 0, streak = 0, best = 0, slips = [], state = "play";
  let paused = false, tutQueue = [], tutOn = false, last = 0, test = null, busy = false, spreadT = 0;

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
        b.disabled = i > unlocked; b.title = `Level ${i + 1} · save ${l.goal} trees`;
        b.onclick = () => startLevel(i); r.append(b);
      });
      map.append(h, r);
    });
    $("progress").textContent = `Levels finished: ${fin} / ${LEVELS.length}` + (reviewer ? " · reviewer: all levels open" : "");
  }

  // ---------- forms ----------
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const word = i => F[i][3];
  const base = i => F[i][1] ? `${F[i][1]} + ${F[i][0]}` : F[i][0];
  const label = i => `${base(i)} + ${F[i][2]}`;
  const why = i => `<b>${word(i)}</b> = ${label(i)} · ${F[i][4]}<br><small>${F[i][5]} ${F[i][6]}</small>`;
  function chooseForm() {
    const onBoard = new Set(tiles.filter(t => t.st === "burn").map(t => word(t.f)));
    const pool = L.pool.filter(i => !onBoard.has(word(i)));
    if (!pool.length) return null;
    // decoys are best when they share the dhātu or the suffix of the call
    if (call >= 0 && Math.random() < .7) {
      const near = pool.filter(i => Math.random() < .5 ? F[i][0] === F[call][0] : F[i][2] === F[call][2]);
      if (near.length) return pick(near);
    }
    return pick(pool);
  }

  // ---------- board ----------
  function layout() {
    const g = L.g, Wu = 2 * (g - 1) * HW + 512, Hu = 2 * (g - 1) * HH + 512, X0 = (g - 1) * HW + CX, Y0 = CY;
    const fo = $("forest");
    fo.style.setProperty("--ar", (Wu / Hu).toFixed(4));
    fo.style.setProperty("--tw", (512 / Wu * 100).toFixed(3) + "%");
    fo.style.setProperty("--fs", `max(12px, ${g === 3 ? 3.6 : 2.75}cqw)`);
    const box = $("tiles"); box.replaceChildren(); tiles = [];
    for (let r = 0; r < g; r++) for (let c = 0; c < g; c++) {
      const x = (X0 + (c - r) * HW) / Wu * 100, y = (Y0 + (c + r) * HH) / Hu * 100;
      const t = { r, c, x, y, st: "green", f: -1, age: 0 };
      t.el = document.createElement("div"); t.el.className = "tile"; t.el.style.left = x + "%"; t.el.style.top = y + "%"; t.el.style.zIndex = 10 + r + c;
      t.hit = document.createElement("button"); t.hit.className = "hit"; t.hit.style.left = x + "%"; t.hit.style.top = y + "%"; t.hit.onclick = () => tap(t);
      t.w = document.createElement("div"); t.w.className = "word gone"; t.w.style.left = x + "%"; t.w.style.top = (y + 1.5) + "%";
      box.append(t.el, t.hit, t.w); tiles.push(t);
    }
  }
  function paint(t) {
    t.el.className = "tile" + (t.st === "green" ? "" : " " + t.st);
    t.hit.disabled = t.st !== "burn"; t.hit.setAttribute("aria-label", t.st === "burn" ? word(t.f) : t.st);
    if (t.st === "burn") { t.w.textContent = word(t.f); t.w.className = "word"; }
    else if (!t.w.classList.contains("ok")) t.w.className = "word gone";
  }
  const nbrs = t => tiles.filter(u => Math.abs(u.r - t.r) + Math.abs(u.c - t.c) === 1);
  function ignite(t) {
    const f = chooseForm(); if (f === null || t.st !== "green") return false;
    t.st = "burn"; t.f = f; t.age = 0; paint(t); return true;
  }
  function spread(from) {
    const src = from ? [from] : tiles.filter(t => t.st === "burn" && nbrs(t).some(u => u.st === "green"));
    if (!src.length) return emberDrift();
    const s = pick(src), g = nbrs(s).filter(u => u.st === "green");
    if (g.length) ignite(pick(g)); else emberDrift();
  }
  function emberDrift() {
    if (mode === "test" && !tiles.some(t => t.st === "green")) { const o = tiles.filter(t => t.st === "saved" || t.st === "ash"); if (o.length) { const t = pick(o); delete t.regrow; t.st = "green"; paint(t); } }
    const g = tiles.filter(t => t.st === "green"); if (g.length) ignite(pick(g)); }
  function ensureFires() {
    let n = tiles.filter(t => t.st === "burn").length, guard = 10;
    while (n < 3 && guard-- > 0) { spread(); n = tiles.filter(t => t.st === "burn").length; }
  }
  function newCall() {
    const b = tiles.filter(t => t.st === "burn");
    if (!b.length) { call = -1; $("call").innerHTML = ""; return; }
    call = pick(b).f;
    $("call").innerHTML = `${label(call)}<small>${F[call][4]}</small>`;
    $("call").classList.remove("flash"); void $("call").offsetWidth; $("call").classList.add("flash");
  }

  function hud() {
    $("h-level").textContent = mode === "test" ? `TEST · ${Math.ceil(test.left)}s` : `LEVEL ${lv + 1} / ${LEVELS.length}`;
    $("h-stage").textContent = mode === "test" ? "परीक्षा" : STAGES[L.stage].name;
    $("h-saved").textContent = mode === "test" ? `${saved}` : `${saved} / ${L.goal}`;
    $("h-ash").textContent = mode === "test" ? `${ash}` : `${ash} / ${L.ash}`;
    $("h-ash").style.color = mode === "level" && ash >= L.ash - 1 ? "#ff8a6b" : "";
    const p = mode === "test" ? Math.min(1, saved / 25) : saved / L.goal;
    $("herd").style.setProperty("--p", `calc(${(p * 100).toFixed(1)}% * .72)`);
  }
  let toastT = 0;
  function toast(h, ms = 6000) { $("toast").innerHTML = h; clearTimeout(toastT); if (h) toastT = setTimeout(() => $("toast").innerHTML = "", ms); }
  function praise(t) { const el = $("praise"); el.textContent = t; el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); }
  function rainOn(t) {
    const c = $("cloud").cloneNode(); c.hidden = false; c.removeAttribute("id"); c.style.left = t.x + "%"; c.style.top = t.y + "%";
    $("forest").append(c); setTimeout(() => c.remove(), 1100);
  }

  // ---------- play ----------
  function tap(t) {
    if (t.st !== "burn" || state !== "play" || busy || paused || tutOn) return;
    if (t.f === call) {
      saved++; streak++; best = Math.max(best, streak); SMAudio.sfx("join");
      rainOn(t); t.st = "saved"; t.w.className = "word ok"; paint(t);
      setTimeout(() => { if (t.st === "saved") t.w.className = "word gone"; }, 900);
      toast(why(t.f), 5200);
      $("herd").classList.add("run"); setTimeout(() => $("herd").classList.remove("run"), 900);
      if (streak % 3 === 0) praise(PRAISE[(streak / 3 - 1) % PRAISE.length]);
      if (mode === "test") test.saved++;
      hud();
      if (mode === "level" && saved >= L.goal) return finish("won");
      ensureFires(); newCall();
      if (saved === 1) queueTut("ash");
    } else {
      streak = 0; wrong++; SMAudio.sfx("wrong"); slips.push([t.f, call]);
      t.w.className = "word bad"; setTimeout(() => { if (t.st === "burn") t.w.className = "word"; }, 500);
      toast(`${why(t.f)}<br>The call wants <b>${word(call)}</b>.`, 7000);
      t.age += L.life * .25; spread(t); queueTut("wrong");
    }
  }
  function burnDown(t) {
    t.st = "ash"; t.w.className = "word gone"; paint(t); ash++; SMAudio.sfx("hurt"); hud();
    if (mode === "level" && ash >= L.ash) return finish("lost");
    if (mode === "test") { t.regrow = 8; }
    if (t.f === call) { ensureFires(); newCall(); toast(`That tree burnt down. It was <b>${word(t.f)}</b>, ${label(t.f)}.`, 4500); }
    else ensureFires();
    if (!tiles.some(u => u.st === "burn")) newCall();
  }

  // ---------- tutorial ----------
  const TUT = {
    start: () => "The fire is spreading. The <b>call</b> above the forest names a dhātu and a kṛt suffix. <b>Tap the burning tree</b> whose word is that form, and rain puts it out.",
    ash: () => "Every save brings the animals closer to the <b>āśrama</b>. A tree that burns too long turns to <b>ash</b>; the glow round a word grows as its time runs out.",
    wrong: () => "That tree flared up and the fire jumped to a neighbour. Read the message: it says what that word really is, with its sūtra."
  };
  function queueTut(k) { if (mode !== "level" || store.seen(k) || tutQueue.includes(k)) return; tutQueue.push(k); if (!tutOn) nextTut(); }
  function nextTut() { const k = tutQueue.shift(); if (!k) { tutOn = false; $("tut").hidden = true; return; } tutOn = true; store.mark(k); $("tut-text").innerHTML = TUT[k](); $("tut").hidden = false; }
  $("tut-ok").onclick = () => nextTut();

  // ---------- flow ----------
  function begin() {
    saved = 0; ash = 0; wrong = 0; streak = 0; best = 0; slips = []; state = "play"; paused = false; busy = false; call = -1; spreadT = 0;
    tutQueue = []; tutOn = false; $("tut").hidden = true; $("end").hidden = true;
    show("play-screen"); layout();
    for (let i = 0; i < L.fires; i++) emberDrift();
    newCall(); hud(); toast("");
    SMAudio.unlock(); SMAudio.start(mode === "test" ? "hamsadhvani" : RAGAS[L.stage], mode === "test" ? 96 : 78 + L.stage * 4);
    if (mode === "level" && lv === 0) setTimeout(() => queueTut("start"), 500);
  }
  function startLevel(i) { mode = "level"; lv = i; L = LEVELS[i]; test = null; begin(); }
  function startTest() {
    mode = "test"; const b = LEVELS[LEVELS.length - 1];
    test = { left: 180, saved: 0, L: { stage: 4, g: 4, goal: 999, ash: 999, spread: 5.5, life: 11, fires: 3, pool: b.pool } };
    L = test.L; begin();
  }
  function finish(kind) {
    state = kind === "won" ? "won" : "over"; SMAudio.stop(); paused = true;
    if (kind === "won") for (const t of tiles) if (t.st === "burn") { rainOn(t); t.st = "saved"; paint(t); }
    const list = $("end-list"); list.replaceChildren(); const seen = new Set();
    for (const [w, c] of slips) { if (seen.has(w)) continue; seen.add(w); const li = document.createElement("li"); li.innerHTML = `<b>${word(w)}</b> is ${label(w)}; ${label(c)} is <b>${word(c)}</b>`; list.append(li); }
    let tag, title, copy, stars = "", next;
    if (mode === "test") { tag = "TEST COMPLETE"; title = `${test.saved} tree${test.saved === 1 ? "" : "s"} saved`; copy = slips.length ? "Forms to remember:" : "Not a single wrong tree!"; next = "Test again"; SMAudio.sfx("win"); }
    else if (kind === "won") {
      const s = wrong === 0 && ash === 0 ? 3 : wrong <= 2 && ash <= 1 ? 2 : 1;
      store.set("stars-" + lv, Math.max(s, store.get("stars-" + lv, 0)));
      if (lv >= unlocked && lv < LEVELS.length - 1) { unlocked = lv + 1; store.set("unlocked", unlocked); }
      tag = `LEVEL ${lv + 1} · COMPLETE`; title = "The rain puts out the fire. The animals are safe at the āśrama."; stars = "★".repeat(s) + "☆".repeat(3 - s);
      copy = `Longest run of right trees: ${best}. Trees lost: ${ash}.` + (slips.length ? " Forms to remember:" : "");
      next = lv < LEVELS.length - 1 ? `Level ${lv + 2}` : "Back to levels"; SMAudio.sfx("win"); praise("वृष्टिः!");
      $("herd").style.setProperty("--p", "72%");
    } else { tag = `LEVEL ${lv + 1}`; title = "Too much of the forest has burnt."; copy = "The animals are waiting safely at the āśrama. Read the call carefully: the suffix decides the ending. These were the slips:"; next = "Try again"; SMAudio.sfx("hurt"); }
    $("end-tag").textContent = tag; $("end-title").textContent = title; $("end-stars").textContent = stars; $("end-copy").textContent = copy;
    $("end-next").textContent = next; $("end-retry").hidden = kind !== "won" || mode === "test";
    setTimeout(() => { $("end").hidden = false; }, kind === "won" ? 1300 : 400);
    $("end-next").onclick = () => { if (mode === "test") return startTest(); if (kind === "won") { if (lv < LEVELS.length - 1) startLevel(lv + 1); else { $("end").hidden = true; toMap(); } } else startLevel(lv); };
    $("end-retry").onclick = () => startLevel(lv);
    $("end-map").onclick = () => { $("end").hidden = true; toMap(); };
  }
  function toMap() { renderMap(); show("intro"); }
  function pauseGame() {
    if (paused || $("play-screen").hidden || state !== "play") return; paused = true; SMAudio.stop();
    $("end-tag").textContent = "PAUSED"; $("end-title").textContent = "The wind has dropped."; $("end-stars").textContent = ""; $("end-copy").textContent = "The fire does not spread while you are away."; $("end-list").replaceChildren();
    $("end-next").textContent = "Resume"; $("end-retry").hidden = false; $("end").hidden = false;
    $("end-next").onclick = () => { $("end").hidden = true; paused = false; SMAudio.start(RAGAS[L.stage], 82); };
    $("end-retry").onclick = () => mode === "test" ? startTest() : startLevel(lv); $("end-map").onclick = () => { $("end").hidden = true; toMap(); };
  }
  function frame(now) {
    const dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now;
    if (L && !$("play-screen").hidden && !paused && !tutOn && state === "play") {
      spreadT += dt;
      if (spreadT >= L.spread) { spreadT = 0; spread(); if (call < 0) newCall(); }
      let hot = 0;
      for (const t of tiles) {
        if (t.st === "burn") {
          t.age += dt; const h = t.age / L.life; hot = Math.max(hot, h);
          t.w.style.setProperty("--heat", Math.min(1, h).toFixed(2));
          if (t.age >= L.life && state === "play") burnDown(t);
        } else if (t.regrow !== undefined && (t.st === "ash" || t.st === "saved")) {
          t.regrow -= dt; if (t.regrow <= 0) { delete t.regrow; t.st = "green"; paint(t); }
        } else if (mode === "test" && t.st === "saved" && t.regrow === undefined) t.regrow = 8;
      }
      SMAudio.setTension(hot > .7 ? (hot - .7) / .3 : 0);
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
  document.addEventListener("visibilitychange", () => { if (document.hidden) pauseGame(); });
  soundLabel(); renderMap(); show("intro"); requestAnimationFrame(frame);
  window.__dv = () => ({ call, state, saved, ash, L, burning: tiles.filter(t => t.st === "burn").map(t => word(t.f)),
    hitRight: () => tap(tiles.find(t => t.st === "burn" && t.f === call)), hitWrong: () => { const t = tiles.find(t => t.st === "burn" && t.f !== call); if (t) tap(t); } });
})();
