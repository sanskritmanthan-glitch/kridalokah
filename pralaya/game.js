"use strict";
// Pralaya — hop Manu's boat from raft to raft by choosing the right noun form before the flood reaches it.
(() => {
  const $ = id => document.getElementById(id);
  const LEVELS = PR_DATA.levels, STAGES = PR_DATA.stages, F = PR_DATA.forms;
  const VIB = ["प्रथमा", "द्वितीया", "तृतीया", "चतुर्थी", "पञ्चमी", "षष्ठी", "सप्तमी", "सम्बोधनम्"];
  const VAC = ["एकवचनम्", "द्विवचनम्", "बहुवचनम्"];
  const VACS = ["एक", "द्वि", "बहु"];
  const PRAISE = ["साधु!", "उत्तमम्!", "सम्यक्!", "शोभनम्!", "कुशलः!"];
  const RAGAS = ["bhupali", "yaman", "durga", "malkauns", "hamsadhvani"];
  // where things stand on the field (percent of width / height)
  const Y = { boat: 70, next: 47, ahead: 26 };
  const store = {
    get(k, d = 0) { try { const v = localStorage.getItem("pr-" + k); return v === null ? d : Number(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem("pr-" + k, String(v)); } catch {} },
    seen(k) { try { return localStorage.getItem("pr-tut-" + k) === "1"; } catch { return false; } },
    mark(k) { try { localStorage.setItem("pr-tut-" + k, "1"); } catch {} }
  };
  let reviewer = false;
  try { reviewer = /(?:^|;\s*)smrev=1/.test(document.cookie); } catch {}
  let unlocked = reviewer ? LEVELS.length - 1 : store.get("unlocked", 0);
  let L = null, lv = 0, mode = "level", row = 0, cur = null, ahead = null, boatX = 50, water = 0, streak = 0, best = 0, wrong = 0, slips = [], state = "play";
  let paused = false, tutQueue = [], tutOn = false, last = 0, test = null, busy = false, nid = 1;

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
        b.disabled = i > unlocked; b.title = `Level ${i + 1} · ${l.rows} rafts`;
        b.onclick = () => startLevel(i); r.append(b);
      });
      map.append(h, r);
    });
    $("progress").textContent = `Levels finished: ${fin} / ${LEVELS.length}` + (reviewer ? " · reviewer: all levels open" : "");
  }

  // ---------- calls ----------
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const cellsOf = (key, form) => { const t = F[key].t, out = []; t.forEach((r, vi) => r.forEach((c, va) => { if (c.includes(form)) out.push([vi, va]); })); return out; };
  const nameCells = cs => { const byVa = {}; cs.forEach(([vi, va]) => (byVa[va] = byVa[va] || []).push(VIB[vi])); return Object.entries(byVa).map(([va, vs]) => vs.join("/") + " " + VACS[va]).join(", "); };
  function makeRow() {
    const lvl = mode === "test" ? test.L : L;
    for (let tries = 0; tries < 50; tries++) {
      const key = pick(lvl.stems), f = F[key];
      const vibs = lvl.vib.filter(v => !(f.pr && v === 7));
      const vi = pick(vibs), va = pick(lvl.vac), alts = f.t[vi][va];
      if (!alts || !alts.length) continue;
      const ans = alts[0], used = new Set([ans]), opts = [{ w: ans, key, ok: true }];
      // decoys: other cells of the same stem first, then other stems in the level
      const pool = [];
      f.t.forEach((r, v2) => r.forEach((c, a2) => { if (c[0] && !alts.includes(c[0]) && !(f.pr && v2 === 7)) pool.push({ w: c[0], key }); }));
      if (lvl.stage >= 4 || lvl.stems.length > 1) for (const k2 of lvl.stems) if (k2 !== key) { const c = F[k2].t[vi][va]; if (c && c[0] && !alts.includes(c[0])) pool.push({ w: c[0], key: k2 }); }
      for (const o of shuf(pool)) { if (opts.length >= lvl.rafts) break; if (used.has(o.w)) continue; used.add(o.w); opts.push(o); }
      if (opts.length < lvl.rafts) continue;
      return { key, vi, va, ans, alts, opts: shuf(opts) };
    }
    return null;
  }
  const xs = n => n === 3 ? [20, 50, 80] : [14, 38, 62, 86];

  // ---------- drawing ----------
  function drawRow(r, y, cls) {
    return r.opts.map((o, i) => {
      if (!o.el) { o.el = document.createElement("div"); o.el.dataset.id = nid++; o.el.innerHTML = `<span>${o.w}</span>`; o.el.onclick = () => tap(r, o); $("rafts").append(o.el); }
      o.x = xs(r.opts.length)[i]; o.el.style.left = o.x + "%"; o.el.style.top = y + "%";
      o.el.className = "raft " + cls + (r.opts.length > 3 ? " four" : "") + (o.gold ? " gold" : "") + (o.sunk ? " sink" : "");
      return o.el;
    });
  }
  function renderAll() {
    if (cur) drawRow(cur, Y.next, "next");
    if (ahead) drawRow(ahead, Y.ahead, "ahead");
    const f = cur && F[cur.key];
    $("call").innerHTML = cur ? `${f.stem} · ${VIB[cur.vi]} · ${VAC[cur.va]}<small>${f.en} · ${f.g === "m" ? "पुंलिङ्गम्" : f.g === "f" ? "स्त्रीलिङ्गम्" : "नपुंसकलिङ्गम्"}</small>` : "";
    drawWater(); hud();
  }
  function drawWater() {
    const top = 100 - water * (100 - Y.boat + 4); // water reaches the boat line at 1
    $("water").style.height = (100 - top) + "%"; $("water").classList.toggle("high", water > .7);
  }
  function placeBoat(x, y) { $("boat").style.left = x + "%"; $("boat").style.top = y + "%"; }
  function hud() {
    $("h-level").textContent = mode === "test" ? `TEST · ${Math.ceil(test.left)}s` : `LEVEL ${lv + 1} / ${LEVELS.length}`;
    $("h-stage").textContent = mode === "test" ? "परीक्षा" : STAGES[L.stage].name;
    $("h-rows").textContent = mode === "test" ? `${test.rows}` : `${row} / ${L.rows}`;
    $("h-streak").textContent = streak ? "🔥" + streak : "–";
  }
  let toastT = 0;
  function toast(h, ms = 5200) { $("toast").innerHTML = h; clearTimeout(toastT); if (h) toastT = setTimeout(() => $("toast").innerHTML = "", ms); }
  function praise(t) { const el = $("praise"); el.textContent = t; el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); }

  // ---------- play ----------
  function tap(r, o) {
    if (r !== cur || state !== "play" || busy || paused || tutOn || o.sunk) return;
    const lvl = mode === "test" ? test.L : L;
    if (o.ok) {
      busy = true; o.gold = true; streak++; best = Math.max(best, streak); row++;
      water = Math.max(0, water - .2); SMAudio.sfx("join");
      toast(`<b>${o.w}</b> = ${F[r.key].stem} · ${VIB[r.vi]} ${VAC[r.va]}`, 3200);
      if (mode === "test") test.rows++;
      // the boat hops, then everything slides down one row
      boatX = o.x; placeBoat(o.x, Y.next); renderAll();
      setTimeout(() => {
        for (const p of r.opts) if (p !== o && p.el) p.el.remove();
        if (window.__oldRaft) window.__oldRaft.remove();
        window.__oldRaft = o.el; o.el.className = "raft gold under"; o.el.style.top = Y.boat + "%";
        placeBoat(o.x, Y.boat);
        if (streak > 0 && streak % 4 === 0) matsya();
        if (mode === "level" && row >= L.rows) { busy = false; finish("won"); return; }
        cur = ahead; ahead = (mode === "test" || row + 1 < L.rows) ? makeRow() : null;
        renderAll(); busy = false;
        if (row === 1) queueTut("water");
      }, 520);
    } else {
      o.sunk = true; streak = 0; wrong++; water = Math.min(1, water + .1); SMAudio.sfx("wrong");
      slips.push([o.w, o.key, r]);
      toast(`<b>${o.w}</b> is ${F[o.key].stem} · ${nameCells(cellsOf(o.key, o.w))}. The call wants <b>${r.ans}</b>.`, 6500);
      renderAll(); queueTut("wrong");
      if (water >= 1) swamped();
    }
  }
  function matsya() {
    const m = $("matsya"); m.hidden = false; m.classList.remove("leap"); void m.offsetWidth; m.classList.add("leap");
    water = Math.max(0, water - .3); drawWater(); praise("मत्स्यः!"); SMAudio.sfx("stage");
    setTimeout(() => { m.hidden = true; }, 1700);
  }
  function swamped() { if (mode === "test") { water = .4; toast("The boat was swamped; the fish lifts it again.", 3000); return; } finish("swamped"); }

  // ---------- tutorial ----------
  const TUT = {
    start: () => "The flood is rising. The <b>call</b> at the top asks for one form: stem, vibhakti and vacana. <b>Tap the raft</b> in the next row that carries it, and the boat hops on.",
    water: () => "Every right raft pushes the <b>water</b> back; the water rises all the time. Four right rafts in a row bring <b>Matsya</b>, the golden fish.",
    wrong: () => "That raft sank and the water surged. Read the message: it says what that form really is. <b>Table</b> shows the whole declension while the flood waits."
  };
  function queueTut(k) { if (mode !== "level" || store.seen(k) || tutQueue.includes(k)) return; tutQueue.push(k); if (!tutOn) nextTut(); }
  function nextTut() { const k = tutQueue.shift(); if (!k) { tutOn = false; $("tut").hidden = true; return; } tutOn = true; store.mark(k); $("tut-text").innerHTML = TUT[k](); $("tut").hidden = false; }
  $("tut-ok").onclick = () => nextTut();

  // ---------- flow ----------
  function begin() {
    $("rafts").replaceChildren(); window.__oldRaft = null;
    row = 0; water = 0; streak = 0; best = 0; wrong = 0; slips = []; state = "play"; paused = false; busy = false;
    tutQueue = []; tutOn = false; $("tut").hidden = true; $("end").hidden = true; $("tableview").hidden = true;
    show("play-screen");
    // the boat starts on a raft of its own
    const start = document.createElement("div"); start.className = "raft gold under"; start.style.left = "50%"; start.style.top = Y.boat + "%"; $("rafts").append(start); window.__oldRaft = start;
    boatX = 50; placeBoat(50, Y.boat);
    cur = makeRow(); ahead = makeRow(); renderAll(); toast("");
    SMAudio.unlock(); SMAudio.start(mode === "test" ? "hamsadhvani" : RAGAS[L.stage], mode === "test" ? 96 : 80 + L.stage * 4);
    if (mode === "level" && lv === 0) setTimeout(() => queueTut("start"), 500);
  }
  function startLevel(i) { mode = "level"; lv = i; L = LEVELS[i]; test = null; begin(); }
  function startTest() {
    mode = "test"; const base = LEVELS[LEVELS.length - 1];
    test = { left: 180, rows: 0, L: { stage: 4, stems: base.stems, rows: 999, rafts: 3, rate: .045, vib: [0, 1, 2, 3, 4, 5, 6], vac: [0, 1, 2] } };
    L = test.L; begin();
  }
  function finish(kind) {
    state = kind === "won" ? "won" : "over"; SMAudio.stop(); paused = true;
    const list = $("end-list"); list.replaceChildren(); const seen = new Set();
    for (const [w, key, r] of slips) { if (seen.has(w)) continue; seen.add(w); const li = document.createElement("li"); li.innerHTML = `<b>${w}</b> is ${F[key].stem} · ${nameCells(cellsOf(key, w))}; ${F[r.key].stem} ${VIB[r.vi]} ${VACS[r.va]} is <b>${r.ans}</b>`; list.append(li); }
    let tag, title, copy, stars = "", next;
    if (mode === "test") { tag = "TEST COMPLETE"; title = `${test.rows} raft${test.rows === 1 ? "" : "s"} crossed`; copy = slips.length ? "Forms to remember:" : "Not a single sunk raft!"; next = "Test again"; SMAudio.sfx("win"); }
    else if (kind === "won") {
      const s = wrong === 0 ? 3 : wrong <= 2 ? 2 : 1;
      store.set("stars-" + lv, Math.max(s, store.get("stars-" + lv, 0)));
      if (lv >= unlocked && lv < LEVELS.length - 1) { unlocked = lv + 1; store.set("unlocked", unlocked); }
      tag = `LEVEL ${lv + 1} · COMPLETE`; title = "Matsya tows the boat to safety."; stars = "★".repeat(s) + "☆".repeat(3 - s);
      copy = `Longest run of right rafts: ${best}.` + (slips.length ? " Forms to remember:" : "");
      next = lv < LEVELS.length - 1 ? `Level ${lv + 2}` : "Back to levels"; SMAudio.sfx("win"); matsya();
    } else { tag = `LEVEL ${lv + 1}`; title = "The flood reached the boat."; copy = "Look at the ending of each form before you tap; Table shows the full declension. These were the slips:"; next = "Try again"; SMAudio.sfx("hurt"); }
    $("end-tag").textContent = tag; $("end-title").textContent = title; $("end-stars").textContent = stars; $("end-copy").textContent = copy;
    $("end-next").textContent = next; $("end-retry").hidden = kind !== "won" || mode === "test";
    setTimeout(() => { $("end").hidden = false; }, kind === "won" ? 1300 : 300);
    $("end-next").onclick = () => { if (mode === "test") return startTest(); if (kind === "won") { if (lv < LEVELS.length - 1) startLevel(lv + 1); else { $("end").hidden = true; toMap(); } } else startLevel(lv); };
    $("end-retry").onclick = () => startLevel(lv);
    $("end-map").onclick = () => { $("end").hidden = true; toMap(); };
  }
  function toMap() { renderMap(); show("intro"); }
  function openTable() {
    if (!cur) return; const f = F[cur.key];
    $("tb-title").textContent = `${f.stem} · ${f.en}`;
    $("tb").innerHTML = `<table><tr><th></th><th>एकवचनम्</th><th>द्विवचनम्</th><th>बहुवचनम्</th></tr>` + f.t.map((r, vi) => f.pr && vi === 7 ? "" : `<tr><th>${VIB[vi]}</th>${r.map(c => `<td>${c.join(" / ")}</td>`).join("")}</tr>`).join("") + `</table>`;
    $("tableview").hidden = false; paused = true;
  }
  $("tb-close").onclick = () => { $("tableview").hidden = true; if (state === "play") paused = false; };
  function pauseGame() {
    if (paused || $("play-screen").hidden || state !== "play") return; paused = true; SMAudio.stop();
    $("end-tag").textContent = "PAUSED"; $("end-title").textContent = "The flood waits."; $("end-stars").textContent = ""; $("end-copy").textContent = "The water stops rising while you are away."; $("end-list").replaceChildren();
    $("end-next").textContent = "Resume"; $("end-retry").hidden = false; $("end").hidden = false;
    $("end-next").onclick = () => { $("end").hidden = true; paused = false; SMAudio.start(RAGAS[L.stage], 82); };
    $("end-retry").onclick = () => mode === "test" ? startTest() : startLevel(lv); $("end-map").onclick = () => { $("end").hidden = true; toMap(); };
  }
  function frame(now) {
    const dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now;
    if (L && !$("play-screen").hidden && !paused && !tutOn && state === "play") {
      water = Math.min(1, water + dt * L.rate); drawWater();
      if (water >= 1 && !busy) swamped();
      SMAudio.setTension(water > .6 ? (water - .6) / .4 : 0);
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
  $("table").onclick = openTable;
  $("pause").onclick = pauseGame;
  document.addEventListener("visibilitychange", () => { if (document.hidden) pauseGame(); });
  soundLabel(); renderMap(); show("intro"); requestAnimationFrame(frame);
  window.__pr = () => ({ cur, state, row, water, L, tapRight: () => { const o = cur.opts.find(x => x.ok); tap(cur, o); }, tapWrong: () => { const o = cur.opts.find(x => !x.ok && !x.sunk); tap(cur, o); } });
})();
