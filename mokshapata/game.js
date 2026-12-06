"use strict";
// Mokṣapaṭa — snakes and ladders where every ladder and every snake asks a samāsa.
(() => {
  const $ = id => document.getElementById(id);
  const LEVELS = MK_DATA.levels, STAGES = MK_DATA.stages, I = MK_DATA.items; // [compound, of whom, vigraha, wrong vigrahas, kind, exact kind, note]
  const KINDS4 = ["अव्ययीभावः", "तत्पुरुषः", "द्वन्द्वः", "बहुव्रीहिः"], KINDS6 = ["अव्ययीभावः", "तत्पुरुषः", "कर्मधारयः", "द्विगुः", "द्वन्द्वः", "बहुव्रीहिः"];
  const FINE = [...new Set(I.map(x => x[5]))];
  const PRAISE = ["साधु!", "उत्तमम्!", "सम्यक्!", "शोभनम्!", "मोक्षमार्गः!"];
  const RAGAS = ["bhupali", "yaman", "durga", "malkauns", "hamsadhvani"];
  // the 10 × 10 grid inside the painted border (percent of the board)
  const GX0 = 8.6, GX1 = 91.5, GY0 = 9.4, GY1 = 91.9;
  const LAD = { "ladder-long": [.319, 19, .688], "ladder-medium": [.371, 16, .665], "ladder-short": [.41, 13, .741] }; // foot x, tilt°, w/h
  const SNK = { "snake-blue": 446 / 320, "snake-green": 468 / 320 };
  const store = {
    get(k, d = 0) { try { const v = localStorage.getItem("mk-" + k); return v === null ? d : Number(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem("mk-" + k, String(v)); } catch {} },
    seen(k) { try { return localStorage.getItem("mk-tut-" + k) === "1"; } catch { return false; } },
    mark(k) { try { localStorage.setItem("mk-tut-" + k, "1"); } catch {} }
  };
  let reviewer = false;
  try { reviewer = /(?:^|;\s*)smrev=1/.test(document.cookie); } catch {}
  let unlocked = reviewer ? LEVELS.length - 1 : store.get("unlocked", 0);
  let L = null, lv = 0, mode = "level", pos = 1, rolls = 0, right = 0, wrong = 0, slips = [], state = "play", busy = false, asking = null;
  let paused = false, tutQueue = [], tutOn = false, last = 0, test = null, bag = [], ladders = {}, snakes = {};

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
        b.disabled = i > unlocked; b.title = `Level ${i + 1} · ${l.ladders.length} ladders, ${l.snakes.length} snakes, ${l.rolls} rolls`;
        b.onclick = () => startLevel(i); r.append(b);
      });
      map.append(h, r);
    });
    $("progress").textContent = `Levels finished: ${fin} / ${LEVELS.length}` + (reviewer ? " · reviewer: all levels open" : "");
  }

  // ---------- board ----------
  function cell(n) {
    const r = Math.floor((n - 1) / 10), c0 = (n - 1) % 10, c = r % 2 ? 9 - c0 : c0;
    const cw = (GX1 - GX0) / 10, ch = (GY1 - GY0) / 10;
    return { x: GX0 + (c + .5) * cw, y: GY1 - (r + .5) * ch };
  }
  const deg = r => r * 180 / Math.PI;
  const svgNS = "http://www.w3.org/2000/svg";
  const sv = (tag, at) => { const e = document.createElementNS(svgNS, tag); for (const k in at) e.setAttribute(k, at[k]); return e; };
  function drawLadder(svg, a, b) {
    const A = cell(a), B = cell(b), dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d, px = -uy * 1.9, py = ux * 1.9;
    const g = sv("g", { class: "lad" });
    for (const s of [1, -1]) {
      g.append(sv("line", { x1: A.x + s * px - ux * 1.5, y1: A.y + s * py - uy * 1.5, x2: B.x + s * px + ux * 1.5, y2: B.y + s * py + uy * 1.5, stroke: "#5a2c0c", "stroke-width": 1.5, "stroke-linecap": "round" }));
      g.append(sv("line", { x1: A.x + s * px - ux * 1.5, y1: A.y + s * py - uy * 1.5, x2: B.x + s * px + ux * 1.5, y2: B.y + s * py + uy * 1.5, stroke: "#c9873a", "stroke-width": .8, "stroke-linecap": "round" }));
    }
    for (let t = 2; t < d; t += 3.2) {
      const x = A.x + ux * t, y = A.y + uy * t;
      g.append(sv("line", { x1: x + px, y1: y + py, x2: x - px, y2: y - py, stroke: "#e3b04b", "stroke-width": .75, "stroke-linecap": "round" }));
    }
    for (const s of [1, -1]) g.append(sv("circle", { cx: B.x + s * px + ux * 1.5, cy: B.y + s * py + uy * 1.5, r: .95, fill: "#f2c94c", stroke: "#8a5a1e", "stroke-width": .25 }));
    svg.append(g);
  }
  function drawSnake(svg, box, h, t, k) {
    const H = cell(h), T = cell(t), dx = T.x - H.x, dy = T.y - H.y, d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d, nx = -uy, ny = ux;
    const waves = Math.max(1.5, d / 16), amp = 2, pts = [];
    for (let i = 0; i <= 40; i++) { const q = i / 40, o = amp * Math.sin(q * waves * 2 * Math.PI) * (1 - .35 * q); pts.push([H.x + dx * q + nx * o, H.y + dy * q + ny * o]); }
    const col = k % 2 ? ["#14306e", "#2f5fc4", "#f2c94c"] : ["#1d4a1f", "#3f9a46", "#f2c94c"];
    const g = sv("g", { class: "snk" }), segs = 8;
    for (const [c, wmax, dash] of [[col[0], 2.4, null], [col[1], 1.8, null], [col[2], .5, "1 2"]]) {
      for (let s = 0; s < segs; s++) {
        const part = pts.slice(Math.floor(s * 40 / segs), Math.floor((s + 1) * 40 / segs) + 1), w = wmax * (1 - .75 * s / segs);
        const at = { d: "M" + part.map(p => p[0].toFixed(2) + " " + p[1].toFixed(2)).join(" L"), fill: "none", stroke: c, "stroke-width": w, "stroke-linecap": "round", "stroke-linejoin": "round" };
        if (dash) at["stroke-dasharray"] = dash;
        g.append(sv("path", at));
      }
    }
    svg.append(g);
    const head = document.createElement("img"); head.className = "shead"; head.src = `art/head-${k % 2 ? "blue" : "green"}.webp`; head.alt = "";
    const ang = Math.atan2(dy, dx) * 180 / Math.PI; let rot = ang - 45, flip = "";
    if (rot > 90 || rot < -90) { rot = ang - 135; flip = " scaleX(-1)"; }
    head.style.cssText = `left:${H.x}%;top:${H.y}%;transform:translate(-50%,-50%) rotate(${rot}deg)${flip}`;
    box.append(head);
  }
  function buildBoard() {
    const box = $("pieces"); box.replaceChildren(); ladders = {}; snakes = {};
    const svg = sv("svg", { viewBox: "0 0 100 100", class: "lines" }); box.append(svg);
    for (let n = 1; n <= 100; n++) { const p = cell(n), s = document.createElement("span"); s.className = "num"; s.textContent = n; s.style.left = p.x + "%"; s.style.left = (p.x - 2.6) + "%"; s.style.top = (p.y - 2.6) + "%"; box.append(s); }
    L.ladders.forEach(([a, b]) => { ladders[a] = b; const m = document.createElement("div"); m.className = "mark l"; const p = cell(a); m.style.left = p.x + "%"; m.style.top = p.y + "%"; box.append(m); drawLadder(svg, a, b); });
    L.snakes.forEach(([h, t], k) => { snakes[h] = t; const m = document.createElement("div"); m.className = "mark s"; const p = cell(h); m.style.left = p.x + "%"; m.style.top = p.y + "%"; box.append(m); drawSnake(svg, box, h, t, k); });
  }
  function place(n, slide) { const p = cell(n), s = $("sage"); s.classList.toggle("slide", !!slide); s.style.left = p.x + "%"; s.style.top = p.y + "%"; }
  function face(v) { const on = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }[v] || []; $("die").innerHTML = [...Array(9)].map((_, i) => `<i style="visibility:${on.includes(i) ? "visible" : "hidden"}"></i>`).join(""); $("die").setAttribute("aria-label", v ? `rolled ${v}` : ""); }

  // ---------- questions ----------
  const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function nextItem() { if (!bag.length) bag = shuf(L.pool.slice()); return bag.pop(); }
  function makeQ() {
    const k = nextItem(), it = I[k];
    let m = L.mode; if (m === "mix") m = ["group6", "fine", "vigraha"][Math.floor(Math.random() * 3)];
    const word = it[1] ? `${it[0]} <small>(${it[1]})</small>` : it[0];
    if (m === "vigraha") return { k, q: `${word}<small>Which is its vigraha?</small>`, ans: it[2], opts: shuf([it[2], ...shuf(it[3].slice()).slice(0, 3)]) };
    if (m === "fine") {
      const fam = FINE.filter(f => f !== it[5] && I.some(x => x[5] === f && x[4] === it[4]));
      const others = shuf(FINE.filter(f => f !== it[5] && !fam.includes(f)));
      return { k, q: `${word}<small>Which samāsa, exactly?</small>`, ans: it[5], opts: shuf([it[5], ...shuf(fam).concat(others).slice(0, 3)]) };
    }
    const kinds = m === "group4" ? KINDS4 : KINDS6;
    return { k, q: `${word}<small>Which samāsa is it?</small>`, ans: it[4], opts: shuf([it[4], ...shuf(kinds.filter(x => x !== it[4])).slice(0, 3)]) };
  }
  function ask(kind) {
    const q = makeQ(); asking = { kind, ...q };
    $("ask").hidden = false; $("ask").className = "ask q-" + kind;
    $("ask-tag").textContent = kind === "ladder" ? `LADDER TO ${ladders[pos]} · answer to climb` : `SNAKE DOWN TO ${snakes[pos]} · answer to slip past`;
    $("ask-q").innerHTML = q.q;
    const box = $("ask-opts"); box.replaceChildren();
    q.opts.forEach((o, n) => { const b = document.createElement("button"); b.textContent = `${n + 1}. ${o}`; b.onclick = () => answer(o, b); box.append(b); });
    $("roll").disabled = true;
    if (innerWidth < 900) $("ask").scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  function answer(o, b) {
    if (!asking || paused || tutOn) return;
    const q = asking, it = I[q.k], ok = o === q.ans; asking = null;
    for (const x of $("ask-opts").children) { x.disabled = true; if (x.textContent.endsWith(q.ans)) x.classList.add("ok"); }
    const info = `<b>${it[0]}</b> = ${it[2]} · <b>${it[5]}</b><br><small>${it[6]}</small>`;
    if (ok) { right++; SMAudio.sfx("join"); if (right % 3 === 0) praise(PRAISE[(right / 3 - 1) % PRAISE.length]); }
    else { wrong++; b.classList.add("bad"); SMAudio.sfx("wrong"); slips.push([q.k, o]); queueTut("wrong"); }
    if (mode === "test") { test.asked++; if (ok) test.right++; }
    setTimeout(() => {
      $("ask").hidden = true;
      if (q.kind === "ladder") {
        if (ok) { toast(`Climb! ${info}`, 6000); pos = ladders[pos]; place(pos, true); }
        else toast(`The ladder stays out of reach. ${info}`, 7000);
      } else {
        if (ok) toast(`You slip past the snake. ${info}`, 6000);
        else { toast(`Down the snake! ${info}`, 7000); pos = snakes[pos]; place(pos, true); SMAudio.sfx("hurt"); }
      }
      setTimeout(() => { busy = false; hud(); checkEnd(); }, ok && q.kind === "ladder" || !ok && q.kind === "snake" ? 1150 : 200);
    }, ok ? 700 : 1300);
  }

  // ---------- turns ----------
  function roll() {
    if (busy || state !== "play" || paused || tutOn || asking) return;
    busy = true; rolls--; const v = 1 + Math.floor(Math.random() * 6);
    $("die").classList.remove("spin"); void $("die").offsetWidth; $("die").classList.add("spin"); SMAudio.sfx("tick");
    setTimeout(() => { face(v); walk(v); }, 380);
    hud();
  }
  function walk(steps) {
    const target = Math.min(100, pos + steps);
    const stepOne = () => {
      if (paused) return setTimeout(stepOne, 200);
      if (pos >= target) return land();
      pos++; place(pos); setTimeout(stepOne, 260);
    };
    stepOne();
  }
  function land() {
    hud();
    if (ladders[pos]) { queueTut("ladder"); return ask("ladder"); }
    if (snakes[pos]) { queueTut("snake"); return ask("snake"); }
    busy = false; checkEnd();
  }
  function checkEnd() {
    if (pos >= 100) return finish("won");
    if (mode === "level" && rolls <= 0) return finish("out");
    $("roll").disabled = false;
  }
  function hud() {
    $("h-level").textContent = mode === "test" ? `TEST · ${Math.ceil(test.left)}s` : `LEVEL ${lv + 1} / ${LEVELS.length}`;
    $("h-stage").textContent = mode === "test" ? "परीक्षा" : STAGES[L.stage].name;
    $("h-sq").textContent = `${pos} / 100`;
    $("h-rolls").textContent = mode === "test" ? "∞" : `${rolls}`;
    $("h-rolls").style.color = mode === "level" && rolls <= 3 ? "#ff8a6b" : "";
  }
  let toastT = 0;
  function toast(h, ms = 6000) { $("toast").innerHTML = h; clearTimeout(toastT); if (h) toastT = setTimeout(() => $("toast").innerHTML = "", ms); }
  function praise(t) { const el = $("praise"); el.textContent = t; el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); }

  const TUT = {
    start: () => "<b>Roll</b> the die and the sage walks toward square 100, mokṣa. Green squares are the feet of <b>ladders</b>; red squares are <b>snakes' heads</b>.",
    ladder: () => "A ladder! Name the samāsa rightly and the sage climbs it. A wrong answer leaves him at the foot.",
    snake: () => "A snake's head! A right answer lets the sage slip past; a wrong one sends him down to the tail.",
    wrong: () => "Read the message: it opens the compound (vigraha) and names its kind, with the rule."
  };
  function queueTut(k) { if (mode !== "level" || store.seen(k) || tutQueue.includes(k)) return; tutQueue.push(k); if (!tutOn) nextTut(); }
  function nextTut() { const k = tutQueue.shift(); if (!k) { tutOn = false; $("tut").hidden = true; return; } tutOn = true; store.mark(k); $("tut-text").innerHTML = TUT[k](); $("tut").hidden = false; }
  $("tut-ok").onclick = () => nextTut();

  function begin() {
    pos = 1; rolls = L.rolls; right = 0; wrong = 0; slips = []; state = "play"; paused = false; busy = false; asking = null; bag = [];
    tutQueue = []; tutOn = false; $("tut").hidden = true; $("end").hidden = true; $("ask").hidden = true; $("roll").disabled = false;
    show("play-screen"); buildBoard(); place(1); face(0); hud(); toast("");
    SMAudio.unlock(); SMAudio.start(mode === "test" ? "hamsadhvani" : RAGAS[L.stage], mode === "test" ? 88 : 72 + L.stage * 4);
    if (mode === "level" && lv === 0) setTimeout(() => queueTut("start"), 400);
  }
  function startLevel(i) { mode = "level"; lv = i; L = LEVELS[i]; test = null; begin(); }
  function startTest() {
    mode = "test"; const b = LEVELS[LEVELS.length - 1];
    test = { left: 180, asked: 0, right: 0, laps: 0, L: { ...b, rolls: 9999 } };
    L = test.L; begin();
  }
  function finish(kind) {
    if (mode === "test" && kind === "won") { test.laps++; toast("Mokṣa reached! A new board for the rest of your time.", 3000); pos = 1; place(1); $("roll").disabled = false; return; }
    state = kind === "won" ? "won" : "over"; SMAudio.stop(); paused = true;
    const list = $("end-list"); list.replaceChildren(); const seen = new Set();
    for (const [k, o] of slips) { if (seen.has(k)) continue; seen.add(k); const it = I[k]; const li = document.createElement("li"); li.innerHTML = `<b>${it[0]}</b> = ${it[2]} · ${it[5]} <small>(not ${o})</small>`; list.append(li); }
    let tag, title, copy, stars = "", next;
    if (mode === "test") { tag = "TEST COMPLETE"; title = `${test.right} of ${test.asked} compounds named`; copy = (test.laps ? `Mokṣa reached ${test.laps} time${test.laps > 1 ? "s" : ""}. ` : "") + (slips.length ? "Compounds to remember:" : "Not a single slip!"); next = "Test again"; SMAudio.sfx("win"); }
    else if (kind === "won") {
      const s = wrong === 0 ? 3 : wrong <= 1 ? 2 : 1;
      store.set("stars-" + lv, Math.max(s, store.get("stars-" + lv, 0)));
      if (lv >= unlocked && lv < LEVELS.length - 1) { unlocked = lv + 1; store.set("unlocked", unlocked); }
      tag = `LEVEL ${lv + 1} · COMPLETE`; title = "Mokṣa! The sage reaches the hundredth square."; stars = "★".repeat(s) + "☆".repeat(3 - s);
      copy = `${right} of ${right + wrong} compounds named, with ${rolls} roll${rolls === 1 ? "" : "s"} to spare.` + (slips.length ? " Compounds to remember:" : "");
      next = lv < LEVELS.length - 1 ? `Level ${lv + 2}` : "Back to levels"; SMAudio.sfx("win"); praise("मोक्षः!");
    } else { tag = `LEVEL ${lv + 1}`; title = `The rolls ran out on square ${pos}.`; copy = "The dice are fickle, but ladders are not: every right answer is a climb. These were the slips:"; next = "Try again"; SMAudio.sfx("hurt"); }
    $("end-tag").textContent = tag; $("end-title").textContent = title; $("end-stars").textContent = stars; $("end-copy").textContent = copy;
    $("end-next").textContent = next; $("end-retry").hidden = kind !== "won" || mode === "test";
    setTimeout(() => { $("end").hidden = false; }, kind === "won" ? 1200 : 500);
    $("end-next").onclick = () => { if (mode === "test") return startTest(); if (kind === "won") { if (lv < LEVELS.length - 1) startLevel(lv + 1); else { $("end").hidden = true; toMap(); } } else startLevel(lv); };
    $("end-retry").onclick = () => startLevel(lv);
    $("end-map").onclick = () => { $("end").hidden = true; toMap(); };
  }
  function toMap() { renderMap(); show("intro"); }
  function pauseGame() {
    if (paused || $("play-screen").hidden || state !== "play") return; paused = true; SMAudio.stop();
    $("end-tag").textContent = "PAUSED"; $("end-title").textContent = "The cloth is folded for a while."; $("end-stars").textContent = ""; $("end-copy").textContent = "Your place is kept."; $("end-list").replaceChildren();
    $("end-next").textContent = "Resume"; $("end-retry").hidden = false; $("end").hidden = false;
    $("end-next").onclick = () => { $("end").hidden = true; paused = false; SMAudio.start(RAGAS[L.stage], 76); };
    $("end-retry").onclick = () => mode === "test" ? startTest() : startLevel(lv); $("end-map").onclick = () => { $("end").hidden = true; toMap(); };
  }
  function frame(now) {
    const dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now;
    if (L && mode === "test" && !$("play-screen").hidden && !paused && !tutOn && state === "play") {
      test.left -= dt; if (test.left <= 0) { test.left = 0; finish("time"); } else if (Math.floor(test.left) !== Math.floor(test.left + dt)) hud();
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
  $("roll").onclick = roll;
  document.addEventListener("keydown", e => {
    if ($("play-screen").hidden) return;
    if (asking) { const n = Number(e.key); if (n >= 1 && n <= asking.opts.length) { const b = $("ask-opts").children[n - 1]; answer(asking.opts[n - 1], b); } }
    else if (e.key === " " || e.key === "Enter" || e.key === "r") { e.preventDefault(); roll(); }
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden) pauseGame(); });
  soundLabel(); renderMap(); show("intro"); requestAnimationFrame(frame);
  window.__mk = () => ({ state, pos, rolls, right, wrong, asking: asking && { q: I[asking.k][0], ans: asking.ans }, busy,
    roll, hitRight: () => { if (asking) { const n = asking.opts.indexOf(asking.ans); answer(asking.ans, $("ask-opts").children[n]); } },
    hitWrong: () => { if (asking) { const n = asking.opts.findIndex(o => o !== asking.ans); answer(asking.opts[n], $("ask-opts").children[n]); } } });
})();
