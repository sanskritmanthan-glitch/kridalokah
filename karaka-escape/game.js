"use strict";
// Kāraka Escape — set every noun of the sentence to its kāraka to open the door. Sentences in levels.js; music in ../shared/music.js.
(() => {
  const $ = id => document.getElementById(id);
  const LEVELS = KE_DATA.levels, STAGES = KE_DATA.stages;
  const PRAISE = ["साधु!", "उत्तमम्!", "सम्यक्!", "शोभनम्!", "कुशलः!"];
  const RAGAS = ["bhupali", "yaman", "durga", "malkauns", "hamsadhvani"];
  // roles (the keys)
  const ROLES = { K: ["कर्ता", "agent"], M: ["कर्म", "object"], I: ["करणम्", "instrument"], S: ["सम्प्रदानम्", "recipient"], A: ["अपादानम्", "point of departure"], L: ["अधिकरणम्", "locus"], G: ["सम्बन्धः", "relation (ṣaṣṭhī)"], V: ["सम्बोधनम्", "the one called"] };
  const STAGE_KEYS = [["K", "M"], ["K", "M", "I", "L"], ["K", "M", "I", "L", "S", "A"], ["K", "M", "I", "L", "S", "A", "G", "V"], ["K", "M", "I", "L", "S", "A", "G", "V"]];
  // each word type: its role, the rule, the sūtras
  const T = {
    kartr: ["K", "कर्ता · प्रथमा", "स्वतन्त्रः कर्ता · प्रातिपदिकार्थ… प्रथमा", "1.4.54 · 2.3.46", "The independent doer is the kartā. In an active sentence the verb already expresses it, so it stands in the prathamā."],
    anabhi: ["K", "कर्ता · तृतीया (अनुक्ते)", "स्वतन्त्रः कर्ता · कर्तृकरणयोस्तृतीया", "1.4.54 · 2.3.18", "Still the kartā, but in a passive sentence the verb does not express it, so it takes the tṛtīyā."],
    karma: ["M", "कर्म · द्वितीया", "कर्तुरीप्सिततमं कर्म · कर्मणि द्वितीया", "1.4.49 · 2.3.2", "What the doer most wishes to reach by the action is the karma; when the verb does not express it, it takes the dvitīyā."],
    abhik: ["M", "कर्म · प्रथमा (उक्ते)", "कर्तुरीप्सिततमं कर्म · प्रातिपदिकार्थ… प्रथमा", "1.4.49 · 2.3.46", "Still the karma, but in a passive sentence the verb expresses it, so it stands in the prathamā."],
    karana: ["I", "करणम् · तृतीया", "साधकतमं करणम् · कर्तृकरणयोस्तृतीया", "1.4.42 · 2.3.18", "The most effective means of the action is the karaṇa; it takes the tṛtīyā."],
    sampr: ["S", "सम्प्रदानम् · चतुर्थी", "कर्मणा यमभिप्रैति स सम्प्रदानम् · चतुर्थी सम्प्रदाने", "1.4.32 · 2.3.13", "The one the doer means to reach through the object, such as the receiver of a gift, is sampradāna; it takes the caturthī."],
    apad: ["A", "अपादानम् · पञ्चमी", "ध्रुवमपायेऽपादानम् · अपादाने पञ्चमी", "1.4.24 · 2.3.28", "The fixed point from which something moves away is apādāna; it takes the pañcamī."],
    prabhava: ["A", "अपादानम् · पञ्चमी", "भुवः प्रभवः · अपादाने पञ्चमी", "1.4.31 · 2.3.28", "With भू in the sense 'arise', the source where something first appears is apādāna."],
    adhi: ["L", "अधिकरणम् · सप्तमी", "आधारोऽधिकरणम् · सप्तम्यधिकरणे च", "1.4.45 · 2.3.36", "The support or place of the action is adhikaraṇa; it takes the saptamī."],
    shesha: ["G", "सम्बन्धः · षष्ठी", "षष्ठी शेषे", "2.3.50", "A relation that is not a kāraka (owner and owned, parent and child) is śeṣa; it takes the ṣaṣṭhī."],
    sambo: ["V", "सम्बोधनम् · प्रथमा", "सम्बोधने च", "2.3.47", "The person called takes the prathamā in its vocative (sambodhana) form."],
    ruci: ["S", "सम्प्रदानम् · चतुर्थी", "रुच्यर्थानां प्रीयमाणः", "1.4.33", "With verbs of pleasing (रुच्), the one who is pleased is sampradāna. The thing that pleases is the kartā."],
    krudh: ["S", "सम्प्रदानम् · चतुर्थी", "क्रुधद्रुहेर्ष्यासूयार्थानां यं प्रति कोपः", "1.4.37", "With verbs of anger, malice, envy and fault-finding, the person they are aimed at is sampradāna."],
    sprh: ["S", "सम्प्रदानम् · चतुर्थी", "स्पृहेरीप्सितः", "1.4.36", "With स्पृह् (to long for), the thing longed for is sampradāna."],
    bhi: ["A", "अपादानम् · पञ्चमी", "भीत्रार्थानां भयहेतुः", "1.4.25", "With verbs of fearing and of protecting, the cause of fear is apādāna."],
    adhisi: ["M", "कर्म · द्वितीया", "अधिशीङ्स्थासां कर्म", "1.4.46", "With शी, स्था and आस् after अधि, the place becomes karma, not adhikaraṇa."],
    upanv: ["M", "कर्म · द्वितीया", "उपान्वध्याङ्वसः", "1.4.48", "With वस् after उप, अनु, अधि or आङ्, the place becomes karma."],
    akath: ["M", "कर्म · द्वितीया (अकथितम्)", "अकथितं च", "1.4.51", "With दुह्, याच्, प्रच्छ्, नी, ब्रू, शास् and the like, the second object (the cow milked, the person asked) is also karma."]
  };
  const store = {
    get(k, d = 0) { try { const v = localStorage.getItem("ke-" + k); return v === null ? d : Number(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem("ke-" + k, String(v)); } catch {} },
    seen(k) { try { return localStorage.getItem("ke-tut-" + k) === "1"; } catch { return false; } },
    mark(k) { try { localStorage.setItem("ke-tut-" + k, "1"); } catch {} }
  };
  let reviewer = false;
  try { reviewer = /(?:^|;\s*)smrev=1/.test(document.cookie); } catch {}
  let unlocked = reviewer ? LEVELS.length - 1 : store.get("unlocked", 0);
  let L = null, lv = 0, mode = "level", li = 0, nouns = [], picks = [], sel = 0, tries = 3, wrong = 0, slips = [], state = "play";
  let paused = false, tutQueue = [], tutOn = false, last = 0, test = null, lamp = 0, lampMax = 0, busy = false;

  function show(id) {
    for (const s of ["intro", "help", "play-screen"]) $(s).hidden = s !== id;
    $("home").hidden = id !== "play-screen";
    if (id !== "play-screen") SMAudio.stop();
  }
  function renderMap() {
    const map = $("map"); map.replaceChildren(); let fin = 0;
    STAGES.forEach((st, si) => {
      const h = document.createElement("h3"); h.innerHTML = `<span lang="sa">${si + 1}. ${st.name}</span> · ${st.en}<small>${st.desc}</small>`;
      const row = document.createElement("div"); row.className = "row";
      LEVELS.forEach((l, i) => {
        if (l.stage !== si) return;
        const stars = store.get("stars-" + i, 0), b = document.createElement("button"); if (stars) fin++;
        b.innerHTML = `${i + 1}<small>${"★".repeat(stars) || "&nbsp;"}</small>`;
        b.className = (stars ? "done " : "") + (i === unlocked && !stars ? "next" : "");
        b.disabled = i > unlocked; b.title = `Room ${i + 1}`;
        b.onclick = () => startLevel(i); row.append(b);
      });
      map.append(h, row);
    });
    $("progress").textContent = `Rooms escaped: ${fin} / ${LEVELS.length}` + (reviewer ? " · reviewer: all rooms open" : "");
  }

  // ---------- a lock ----------
  const SLOTX = [13.6, 28.2, 42.7, 57.2, 71.7, 86.3];
  function curLock() { return mode === "test" ? test.lock : L.locks[li]; }
  function setupLock() {
    const [toks, en] = curLock();
    nouns = []; toks.forEach((t, i) => { if (t[1]) nouns.push({ i, w: t[0], type: t[1], role: T[t[1]][0] }); });
    picks = nouns.map(() => null); sel = 0;
    let n = 0;
    $("sent").innerHTML = toks.map(t => t[1] ? `<u>${t[0]}</u><sup>${++n}</sup>` : t[0]).join(" ") + "।";
    $("gloss").textContent = en;
    renderLock(); renderKeys(); hud();
  }
  function renderLock() {
    const lock = $("lock"), start = Math.floor((6 - nouns.length) / 2), out = [];
    for (let s = 0; s < 6; s++) {
      const k = s - start, d = document.createElement("div");
      d.style.left = SLOTX[s] + "%"; d.style.top = "49.4%";
      if (k < 0 || k >= nouns.length) { d.className = "slot off"; out.push(d); continue; }
      d.className = "slot" + (k === sel ? " sel" : ""); d.dataset.k = k;
      d.innerHTML = `<span class="n">${k + 1}</span><span class="w">${nouns[k].w}</span><span class="r">${picks[k] ? ROLES[picks[k]][0] : "?"}</span>`;
      d.onclick = () => { if (busy) return; sel = k; renderLock(); };
      out.push(d);
    }
    const hole = document.createElement("button"); hole.className = "keyhole" + (picks.every(Boolean) ? " ready" : ""); hole.title = "Turn the key"; hole.setAttribute("aria-label", "Turn the key"); hole.onclick = check;
    const key = document.createElement("img"); key.src = "art/key.webp"; key.className = "keyimg"; key.alt = ""; key.id = "keyimg";
    lock.replaceChildren(...out, hole, key);
  }
  function renderKeys() {
    const keys = mode === "test" ? STAGE_KEYS[4] : STAGE_KEYS[L.stage];
    $("keys").replaceChildren(...keys.map(r => { const b = document.createElement("button"); b.innerHTML = `${ROLES[r][0]}<small>${ROLES[r][1]}</small>`; b.onclick = () => pick(r); return b; }));
  }
  function pick(r) {
    if (state !== "play" || busy || paused || tutOn) return;
    picks[sel] = r; SMAudio.sfx("charge");
    const nx = picks.findIndex((p, k) => !p && k > sel), any = picks.findIndex(p => !p);
    sel = nx >= 0 ? nx : any >= 0 ? any : sel;
    renderLock();
    if (picks.every(Boolean)) queueTut("turn");
  }
  const why = n => { const t = T[n.type]; return `<b>${n.w}</b> is <b>${t[1]}</b> <small>· ${t[2]} (${t[3]}). ${t[4]}</small>`; };
  function check() {
    if (state !== "play" || busy || paused || tutOn) return;
    if (!picks.every(Boolean)) { toast("Set every slot first: tap a slot, then a kāraka key.", 2600); return; }
    busy = true; const k = $("keyimg"); k.classList.add("turn"); SMAudio.sfx("charge");
    setTimeout(() => {
      const slots = [...document.querySelectorAll(".slot:not(.off)")];
      const bad = nouns.map((n, i) => picks[i] !== n.role ? i : -1).filter(i => i >= 0);
      slots.forEach((s, i) => s.classList.add(bad.includes(i) ? "bad" : "ok"));
      if (!bad.length) {
        SMAudio.sfx("join");
        toast(nouns.map(n => `<b>${n.w}</b> ${ROLES[n.role][0]}`).join(" · "), 4200);
        if (mode === "test") { test.locks++; setTimeout(() => { busy = false; nextTest(); }, 900); return; }
        setTimeout(() => {
          busy = false; li++;
          if (li < L.locks.length) { praise(PRAISE[Math.floor(Math.random() * PRAISE.length)]); setupLock(); }
          else openDoor();
        }, 1000);
      } else {
        wrong++; SMAudio.sfx("wrong");
        for (const i of bad) slips.push(nouns[i]);
        toast(why(nouns[bad[0]]) + (bad.length > 1 ? ` <small>(${bad.length} slots are wrong)</small>` : ""), 9000);
        if (mode === "level") { tries--; hud(); if (tries <= 0) { setTimeout(() => finish("locked"), 1100); return; } }
        setTimeout(() => { busy = false; for (const i of bad) picks[i] = null; sel = bad[0]; renderLock(); }, 1300);
        queueTut("wrong");
      }
    }, 700);
  }
  function openDoor() {
    const d = $("door"); d.hidden = false; d.style.animation = "none"; void d.offsetWidth; d.style.animation = ""; SMAudio.sfx("win");
    setTimeout(() => { d.hidden = true; finish("won"); }, 1500);
  }
  function hud() {
    $("h-level").textContent = mode === "test" ? `TEST · ${Math.ceil(test.left)}s` : `ROOM ${lv + 1} / ${LEVELS.length}`;
    $("h-stage").textContent = mode === "test" ? "परीक्षा" : STAGES[L.stage].name;
    $("h-lock").textContent = mode === "test" ? `${test.locks} opened` : `${li + 1} / ${L.locks.length}`;
    $("h-tries").textContent = mode === "test" ? "∞" : "🗝".repeat(Math.max(0, tries)) + "·".repeat(3 - Math.max(0, tries));
    $("lampbox").hidden = !lampMax;
    if (lampMax) { const f = Math.max(0, lamp / lampMax); $("lamp").style.width = (f * 100) + "%"; $("lamp").className = f < .25 ? "low" : ""; }
  }
  let toastT = 0;
  function toast(h, ms = 4800) { $("toast").innerHTML = h; clearTimeout(toastT); if (h) toastT = setTimeout(() => $("toast").innerHTML = "", ms); }
  function praise(t) { const el = $("praise"); el.textContent = t; el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); }

  // ---------- tutorial ----------
  const TUT = {
    slots: () => "The door is locked by this sentence. Each <b>noun</b> has a slot on the lock. <b>Tap a slot</b>, then tap its <b>kāraka key</b> below: who does the action (कर्ता), and what is acted on (कर्म).",
    turn: () => "Every slot is set. Now <b>turn the key</b>: tap the keyhole on the lock.",
    wrong: () => "A red slot is in the wrong role. The message gives its kāraka and the sūtra. You have <b>three turns</b> of the key in each room.",
    passive: () => "Passive sentences: in <b lang=\"sa\">रामेण रावणः हतः</b> the doer रामेण is in the तृतीया but its role is still <b>कर्ता</b>, and रावणः is still <b>कर्म</b>. Choose the role, not the ending."
  };
  function queueTut(k) { if (mode !== "level" || store.seen(k) || tutQueue.includes(k)) return; tutQueue.push(k); if (!tutOn) nextTut(); }
  function nextTut() { const k = tutQueue.shift(); if (!k) { tutOn = false; $("tut").hidden = true; return; } tutOn = true; store.mark(k); $("tut-text").innerHTML = TUT[k](); $("tut").hidden = false; }
  $("tut-ok").onclick = () => nextTut();

  // ---------- flow ----------
  function setRoom(name) { $("play-screen").style.setProperty("--room", `url(art/room-${name}.webp)`); }
  function begin() {
    li = 0; tries = 3; wrong = 0; slips = []; state = "play"; paused = false; busy = false;
    tutQueue = []; tutOn = false; $("tut").hidden = true; $("end").hidden = true; $("bookview").hidden = true; $("door").hidden = true;
    lampMax = mode === "level" ? L.lamp : 0; lamp = lampMax;
    setRoom(mode === "test" ? "court" : L.room);
    show("play-screen"); setupLock(); toast("");
    SMAudio.unlock(); SMAudio.start(mode === "test" ? "hamsadhvani" : RAGAS[L.stage], mode === "test" ? 96 : 76 + L.stage * 4);
    if (mode === "level") {
      if (lv === 0) setTimeout(() => queueTut("slots"), 400);
      if (L.locks.some(([t]) => t.some(x => x[1] === "anabhi"))) queueTut("passive");
    }
  }
  function startLevel(i) { mode = "level"; lv = i; L = LEVELS[i]; test = null; begin(); }
  const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function startTest() {
    mode = "test"; const pool = shuf(LEVELS.flatMap(l => l.locks));
    test = { left: 180, locks: 0, pool, lock: pool.pop() }; L = { stage: 4, locks: [] }; begin();
  }
  function nextTest() { test.lock = test.pool.length ? test.pool.pop() : shuf(LEVELS.flatMap(l => l.locks)).pop(); setRoom(["court", "library", "kitchen"][test.locks % 3]); setupLock(); }
  function finish(kind) {
    state = kind === "won" ? "won" : "over"; SMAudio.stop(); paused = true;
    const list = $("end-list"); list.replaceChildren(); const seen = new Set();
    for (const n of slips) { if (seen.has(n.w)) continue; seen.add(n.w); const li_ = document.createElement("li"); li_.innerHTML = why(n); list.append(li_); }
    let tag, title, copy, stars = "", next;
    if (mode === "test") { tag = "TEST COMPLETE"; title = `${test.locks} lock${test.locks === 1 ? "" : "s"} opened`; copy = slips.length ? "Roles to remember:" : "Not a single wrong slot!"; next = "Test again"; SMAudio.sfx("win"); }
    else if (kind === "won") {
      const s = wrong === 0 ? 3 : wrong === 1 ? 2 : 1;
      store.set("stars-" + lv, Math.max(s, store.get("stars-" + lv, 0)));
      if (lv >= unlocked && lv < LEVELS.length - 1) { unlocked = lv + 1; store.set("unlocked", unlocked); }
      tag = `ROOM ${lv + 1} · ESCAPED`; title = "The door is open."; stars = "★".repeat(s) + "☆".repeat(3 - s);
      copy = slips.length ? "Roles to remember:" : "Every word in its role at the first turn.";
      next = lv < LEVELS.length - 1 ? `Room ${lv + 2}` : "Back to the rooms";
    } else {
      tag = `ROOM ${lv + 1}`; SMAudio.sfx("hurt"); next = "Try again";
      title = kind === "lamp" ? "The lamp has gone out." : "Locked in.";
      copy = "Ask of each noun: who acts? what is acted on? with what? for whom? from where? where? These were the slips:";
    }
    $("end-tag").textContent = tag; $("end-title").textContent = title; $("end-stars").textContent = stars; $("end-copy").textContent = copy;
    $("end-next").textContent = next; $("end-retry").hidden = kind !== "won" || mode === "test"; $("end").hidden = false;
    $("end-next").onclick = () => { if (mode === "test") return startTest(); if (kind === "won") { if (lv < LEVELS.length - 1) startLevel(lv + 1); else { $("end").hidden = true; toMap(); } } else startLevel(lv); };
    $("end-retry").onclick = () => startLevel(lv);
    $("end-map").onclick = () => { $("end").hidden = true; toMap(); };
  }
  function toMap() { renderMap(); show("intro"); }
  function openRules() {
    const seen = new Set();
    $("book-list").innerHTML = Object.entries(T).filter(([k, t]) => { const key = t[1] + t[2]; if (seen.has(key)) return false; seen.add(key); return true; })
      .map(([k, t]) => `<div><b>${ROLES[t[0]][0]}</b> <i>${t[1]}</i><br>${t[2]} <i>(${t[3]})</i><p>${t[4]}</p></div>`).join("");
    $("bookview").hidden = false; if (!$("play-screen").hidden) paused = true;
  }
  $("book-close").onclick = () => { $("bookview").hidden = true; if (state === "play") paused = false; };
  function pauseGame() {
    if (paused || $("play-screen").hidden || state !== "play") return; paused = true; SMAudio.stop();
    $("end-tag").textContent = "PAUSED"; $("end-title").textContent = "The lock waits."; $("end-stars").textContent = ""; $("end-copy").textContent = "The lamp stops while you are away."; $("end-list").replaceChildren();
    $("end-next").textContent = "Resume"; $("end-retry").hidden = false; $("end").hidden = false;
    $("end-next").onclick = () => { $("end").hidden = true; paused = false; SMAudio.start(RAGAS[L.stage], 80); };
    $("end-retry").onclick = () => mode === "test" ? startTest() : startLevel(lv); $("end-map").onclick = () => { $("end").hidden = true; toMap(); };
  }
  function frame(now) {
    const dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now;
    if (L && !$("play-screen").hidden && !paused && !tutOn && state === "play" && !busy) {
      if (lampMax) { lamp -= dt; if (lamp <= 0) { lamp = 0; hud(); finish("lamp"); } else if (Math.floor(lamp) !== Math.floor(lamp + dt)) hud(); SMAudio.setTension(lamp / lampMax < .3 ? 1 - lamp / lampMax / .3 : 0); }
      if (mode === "test") { test.left -= dt; if (test.left <= 0) { test.left = 0; finish("time"); } else if (Math.floor(test.left) !== Math.floor(test.left + dt)) hud(); }
      SMAudio.setHeart(mode === "level" && tries === 1);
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
  $("rules").onclick = openRules; $("rules-intro").onclick = openRules;
  $("pause").onclick = pauseGame;
  document.addEventListener("visibilitychange", () => { if (document.hidden) pauseGame(); });
  soundLabel(); renderMap(); show("intro"); requestAnimationFrame(frame);
  window.__ke = () => ({ nouns, picks, state, li, L, pick, check, tries });
})();
