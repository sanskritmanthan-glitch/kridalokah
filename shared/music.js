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
  let on = true, playing = false, timer = null, next = 0, step = 0;
  let scale = RAGAS.bhupali, bpm = 84, tension = 0, target = 0, heart = false, lastNote = 0;
  try { on = localStorage.getItem("sm-sound") !== "off"; } catch {}

  function ensure() {
    if (!ctx) {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) return false;
      ctx = new A();
      master = ctx.createGain(); master.gain.value = on ? 1 : 0; master.connect(ctx.destination);
      music = ctx.createGain(); music.gain.value = .5; music.connect(master);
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
  return {
    isOn: () => on,
    unlock: () => ensure(),
    start(ragaName, tempo) {
      if (!ensure()) return;
      scale = RAGAS[ragaName] || RAGAS.bhupali; bpm = tempo || 84;
      if (playing) return;
      playing = true; next = ctx.currentTime + .08; step = 0;
      timer = setInterval(schedule, 60);
    },
    stop() { playing = false; clearInterval(timer); timer = null; },
    setTension(x) { target = Math.max(0, Math.min(1, x)); },
    setHeart(b) { heart = !!b; },
    sfx(name) { if (ctx && on && SFX[name]) SFX[name](ctx.currentTime + .01); },
    toggle() {
      on = !on;
      try { localStorage.setItem("sm-sound", on ? "on" : "off"); } catch {}
      if (ensure()) master.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, .05);
      return on;
    }
  };
})();
