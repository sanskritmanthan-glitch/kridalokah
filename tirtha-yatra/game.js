"use strict";
// Tīrtha Yātrā — a dice journey of revision questions. Data in levels.js; music in ../shared/music.js.
(() => {
  const $ = id => document.getElementById(id);
  const { tirthas: TIR, journeys: JOUR, questions: QS, topics: TOPIC } = TY_DATA;
  const LAPS = ["प्रथमयात्रा · Round 1", "द्वितीययात्रा · Round 2", "तृतीययात्रा · Round 3"];
  const ROLLS = [22, 19, 16];
  const KIND = { sandhi: "SANDHI", nouns: "NOUN FORM", verbs: "VERB FORM", prakriya: "DERIVATION" };
  const PRAISE = ["साधु!", "उत्तमम्!", "सम्यक्!", "पुण्यम्!"];
  const store = {
    get(k, d = 0) { try { const v = localStorage.getItem("ty-" + k); return v === null ? d : Number(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem("ty-" + k, String(v)); } catch {} },
    seen(k) { try { return localStorage.getItem("ty-tut-" + k) === "1"; } catch { return false; } },
    mark(k) { try { localStorage.setItem("ty-tut-" + k, "1"); } catch {} }
  };
  let reviewer = false;
  try { reviewer = /(?:^|;\s*)smrev=1/.test(document.cookie); } catch {}
  const NLV = JOUR.length * 3;
  let unlocked = reviewer ? NLV - 1 : store.get("unlocked", 0);

  // ---------- board geometry (measured from the painted board) ----------
  const CORNER = { 0: [9.3, 9.3], 11: [90.7, 9.3], 22: [90.7, 90.3], 33: [9.3, 90.3] };
  function pos(i) {
    i = ((i % 44) + 44) % 44;
    if (CORNER[i]) return CORNER[i];
    if (i < 11) return [22.16 + 6.18 * (i - 1), 8.3];
    if (i < 22) return [91.3, 21.0 + 6.1 * (i - 12)];
    if (i < 33) return [22.16 + 6.18 * (32 - i), 89.7];
    return [8.45, 21.0 + 6.1 * (43 - i)];
  }
  // square kinds: t = topic question, p = puṇya (extra roll), s = vehicle (3 squares on), m = mixed review
  const SIDE = [["t", "t", "p", "t", "s", "t", "m", "t", "t", "t"], ["t", "m", "t", "t", "p", "t", "t", "s", "t", "t"], ["t", "t", "s", "t", "t", "m", "t", "p", "t", "t"], ["t", "p", "t", "t", "m", "t", "s", "t", "t", "t"]];
  function kind(i) { if (CORNER[i] !== undefined) return "c"; const side = Math.floor(i / 11), k = i % 11 - 1; return SIDE[side][k]; }
  const CORNER_ORDER = [11, 22, 33, 0];   // the four tīrthas, in the order the journey reaches them

  // ---------- state ----------
  let mode = "level", lv = 0, J = null, lap = 0, at = 0, rolls = 0, punya = 0, got = [false, false, false, false], moving = false;
  let used = new Set(), slips = [], paused = false, tutQueue = [], tutOn = false, test = null, practice = null, last = 0, onAnswer = null;

  function show(id) {
    for (const s of ["intro", "help", "play-screen", "practice-screen"]) $(s).hidden = s !== id;
    $("home").hidden = id === "intro" || id === "help";
    if (id === "intro" || id === "help") SMAudio.stop();
  }
  function renderMap() {
    const map = $("map"); map.replaceChildren(); let done = 0;
    JOUR.forEach((j, ji) => {
      const h = document.createElement("h3"); h.innerHTML = `<span lang="sa">${ji + 1}. ${j.sa}</span><small>${j.en} · ${j.topics.map(t => TOPIC[t].split(" · ")[1]).join(", ")}</small>`;
      const row = document.createElement("div"); row.className = "row";
      for (let k = 0; k < 3; k++) {
        const i = ji * 3 + k, stars = store.get("stars-" + i, 0), b = document.createElement("button");
        if (stars) done++;
        b.className = "j " + (stars ? "done " : "") + (i === unlocked && !stars ? "next" : "");
        b.innerHTML = `<img src="art/token-${j.vehicle}.webp" alt=""><span>Round ${k + 1}<small>${"★".repeat(stars) || "&nbsp;"}</small></span>`;
        b.disabled = i > unlocked; b.onclick = () => startLevel(i); row.append(b);
      }
      map.append(h, row);
    });
    $("progress").textContent = `Rounds completed: ${done} / ${NLV}` + (reviewer ? " · reviewer: all journeys open" : "");
  }

  // ---------- questions ----------
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [a[i], a[k]] = [a[k], a[i]]; } return a; }
  function pickQ(topics, maxLv) {
    const t = topics[Math.floor(Math.random() * topics.length)];
    const all = QS[t].filter(q => q.lv <= maxLv);
    const pref = all.filter(q => q.lv === maxLv && !used.has(q.q));
    const pool = pref.length && Math.random() < .7 ? pref : all.filter(q => !used.has(q.q));
    const q = (pool.length ? pool : all)[Math.floor(Math.random() * (pool.length || all.length))];
    used.add(q.q); return { ...q, topic: t };
  }
  // Opens the card; calls done(correct) when the player continues.
  function ask(q, label, done, host) {
    window.__tyq = q;  // for the automated tests
    const frame = host ? buildInline(host) : null;
    const el = id => host ? frame.querySelector("." + id) : $(id);
    const wrap = host ? frame : $("qcard");
    el("q-kind").textContent = label || KIND[q.topic];
    el("q-text").textContent = q.q; el("q-sub").textContent = q.sub || "";
    el("q-why").textContent = ""; const next = el("q-next"); next.hidden = true;
    const box = el("q-opts"); box.replaceChildren();
    let answered = false, right = false;
    for (const o of shuffle([q.a, ...q.wrong])) {
      const b = document.createElement("button"); b.textContent = o;
      b.onclick = () => {
        if (answered) return; answered = true; right = o === q.a;
        b.classList.add(right ? "ok" : "no");
        if (!right) [...box.children].forEach(x => { if (x.textContent === q.a) x.classList.add("ok"); });
        el("q-why").textContent = (right ? "✓ " : "✗ ") + q.why;
        SMAudio.sfx(right ? "join" : "wrong");
        if (!right) slips.push({ q: q.q, a: q.a });
        next.hidden = false; next.focus();
      };
      box.append(b);
    }
    next.onclick = () => { if (!host) $("qcard").hidden = true; done(right); };
    if (!host) wrap.hidden = false;
  }
  function buildInline(host) {
    host.innerHTML = `<div class="qframe"><p class="qkind q-kind"></p><h3 class="q-text" lang="sa"></h3><p class="qsub q-sub" lang="sa"></p><div class="qopts q-opts" lang="sa"></div><p class="qwhy q-why" lang="sa"></p><button class="primary q-next" hidden>Next</button></div>`;
    return host.firstChild;
  }

  // ---------- board ----------
  function renderBoard() {
    const sq = $("squares"); sq.replaceChildren();
    for (let i = 0; i < 44; i++) {
      const k = kind(i); if (k === "t" || k === "c") continue;
      const d = document.createElement("div"), [x, y] = pos(i); d.className = "sq " + k; d.style.left = x + "%"; d.style.top = y + "%";
      d.innerHTML = k === "p" ? "✦" : k === "m" ? "?" : `<img src="art/token-${J.vehicle}.webp" alt="">`;
      d.title = k === "p" ? "Puṇya: a right answer gives an extra roll" : k === "m" ? "Mixed review question" : "Vehicle: a right answer carries you 3 squares on";
      sq.append(d);
    }
    const co = $("corners"); co.replaceChildren();
    CORNER_ORDER.forEach((ci, n) => {
      const t = TIR[J.tirthas[n]], d = document.createElement("div"), [x, y] = pos(ci);
      d.className = "corner" + (got[n] ? " got" : ""); d.style.left = x + "%"; d.style.top = y + "%";
      d.innerHTML = `<img src="art/place-${t.icon}.webp" alt=""><b>${n + 1}. ${t.sa}</b>`; co.append(d);
    });
    $("token").src = `art/token-${J.vehicle}.webp`; placeToken();
  }
  function placeToken() { const [x, y] = pos(at); $("token").style.left = x + "%"; $("token").style.top = y + "%"; }
  function panel() {
    $("j-tag").textContent = mode === "test" ? "TEST" : `${J.en.toUpperCase()} · ${LAPS[lap].split(" · ")[1].toUpperCase()}`;
    $("j-name").textContent = J.sa;
    $("tirthas").innerHTML = J.tirthas.map((ti, n) => `<div class="${got[n] ? "got" : ""}" title="${TIR[ti].en}"><img src="art/place-${TIR[ti].icon}.webp" alt="">${TIR[ti].sa}</div>`).join("");
    $("rolls").textContent = rolls; $("punya").textContent = punya;
  }
  let toastT = 0;
  function toast(h, ms = 4000) { $("toast").innerHTML = h; clearTimeout(toastT); if (h) toastT = setTimeout(() => $("toast").innerHTML = "", ms); }
  function cornerIndex(i) { return CORNER_ORDER.indexOf(i); }
  function atUncollectedCorner() { const n = cornerIndex(at); return n >= 0 && !got[n] && !(n === 3 && !got.slice(0, 3).every(Boolean)); }

  function roll() {
    if (moving || paused || tutOn || rolls <= 0) return;
    SMAudio.unlock();
    rolls--; panel();
    if (atUncollectedCorner()) return tirthaChallenge();   // try the tīrtha again
    const n = 1 + Math.floor(Math.random() * 6), dice = $("dice");
    dice.classList.remove("roll"); void dice.offsetWidth; dice.classList.add("roll");
    $("die-face").style.backgroundPosition = `${(n - 1) * 20}% 0`;
    SMAudio.sfx("charge");
    setTimeout(() => move(n, true), 520);
  }
  function move(n, askAfter) {
    moving = true; $("dice").disabled = true;
    let left = n;
    const step = () => {
      at = (at + 1) % 44; const t = $("token"); t.classList.remove("hop"); void t.offsetWidth; t.classList.add("hop"); placeToken(); SMAudio.sfx("jump");
      left--;
      const ci = cornerIndex(at);
      const mustStop = ci >= 0 && !got[ci] && (ci < 3 || got.slice(0, 3).every(Boolean));
      if (left > 0 && !mustStop) return setTimeout(step, 240);
      setTimeout(() => { moving = false; land(askAfter); }, 300);
    };
    setTimeout(step, 60);
  }
  function land(askAfter) {
    const k = kind(at);
    if (k === "c") { const ci = cornerIndex(at); if (ci >= 0 && !got[ci] && (ci < 3 || got.slice(0, 3).every(Boolean))) return tirthaChallenge(); return afterTurn(); }
    if (!askAfter) return afterTurn();
    if (k === "p") queueTut("punya"); if (k === "s") queueTut("vehicle");
    const q = k === "m" ? pickQ(["sandhi", "nouns", "verbs", "prakriya"], 0) : pickQ(J.topics, lap);
    const label = k === "p" ? "✦ PUṆYA · " + KIND[q.topic] : k === "s" ? "VEHICLE · " + KIND[q.topic] : k === "m" ? "REVIEW · " + KIND[q.topic] : KIND[q.topic];
    queueTut("question");
    ask(q, label, right => {
      if (right) {
        punya += 10; if (Math.random() < .4) toast(PRAISE[Math.floor(Math.random() * PRAISE.length)], 1500);
        if (k === "p") { rolls++; toast("✦ Puṇya! One extra roll."); SMAudio.sfx("stage"); }
        if (k === "s") { toast("Your vehicle carries you three squares on."); panel(); return move(3, false); }
      } else { rolls = Math.max(0, rolls - 1); toast("A wrong answer costs one roll."); SMAudio.sfx("hurt"); }
      panel(); afterTurn();
    });
  }
  function tirthaChallenge() {
    const n = cornerIndex(at), t = TIR[J.tirthas[n]];
    queueTut("corner");
    const q = pickQ([J.topics[0]], lap);
    ask(q, `TĪRTHA · ${t.sa}`, right => {
      if (right) {
        got[n] = true; punya += 30; SMAudio.sfx("win");
        toast(`<b lang="sa">${t.sa}</b> collected! ${t.line}`, 7000);
        renderBoard(); panel();
        if (got.every(Boolean)) return setTimeout(() => finish("won"), 900);
      } else toast(`Not yet. Roll again to answer another challenge at <b lang="sa">${t.sa}</b>.`, 5000);
      afterTurn();
    });
  }
  function afterTurn() {
    $("dice").disabled = false;
    $("dice").querySelector("span").textContent = atUncollectedCorner() ? "Answer again (1 roll)" : "Tap to roll";
    panel();
    if (rolls <= 0 && !got.every(Boolean)) setTimeout(() => finish("lost"), 600);
    SMAudio.setTension(rolls <= 3 ? 1 - rolls / 4 : 0); SMAudio.setHeart(rolls === 1);
  }

  // ---------- tutorials ----------
  const TUT = {
    roll: () => `Tap the die to roll. Your ${J.vehicle === "cart" ? "bullock cart" : J.vehicle} travels round the board. Reach the four tīrthas — ${J.tirthas.map(i => TIR[i].sa).join(", ")} — before your rolls run out.`,
    question: () => "Every square asks one question. A right answer earns puṇya; a wrong one costs a roll, and the card shows the right answer and why.",
    corner: () => "A tīrtha! Your vehicle always stops here. Answer its challenge to collect it. If you miss, roll again to try another.",
    punya: () => "✦ A puṇya square: answer right and you win an extra roll.",
    vehicle: () => "A vehicle square: answer right and you are carried three squares on."
  };
  function queueTut(k) { if (mode !== "level" || store.seen(k) || tutQueue.includes(k)) return; tutQueue.push(k); if (!tutOn) nextTut(); }
  function nextTut() { const k = tutQueue.shift(); if (!k) { tutOn = false; $("tut").hidden = true; return; } tutOn = true; store.mark(k); $("tut-text").innerHTML = TUT[k](); $("tut").hidden = false; }
  $("tut-ok").onclick = () => nextTut();

  // ---------- flow ----------
  function startLevel(i) {
    mode = "level"; lv = i; J = JOUR[Math.floor(i / 3)]; lap = i % 3;
    at = 0; rolls = ROLLS[lap]; punya = 0; got = [false, false, false, false]; used = new Set(); slips = []; paused = false; moving = false;
    tutQueue = []; tutOn = false; $("tut").hidden = true; $("end").hidden = true; $("qcard").hidden = true;
    show("play-screen"); renderBoard(); panel(); toast(""); afterTurn();
    $("die-face").style.backgroundPosition = "0 0";
    SMAudio.unlock(); SMAudio.start(["bhupali", "durga", "yaman", "hamsadhvani", "bhupali"][Math.floor(i / 3)], 86 + lap * 4);
    queueTut("roll");
  }
  function finish(kind) {
    SMAudio.stop(); paused = true; $("qcard").hidden = true;
    const list = $("end-list"); list.replaceChildren(); $("end-cards").replaceChildren();
    for (const s of slips.slice(-8)) { const li = document.createElement("li"); li.innerHTML = `${s.q.replace(" = ?", "")} → <b>${s.a}</b>`; list.append(li); }
    let tag, title, copy, stars = "", next;
    if (mode === "test") {
      tag = "TEST COMPLETE"; title = `${test.right} of ${test.asked} right`; copy = slips.length ? "To remember:" : "Not a single slip!"; next = "Test again";
    } else if (kind === "won") {
      const s = rolls >= 4 ? 3 : rolls >= 1 ? 2 : 1;
      store.set("stars-" + lv, Math.max(s, store.get("stars-" + lv, 0)));
      if (lv >= unlocked && lv < NLV - 1) { unlocked = lv + 1; store.set("unlocked", unlocked); }
      tag = `${J.en.toUpperCase()} · ROUND ${lap + 1} COMPLETE`; title = "यात्रा सफला!"; stars = "★".repeat(s) + "☆".repeat(3 - s);
      copy = `All four tīrthas collected with ${rolls} roll${rolls === 1 ? "" : "s"} to spare and ${punya} puṇya.` + (slips.length ? " Answers to remember:" : "");
      $("end-cards").innerHTML = J.tirthas.map(ti => `<div><img src="art/place-${TIR[ti].icon}.webp" alt=""><b>${TIR[ti].sa}</b><br>${TIR[ti].line}</div>`).join("");
      next = lv < NLV - 1 ? (lap < 2 ? `Round ${lap + 2}` : `Next journey`) : "Back to journeys"; SMAudio.sfx("win");
    } else {
      tag = `${J.en.toUpperCase()} · ROUND ${lap + 1}`; title = "The rolls ran out."; copy = `You collected ${got.filter(Boolean).length} of 4 tīrthas. Answer carefully: every slip costs a roll.`; next = "Try again"; SMAudio.sfx("hurt");
    }
    $("end-tag").textContent = tag; $("end-title").textContent = title; $("end-title").lang = kind === "won" && mode !== "test" ? "sa" : "en";
    $("end-stars").textContent = stars; $("end-copy").textContent = copy;
    $("end-next").textContent = next; $("end-retry").hidden = kind !== "won" || mode === "test"; $("end").hidden = false;
    $("end-next").onclick = () => { if (mode === "test") return startTest(); if (kind === "won") { if (lv < NLV - 1) startLevel(lv + 1); else { $("end").hidden = true; toMap(); } } else startLevel(lv); };
    $("end-retry").onclick = () => startLevel(lv);
    $("end-map").onclick = () => { $("end").hidden = true; toMap(); };
  }
  function toMap() { renderMap(); show("intro"); }
  // practice and test share the inline card
  function startPractice(topic) {
    mode = "practice"; practice = { topic, right: 0, asked: 0, streak: 0 }; used = new Set(); slips = [];
    show("practice-screen"); $("p-tag").textContent = "PRACTICE · " + TOPIC[topic].split(" · ")[1].toUpperCase(); $("p-title").textContent = TOPIC[topic].split(" · ")[0]; $("p-title").lang = "sa";
    SMAudio.unlock(); SMAudio.start("bhupali", 84); nextPractice();
  }
  function nextPractice() {
    $("p-stats").textContent = `${practice.right} / ${practice.asked} right · streak ${practice.streak}`;
    const lvl = Math.min(2, Math.floor(practice.right / 8));
    ask(pickQ([practice.topic], lvl), null, right => { practice.asked++; if (right) { practice.right++; practice.streak++; } else practice.streak = 0; nextPractice(); }, $("p-slot"));
  }
  function startTest() {
    mode = "test"; test = { left: 180, right: 0, asked: 0 }; used = new Set(); slips = []; paused = false;
    show("practice-screen"); $("p-tag").textContent = "TEST · ALL TOPICS"; $("p-title").textContent = "Three minutes"; $("p-title").lang = "en";
    SMAudio.unlock(); SMAudio.start("hamsadhvani", 96); nextTest();
  }
  function nextTest() {
    if (test.left <= 0) return;
    ask(pickQ(["sandhi", "nouns", "verbs", "prakriya"], 2), null, right => { test.asked++; if (right) test.right++; nextTest(); }, $("p-slot"));
  }
  function pauseGame() {
    if (paused || $("play-screen").hidden || mode !== "level") return; paused = true; SMAudio.stop();
    $("end-tag").textContent = "PAUSED"; $("end-title").textContent = "Rest at the dharmaśālā."; $("end-title").lang = "en"; $("end-stars").textContent = ""; $("end-copy").textContent = "Your journey waits."; $("end-list").replaceChildren(); $("end-cards").replaceChildren();
    $("end-next").textContent = "Resume"; $("end-retry").hidden = false; $("end").hidden = false;
    $("end-next").onclick = () => { $("end").hidden = true; paused = false; SMAudio.start("bhupali", 86); };
    $("end-retry").onclick = () => startLevel(lv); $("end-map").onclick = () => { $("end").hidden = true; toMap(); };
  }
  function frame(now) {
    const dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now;
    if (mode === "test" && test && !$("practice-screen").hidden && test.left > 0) {
      test.left -= dt; $("p-stats").textContent = `${Math.ceil(test.left)}s left · ${test.right} / ${test.asked} right`;
      SMAudio.setTension(test.left < 30 ? 1 - test.left / 30 : 0);
      if (test.left <= 0) { test.left = 0; finish("time"); }
    }
    requestAnimationFrame(frame);
  }
  function soundLabel() { const on = SMAudio.isOn(); $("sound").textContent = on ? "Sound on" : "Sound off"; $("sound").setAttribute("aria-pressed", String(on)); }
  $("sound").onclick = () => { SMAudio.unlock(); SMAudio.toggle(); soundLabel(); };
  $("play").onclick = () => startLevel(Math.min(unlocked, NLV - 1));
  $("test").onclick = startTest;
  $("how").onclick = () => show("help");
  $("help-close").onclick = () => show("intro");
  $("home").onclick = () => { $("end").hidden = true; $("qcard").hidden = true; mode = "level"; toMap(); };
  document.querySelectorAll("[data-topic]").forEach(b => b.onclick = () => startPractice(b.dataset.topic));
  $("dice").onclick = roll;
  $("pause").onclick = pauseGame;
  document.addEventListener("visibilitychange", () => { if (document.hidden) pauseGame(); });
  soundLabel(); renderMap(); show("intro"); requestAnimationFrame(frame);
  window.__ty = () => ({ at, rolls, got, mode, moving, lv, punya });
})();
