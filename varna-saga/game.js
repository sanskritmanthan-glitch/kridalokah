"use strict";
// Varṇa Saga — match three sweets whose letters share a place of articulation (sthāna) or a place in the varga (prayatna).
(() => {
  const $ = id => document.getElementById(id);
  const LEVELS = VS_DATA.levels, STAGES = VS_DATA.stages, SG = VS_DATA.sthana, PG = VS_DATA.prayatna;
  const N = 7, PRAISE = ["साधु!", "मधुरम्!", "उत्तमम्!", "शोभनम्!", "अद्भुतम्!"];
  const RAGAS = ["bhupali", "yaman", "durga", "malkauns", "hamsadhvani"];
  const store = {
    get(k, d = 0) { try { const v = localStorage.getItem("vs-" + k); return v === null ? d : Number(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem("vs-" + k, String(v)); } catch {} },
    seen(k) { try { return localStorage.getItem("vs-tut-" + k) === "1"; } catch { return false; } },
    mark(k) { try { localStorage.setItem("vs-tut-" + k, "1"); } catch {} }
  };
  let reviewer = false;
  try { reviewer = /(?:^|;\s*)smrev=1/.test(document.cookie); } catch {}
  let unlocked = reviewer ? LEVELS.length - 1 : store.get("unlocked", 0);
  let L = null, lv = 0, mode = "level", grid = [], moves = 0, need = [], shakes = 2, busy = false, sel = null, combo = 0, state = "play";
  let paused = false, tutQueue = [], tutOn = false, last = 0, test = null, cleared = 0, nid = 0;

  function show(id) {
    for (const s of ["intro", "help", "play-screen"]) $(s).hidden = s !== id;
    $("home").hidden = id !== "play-screen";
    if (id !== "play-screen") SMAudio.stop();
  }
  function renderMap() {
    const map = $("vmap"); map.replaceChildren(); let fin = 0;
    LEVELS.forEach((l, i) => {
      const stars = store.get("stars-" + i, 0), b = document.createElement("button"); if (stars) fin++;
      b.innerHTML = `${i + 1}${stars ? `<small>${"★".repeat(stars)}</small>` : ""}`;
      b.className = (stars ? "done " : "") + (i === unlocked && !stars ? "next" : "");
      b.disabled = i > unlocked; b.style.left = l.map[0] + "%"; b.style.top = l.map[1] + "%";
      b.title = `Level ${i + 1} · ${STAGES[l.stage].en}`;
      b.onclick = () => startLevel(i); map.append(b);
    });
    $("progress").innerHTML = `Levels finished: ${fin} / ${LEVELS.length}` + (reviewer ? " · reviewer: all levels open" : "") + `<br><small>${STAGES.map((s, i) => `${i * 8 + 1}–${i * 8 + 8}: ${s.en}`).join(" · ")}</small>`;
  }

  // ---------- groups ----------
  const groups = () => L.kind === "sthana" ? SG : PG;
  const lettersOf = g => { const G = groups()[g]; return [...G.v, ...(L.extra ? [...G.x] : [])]; };
  const rnd = n => Math.floor(Math.random() * n);
  const pick = a => a[rnd(a.length)];
  function newTile(g) { const t = { id: ++nid, g: g === undefined ? rnd(5) : g, sp: null }; t.ch = pick(lettersOf(t.g)); return t; }
  function tileHTML(t) {
    if (t.sp) return `<img src="art/${t.sp}.webp" alt="">`;
    if (L.letters === "sweet") return `<img src="art/${SG[t.g].sweet}.webp" alt=""><b>${t.ch}</b>`;
    return `<img src="art/katli.webp" alt=""><b>${t.ch}</b>`;
  }

  // ---------- board ----------
  const at = (r, c) => (r >= 0 && r < N && c >= 0 && c < N) ? grid[r][c] : null;
  function fill() {
    grid = [...Array(N)].map(() => Array(N).fill(null));
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      let t; do { t = newTile(); } while ((c >= 2 && at(r, c - 1).g === t.g && at(r, c - 2).g === t.g) || (r >= 2 && at(r - 1, c).g === t.g && at(r - 2, c).g === t.g));
      grid[r][c] = t;
    }
    if (!hasMove()) fill();
  }
  function render() {
    const box = $("grid"), keep = new Set();
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const t = grid[r][c]; if (!t) continue; keep.add(t.id);
      let el = box.querySelector(`[data-id="${t.id}"]`);
      if (!el) {
        el = document.createElement("button"); el.className = "tile"; el.dataset.id = t.id;
        el.style.left = (c * 100 / N) + "%"; el.style.top = (-1 * 100 / N) + "%";
        box.append(el); void el.offsetWidth;
      }
      el.className = "tile" + (L.letters !== "sweet" && !t.sp ? " plain" : "") + (L.letters === "hint" && !t.sp ? " hint" : "") + (t.sp ? " sp" : "") + (sel && sel.r === r && sel.c === c ? " sel" : "");
      if (L.letters === "hint") el.style.setProperty("--hc", PG[t.g].col);
      if (el.dataset.k !== `${t.ch}${t.sp}`) { el.innerHTML = tileHTML(t); el.dataset.k = `${t.ch}${t.sp}`; el.setAttribute("aria-label", t.sp ? t.sp : t.ch); }
      el.style.left = (c * 100 / N) + "%"; el.style.top = (r * 100 / N) + "%";
      el.dataset.r = r; el.dataset.c = c;
    }
    for (const el of [...box.children]) if (!keep.has(+el.dataset.id) && !el.classList.contains("pop")) el.remove();
  }
  function findRuns() {
    const runs = [];
    for (let r = 0; r < N; r++) for (let c = 0; c < N;) { const t = at(r, c); let k = c + 1; if (t && !t.sp) while (k < N && at(r, k) && !at(r, k).sp && at(r, k).g === t.g) k++; if (t && !t.sp && k - c >= 3) runs.push({ cells: [...Array(k - c)].map((_, i) => [r, c + i]), g: t.g }); c = k; }
    for (let c = 0; c < N; c++) for (let r = 0; r < N;) { const t = at(r, c); let k = r + 1; if (t && !t.sp) while (k < N && at(k, c) && !at(k, c).sp && at(k, c).g === t.g) k++; if (t && !t.sp && k - r >= 3) runs.push({ cells: [...Array(k - r)].map((_, i) => [r + i, c]), g: t.g }); r = k; }
    return runs;
  }
  function hasMove() {
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      if (grid[r][c] && grid[r][c].sp) return true;
      for (const [dr, dc] of [[0, 1], [1, 0]]) {
        const r2 = r + dr, c2 = c + dc; if (!at(r2, c2)) continue;
        swap(r, c, r2, c2); const ok = findRuns().length > 0; swap(r, c, r2, c2);
        if (ok) return true;
      }
    }
    return false;
  }
  function swap(r1, c1, r2, c2) { const t = grid[r1][c1]; grid[r1][c1] = grid[r2][c2]; grid[r2][c2] = t; }
  const wait = ms => new Promise(res => setTimeout(res, ms));

  async function trySwap(a, b) {
    if (busy || state !== "play" || paused || tutOn) return;
    busy = true; sel = null;
    swap(a.r, a.c, b.r, b.c); render(); await wait(200);
    if (!findRuns().length) { SMAudio.sfx("wrong"); swap(a.r, a.c, b.r, b.c); render(); await wait(200); busy = false; return; }
    moves--; combo = 0; hud();
    await resolve([b, a]);
    busy = false; endCheck();
  }
  async function fire(r, c) {
    if (busy || state !== "play" || paused || tutOn) return;
    busy = true; sel = null; moves--; combo = 0; hud();
    await resolve([], new Set([`${r},${c}`]));
    busy = false; endCheck();
  }
  function expand(set) {
    // specials caught in a clearing set off their own effect, and may chain
    let grew = true;
    while (grew) {
      grew = false;
      for (const k of [...set]) {
        const [r, c] = k.split(",").map(Number), t = at(r, c); if (!t || !t.sp || t.fired) continue;
        t.fired = true; grew = true;
        if (t.sp === "lamp") { for (let i = 0; i < N; i++) { set.add(`${r},${i}`); set.add(`${i},${c}`); } toast(`<b>दीपः</b> lights up a whole row and column.`, 2500); }
        else { const g = t.g; for (let rr = 0; rr < N; rr++) for (let cc = 0; cc < N; cc++) if (at(rr, cc) && !at(rr, cc).sp && at(rr, cc).g === g) set.add(`${rr},${cc}`); toast(`<b>शङ्खः</b> calls every ${groups()[g].sa.replace(/ाः$/, "")} letter: ${groups()[g].v}.`, 3500); }
      }
    }
  }
  async function resolve(pivots, preset) {
    let first = true;
    while (true) {
      const runs = preset && first ? [] : findRuns();
      if (!runs.length && !(preset && first)) break;
      const set = new Set(preset && first ? preset : []), born = [];
      for (const run of runs) {
        run.cells.forEach(([r, c]) => set.add(`${r},${c}`));
        if (run.cells.length >= 4) {
          const pv = first && pivots.find(p => run.cells.some(([r, c]) => r === p.r && c === p.c)) || { r: run.cells[1][0], c: run.cells[1][1] };
          born.push({ r: pv.r, c: pv.c, sp: run.cells.length >= 5 ? "conch" : "lamp", g: run.g });
        }
      }
      first = false;
      expand(set);
      for (const b of born) set.delete(`${b.r},${b.c}`);
      // count, show and clear
      const counts = [0, 0, 0, 0, 0];
      for (const k of set) { const [r, c] = k.split(",").map(Number), t = at(r, c); if (!t) continue; if (!t.sp) counts[t.g]++; const el = $("grid").querySelector(`[data-id="${t.id}"]`); if (el) el.classList.add("pop"); grid[r][c] = null; }
      for (const b of born) { const t = at(b.r, b.c); if (t) { t.sp = b.sp; t.g = b.g; } }
      combo++;
      collect(counts, runs);
      SMAudio.sfx(combo > 1 ? "stage" : "join");
      render(); await wait(230);
      [...$("grid").querySelectorAll(".pop")].forEach(e => e.remove());
      gravity(); render(); await wait(260);
    }
    if (combo >= 3) praise(PRAISE[Math.min(PRAISE.length - 1, combo - 3)]);
    if (!hasMove()) { await reshuffle(); toast("No moves left on the tray; it shakes itself.", 2500); }
  }
  function gravity() {
    for (let c = 0; c < N; c++) {
      let w = N - 1;
      for (let r = N - 1; r >= 0; r--) if (grid[r][c]) { const t = grid[r][c]; grid[r][c] = null; grid[w][c] = t; w--; }
      for (let r = w; r >= 0; r--) grid[r][c] = newTile();
    }
  }
  async function reshuffle() {
    let tries = 0;
    do {
      const ts = grid.flat(); for (let i = ts.length - 1; i > 0; i--) { const j = rnd(i + 1); [ts[i], ts[j]] = [ts[j], ts[i]]; }
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) grid[r][c] = ts[r * N + c];
    } while ((findRuns().length || !hasMove()) && ++tries < 60);
    if (tries >= 60) fill();
    render(); await wait(250);
  }
  function collect(counts, runs) {
    let msg = "";
    counts.forEach((n, g) => { if (!n) return; cleared += n; for (const q of need) if (q[0] === g) q[2] = Math.min(q[1], q[2] + n); });
    const g0 = runs.length ? runs[0].g : counts.findIndex(n => n > 0);
    if (g0 >= 0 && combo === 1) { const G = groups()[g0]; msg = `<b>${G.sa}</b> · ${G.en}<br>${G.v}${L.extra && G.x ? " · " + G.x : ""}<br><small lang="sa">${G.stmt}</small>`; toast(msg, 4000); }
    hud();
  }

  // ---------- input ----------
  let down = null;
  $("grid").addEventListener("pointerdown", e => {
    const el = e.target.closest(".tile"); if (!el || busy) return;
    down = { r: +el.dataset.r, c: +el.dataset.c, x: e.clientX, y: e.clientY, moved: false };
  });
  $("grid").addEventListener("pointermove", e => {
    if (!down || down.moved || busy) return;
    const dx = e.clientX - down.x, dy = e.clientY - down.y, th = $("grid").clientWidth / N * .35;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < th) return;
    down.moved = true;
    const r2 = down.r + (Math.abs(dy) > Math.abs(dx) ? Math.sign(dy) : 0), c2 = down.c + (Math.abs(dx) >= Math.abs(dy) ? Math.sign(dx) : 0);
    if (at(r2, c2)) trySwap({ r: down.r, c: down.c }, { r: r2, c: c2 });
  });
  addEventListener("pointerup", () => {
    if (!down) return; const d = down; down = null; if (d.moved || busy) return;
    const t = at(d.r, d.c); if (!t) return;
    if (t.sp && !sel) return fire(d.r, d.c);
    if (sel && Math.abs(sel.r - d.r) + Math.abs(sel.c - d.c) === 1) return trySwap(sel, { r: d.r, c: d.c });
    sel = sel && sel.r === d.r && sel.c === d.c ? null : { r: d.r, c: d.c }; render();
  });

  function hud() {
    $("h-level").textContent = mode === "test" ? `TEST · ${Math.ceil(test.left)}s` : `LEVEL ${lv + 1} / ${LEVELS.length}`;
    $("h-stage").textContent = mode === "test" ? "परीक्षा" : (L.kind === "sthana" ? "स्थानम्" : "प्रयत्नः");
    $("h-moves").textContent = mode === "test" ? `${cleared}` : `${moves}`;
    $("h-moves").style.color = mode === "level" && moves <= 3 ? "#ff8a6b" : "";
    $("goals").innerHTML = mode === "test" ? "<small>LETTERS CLEARED</small>" : need.map(([g, n, h]) => `<span class="goal${h >= n ? " done" : ""}">${icon(g)}${groups()[g].sa} ${h}/${n}</span>`).join("");
    $("shakes").textContent = `(${shakes})`; $("shake").disabled = shakes <= 0;
  }
  const icon = g => L.letters === "sweet" ? `<img src="art/${SG[g].sweet}.webp" alt="">` : `<i style="border-color:${L.kind === "sthana" ? "#e9c27a" : PG[g].col}"></i>`;
  function buildKey() {
    $("key").innerHTML = groups().map((G, g) => `<div>${L.letters === "sweet" ? `<img src="art/${G.sweet}.webp" alt="">` : L.letters === "hint" ? `<i style="border-color:${G.col}"></i>` : ""}<b>${G.sa}</b><span>${G.v}${L.extra && G.x ? " " + G.x : ""}<small>${G.en}</small></span></div>`).join("");
  }
  let toastT = 0;
  function toast(h, ms = 6000) { $("toast").innerHTML = h; clearTimeout(toastT); if (h) toastT = setTimeout(() => $("toast").innerHTML = "", ms); }
  function praise(t) { const el = $("praise"); el.textContent = t; el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); }
  function endCheck() {
    if (state !== "play") return;
    if (mode === "level" && need.every(q => q[2] >= q[1])) return finish("won");
    if (mode === "level" && moves <= 0) return finish("out");
    if (mode === "level" && moves === 5) queueTut("moves");
  }

  const TUT = {
    start: () => "Every sweet carries a letter, and the sweet shows where in the mouth the letter is made. <b>Swap two neighbours</b> (drag, or tap one then the other) to line up three of the same kind.",
    plain: () => "Now the sweets are plain: <b>read the letters</b>. The card at the side lists each group. Line up three letters of the same group.",
    prayatna: () => "These levels match by <b>prayatna</b>: the 1st letters of every varga (क च ट त प) go together, the 2nd (ख छ ठ थ फ), and so on to the nasals.",
    moves: () => "Five moves left! Match four for a <b>dīpa</b> that clears a row and a column, five for a <b>śaṅkha</b> that clears a whole group; tap them to fire."
  };
  function queueTut(k) { if (mode !== "level" || store.seen(k) || tutQueue.includes(k)) return; tutQueue.push(k); if (!tutOn) nextTut(); }
  function nextTut() { const k = tutQueue.shift(); if (!k) { tutOn = false; $("tut").hidden = true; return; } tutOn = true; store.mark(k); $("tut-text").innerHTML = TUT[k](); $("tut").hidden = false; }
  $("tut-ok").onclick = () => nextTut();

  function begin() {
    moves = L.moves; need = L.goals.map(([g, n]) => [g, n, 0]); shakes = 2; busy = false; sel = null; state = "play"; paused = false; cleared = 0;
    tutQueue = []; tutOn = false; $("tut").hidden = true; $("end").hidden = true;
    show("play-screen"); $("grid").replaceChildren(); fill(); render(); buildKey(); hud(); toast("");
    SMAudio.unlock(); SMAudio.start(mode === "test" ? "hamsadhvani" : RAGAS[L.stage], mode === "test" ? 92 : 76 + L.stage * 4);
    if (mode === "level") setTimeout(() => queueTut(L.kind === "prayatna" ? "prayatna" : L.letters === "sweet" ? "start" : "plain"), 400);
  }
  function startLevel(i) { mode = "level"; lv = i; L = LEVELS[i]; test = null; begin(); }
  function startTest() {
    mode = "test"; const b = LEVELS[LEVELS.length - 1];
    test = { left: 180, L: { ...b, kind: Math.random() < .5 ? "sthana" : "prayatna", letters: "plain", extra: true, goals: [], moves: 9999 } };
    L = test.L; begin();
  }
  function finish(kind) {
    state = kind === "won" ? "won" : "over"; SMAudio.stop(); paused = true;
    $("end-list").replaceChildren();
    let tag, title, copy, stars = "", next;
    if (mode === "test") { tag = "TEST COMPLETE"; title = `${cleared} letters cleared`; copy = "Every letter you cleared was matched by its group."; next = "Test again"; SMAudio.sfx("win"); }
    else if (kind === "won") {
      const s = moves >= 5 ? 3 : moves >= 2 ? 2 : 1;
      store.set("stars-" + lv, Math.max(s, store.get("stars-" + lv, 0)));
      if (lv >= unlocked && lv < LEVELS.length - 1) { unlocked = lv + 1; store.set("unlocked", unlocked); }
      tag = `LEVEL ${lv + 1} · COMPLETE`; title = "A sweet victory!"; stars = "★".repeat(s) + "☆".repeat(3 - s);
      copy = `Finished with ${moves} move${moves === 1 ? "" : "s"} to spare.`;
      next = lv < LEVELS.length - 1 ? `Level ${lv + 2}` : "Back to the map"; SMAudio.sfx("win"); praise("मधुरम्!");
    } else { tag = `LEVEL ${lv + 1}`; title = "Out of moves."; copy = "Look for two of a group already side by side, and the third one step away. The card at the side lists every group."; next = "Try again"; SMAudio.sfx("hurt"); }
    $("end-tag").textContent = tag; $("end-title").textContent = title; $("end-stars").textContent = stars; $("end-copy").textContent = copy;
    $("end-next").textContent = next; $("end-retry").hidden = kind !== "won" || mode === "test";
    setTimeout(() => { $("end").hidden = false; }, kind === "won" ? 900 : 500);
    $("end-next").onclick = () => { if (mode === "test") return startTest(); if (kind === "won") { if (lv < LEVELS.length - 1) startLevel(lv + 1); else { $("end").hidden = true; toMap(); } } else startLevel(lv); };
    $("end-retry").onclick = () => startLevel(lv);
    $("end-map").onclick = () => { $("end").hidden = true; toMap(); };
  }
  function toMap() { renderMap(); show("intro"); }
  function pauseGame() {
    if (paused || $("play-screen").hidden || state !== "play") return; paused = true; SMAudio.stop();
    $("end-tag").textContent = "PAUSED"; $("end-title").textContent = "The tray is covered with a cloth."; $("end-stars").textContent = ""; $("end-copy").textContent = "Your sweets will wait."; $("end-list").replaceChildren();
    $("end-next").textContent = "Resume"; $("end-retry").hidden = false; $("end").hidden = false;
    $("end-next").onclick = () => { $("end").hidden = true; paused = false; SMAudio.start(RAGAS[L.stage], 80); };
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
  $("shake").onclick = async () => { if (busy || shakes <= 0 || state !== "play") return; busy = true; shakes--; hud(); SMAudio.sfx("tick"); await reshuffle(); busy = false; };
  document.addEventListener("visibilitychange", () => { if (document.hidden) pauseGame(); });
  soundLabel(); renderMap(); show("intro"); requestAnimationFrame(frame);
  // bot hook: make the first good swap it can find
  window.__vs = () => ({ state, moves, need, busy, cleared,
    play: () => { if (busy) return false; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) for (const [dr, dc] of [[0, 1], [1, 0]]) { const r2 = r + dr, c2 = c + dc; if (!at(r2, c2)) continue; swap(r, c, r2, c2); const ok = findRuns().length > 0; swap(r, c, r2, c2); if (ok) { trySwap({ r, c }, { r: r2, c: c2 }); return true; } } return false; } });
})();
