"use strict";
// Krīḍālokaḥ sound engine — shared by every game on sanskritmanthan.in/kridalokah/.
// Indian music made in code with the Web Audio API (no audio files to download):
// a tanpura drone, a tabla keherwā rhythm and short rāga phrases, plus game sound effects.
// Tension (an obstacle near, a seal still closed) quickens the rhythm; a heartbeat plays on the last life.
// Developed for jnanamanthan.in by Dr. Mantha Srinivasu with Claude (Anthropic).
const SMAudio = (() => {
  // Rāga scales as semitones above Sa.
  const RAGAS = {
    bhupali: [0, 2, 4, 7, 9],
    malkauns: [0, 3, 5, 8, 10],
    durga: [0, 2, 5, 7, 9],
    hamsadhvani: [0, 2, 4, 7, 11],
    yaman: [0, 2, 4, 6, 7, 9, 11]
  };
  const SA = 146.83; // Sa on D3, a comfortable tanpura pitch
  const hz = (deg, oct = 0) => SA * Math.pow(2, deg / 12 + oct);
  const KEHERWA = ["dha", "ge", "na", "ti", "na", "ka", "dhi", "na"];
  let ctx = null, master, music, fx, noiseBuf = null;
  const MV = 1.5;            // music level (was .5: buried under the recordings)
  let musicOn = true;
  try { musicOn = localStorage.getItem("sm-music") !== "off"; } catch {}
  let on = true, playing = false, timer = null, next = 0, step = 0;
  let scale = RAGAS.bhupali, bpm = 84, tension = 0, target = 0, heart = false, lastNote = 0;
  try { on = localStorage.getItem("sm-sound") !== "off"; } catch {}

  function ensure() {
    if (!ctx) {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) return false;
      ctx = new A();
      master = ctx.createGain(); master.gain.value = on ? 1 : 0;
      // a gentle limiter so louder music and recordings never distort on phone speakers
      const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -10; lim.knee.value = 6; lim.ratio.value = 8; lim.attack.value = .003; lim.release.value = .2;
      master.connect(lim); lim.connect(ctx.destination);
      music = ctx.createGain(); music.gain.value = musicOn ? MV : 0; music.connect(master);
      fx = ctx.createGain(); fx.gain.value = .8; fx.connect(master);
      // A soft echo gives the music a hall-like space.
      const d = ctx.createDelay(); d.delayTime.value = .23;
      const fb = ctx.createGain(); fb.gain.value = .22;
      const wet = ctx.createGain(); wet.gain.value = .22;
      music.connect(d); d.connect(fb); fb.connect(d); d.connect(wet); wet.connect(master);
    }
    if (ctx.state === "suspended") ctx.resume();
    return true;
  }
  function env(node, t, attack, peak, decay) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(.0001, t + attack + decay);
    node.connect(g); return g;
  }
  function tone(f, t, dur, vol, dest, type = "triangle") {
    const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t);
    env(o, t, .008, vol, dur).connect(dest); o.start(t); o.stop(t + dur + .05);
  }
  function noise(t, dur, vol, freq, dest) {
    if (!noiseBuf) {
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * .5, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const s = ctx.createBufferSource(); s.buffer = noiseBuf;
    const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = freq;
    s.connect(bp); env(bp, t, .003, vol, dur).connect(dest); s.start(t); s.stop(t + dur + .05);
  }
  // Tanpura: a bright string through a low-pass filter, plucked Pa–Sa'–Sa'–Sa.
  function tanpura(t, n) {
    const f = hz([7, 12, 12, 0][n % 4], -1);
    const o = ctx.createOscillator(); o.type = "sawtooth"; o.frequency.value = f;
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 850; lp.Q.value = 5;
    o.connect(lp); env(lp, t, .02, .045, 2.4).connect(music); o.start(t); o.stop(t + 2.6);
  }
  // Tabla: bāyāṃ (low, bending), dāyāṃ (tuned ring) and a dry stroke.
  function tabla(t, bol, vol) {
    if (bol === "dha" || bol === "ge" || bol === "dhi") {
      const o = ctx.createOscillator(); o.type = "sine";
      o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(62, t + .25);
      env(o, t, .004, .45 * vol, .3).connect(music); o.start(t); o.stop(t + .36);
    }
    if (bol === "dha" || bol === "dhi" || bol === "na" || bol === "ti") {
      const o = ctx.createOscillator(); o.type = "sine"; o.frequency.setValueAtTime(hz(0, 1), t);
      env(o, t, .002, (bol === "ti" ? .1 : .2) * vol, bol === "ti" ? .07 : .22).connect(music);
      o.start(t); o.stop(t + .3);
    }
    if (bol === "ka") noise(t, .05, .12 * vol, 2600, music);
  }
  // A short rāga phrase: a few steps up or down the scale, plucked like a sitar.
  function phrase(t, sub) {
    let i = lastNote, out = [];
    const len = 3 + Math.floor(Math.random() * 3);
    for (let k = 0; k < len; k++) {
      i = Math.max(0, Math.min(scale.length * 2 - 1, i + (Math.random() < .5 ? -1 : 1) * (1 + (Math.random() < .25))));
      out.push(i);
    }
    lastNote = out[out.length - 1];
    out.forEach((n, k) => {
      const deg = scale[n % scale.length], oct = Math.floor(n / scale.length);
      tone(hz(deg, oct), t + k * sub * 2, sub * 3, .06, music, "triangle");
    });
  }
  function schedule() {
    tension += (target - tension) * .15;
    const sub = 60 / (bpm * (1 + tension * .35)) / 2;
    while (next < ctx.currentTime + .25) {
      const t = next, i = step % 8;
      tabla(t, KEHERWA[i], .8 + tension * .4);
      if (step % 8 === 0) tanpura(t, step / 8);
      if (step % 16 === 0 && Math.random() < .7) phrase(t, sub);
      if (tension > .4) noise(t, .03, .05 * tension, 6000, music); // shaker when danger is near
      if (heart && (i === 0 || i === 1)) {                          // heartbeat on the last life
        const o = ctx.createOscillator(); o.type = "sine"; o.frequency.setValueAtTime(55, t);
        env(o, t, .01, .35, .18).connect(fx); o.start(t); o.stop(t + .25);
      }
      step++; next += sub;
    }
  }
  // Sound effects for game events.
  const SFX = {
    jump(t) { noise(t, .12, .08, 900, fx); },
    charge(t) { tone(hz(0, 1), t, .15, .1, fx, "sine"); tone(hz(7, 1), t + .08, .25, .1, fx, "sine"); },
    cast(t) { noise(t, .18, .1, 1800, fx); tone(hz(7, 1), t, .12, .05, fx, "triangle"); },
    join(t) { [0, 4, 7, 12, 16].forEach((d, k) => tone(hz(d, 1), t + k * .07, .5, .09, fx, "sine")); },
    wrong(t) { tone(hz(3, 0), t, .25, .1, fx, "triangle"); tone(hz(0, 0), t + .14, .35, .1, fx, "triangle"); },
    hurt(t) { tone(70, t, .3, .35, fx, "sine"); noise(t, .2, .15, 400, fx); tone(hz(1, 0), t + .1, .5, .07, fx, "triangle"); },
    cross(t) { tone(hz(12, 1), t, 1.2, .08, fx, "sine"); tone(hz(19, 1), t, 1.2, .04, fx, "sine"); },
    stage(t) { [0, 7, 12].forEach((d, k) => tone(hz(d, 1), t + k * .12, .4, .1, fx, "triangle")); },
    win(t) { [0, 4, 7, 12, 7, 12, 16, 19, 24].forEach((d, k) => tone(hz(d, 1), t + k * .11, .6, .09, fx, "triangle")); }
  };
  // ---- Recorded sounds (public-domain recordings in /sounds/) and the spoken voice ----
  const BASE = "/sounds/", BUF = {}, LOADING = {};
  let amb = null, ambName = "", annTimer = null, lastVoice = 0, ambBus = null;
  function load(n) {
    if (BUF[n] || LOADING[n] || !ctx) return LOADING[n];
    return LOADING[n] = fetch(BASE + n + ".mp3").then(r => r.ok ? r.arrayBuffer() : Promise.reject())
      .then(b => new Promise((res, rej) => ctx.decodeAudioData(b, res, rej))).then(d => (BUF[n] = d)).catch(() => null);
  }
  function play(n, vol = 1, delay = 0, rate = 1) {
    if (!ctx || !on) return false;
    const b = BUF[n]; if (!b) { load(n); return false; }
    const s = ctx.createBufferSource(); s.buffer = b; s.playbackRate.value = rate;
    const g = ctx.createGain(); g.gain.value = vol; s.connect(g); g.connect(fx);
    s.start(ctx.currentTime + .01 + delay); return true;
  }
  const VOICE = {
    right: ["v-sadhu", "v-uttamam", "v-shobhanam", "v-samyak"],
    great: ["v-atishobhanam", "v-adbhutam"],
    wrong: ["v-na", "v-punah"],
    win: ["v-vijayah"], lose: ["v-mabhaishih"]
  };
  const pick = a => a[(Math.random() * a.length) | 0];
  const VTEXT = { "v-sadhu": "साधु!", "v-uttamam": "उत्तमम्!", "v-shobhanam": "शोभनम्!", "v-samyak": "सम्यक्!", "v-atishobhanam": "अति शोभनम्!",
    "v-adbhutam": "अद्भुतम्!", "v-vijayah": "विजयः!", "v-na": "न, पुनः पश्य", "v-punah": "पुनः प्रयतस्व", "v-mabhaishih": "मा भैषीः!" };
  function say(kind, delay = 0, force = false) {
    const now = performance.now();
    if (!force && now - lastVoice < 2200) return null;     // never chatter: at most one phrase every 2 s
    const l = VOICE[kind]; if (!l || !on) return null; const k = pick(l);
    lastVoice = now; play(k, .9, delay);
    if (musicOn && music) { const t = ctx.currentTime + delay; music.gain.setTargetAtTime(MV * .45, t, .05); music.gain.setTargetAtTime(MV, t + 1.1, .25); }
    return k;
  }
  // A speech bubble beside a game character, showing the word it speaks.
  function bubble(el, text, good = true) {
    if (!el || !text || !el.getBoundingClientRect) return;
    const r = el.getBoundingClientRect(); if (!r.width) return;
    const b = document.createElement("div"); b.textContent = text; b.className = "sm-bubble";
    Object.assign(b.style, { position: "fixed", zIndex: 70, left: Math.max(6, Math.min(innerWidth - 150, r.left + r.width / 2 - 60)) + "px",
      top: Math.max(6, r.top - 44) + "px", padding: "6px 12px", borderRadius: "16px", background: good ? "#fffdf2" : "#fff1ee",
      color: good ? "#2f5d12" : "#a12a12", font: "800 18px 'Noto Serif Devanagari','Noto Sans Devanagari',sans-serif", boxShadow: "0 4px 12px rgba(0,0,0,.3)",
      border: "2px solid " + (good ? "#9bd36a" : "#f0a090"), pointerEvents: "none", whiteSpace: "nowrap", transform: "scale(.6)", opacity: "0",
      transition: "transform .18s, opacity .18s" });
    document.body.appendChild(b); requestAnimationFrame(() => { b.style.transform = "scale(1)"; b.style.opacity = "1"; });
    setTimeout(() => { b.style.opacity = "0"; setTimeout(() => b.remove(), 250); }, 1500);
  }
  const CORE = ["right", "wrong", "win", "lose", "star", "tap", "coin", "whoosh", "tick", "jump",
    "v-sadhu", "v-uttamam", "v-shobhanam", "v-samyak", "v-atishobhanam", "v-adbhutam", "v-na", "v-punah", "v-vijayah", "v-mabhaishih"];
  // One call per game event: a sound, and (spaced out) a spoken word.
  // el (optional): the game character who "speaks" — a bubble shows the word.
  function event(kind, el, quiet) {
    if (!ctx || !on) return;
    let k = null;
    if (kind === "right") { quiet || play("right", .8) || SFX.join(ctx.currentTime + .01); k = say("right", .15); }
    else if (kind === "great") { play("star") || SFX.stage(ctx.currentTime + .01); k = say("great", .2, true); }
    else if (kind === "wrong") { quiet || play("wrong", .7) || SFX.wrong(ctx.currentTime + .01); k = say("wrong", .25); }
    else if (kind === "win") { play("win") || SFX.win(ctx.currentTime + .01); k = say("win", 1.1, true); }
    else if (kind === "lose") { play("lose") || SFX.wrong(ctx.currentTime + .01); k = say("lose", 1.3, true); }
    else play(kind);
    if (k && el) setTimeout(() => bubble(el, VTEXT[k], kind !== "wrong" && kind !== "lose"), kind === "win" || kind === "lose" ? 1100 : 150);
  }
  // A looping background scene sound (waves, market, rain, fire, train, conveyor).
  function ambient(n, vol = .55) {
    if (!ensure()) return; ambName = n;
    if (!ambBus) { ambBus = ctx.createGain(); ambBus.connect(master); }
    ambBus.gain.value = musicOn ? vol : 0;
    const go = () => { if (ambName !== n || amb) return; const b = BUF["amb-" + n]; if (!b) return;
      amb = ctx.createBufferSource(); amb.buffer = b; amb.loop = true; amb.connect(ambBus); amb.start(); };
    if (BUF["amb-" + n]) go(); else { const p = load("amb-" + n); p && p.then(go); }
  }
  function stopAmbient() { ambName = ""; if (amb) { try { amb.stop(); } catch {} amb = null; } }
  // Station-style announcements every so often: a chime, then a Sanskrit line.
  function announce(list, opts = {}) {
    stopAnnounce(); if (!list || !list.length) return;
    const lo = opts.min || 18, hi = opts.max || 34, chime = opts.chime;
    list.forEach(load); chime && load(chime);
    const fire = () => {
      if (on && musicOn && document.visibilityState === "visible") {
        let d = 0; if (chime && play(chime, .7)) d = .9; play(pick(list), 1, d);
      }
      annTimer = setTimeout(fire, (lo + Math.random() * (hi - lo)) * 1000);
    };
    annTimer = setTimeout(fire, (opts.first || 4) * 1000);
  }
  function stopAnnounce() { clearTimeout(annTimer); annTimer = null; }
  function setMusic(v) {
    musicOn = !!v; try { localStorage.setItem("sm-music", musicOn ? "on" : "off"); } catch {}
    if (ctx) { music.gain.setTargetAtTime(musicOn ? MV : 0, ctx.currentTime, .05); if (ambBus) ambBus.gain.setTargetAtTime(musicOn ? .55 : 0, ctx.currentTime, .05); }
  }
  return {
    isOn: () => on,
    unlock: () => { const ok = ensure(); if (ok) CORE.forEach(load); return ok; },
    start(ragaName, tempo) {
      if (!ensure()) return;
      if (ragaName) { scale = RAGAS[ragaName] || RAGAS.bhupali; bpm = tempo || 84; }
      if (playing) return;
      playing = true; next = ctx.currentTime + .08; step = 0;
      timer = setInterval(schedule, 60);
    },
    stop() { playing = false; clearInterval(timer); timer = null; },
    setTension(x) { target = Math.max(0, Math.min(1, x)); },
    setHeart(b) { heart = !!b; },
    sfx(name) {
      if (!ctx || !on) return;
      const M = { join: "right", stage: "great", win: "win", wrong: "wrong", hurt: "wrong" };
      if (M[name]) { if (name === "hurt") SFX.hurt(ctx.currentTime + .01); return event(M[name]); }
      const R = { charge: "whoosh", cast: "whoosh", jump: "jump", tick: "tick", cross: "star" };
      if (R[name] && play(R[name], .8)) return;
      if (SFX[name]) SFX[name](ctx.currentTime + .01);
    },
    play, say, event, bubble, ambient, stopAmbient, announce, stopAnnounce,
    preload(list) { if (ensure()) (list || []).forEach(load); },
    musicOn: () => musicOn, setMusic,
    // A game with its own sound switch: follow it without changing the saved choice elsewhere.
    setOn(v) { v = !!v; if (v === on) return; on = v; if (ctx) master.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, .05); },
    // Music on from the player's first tap (phones allow sound only after a tap); a scene sound and announcements if given.
    auto(raga, tempo, opts = {}) {
      const go = () => {
        removeEventListener("pointerdown", go, true); removeEventListener("keydown", go, true);
        if (!ensure()) return; CORE.concat(opts.preload || []).forEach(load);
        if (musicOn) this.start(raga, tempo);
        if (opts.ambient) ambient(opts.ambient, opts.ambientVol);
        if (opts.announce) announce(opts.announce, opts);
      };
      addEventListener("pointerdown", go, true); addEventListener("keydown", go, true);
    },
    // A small round sound button: all on → effects only → silent.
    button(where) {
      const b = document.createElement("button"); b.className = "sm-snd"; b.type = "button";
      const show = () => { b.textContent = !on ? "🔇" : musicOn ? "🔊" : "🔉"; b.title = !on ? "Sound off" : musicOn ? "Music and sounds on" : "Sounds only (music off)"; };
      b.onclick = e => { e.stopPropagation(); ensure();
        if (on && musicOn) setMusic(false); else if (on) { this.toggle(); } else { this.toggle(); setMusic(true); if (!playing) this.start(); }
        show(); };
      Object.assign(b.style, { position: "fixed", left: "10px", bottom: "10px", zIndex: 60, width: "40px", height: "40px", borderRadius: "50%", border: "0",
        background: "rgba(20,14,40,.72)", color: "#fff", fontSize: "19px", cursor: "pointer", boxShadow: "0 3px 10px rgba(0,0,0,.35)" });
      show(); (where || document.body).appendChild(b); return b;
    },
    toggle() {
      on = !on;
      try { localStorage.setItem("sm-sound", on ? "on" : "off"); } catch {}
      if (ensure()) master.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, .05);
      return on;
    }
  };
})();
window.SMAudio = SMAudio;
