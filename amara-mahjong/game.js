"use strict";
// Amara Mahjong — mahjong solitaire with Amarakośa synonyms. Words in levels.js; music in ../shared/music.js.
(() => {
  const $ = id => document.getElementById(id);
  const SETS = AM_DATA.sets, LEVELS = AM_DATA.levels, STAGES = AM_DATA.stages;
  const SM = new Map(SETS.map(s => [s.id, s]));
  const PRAISE = ["साधु!", "उत्तमम्!", "सम्यक्!", "शोभनम्!", "कुशलः!"];
  const RAGAS = ["bhupali", "yaman", "durga", "malkauns", "hamsadhvani"];
  const store = {
    get(k, d = 0) { try { const v = localStorage.getItem("am-" + k); return v === null ? d : Number(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem("am-" + k, String(v)); } catch {} },
    seen(k) { try { return localStorage.getItem("am-tut-" + k) === "1"; } catch { return false; } },
    mark(k) { try { localStorage.setItem("am-tut-" + k, "1"); } catch {} },
    book() { try { return new Set(JSON.parse(localStorage.getItem("am-book") || "[]")); } catch { return new Set(); } },
    addBook(ws) { try { const b = store.book(); ws.forEach(w => b.add(w)); localStorage.setItem("am-book", JSON.stringify([...b])); } catch {} }
  };
  let reviewer = false;
  try { reviewer = /(?:^|;\s*)smrev=1/.test(document.cookie); } catch {}
  let unlocked = reviewer ? LEVELS.length - 1 : store.get("unlocked", 0);
  let L = null, lv = 0, mode = "level", tiles = [], sel = null, hearts = 3, slips = [], state = "play";
  let paused = false, tutQueue = [], tutOn = false, last = 0, test = null, hints = 3, shuffles = 2, lamp = 0, lampMax = 0, pairs = 0, hintOn = [], transposed = false;

  function show(id) {
    for (const s of ["intro", "help", "play-screen"]) $(s).hidden = s !== id;
    $("home").hidden = id !== "play-screen";
    if (id !== "play-screen") SMAudio.stop();
  }
  function renderMap() {
    const map = $("map"); map.replaceChildren(); let done = 0;
    STAGES.forEach((st, si) => {
      const h = document.createElement("h3"); h.innerHTML = `<span lang="sa">${si + 1}. ${st.name}</span> · ${st.en}<small>${st.desc}</small>`;
      const row = document.createElement("div"); row.className = "row";
      LEVELS.forEach((l, i) => {
        if (l.stage !== si) return;
        const stars = store.get("stars-" + i, 0), b = document.createElement("button"); if (stars) done++;
        b.innerHTML = `${i + 1}<small>${"★".repeat(stars) || "&nbsp;"}</small>`;
        b.className = (stars ? "done " : "") + (i === unlocked && !stars ? "next" : "");
        b.disabled = i > unlocked; b.title = `Level ${i + 1} · ${l.n} tiles · ${l.sets.length} groups`;
        b.onclick = () => startLevel(i); row.append(b);
      });
      map.append(h, row);
    });
    $("progress").textContent = `Levels finished: ${done} / ${LEVELS.length} · words in your Amarakośa: ${store.book().size}` + (reviewer ? " · reviewer: all levels open" : "");
  }

  // ---------- geometry: positions in half-tiles; a tile covers 2 × 2 ----------
  const over = (a, b) => Math.abs(a.x - b.x) < 2 && Math.abs(a.y - b.y) < 2;
  function isFree(t, set) {
    let left = false, right = false;
    for (const o of set) {
      if (o === t) continue;
      if (o.z === t.z + 1 && over(o, t)) return false;
      if (o.z === t.z && Math.abs(o.y - t.y) < 2) { if (o.x === t.x - 2) left = true; else if (o.x === t.x + 2) right = true; }
    }
    return !(left && right);
  }
  // Remove free pairs from the layout at random: the removal order is a real solution, so dealing pairs in that order makes every board solvable.
  function dealOnto(pos, pairList) {
    for (let tries = 0; tries < 400; tries++) {
      const rest = pos.map(p => ({ ...p })), order = [];
      let ok = true;
      while (rest.length) {
        const fr = rest.filter(t => isFree(t, rest));
        if (fr.length < 2) { ok = false; break; }
        shuf(fr); const a = fr[0], b = fr[1];
        order.push([a, b]); rest.splice(rest.indexOf(a), 1); rest.splice(rest.indexOf(b), 1);
      }
      if (!ok) continue;
      const out = [];
      order.forEach(([a, b], i) => { const [s, w1, w2] = pairList[i]; out.push({ ...a, set: s, w: w1, k: i }, { ...b, set: s, w: w2, k: i }); });
      return out;
    }
    return null;
  }
  const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function makePairs(lvl) {
    const avail = new Map();
    for (const id of lvl.sets) {
      const s = SM.get(id);
      const words = lvl.pool === "c" ? shuf([...s.common]) : lvl.pool === "r" ? [...shuf([...s.rare]), ...shuf([...s.common])] : shuf([...s.common, ...s.rare]);
      avail.set(id, words);
    }
    const pairs = []; let need = lvl.n / 2, ids = shuf([...lvl.sets]);
    while (need > 0) {
      let moved = false;
      for (const id of ids) {
        if (!need) break;
        const ws = avail.get(id); if (ws.length < 2) continue;
        pairs.push([id, ws.shift(), ws.shift()]); need--; moved = true;
      }
      if (!moved) break;
    }
    return shuf(pairs);
  }
  function layoutFor(lvl) {
    let pos = lvl.layout.map(([x, y, z]) => ({ x, y, z }));
    const box = $("board").getBoundingClientRect();
    const w = Math.max(...pos.map(p => p.x)) + 2, h = Math.max(...pos.map(p => p.y)) + 2;
    transposed = box.height > box.width * 1.05 && w > h;
    if (transposed) pos = pos.map(p => ({ x: p.y, y: p.x, z: p.z }));
    return pos;
  }

  // ---------- drawing ----------
  let geo = null;
  function measure() {
    const box = $("board").getBoundingClientRect();
    const AR = 1.3, SX = .1, SY = .08, EW = 1.06, EH = 1.05;   // tile height/width, layer shift, image overhang
    const ext = (tw) => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; const th = tw * AR;
      for (const t of tiles) { const x = t.x / 2 * tw - t.z * tw * SX, y = t.y / 2 * th - t.z * th * SY; x0 = Math.min(x0, x); x1 = Math.max(x1, x + tw * EW); y0 = Math.min(y0, y); y1 = Math.max(y1, y + th * EH); }
      return [x0, x1, y0, y1]; };
    const [a0, a1, b0, b1] = ext(1);
    const tw = Math.min(box.width / (a1 - a0), box.height / (b1 - b0), 110), [x0, x1, y0, y1] = ext(tw);
    geo = { tw, th: tw * AR, ox: (box.width - (x1 - x0)) / 2 - x0, oy: (box.height - (y1 - y0)) / 2 - y0 };
  }
  function render() {
    if (!tiles.length) { $("tiles").replaceChildren(); hud(); return; }
    measure(); const { tw, th, ox, oy } = geo;
    const els = [], live = tiles.filter(t => !t.gone);
    for (const t of [...live].sort((a, b) => a.z - b.z || a.y - b.y || a.x - b.x)) {
      const d = document.createElement("div"), s = SM.get(t.set), free = isFree(t, live);
      d.className = "tile" + (free ? "" : " held") + (sel === t ? " sel" : "") + (hintOn.includes(t) ? " hint" : "");
      d.style.cssText = `left:${ox + t.x / 2 * tw - t.z * tw * .1}px;top:${oy + t.y / 2 * th - t.z * th * .08}px;width:${tw * 1.06}px;height:${th * 1.05}px;font-size:${tw * .24}px;z-index:${t.z * 100 + t.y * 3 + t.x}`;
      const showIcon = (L.icons || hintOn.includes(t)) && s.icon !== null;
      d.innerHTML = (showIcon ? `<img src="art/icon${s.icon}.webp" alt="" style="width:${(tw * .58).toFixed(1)}px;height:${(tw * .58).toFixed(1)}px">` : "") + `<span lang="sa">${t.w}</span>`;
      d.onclick = () => tap(t, d);
      t.el = d; els.push(d);
    }
    $("tiles").replaceChildren(...els);
    requestAnimationFrame(fit); hud();
  }
  function fit() {
    for (const el of document.querySelectorAll(".tile span")) {
      el.style.fontSize = ""; const room = el.parentElement.clientWidth * .74;
      if (el.scrollWidth > room) el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * room / el.scrollWidth).toFixed(2) + "px";
    }
  }
  function renderLegend() {
    $("legend").innerHTML = L.sets.map(id => { const s = SM.get(id); return `<div>${s.icon !== null && L.stage !== 3 ? `<img src="art/icon${s.icon}.webp" alt="">` : `<span class="gl">${s.head[0]}</span>`}<span>${s.head}<small>${s.en}</small></span></div>`; }).join("");
  }
  function hud() {
    const left = tiles.filter(t => !t.gone).length;
    $("h-level").textContent = mode === "test" ? `TEST · ${Math.ceil(test.left)}s` : `LEVEL ${lv + 1} / ${LEVELS.length}`;
    $("h-stage").textContent = mode === "test" ? "परीक्षा" : STAGES[L.stage].name;
    $("h-left").textContent = mode === "test" ? `${pairs} pairs` : `${left}`;
    $("h-hearts").textContent = mode === "test" ? "∞" : "♥".repeat(Math.max(0, hearts)) + "♡".repeat(3 - Math.max(0, hearts));
    $("hint-n").textContent = `(${hints})`; $("shuf-n").textContent = `(${shuffles === Infinity ? "∞" : shuffles})`;
    $("lampbox").hidden = !lampMax;
    if (lampMax) { const f = Math.max(0, lamp / lampMax); $("lamp").style.width = (f * 100) + "%"; $("lamp").className = f < .25 ? "low" : ""; }
  }
  let toastT = 0;
  function toast(h, ms = 5200) { $("toast").innerHTML = h; clearTimeout(toastT); if (h) toastT = setTimeout(() => $("toast").innerHTML = "", ms); }
  function praise(t) { const el = $("praise"); el.textContent = t; el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); }
  const vtag = s => `<span lang="sa">${s.varga}</span> ${s.v}`;

  // ---------- play ----------
  function tap(t, el) {
    if (state !== "play" || paused || tutOn) return;
    const live = tiles.filter(x => !x.gone);
    if (!isFree(t, live)) { el.classList.remove("bad"); void el.offsetWidth; el.classList.add("bad"); queueTut("held"); return; }
    if (!sel) { sel = t; SMAudio.sfx("charge"); clearHint(); render(); return; }
    if (sel === t) { sel = null; render(); return; }
    const a = sel, b = t; sel = null;
    if (a.set === b.set && a.w !== b.w) {
      const s = SM.get(a.set); a.gone = b.gone = true; pairs++;
      store.addBook([a.w, b.w]); SMAudio.sfx("join");
      if (lampMax) lamp = Math.min(lampMax, lamp + 3);
      toast(`<b>${a.w}</b> = <b>${b.w}</b> · ${s.en} <small>· ${vtag(s)}</small>`);
      if (pairs % 6 === 0) praise(PRAISE[Math.floor(Math.random() * PRAISE.length)]);
      a.el.classList.add("gone"); b.el.classList.add("gone");
      setTimeout(afterMatch, 330);
    } else {
      const sa = SM.get(a.set), sb = SM.get(b.set);
      const why = a.set === b.set ? `Both tiles say <b>${a.w}</b>. Find a <i>different</i> name of the ${sa.en}.`
        : `<b>${a.w}</b> is the ${sa.en} <small>(${vtag(sa)})</small>; <b>${b.w}</b> is the ${sb.en} <small>(${vtag(sb)})</small>.`;
      toast(why, 6500);
      for (const x of [a, b]) { x.el.classList.remove("bad"); void x.el.offsetWidth; x.el.classList.add("bad"); }
      if (a.set !== b.set) { slips.push([a.w, sa, b.w, sb]); if (L.penalty !== 0 && mode !== "test") loseHeart(); else SMAudio.sfx("wrong"); }
      setTimeout(render, 460);
    }
  }
  function freePairs() {
    const live = tiles.filter(t => !t.gone), fr = live.filter(t => isFree(t, live)), out = [];
    for (let i = 0; i < fr.length; i++) for (let j = i + 1; j < fr.length; j++) if (fr[i].set === fr[j].set && fr[i].w !== fr[j].w) out.push([fr[i], fr[j]]);
    return out;
  }
  function afterMatch() {
    const live = tiles.filter(t => !t.gone);
    if (!live.length) {
      if (mode === "test") { newTestBoard(); return; }
      finish("won"); return;
    }
    if (!freePairs().length) {
      if (shuffles > 0) { shuffles--; reshuffle(); toast("No pair was left open, so the garden has been shuffled.", 4500); }
      else { finish("stuck"); return; }
    }
    render();
  }
  function reshuffle() {
    const live = tiles.filter(t => !t.gone), by = new Map();
    for (const t of live) { if (!by.has(t.set)) by.set(t.set, []); by.get(t.set).push(t.w); }
    const pl = [];
    for (const [s, ws] of by) { shuf(ws); for (let i = 0; i + 1 < ws.length; i += 2) pl.push([s, ws[i], ws[i + 1]]); }
    const dealt = dealOnto(live.map(({ x, y, z }) => ({ x, y, z })), shuf(pl));
    if (dealt) tiles = dealt;
    sel = null; clearHint(); SMAudio.sfx("stage"); render();
  }
  function loseHeart() { hearts--; SMAudio.sfx("hurt"); hud(); if (hearts <= 0) setTimeout(() => finish("hearts"), 500); }
  function clearHint() { hintOn = []; }
  function showHint() {
    if (state !== "play" || hints <= 0) return;
    const p = freePairs(); if (!p.length) return;
    hints--; sel = null; hintOn = p[Math.floor(Math.random() * p.length)]; render();
    setTimeout(() => { if (hintOn.length) { clearHint(); render(); } }, 4000);
  }

  // ---------- tutorial ----------
  const TUT = {
    match: () => "Tap two tiles that name <b>the same thing</b>: here <b lang=\"sa\">सिंहः</b> and <b lang=\"sa\">केसरी</b> would both be the lion. The picture on each tile tells you its group.",
    held: () => "That tile is <b>held</b>: a tile lies on it, or both its left and right sides are closed. Free the tiles around it first. Held tiles look darker.",
    words: () => "From here the pictures go: only the words remain. The groups in this level are listed beside the board. A wrong pair now costs a heart. <b>Hint</b> shows a pair with its pictures.",
    rare: () => "Stage 3 brings the rarer names: <b lang=\"sa\">पञ्चास्यः</b> (the five-mouthed, the lion), <b lang=\"sa\">स्तम्बेरमः</b> (the elephant). Every match tells you its varga.",
    groups: () => "New groups without pictures: wind, ocean, river, earth, night, snake, sky and forest. Read the list beside the board.",
    lamp: () => "The <b>lamp</b> is burning down. Every pair adds a little oil. Clear the garden before it goes out."
  };
  function queueTut(k) { if (mode !== "level" || store.seen(k) || tutQueue.includes(k)) return; tutQueue.push(k); if (!tutOn) nextTut(); }
  function nextTut() { const k = tutQueue.shift(); if (!k) { tutOn = false; $("tut").hidden = true; return; } tutOn = true; store.mark(k); $("tut-text").innerHTML = TUT[k](); $("tut").hidden = false; }
  $("tut-ok").onclick = () => nextTut();

  // ---------- flow ----------
  function deal(lvl) {
    const pos = layoutFor(lvl), pl = makePairs(lvl);
    tiles = dealOnto(pos, pl) || [];
  }
  function begin() {
    sel = null; hearts = 3; slips = []; state = "play"; paused = false; pairs = 0; clearHint();
    tutQueue = []; tutOn = false; $("tut").hidden = true; $("end").hidden = true; $("bookview").hidden = true;
    hints = 3; shuffles = L.stage === 0 ? Infinity : 2;
    lampMax = L.lamp || 0; lamp = lampMax;
    show("play-screen"); renderLegend(); deal(L); render(); toast("");
    SMAudio.unlock(); SMAudio.start(mode === "test" ? "hamsadhvani" : RAGAS[L.stage], mode === "test" ? 96 : 78 + L.stage * 4);
    if (mode === "level") {
      if (lv === 0) setTimeout(() => queueTut("match"), 300);
      if (L.stage === 1) queueTut("words");
      if (L.stage === 2) queueTut("rare");
      if (L.stage === 3) queueTut("groups");
      if (L.stage === 4) queueTut("lamp");
    }
  }
  function startLevel(i) { mode = "level"; lv = i; L = LEVELS[i]; test = null; begin(); }
  const TEST_LAYOUT = LEVELS.find(l => l.n === 52 && l.stage === 4) || LEVELS[LEVELS.length - 8];
  function startTest() {
    mode = "test"; test = { left: 180 };
    L = { stage: 4, sets: SETS.map(s => s.id), pool: "cr", layout: TEST_LAYOUT.layout, n: TEST_LAYOUT.n, icons: 0, penalty: 0 }; begin();
  }
  function newTestBoard() { SMAudio.sfx("stage"); praise("साधु!"); deal(L); render(); }
  function finish(kind) {
    state = kind === "won" ? "won" : "over"; SMAudio.stop(); paused = true;
    const list = $("end-list"); list.replaceChildren();
    for (const [w1, s1, w2, s2] of slips.slice(-8)) { const li = document.createElement("li"); li.innerHTML = `<b>${w1}</b> is the ${s1.en}, <b>${w2}</b> the ${s2.en}`; list.append(li); }
    let tag, title, copy, stars = "", next;
    if (mode === "test") { tag = "TEST COMPLETE"; title = `${pairs} pair${pairs === 1 ? "" : "s"} found`; copy = slips.length ? "Pairs to remember:" : "Not a single slip!"; next = "Test again"; SMAudio.sfx("win"); }
    else if (kind === "won") {
      const s = hearts >= 3 ? 3 : hearts === 2 ? 2 : 1;
      store.set("stars-" + lv, Math.max(s, store.get("stars-" + lv, 0)));
      if (lv >= unlocked && lv < LEVELS.length - 1) { unlocked = lv + 1; store.set("unlocked", unlocked); }
      tag = `LEVEL ${lv + 1} · COMPLETE`; title = "The garden is clear."; stars = "★".repeat(s) + "☆".repeat(3 - s);
      copy = `Your Amarakośa now holds ${store.book().size} words.` + (slips.length ? " Pairs to remember:" : "");
      next = lv < LEVELS.length - 1 ? `Level ${lv + 2}` : "Back to levels"; SMAudio.sfx("win");
    } else {
      tag = `LEVEL ${lv + 1}`; SMAudio.sfx("hurt"); next = "Try again";
      title = kind === "stuck" ? "No pair is left open." : kind === "lamp" ? "The lamp has gone out." : "Out of hearts.";
      copy = kind === "stuck" ? "The shuffles are used up. Take the stacked tiles first next time, and keep a shuffle in hand." : "Look at the group of each tile before you tap. My Amarakośa lists every name you have found.";
    }
    $("end-tag").textContent = tag; $("end-title").textContent = title; $("end-stars").textContent = stars; $("end-copy").textContent = copy;
    $("end-next").textContent = next; $("end-retry").hidden = kind !== "won" || mode === "test"; $("end").hidden = false;
    $("end-next").onclick = () => { if (mode === "test") return startTest(); if (kind === "won") { if (lv < LEVELS.length - 1) startLevel(lv + 1); else { $("end").hidden = true; toMap(); } } else startLevel(lv); };
    $("end-retry").onclick = () => startLevel(lv);
    $("end-map").onclick = () => { $("end").hidden = true; toMap(); };
  }
  function toMap() { renderMap(); show("intro"); }
  function openBook() {
    const have = store.book(); let n = 0, all = 0;
    $("book-list").innerHTML = SETS.map(s => {
      const ws = [...s.common, ...s.rare]; all += ws.length;
      const got = ws.filter(w => have.has(w)).length; n += got;
      return `<section><h3>${s.icon !== null ? `<img src="art/icon${s.icon}.webp" alt="">` : ""}${s.head} <small>${s.en} · ${s.varga} ${s.v}</small></h3><p>${ws.map(w => have.has(w) ? `<b>${w}</b>` : `<span class="locked">?</span>`).join(" · ")}</p><a href="https://sanskritmanthan.in${s.u}" target="_blank" rel="noopener">picture scene ↗</a></section>`;
    }).join("");
    $("book-sum").textContent = `${n} of ${all} names found. Names not yet found are shown as ?.`;
    $("bookview").hidden = false; if (!$("play-screen").hidden) paused = true;
  }
  $("book-close").onclick = () => { $("bookview").hidden = true; if (state === "play") paused = false; };
  function pauseGame() {
    if (paused || $("play-screen").hidden || state !== "play") return; paused = true; SMAudio.stop();
    $("end-tag").textContent = "PAUSED"; $("end-title").textContent = "The garden waits."; $("end-stars").textContent = ""; $("end-copy").textContent = "Your tiles stay where they are."; $("end-list").replaceChildren();
    $("end-next").textContent = "Resume"; $("end-retry").hidden = false; $("end").hidden = false;
    $("end-next").onclick = () => { $("end").hidden = true; paused = false; SMAudio.start(RAGAS[L.stage], 82); };
    $("end-retry").onclick = () => mode === "test" ? startTest() : startLevel(lv); $("end-map").onclick = () => { $("end").hidden = true; toMap(); };
  }
  function frame(now) {
    const dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now;
    if (L && !$("play-screen").hidden && !paused && !tutOn && state === "play") {
      if (lampMax) { lamp -= dt; if (lamp <= 0) { lamp = 0; hud(); finish("lamp"); } else if (Math.floor(lamp) !== Math.floor(lamp + dt)) hud(); SMAudio.setTension(lamp / lampMax < .3 ? 1 - lamp / lampMax / .3 : 0); }
      if (mode === "test") { test.left -= dt; if (test.left <= 0) { test.left = 0; finish("time"); } else if (Math.floor(test.left) !== Math.floor(test.left + dt)) hud(); }
      SMAudio.setHeart(mode === "level" && hearts === 1);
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
  $("book").onclick = openBook; $("book-intro").onclick = openBook;
  $("hint").onclick = showHint;
  $("shuffle").onclick = () => { if (state !== "play" || shuffles <= 0) return; shuffles--; reshuffle(); };
  $("pause").onclick = pauseGame;
  let rz = 0;
  window.addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { if (!$("play-screen").hidden && tiles.length) render(); }, 150); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) pauseGame(); });
  soundLabel(); renderMap(); show("intro"); requestAnimationFrame(frame);
  window.__am = () => ({ tiles, state, hearts, pairs, L, freePairs, isFree, tap: t => tap(t, t.el) });
})();
