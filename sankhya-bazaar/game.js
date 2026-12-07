"use strict";
// Saṅkhyā Bazaar — serve customers the right goods in the right number, and say the order back with the numeral agreeing.
(() => {
  const $ = id => document.getElementById(id);
  const LEVELS = SB_DATA.levels, STAGES = SB_DATA.stages, G = SB_DATA.goods, N = SB_DATA.nums; // good: [stem, gender, English, image, [nom sg, du, pl, acc sg, du, pl]]
  const EN = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
  const CUST = ["customer-boy", "customer-girl", "customer-elder", "customer-merchant"];
  const PRAISE = ["साधु!", "उत्तमम्!", "धन्यवादः!", "शोभनम्!", "पुनरागच्छ!"];
  const RAGAS = ["bhupali", "yaman", "durga", "malkauns", "hamsadhvani"];
  const store = {
    get(k, d = 0) { try { const v = localStorage.getItem("sb-" + k); return v === null ? d : Number(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem("sb-" + k, String(v)); } catch {} },
    seen(k) { try { return localStorage.getItem("sb-tut-" + k) === "1"; } catch { return false; } },
    mark(k) { try { localStorage.setItem("sb-tut-" + k, "1"); } catch {} }
  };
  let reviewer = false;
  try { reviewer = /(?:^|;\s*)smrev=1/.test(document.cookie); } catch {}
  let unlocked = reviewer ? LEVELS.length - 1 : store.get("unlocked", 0);
  let L = null, lv = 0, mode = "level", cur = null, tray = [], got = 0, lost = 0, wrong = 0, streak = 0, best = 0, slips = [], state = "play";
  let paused = false, tutQueue = [], tutOn = false, last = 0, test = null, gap = 0, lastCust = -1;

  function show(id) {
    for (const s of ["intro", "help", "play-screen"]) $(s).hidden = s !== id;
    $("home").hidden = id !== "play-screen";
    if (id !== "play-screen") { SMAudio.stop(); SMAudio.stopAmbient(); SMAudio.stopAnnounce(); }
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
        b.disabled = i > unlocked; b.title = `Level ${i + 1} · serve ${l.goal} customers`;
        b.onclick = () => startLevel(i); r.append(b);
      });
      map.append(h, r);
    });
    $("progress").textContent = `Levels finished: ${fin} / ${LEVELS.length}` + (reviewer ? " · reviewer: all levels open" : "");
  }

  // ---------- language ----------
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const vac = n => n === 1 ? 0 : n === 2 ? 1 : 2;
  const phrase = (g, n, cas, gen = G[g][1], nv = vac(n)) => `${N[`${n}${gen}${cas}`]} ${G[g][4][cas * 3 + nv]}`;
  function say(g, n) {
    const ok = phrase(g, n, 0), opts = new Set([ok]), gen = G[g][1];
    const cands = [];
    if (n <= 4) for (const og of "mfn") if (og !== gen) cands.push(`${N[`${n}${og}0`]} ${G[g][4][vac(n)]}`);
    for (const nv of [0, 1, 2]) if (nv !== vac(n)) cands.push(`${N[`${n}${gen}0`]} ${G[g][4][nv]}`);
    for (const d of [-1, 1, 2]) { const m = n + d; if (m >= 1 && m <= 10) cands.push(phrase(g, m, 0)); }
    cands.push(phrase(g, n, 1));
    for (const c of shuf(cands)) { if (opts.size >= 4) break; opts.add(c); }
    return { ok, opts: shuf([...opts]) };
  }

  // ---------- customers ----------
  function goodsHere() { return G.slice(0, L.goods); }
  function newCustomer() {
    let c; do { c = Math.floor(Math.random() * CUST.length); } while (c === lastCust); lastCust = c;
    const g = Math.floor(Math.random() * L.goods), n = 1 + Math.floor(Math.random() * L.max);
    const m = L.mode === "mix" ? (Math.random() < .5 ? "serve" : "say") : L.mode;
    cur = { g, n, m, t: 0, pat: L.pat, done: false };
    const im = $("cust"); im.src = `art/${CUST[c]}.webp`; im.classList.remove("leave", "come"); void im.offsetWidth; im.classList.add("come");
    tray = [];
    $("stall").classList.toggle("say", m === "say");
    if (m === "serve") {
      $("req").textContent = `मह्यं ${phrase(g, n, 1)} देहि।`;
      $("req-en").textContent = "";
      $("phrases").hidden = true;
    } else {
      $("req").textContent = "किं ददासि? सम्यक् वद।";
      $("req-en").textContent = "What are you giving me? Say it rightly.";
      tray = Array(n).fill(g);
      const s = say(g, n); cur.ok = s.ok;
      const box = $("phrases"); box.replaceChildren(); box.hidden = false;
      if (mode === "level") queueTut("say");
      s.opts.forEach((o, k) => { const b = document.createElement("button"); b.textContent = o; b.onclick = () => choose(o, b); box.append(b); });
    }
    drawTray(); hud();
  }
  function buildShelf() {
    const box = $("shelf"); box.replaceChildren();
    goodsHere().forEach((gd, k) => {
      const b = document.createElement("button"); b.className = "good"; b.setAttribute("aria-label", gd[0]);
      b.innerHTML = `<img src="art/${gd[3]}.webp" alt=""><span>${gd[4][0]}</span>`;
      b.onclick = () => add(k); box.append(b);
    });
  }
  function drawTray() {
    const box = $("tray"); box.replaceChildren();
    if (!tray.length) { const s = document.createElement("span"); s.className = "ph"; s.textContent = "the tray is empty"; box.append(s); return; }
    tray.forEach((g, i) => { const im = document.createElement("img"); im.src = `art/${G[g][3]}.webp`; im.alt = G[g][4][0]; im.onclick = () => { if (cur && cur.m === "serve" && !cur.done) { tray.splice(i, 1); drawTray(); } }; box.append(im); });
  }
  function add(k) { if (!cur || cur.done || cur.m !== "serve" || state !== "play" || paused || tutOn) return; if (tray.length >= 12) return; tray.push(k); drawTray(); SMAudio.sfx("tick"); }

  // ---------- serving ----------
  function give() {
    if (!cur || cur.done || cur.m !== "serve" || state !== "play" || paused || tutOn) return;
    const okGoods = tray.length && tray.every(g => g === cur.g), okN = tray.length === cur.n;
    if (okGoods && okN) return served(`<b>${phrase(cur.g, cur.n, 1)}</b> — ${cur.n} × ${G[cur.g][2]}. Numeral and noun agree: ${G[cur.g][1] === "m" ? "masculine" : G[cur.g][1] === "f" ? "feminine" : "neuter"}, ${["singular", "dual", "plural"][vac(cur.n)]}.`);
    const gave = tray.length ? [...new Set(tray)].map(g => `${tray.filter(x => x === g).length} × ${G[g][4][0]}`).join(", ") : "nothing";
    slips.push(`मह्यं ${phrase(cur.g, cur.n, 1)} देहि = ${cur.n} × ${G[cur.g][4][0]} (not ${gave})`);
    miss(`The customer asked for <b>${cur.n} × ${G[cur.g][4][0]}</b>: <b>${phrase(cur.g, cur.n, 1)}</b>. You gave ${gave}.`);
  }
  function choose(o, b) {
    if (!cur || cur.done || cur.m !== "say" || state !== "play" || paused || tutOn) return;
    if (o === cur.ok) { b.classList.add("ok"); return served(`<b>${o}</b>: ${G[cur.g][1] === "m" ? "masculine" : G[cur.g][1] === "f" ? "feminine" : "neuter"} noun, ${["singular", "dual", "plural"][vac(cur.n)]}, so the numeral ${N[`${cur.n}${G[cur.g][1]}0`]}.`); }
    b.classList.add("bad"); b.disabled = true;
    slips.push(`${cur.n} × ${G[cur.g][4][0]}: <b>${cur.ok}</b> (not ${o})`);
    miss(`Not <b>${o}</b>. ${cur.n} × ${G[cur.g][4][0]} is <b>${cur.ok}</b>.`, true);
  }
  function served(msg) {
    cur.done = true; got++; streak++; best = Math.max(best, streak); SMAudio.sfx("join");
    $("face").src = "art/patience-happy.webp"; toast(msg, 4500);
    if (streak % 3 === 0) praise(PRAISE[(streak / 3 - 1) % PRAISE.length]);
    if (mode === "test") test.got++;
    hud();
    if (mode === "level" && got >= L.goal) return finish("won");
    gap = 1.4; if (got === 1) queueTut("patience");
  }
  function miss(msg, stay) {
    wrong++; streak = 0; SMAudio.sfx("wrong"); toast(msg, 6500); queueTut("wrong");
    cur.t += cur.pat * .25;
    if (!stay) { tray = []; drawTray(); }
  }
  function leave() {
    cur.done = true; lost++; streak = 0; SMAudio.sfx("hurt");
    slips.push(`${cur.n} × ${G[cur.g][4][0]}: <b>${cur.m === "serve" ? phrase(cur.g, cur.n, 1) : cur.ok}</b> (customer left)`);
    $("cust").classList.add("leave"); toast(`The customer walked away. The order was <b>${cur.m === "serve" ? phrase(cur.g, cur.n, 1) : cur.ok}</b>.`, 5000);
    hud();
    if (mode === "level" && lost >= L.lives) return finish("closed");
    gap = 1.2;
  }
  function hud() {
    $("h-level").textContent = mode === "test" ? `TEST · ${Math.ceil(test.left)}s` : `LEVEL ${lv + 1} / ${LEVELS.length}`;
    $("h-stage").textContent = mode === "test" ? "परीक्षा" : STAGES[L.stage].name;
    $("h-got").textContent = mode === "test" ? `${got}` : `${got} / ${L.goal}`;
    $("h-lost").textContent = mode === "test" ? `${lost}` : `${lost} / ${L.lives}`;
    $("h-lost").style.color = mode === "level" && lost >= L.lives - 1 ? "#ff8a6b" : "";
  }
  function drawPatience() {
    if (!cur || cur.done) return;
    const f = Math.max(0, 1 - cur.t / cur.pat);
    $("pbar").style.width = (f * 100) + "%"; $("pbar").style.background = f > .6 ? "#7ed957" : f > .3 ? "#f2c94c" : "#e0452b";
    $("face").src = f > .66 ? "art/patience-calm.webp" : f > .33 ? "art/patience-waiting.webp" : "art/patience-impatient.webp";
  }
  let toastT = 0;
  function toast(h, ms = 6000) { $("toast").innerHTML = h; clearTimeout(toastT); if (h) toastT = setTimeout(() => $("toast").innerHTML = "", ms); }
  function praise(t) { const el = $("praise"); el.textContent = t; el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); }

  const TUT = {
    start: () => "A customer asks in Sanskrit. <b>Tap the goods</b> to put them in the tray, once for each piece, then press <b>Give</b>. Tap a piece in the tray to take it back.",
    say: () => "Now the tray is packed for you. The customer wants to hear the order: <b>tap the phrase</b> whose numeral agrees with the noun in gender, and whose noun is in the right number.",
    patience: () => "The <b>face</b> shows the customer's patience. If it runs out the customer walks away; three lost customers and the stall closes for the day.",
    wrong: () => "Not quite. Read the message: it gives the order again, numeral and noun together."
  };
  function queueTut(k) { if (mode !== "level" || store.seen(k) || tutQueue.includes(k)) return; tutQueue.push(k); if (!tutOn) nextTut(); }
  function nextTut() { const k = tutQueue.shift(); if (!k) { tutOn = false; $("tut").hidden = true; return; } tutOn = true; store.mark(k); $("tut-text").innerHTML = TUT[k](); $("tut").hidden = false; }
  $("tut-ok").onclick = () => nextTut();

  function begin() {
    got = 0; lost = 0; wrong = 0; streak = 0; best = 0; slips = []; state = "play"; paused = false; gap = 0;
    tutQueue = []; tutOn = false; $("tut").hidden = true; $("end").hidden = true;
    show("play-screen"); buildShelf(); newCustomer(); toast("");
    SMAudio.unlock(); SMAudio.ambient("market", .35); SMAudio.announce(["a-mkt1", "a-mkt2", "a-mkt3", "a-mkt4", "coin"], { min: 9, max: 18, first: 3 });
    SMAudio.unlock(); SMAudio.start(mode === "test" ? "hamsadhvani" : RAGAS[L.stage], mode === "test" ? 96 : 84 + L.stage * 4);
    if (mode === "level") setTimeout(() => queueTut(L.mode === "say" ? "say" : "start"), 400);
  }
  function startLevel(i) { mode = "level"; lv = i; L = LEVELS[i]; test = null; begin(); }
  function startTest() {
    mode = "test";
    test = { left: 180, got: 0, L: { stage: 4, mode: "mix", max: 10, goods: 12, pat: 14, goal: 999, lives: 999 } };
    L = test.L; begin();
  }
  function finish(kind) {
    state = kind === "won" ? "won" : "over"; SMAudio.stop(); SMAudio.stopAnnounce(); paused = true;
    const list = $("end-list"); list.replaceChildren();
    for (const s of [...new Set(slips)]) { const li = document.createElement("li"); li.innerHTML = s; list.append(li); }
    let tag, title, copy, stars = "", next;
    if (mode === "test") { tag = "TEST COMPLETE"; title = `${test.got} customer${test.got === 1 ? "" : "s"} served`; copy = slips.length ? "Orders to remember:" : "Not a single slip!"; next = "Test again"; SMAudio.sfx("win"); }
    else if (kind === "won") {
      const errs = wrong + lost, s = errs === 0 ? 3 : errs <= 2 ? 2 : 1;
      store.set("stars-" + lv, Math.max(s, store.get("stars-" + lv, 0)));
      if (lv >= unlocked && lv < LEVELS.length - 1) { unlocked = lv + 1; store.set("unlocked", unlocked); }
      tag = `LEVEL ${lv + 1} · COMPLETE`; title = "A good day at the market; the cash box jingles."; stars = "★".repeat(s) + "☆".repeat(3 - s);
      copy = `Longest run of happy customers: ${best}.` + (slips.length ? " Orders to remember:" : "");
      next = lv < LEVELS.length - 1 ? `Level ${lv + 2}` : "Back to levels"; SMAudio.sfx("win"); praise("धन्यवादः!");
    } else { tag = `LEVEL ${lv + 1}`; title = "Three customers walked away; the stall closes for the day."; copy = "Look at the noun's gender first: त्रयः for masculine, तिस्रः for feminine, त्रीणि for neuter. These were the orders:"; next = "Try again"; SMAudio.sfx("hurt"); }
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
    $("end-tag").textContent = "PAUSED"; $("end-title").textContent = "The stall is shut for a moment."; $("end-stars").textContent = ""; $("end-copy").textContent = "The customer waits while you are away."; $("end-list").replaceChildren();
    $("end-next").textContent = "Resume"; $("end-retry").hidden = false; $("end").hidden = false;
    $("end-next").onclick = () => { $("end").hidden = true; paused = false; SMAudio.start(RAGAS[L.stage], 86); SMAudio.announce(["a-mkt1", "a-mkt2", "a-mkt3", "a-mkt4", "coin"], { min: 9, max: 18, first: 3 }); };
    $("end-retry").onclick = () => mode === "test" ? startTest() : startLevel(lv); $("end-map").onclick = () => { $("end").hidden = true; toMap(); };
  }
  function frame(now) {
    const dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now;
    if (L && !$("play-screen").hidden && !paused && !tutOn && state === "play" && cur) {
      if (!cur.done) { cur.t += dt; drawPatience(); if (cur.t >= cur.pat) leave(); }
      else { gap -= dt; if (gap <= 0 && state === "play") newCustomer(); }
      SMAudio.setTension(cur && !cur.done && cur.t > cur.pat * .66 ? 1 : 0);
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
  $("give").onclick = give;
  $("clear").onclick = () => { if (cur && cur.m === "serve" && !cur.done) { tray = []; drawTray(); } };
  document.addEventListener("visibilitychange", () => { if (document.hidden) pauseGame(); });
  soundLabel(); renderMap(); show("intro"); requestAnimationFrame(frame);
  window.__sb = () => ({ state, got, lost, L, cur: cur && { g: cur.g, n: cur.n, m: cur.m, ok: cur.ok, done: cur.done },
    hitRight: () => { if (!cur || cur.done) return; if (cur.m === "serve") { tray = Array(cur.n).fill(cur.g); give(); } else { const b = [...$("phrases").children].find(x => x.textContent === cur.ok); choose(cur.ok, b); } },
    hitWrong: () => { if (!cur || cur.done) return; if (cur.m === "serve") { tray = Array(cur.n + 1).fill(cur.g); give(); } else { const b = [...$("phrases").children].find(x => x.textContent !== cur.ok && !x.disabled); if (b) choose(b.textContent, b); } } });
})();
