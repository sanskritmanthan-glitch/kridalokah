"use strict";
// Lakṣya-bheda — loose the arrow when the form that fits the herald's call faces the archer.
(() => {
  const $ = id => document.getElementById(id);
  const LEVELS = LV_DATA.levels, STAGES = LV_DATA.stages, LN = LV_DATA.ln;
  const PUN = ["प्रथमपुरुषः", "मध्यमपुरुषः", "उत्तमपुरुषः"], VAN = ["एकवचनम्", "द्विवचनम्", "बहुवचनम्"], PDN = ["परस्मैपदम्", "आत्मनेपदम्"];
  const PUS = ["प्रथम", "मध्यम", "उत्तम"], VAS = ["एक", "द्वि", "बहु"];
  const KEYIX = { l: 3, p: 4, v: 5, pd: 6 };
  const PRAISE = ["साधु!", "उत्तमम्!", "लक्ष्यभेदः!", "शोभनम्!", "कुशलः!"];
  const RAGAS = ["bhupali", "yaman", "durga", "malkauns", "hamsadhvani"];
  const N = 8, FLIGHT = .3;
  const store = {
    get(k, d = 0) { try { const v = localStorage.getItem("lv-" + k); return v === null ? d : Number(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem("lv-" + k, String(v)); } catch {} },
    seen(k) { try { return localStorage.getItem("lv-tut-" + k) === "1"; } catch { return false; } },
    mark(k) { try { localStorage.setItem("lv-tut-" + k, "1"); } catch {} }
  };
  let reviewer = false;
  try { reviewer = /(?:^|;\s*)smrev=1/.test(document.cookie); } catch {}
  let unlocked = reviewer ? LEVELS.length - 1 : store.get("unlocked", 0);
  let L = null, lv = 0, mode = "level", seg = [], target = null, angle = 0, speed = 40, hits = 0, arrows = 0, shots = 0, slips = [], state = "play";
  let paused = false, tutQueue = [], tutOn = false, last = 0, test = null, flying = false;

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
        b.disabled = i > unlocked; b.title = `Level ${i + 1} · ${l.need} hits, ${l.shots} arrows`;
        b.onclick = () => startLevel(i); r.append(b);
      });
      map.append(h, r);
    });
    $("progress").textContent = `Levels finished: ${fin} / ${LEVELS.length}` + (reviewer ? " · reviewer: all levels open" : "");
  }
  const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const tname = (key, v) => key === "l" ? LN[v] : key === "p" ? PUN[v] : key === "v" ? VAN[v] : PDN[v];
  const describe = f => `${f[1]} (${f[2]}) · ${LN[f[3]]} · ${PUS[f[4]]} ${VAS[f[5]]} · ${PDN[f[6]]}`;

  // ---------- a round ----------
  function newRound() {
    const lvl = mode === "test" ? test.L : L;
    for (let tries = 0; tries < 60; tries++) {
      let forms;
      if (lvl.key === "full") {
        const t = pick(lvl.forms); const others = shuf(lvl.forms.filter(f => f[0] !== t[0])).slice(0, N - 1);
        if (others.length < N - 1) continue;
        target = { form: t, text: `${t[1]} · ${LN[t[3]]}`, sub: `${PUS[t[4]]} पुरुषः · ${VAS[t[5]]}वचनम् · ${PDN[t[6]]}` };
        forms = [t, ...others];
      } else {
        const k = KEYIX[lvl.key], val = pick(lvl.vals);
        const yes = lvl.forms.filter(f => f[k] === val), no = lvl.forms.filter(f => f[k] !== val);
        if (!yes.length || no.length < N - 1) continue;
        const t = pick(yes); const seen = new Set([t[0]]), others = [];
        for (const f of shuf(no.slice())) { if (others.length >= N - 1) break; if (!seen.has(f[0])) { seen.add(f[0]); others.push(f); } }
        if (others.length < N - 1) continue;
        target = { form: t, text: tname(lvl.key, val), sub: lvl.key === "l" ? "find the form in this lakāra" : lvl.key === "p" ? "find the form in this puruṣa" : lvl.key === "v" ? "find the form in this vacana" : "find the form in this pada" };
        forms = [t, ...others];
      }
      seg = shuf(forms).map(f => ({ f, state: "" }));
      renderLabels(); $("call").innerHTML = `${target.text}<small>${target.sub}</small>`;
      $("call").classList.remove("flash"); void $("call").offsetWidth; $("call").classList.add("flash");
      return;
    }
  }
  function renderLabels() {
    $("labels").replaceChildren(...seg.map((s, i) => { const d = document.createElement("div"); d.className = "lab"; d.textContent = s.f[0]; s.el = d; return d; }));
    placeLabels();
  }
  const facing = () => { // index of the segment at the bottom of the wheel (180°)
    let best = 0, bd = 999;
    seg.forEach((s, i) => { let a = ((i * 45 + angle) % 360 + 360) % 360; const d = Math.abs(a - 180); if (d < bd) { bd = d; best = i; } });
    return best;
  };
  function placeLabels() {
    $("wheelimg").style.transform = `rotate(${angle}deg)`;
    const f = facingIndex();
    seg.forEach((s, i) => {
      const a = (i * 45 + angle) * Math.PI / 180; // centre of segment i (the lotus panels sit at 0°, 45°, …)
      const r = 38;
      s.el.style.left = (50 + r * Math.sin(a)) + "%"; s.el.style.top = (50 - r * Math.cos(a)) + "%";
      s.el.className = "lab" + (s.state ? " " + s.state : i === f && !flying ? " face" : "");
    });
  }
  // segment centres are offset 22.5° from the spokes; facing() uses the same offset
  // (i*45 + angle + 22.5 ≈ 180 → i*45 + angle ≈ 157.5)
  function facingIndex() { let best = 0, bd = 999; seg.forEach((s, i) => { const a = ((i * 45 + angle) % 360 + 360) % 360; const d = Math.abs(a - 180); if (d < bd) { bd = d; best = i; } }); return best; }

  // ---------- shooting ----------
  function loose() {
    if (state !== "play" || paused || tutOn || flying || !seg.length) return;
    if (mode === "level" && arrows <= 0) return;
    flying = true; shots++; if (mode === "level") arrows--; hud(); SMAudio.sfx("charge");
    const a = $("arrowfly"); a.hidden = false; a.classList.remove("go"); a.style.top = "92%"; void a.offsetWidth; a.classList.add("go"); a.style.top = "79%";
    setTimeout(() => {
      a.hidden = true; a.classList.remove("go");
      const i = facingIndex(), s = seg[i], ok = s.f === target.form || (mode !== "test" && L.key !== "full" && s.f[KEYIX[L.key]] === target.form[KEYIX[L.key]]) || (mode === "test" && test.L.key !== "full" && s.f[KEYIX[test.L.key]] === target.form[KEYIX[test.L.key]]);
      const fx = $("fx"); fx.src = ok ? "art/hit.webp" : "art/miss.webp"; fx.hidden = false; { const fr = $("field").getBoundingClientRect(), lr = s.el.getBoundingClientRect(); fx.style.left = ((lr.left + lr.width / 2 - fr.left) / fr.width * 100) + "%"; fx.style.top = ((lr.top + lr.height / 2 - fr.top) / fr.height * 100) + "%"; }
      fx.style.animation = "none"; void fx.offsetWidth; fx.style.animation = "";
      setTimeout(() => fx.hidden = true, 700);
      if (ok) {
        hits++; s.state = "hit"; SMAudio.sfx("join"); speed += mode === "test" ? 3 : 4;
        toast(`<b>${s.f[0]}</b> · ${describe(s.f)}`, 3600);
        if (hits % 4 === 0) praise(PRAISE[Math.floor(Math.random() * PRAISE.length)]);
        hud();
        setTimeout(() => { flying = false; if (mode === "level" && hits >= L.need) finish("won"); else newRound(); }, 650);
      } else {
        s.state = "miss"; SMAudio.sfx("wrong"); slips.push([s.f, target]);
        const want = mode !== "test" && L.key === "full" ? `the call is ${target.form[0]}` : `the call is ${target.text}`;
        toast(`<b>${s.f[0]}</b> is ${describe(s.f)}; ${want}.`, 6000);
        queueTut("miss");
        setTimeout(() => { s.state = ""; flying = false; hud(); if (mode === "level" && arrows <= 0 && hits < L.need) finish("empty"); }, 700);
      }
    }, FLIGHT * 1000);
  }
  function hud() {
    $("h-level").textContent = mode === "test" ? `TEST · ${Math.ceil(test.left)}s` : `LEVEL ${lv + 1} / ${LEVELS.length}`;
    $("h-stage").textContent = mode === "test" ? "परीक्षा" : STAGES[L.stage].name;
    $("h-hits").textContent = mode === "test" ? `${hits}` : `${hits} / ${L.need}`;
    $("h-arrows").textContent = mode === "test" ? "∞" : `🏹 ${arrows}`;
  }
  let toastT = 0;
  function toast(h, ms = 5000) { $("toast").innerHTML = h; clearTimeout(toastT); if (h) toastT = setTimeout(() => $("toast").innerHTML = "", ms); }
  function praise(t) { const el = $("praise"); el.textContent = t; el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); }

  // ---------- tutorial ----------
  const TUT = {
    start: () => "The herald calls a <b>lakāra</b>. One form on the wheel is in it. The form <b>facing you</b> at the bottom of the wheel is marked; when the right one comes round, <b>loose the arrow</b> (tap the arena, the button, or Space).",
    miss: () => "A miss costs an arrow. Read the message: it gives the full reading of the form you hit. Wait for the right one; the wheel brings it round again."
  };
  function queueTut(k) { if (mode !== "level" || store.seen(k) || tutQueue.includes(k)) return; tutQueue.push(k); if (!tutOn) nextTut(); }
  function nextTut() { const k = tutQueue.shift(); if (!k) { tutOn = false; $("tut").hidden = true; return; } tutOn = true; store.mark(k); $("tut-text").innerHTML = TUT[k](); $("tut").hidden = false; }
  $("tut-ok").onclick = () => nextTut();

  // ---------- flow ----------
  function begin() {
    hits = 0; shots = 0; slips = []; state = "play"; paused = false; flying = false; angle = Math.random() * 360;
    tutQueue = []; tutOn = false; $("tut").hidden = true; $("end").hidden = true;
    const lvl = mode === "test" ? test.L : L; speed = lvl.speed; arrows = lvl.shots;
    show("play-screen"); newRound(); hud(); toast("");
    SMAudio.unlock(); SMAudio.start(mode === "test" ? "hamsadhvani" : RAGAS[L.stage], mode === "test" ? 100 : 84 + L.stage * 4);
    if (mode === "level" && lv === 0) setTimeout(() => queueTut("start"), 500);
  }
  function startLevel(i) { mode = "level"; lv = i; L = LEVELS[i]; test = null; begin(); }
  function startTest() { mode = "test"; test = { left: 180, L: LEVELS[7] }; L = test.L; begin(); }
  function finish(kind) {
    state = kind === "won" ? "won" : "over"; SMAudio.stop(); paused = true;
    const list = $("end-list"); list.replaceChildren(); const seen = new Set();
    for (const [f] of slips) { if (seen.has(f[0])) continue; seen.add(f[0]); const li = document.createElement("li"); li.innerHTML = `<b>${f[0]}</b> · ${describe(f)}`; list.append(li); }
    let tag, title, copy, stars = "", next;
    if (mode === "test") { tag = "TEST COMPLETE"; title = `${hits} target${hits === 1 ? "" : "s"} hit`; copy = `${shots} arrows loosed.` + (slips.length ? " Forms to remember:" : ""); next = "Test again"; SMAudio.sfx("win"); }
    else if (kind === "won") {
      const miss = shots - hits, s = miss === 0 ? 3 : miss <= 2 ? 2 : 1;
      store.set("stars-" + lv, Math.max(s, store.get("stars-" + lv, 0)));
      if (lv >= unlocked && lv < LEVELS.length - 1) { unlocked = lv + 1; store.set("unlocked", unlocked); }
      tag = `LEVEL ${lv + 1} · COMPLETE`; title = "The arena cheers."; stars = "★".repeat(s) + "☆".repeat(3 - s);
      copy = `${hits} hits with ${shots} arrows.` + (slips.length ? " Forms to remember:" : "");
      next = lv < LEVELS.length - 1 ? `Level ${lv + 2}` : "Back to levels"; SMAudio.sfx("win");
    } else { tag = `LEVEL ${lv + 1}`; title = "The quiver is empty."; copy = "Read the herald's call, then wait for its form to face you. These were the misses:"; next = "Try again"; SMAudio.sfx("hurt"); }
    $("end-tag").textContent = tag; $("end-title").textContent = title; $("end-stars").textContent = stars; $("end-copy").textContent = copy;
    $("end-next").textContent = next; $("end-retry").hidden = kind !== "won" || mode === "test"; $("end").hidden = false;
    $("end-next").onclick = () => { if (mode === "test") return startTest(); if (kind === "won") { if (lv < LEVELS.length - 1) startLevel(lv + 1); else { $("end").hidden = true; toMap(); } } else startLevel(lv); };
    $("end-retry").onclick = () => startLevel(lv);
    $("end-map").onclick = () => { $("end").hidden = true; toMap(); };
  }
  function toMap() { renderMap(); show("intro"); }
  function pauseGame() {
    if (paused || $("play-screen").hidden || state !== "play") return; paused = true; SMAudio.stop();
    $("end-tag").textContent = "PAUSED"; $("end-title").textContent = "The wheel stands still."; $("end-stars").textContent = ""; $("end-copy").textContent = "It turns again when you come back."; $("end-list").replaceChildren();
    $("end-next").textContent = "Resume"; $("end-retry").hidden = false; $("end").hidden = false;
    $("end-next").onclick = () => { $("end").hidden = true; paused = false; SMAudio.start(RAGAS[L.stage], 86); };
    $("end-retry").onclick = () => mode === "test" ? startTest() : startLevel(lv); $("end-map").onclick = () => { $("end").hidden = true; toMap(); };
  }
  function frame(now) {
    const dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now;
    if (L && !$("play-screen").hidden && !paused && !tutOn && state === "play") {
      angle = (angle + speed * dt) % 360; if (seg.length) placeLabels();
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
  $("loose").onclick = loose; $("field").addEventListener("pointerdown", e => { if (e.target.closest("button")) return; loose(); });
  document.addEventListener("keydown", e => { if (e.code === "Space" && !$("play-screen").hidden) { e.preventDefault(); loose(); } });
  $("pause").onclick = pauseGame;
  document.addEventListener("visibilitychange", () => { if (document.hidden) pauseGame(); });
  soundLabel(); renderMap(); show("intro"); requestAnimationFrame(frame);
  window.__lv = () => ({ seg, target, state, hits, arrows, L, facingIndex, loose, setAngleTo: i => { angle = ((180 - i * 45) % 360 + 360) % 360; }, aimAt: i => { angle = ((180 - i * 45 - speed * FLIGHT) % 360 + 360) % 360; }, KEYIX, targetIndex: () => seg.findIndex(s => s.f === target.form) });
})();
