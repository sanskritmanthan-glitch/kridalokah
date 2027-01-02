// Kalālokaḥ player: adaptive quality, two caption languages at once, scenes, resume, keyboard and touch.
import { SUB_NAMES } from "/shared/films-data.js?v=20270101e";
const I = {
  play: '<path d="M7 4.5v15l13-7.5z"/>', pause: '<path d="M6 4.5h4.2v15H6zM13.8 4.5H18v15h-4.2z"/>',
  back: '<path d="M12 5V1.6L6.6 6 12 10.4V7a6 6 0 1 1-6 6H4a8 8 0 1 0 8-8z"/><text x="12" y="16.2">10</text>',
  fwd: '<path d="M12 5V1.6L17.4 6 12 10.4V7a6 6 0 1 0 6 6h2a8 8 0 1 1-8-8z"/><text x="12" y="16.2">10</text>',
  vol: '<path d="M4 9v6h4l5 4.5v-15L8 9zM15.5 8.2v7.6a4.2 4.2 0 0 0 0-7.6zM15.5 4.6v2a6 6 0 0 1 0 10.8v2a8 8 0 0 0 0-14.8z"/>',
  mute: '<path d="M4 9v6h4l5 4.5v-15L8 9zM21.5 9.9 20.1 8.5 18 10.6l-2.1-2.1-1.4 1.4 2.1 2.1-2.1 2.1 1.4 1.4 2.1-2.1 2.1 2.1 1.4-1.4-2.1-2.1z"/>',
  cc: '<path d="M3 5h18v14H3zm2 2v10h14V7zm2 4h5v2H7zm7 0h3v2h-3zm-7 3h3v1.6H7zm5 0h5v1.6h-5z" fill-rule="evenodd"/>',
  list: '<path d="M4 6h3v3H4zm5 .5h11v2H9zM4 11h3v3H4zm5 .5h11v2H9zM4 16h3v3H4zm5 .5h11v2H9z"/>',
  gear: '<path d="M10.3 2h3.4l.5 2.6 1.9.8 2.2-1.5 2.4 2.4-1.5 2.2.8 1.9 2.6.5v3.4l-2.6.5-.8 1.9 1.5 2.2-2.4 2.4-2.2-1.5-1.9.8-.5 2.6h-3.4l-.5-2.6-1.9-.8-2.2 1.5-2.4-2.4 1.5-2.2-.8-1.9-2.6-.5v-3.4l2.6-.5.8-1.9-1.5-2.2 2.4-2.4 2.2 1.5 1.9-.8zM12 8.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8z" fill-rule="evenodd"/>',
  full: '<path d="M4 4h6v2.2H6.2V10H4zm10 0h6v6h-2.2V6.2H14zM4 14h2.2v3.8H10V20H4zm13.8 0H20v6h-6v-2.2h3.8z"/>',
  exit: '<path d="M7.8 4H10v6H4V7.8h3.8zM14 4h2.2v3.8H20V10h-6zM4 14h6v6H7.8v-3.8H4zm10 0h6v2.2h-3.8V20H14z"/>'
};
const svg = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const mmss = s => { s = Math.max(0, Math.floor(s || 0)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = String(s % 60).padStart(2, "0"); return h ? `${h}:${String(m).padStart(2, "0")}:${x}` : `${m}:${x}`; };
const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const lib = () => window.Hls ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement("script"); s.src = "/shared/hls.light.min.js"; s.onload = ok; s.onerror = no; document.head.append(s); });

// The subtitle menu on the picture (the owner, 31 Dec 2026): Sanskrit in the middle above, then three columns of five: the ten
// Indian languages in two, the five of other countries in the third, each in alphabetical order of the English names. No "off" button: a film starts without
// subtitles, and a chosen language is taken away by choosing it again.
const COLS = [["bn", "gu", "hi", "kn", "ml"], ["mr", "or", "pa", "ta", "te"], ["en", "fr", "de", "ja", "es"]];
const SUB_NOTE = "Choose any one language, alone or together with Sanskrit.<br>Tap it again to remove it.";
export async function mount(box, { film, src, t, poster, next, full: toFull, subs: subAt = l => `/api/film/${film.id}/${l}.vtt?t=${t}` }) {
  const pk = "film-at-" + film.id;
  const isTrailer = typeof film.trailer === "string";   // a film that has a trailer carries trailer: true; the trailer itself carries its closing words
  box.classList.add("fp");
  box.innerHTML = `
  <video playsinline preload="metadata" poster="${poster}" disableremoteplayback controlslist="nodownload noremoteplayback" aria-label="${film.en}"></video>
  <div class="fp-mark" aria-hidden="true">kridalokah.in</div>
  <div class="fp-cap" aria-live="off"></div>
  <div class="fp-spin" hidden></div><div class="fp-hint l">−10</div><div class="fp-hint r">+10</div>
  ${!isTrailer && film.mins
    ? `<button class="fp-big say" aria-label="Watch free, ${film.mins} minutes">${svg("play")}<span>Watch free · ${film.mins < 60 ? film.mins + " min" : Math.floor(film.mins / 60) + " h " + film.mins % 60 + " min"}</span></button>`
    : `<button class="fp-big" aria-label="Play">${svg("play")}</button>`}
  <div class="fp-msg" hidden></div>
  <div class="fp-ui">
    <div class="fp-title"><b>${film.sa}</b> <span>${film.en}</span></div>
    <div class="fp-bar" role="slider" tabindex="0" aria-label="Position" aria-valuemin="0"><i class="buf"></i><i class="pos"></i><i class="knob"></i><span class="tip"></span></div>
    <div class="fp-row">
      <button data-a="play" aria-label="Play">${svg("play")}</button>
      <button data-a="back" aria-label="Back 10 seconds">${svg("back")}</button>
      <button data-a="fwd" aria-label="Forward 10 seconds">${svg("fwd")}</button>
      <button data-a="mute" aria-label="Mute">${svg("vol")}</button><input class="fp-vol" type="range" min="0" max="1" step=".05" aria-label="Volume">
      <span class="fp-time">0:00 / 0:00</span><span class="gap"></span>
      ${film.chapters.length ? `<button data-a="scenes" aria-label="Scenes" aria-expanded="false">${svg("list")}</button>` : ""}
      ${film.subs.length ? `<button data-a="cc" class="cc" aria-label="Subtitles" aria-expanded="false">${svg("cc")}<span>Subtitles</span></button>` : ""}
      <button data-a="set" aria-label="Quality and speed" aria-expanded="false">${svg("gear")}</button>
      <button data-a="full" aria-label="Full screen">${svg("full")}</button>
    </div>
  </div>
  <div class="fp-menu" hidden></div>`;
  const q = s => box.querySelector(s), v = q("video"), menu = q(".fp-menu"), bar = q(".fp-bar"), msg = q(".fp-msg");
  const btn = a => box.querySelector(`[data-a=${a}]`);
  let hls = null, retry = 0;
  const say = (h) => { msg.innerHTML = h; msg.hidden = !h; };

  // ---- source ----
  await lib().catch(() => {});
  if (window.Hls && Hls.isSupported()) {
    hls = new Hls({ capLevelToPlayerSize: true, maxBufferLength: 40, backBufferLength: 30, startLevel: -1 });
    hls.on(Hls.Events.ERROR, (_, d) => {
      if (!d.fatal) return;
      if (d.type === "networkError" && retry++ < 4) { setTimeout(() => hls.startLoad(), 1200 * retry); return; }
      if (d.type === "mediaError" && retry++ < 4) { hls.recoverMediaError(); return; }
      put(pk, v.currentTime);
      say(`<p>The film stopped loading. Your place is saved.</p><button class="btn play" onclick="location.reload()">Try again</button>`);
    });
    hls.on(Hls.Events.FRAG_LOADED, () => { retry = 0; });
    hls.loadSource(src); hls.attachMedia(v);
  } else if (v.canPlayType("application/vnd.apple.mpegurl")) v.src = src;
  else { say("<p>This browser cannot play the film. Please open the page in a current Chrome, Edge, Safari or Firefox.</p>"); return; }

  // ---- captions: none at first. The viewer may choose Sanskrit, one other language, or Sanskrit with one other ----
  const always = [];
  let on = [];
  const tracks = {};
  for (const l of [...always, ...film.subs]) {
    const e = document.createElement("track"); e.kind = "subtitles"; e.srclang = l; e.label = SUB_NAMES[l] || l; e.src = subAt(l);
    v.append(e); tracks[l] = e.track; e.track.mode = "disabled"; e.track.oncuechange = draw;
  }
  const native = () => v.webkitDisplayingFullscreen;
  function subs() { for (const l in tracks) tracks[l].mode = always.includes(l) || on.includes(l) ? (native() ? "showing" : "hidden") : "disabled"; btn("cc")?.classList.toggle("on", !!on.length); draw(); }
  const choose = x => { on = on.includes(x) ? on.filter(l => l !== x) : x === "sa" ? ["sa", ...on] : [...on.filter(l => l === "sa"), x]; subs(); };
  function draw() {
    const c = q(".fp-cap"); c.textContent = "";
    for (const l of [...always, ...on]) for (const cue of tracks[l]?.activeCues || []) { const d = document.createElement("div"); d.lang = l; d.textContent = cue.text.replace(/<[^>]+>/g, ""); c.append(d); }
  }

  // ---- play state ----
  const toggle = () => v.paused ? v.play().catch(() => {}) : v.pause();
  const skip = s => { v.currentTime = Math.min(Math.max(0, v.currentTime + s), v.duration || 0); wake(); const h = q(s < 0 ? ".fp-hint.l" : ".fp-hint.r"); h.classList.remove("go"); void h.offsetWidth; h.classList.add("go"); };
  let idle = 0;
  function wake() { box.classList.remove("quiet"); clearTimeout(idle); idle = setTimeout(() => { if (!v.paused && menu.hidden) box.classList.add("quiet"); }, 2800); }
  const state = () => {
    const p = v.paused; box.classList.toggle("playing", !p); document.body.classList.toggle("lights-down", !p);
    btn("play").innerHTML = svg(p ? "play" : "pause"); btn("play").setAttribute("aria-label", p ? "Play" : "Pause"); q(".fp-big").hidden = !p; wake();
  };
  // The words on the gold button are for the first look only; once the film has run, a pause shows the round button.
  v.addEventListener("play", () => { const b = q(".fp-big.say"); if (b) { b.classList.remove("say"); b.querySelector("span").remove(); b.setAttribute("aria-label", "Play"); } });
  v.addEventListener("play", () => { say(""); state(); }); v.addEventListener("pause", () => { state(); put(pk, v.currentTime); });
  v.addEventListener("waiting", () => q(".fp-spin").hidden = false);
  for (const e of ["playing", "canplay", "seeked", "error"]) v.addEventListener(e, () => q(".fp-spin").hidden = true);
  v.addEventListener("loadedmetadata", () => {
    bar.setAttribute("aria-valuemax", Math.floor(v.duration)); marks(); tick();
    const at = get(pk, 0);
    if (!isTrailer && at > 20 && at < v.duration - 30) {
      say(`<p>You stopped at ${mmss(at)}.</p><button class="btn play" data-r="1">Continue</button> <button class="btn ghost" data-r="0">From the beginning</button>`);
      q(".fp-big").hidden = true;
      msg.onclick = e => { const b = e.target.closest("[data-r]"); if (!b) return; if (b.dataset.r === "1") v.currentTime = at; msg.onclick = null; v.play().catch(() => {}); };
    }
  });
  let saved = 0;
  function tick() {
    const d = v.duration || 0, p = d ? v.currentTime / d * 100 : 0;
    q(".pos").style.width = p + "%"; q(".knob").style.left = p + "%";
    if (v.buffered.length) q(".buf").style.width = (d ? v.buffered.end(v.buffered.length - 1) / d * 100 : 0) + "%";
    q(".fp-time").textContent = `${mmss(v.currentTime)} / ${mmss(d)}`;
    bar.setAttribute("aria-valuenow", Math.floor(v.currentTime)); bar.setAttribute("aria-valuetext", mmss(v.currentTime));
    if (Math.abs(v.currentTime - saved) > 5) { saved = v.currentTime; if (!v.paused) put(pk, saved); }
  }
  v.addEventListener("timeupdate", tick); v.addEventListener("progress", tick); addEventListener("pagehide", () => v.currentTime > 5 && !v.ended && put(pk, v.currentTime));
  v.addEventListener("ended", () => {
    put(pk, 0); state(); q(".fp-big").hidden = true;
    say(`<p class="fin">${isTrailer ? film.sa : `॥ इति ${film.sa} ॥`}</p>${isTrailer ? `<p>${film.trailer}</p>` : ""}${toFull ? `<div class="two"><button class="btn play" data-full>Watch the full movie</button><button class="btn ghost" data-again>Trailer again</button></div>` : `<button class="btn play" data-again>Watch again</button>`}${next ? ` <a class="btn ghost" href="${next.href || "/films/" + next.id}">${next.en}</a>` : ""}`);
    if (toFull) msg.querySelector("[data-full]").onclick = toFull;
    msg.querySelector("[data-again]").onclick = () => { v.currentTime = 0; v.play(); };
  });

  // ---- timeline ----
  const at = e => { const r = bar.getBoundingClientRect(); return Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * (v.duration || 0); };
  const scene = s => film.chapters.filter(c => c.at <= s).pop();
  function marks() { for (const c of film.chapters) if (c.at > 0) { const m = document.createElement("i"); m.className = "mk"; m.style.left = c.at / v.duration * 100 + "%"; bar.append(m); } }
  let drag = false;
  bar.addEventListener("pointerdown", e => { drag = true; bar.setPointerCapture(e.pointerId); v.currentTime = at(e); });
  bar.addEventListener("pointermove", e => { const s = at(e), tip = q(".tip"), c = scene(s); tip.textContent = mmss(s) + (c ? " · " + c.en : ""); tip.style.left = Math.min(92, Math.max(8, s / (v.duration || 1) * 100)) + "%"; if (drag) { v.currentTime = s; wake(); } });
  for (const e of ["pointerup", "pointercancel"]) bar.addEventListener(e, () => drag = false);

  // ---- menus ----
  let open = "";
  function show(k) {
    open = open === k ? "" : k; menu.hidden = !open;
    for (const b of box.querySelectorAll("[aria-expanded]")) b.setAttribute("aria-expanded", b.dataset.a === open);
    if (!open) return wake();
    const item = (g, val, label, sel) => `<button data-g="${g}" data-v="${val}" aria-pressed="${!!sel}">${label}</button>`;
    if (k === "scenes") { const c = scene(v.currentTime); menu.innerHTML = `<h4>Scenes</h4>` + film.chapters.map(x => item("at", x.at, `<b>${x.sa}</b> ${x.en}<small>${mmss(x.at)}</small>`, x === c)).join(""); }
    menu.classList.toggle("cc3", k === "cc");
    if (k === "cc") {
      const sub = l => item("sub", l, `<span lang="${l}">${SUB_NAMES[l]}</span>`, on.includes(l)), rest = film.subs.filter(l => l !== "sa" && !COLS.flat().includes(l));
      menu.innerHTML = `<h4>Subtitles</h4><button class="x" data-g="close" aria-label="Close">✕</button>` + (film.subs.includes("sa") ? `<div class="sa">${sub("sa")}</div>` : "")
        + `<div class="cols">${COLS.map((c, i) => [...c, ...(i === 2 ? rest : [])].filter(l => film.subs.includes(l))).filter(c => c.length).map(c => `<div>${c.map(sub).join("")}</div>`).join("")}</div><p>${SUB_NOTE}</p>`;
    }
    if (k === "set") {
      const L = hls ? hls.levels.map((x, i) => [i, x.height]).sort((a, b) => b[1] - a[1]) : [];
      menu.innerHTML = (L.length > 1 ? `<h4>Quality</h4>` + item("q", -1, "Auto" + (hls.autoLevelEnabled && hls.levels[hls.currentLevel] ? ` (${hls.levels[hls.currentLevel].height}p)` : ""), hls.autoLevelEnabled) + L.map(([i, h]) => item("q", i, h + "p" + (h <= 480 ? " · saves data" : ""), !hls.autoLevelEnabled && hls.currentLevel === i)).join("") : "")
        + `<h4>Speed</h4>` + [.75, 1, 1.25, 1.5].map(s => item("sp", s, s === 1 ? "Normal" : s + "×", v.playbackRate === s)).join("");
    }
  }
  menu.addEventListener("click", e => {
    const b = e.target.closest("[data-g]"); if (!b) return; const { g, v: x } = b.dataset, k = open;
    if (g === "close") return show(k);
    if (g === "at") { v.currentTime = +x; v.play().catch(() => {}); return show(k); }
    if (g === "sub") choose(x);
    if (g === "q") { hls.capLevelToPlayerSize = +x < 0; hls.nextLevel = +x; if (+x < 0) hls.autoLevelCapping = -1; b.parentNode.querySelectorAll("[data-g=q]").forEach(y => y.setAttribute("aria-pressed", y === b)); return; }
    if (g === "sp") v.playbackRate = +x;
    const was = document.activeElement === b; open = ""; show(k);
    if (was) [...menu.querySelectorAll("[data-g]")].find(y => y.dataset.g === g && y.dataset.v === x)?.focus({ preventScroll: true });
  });

  // ---- full screen (iPhone uses its own) ----
  const isFull = () => document.fullscreenElement === box || document.webkitFullscreenElement === box;
  async function full() {
    if (isFull()) return (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    if (box.requestFullscreen) { await box.requestFullscreen().catch(() => {}); try { await screen.orientation.lock("landscape"); } catch {} }
    else if (box.webkitRequestFullscreen) box.webkitRequestFullscreen();
    else v.webkitEnterFullscreen?.();
  }
  for (const e of ["fullscreenchange", "webkitfullscreenchange"]) document.addEventListener(e, () => btn("full").innerHTML = svg(isFull() ? "exit" : "full"));
  for (const e of ["webkitbeginfullscreen", "webkitendfullscreen"]) v.addEventListener(e, () => setTimeout(subs, 50));

  // ---- sound ----
  const vol = q(".fp-vol"); v.volume = get("film-vol", 1); vol.value = v.volume;
  vol.oninput = () => { v.volume = +vol.value; v.muted = !v.volume; };
  v.addEventListener("volumechange", () => { const m = v.muted || !v.volume; btn("mute").innerHTML = svg(m ? "mute" : "vol"); btn("mute").setAttribute("aria-label", m ? "Sound on" : "Mute"); vol.value = v.muted ? 0 : v.volume; if (v.volume) put("film-vol", v.volume); });

  // ---- buttons, touch, keyboard ----
  const act = { play: toggle, back: () => skip(-10), fwd: () => skip(10), mute: () => { v.muted = !v.muted; }, full, scenes: () => show("scenes"), cc: () => show("cc"), set: () => show("set") };
  q(".fp-row").addEventListener("click", e => { const b = e.target.closest("[data-a]"); if (b) { act[b.dataset.a](); wake(); } });
  q(".fp-big").onclick = toggle;
  let last = 0, one = 0;
  v.addEventListener("click", e => {
    if (open) return show(open);
    if (e.pointerType === "mouse") { clearTimeout(one); if (e.detail > 1) return full(); one = setTimeout(toggle, 220); return; }
    const now = Date.now(), r = v.getBoundingClientRect(), x = (e.clientX - r.left) / r.width;
    if (now - last < 320 && (x < .35 || x > .65)) { skip(x < .5 ? -10 : 10); last = now; return; }
    last = now; if (box.classList.contains("quiet") || v.paused) wake(); else box.classList.add("quiet");
  });
  box.addEventListener("pointermove", e => e.pointerType === "mouse" && wake());
  box.addEventListener("focusin", wake);
  box.addEventListener("contextmenu", e => e.preventDefault());
  addEventListener("keydown", e => {
    if (!box.getClientRects().length) return;      // the film and its trailer share a page: only the one on view listens
    if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && e.target.type !== "range") return;
    const k = e.key.toLowerCase(), onBtn = /^(BUTTON|A)$/.test(e.target.tagName);
    const m = { k: toggle, arrowleft: () => skip(-10), arrowright: () => skip(10), m: act.mute, f: full, c: () => film.subs.length && show("cc"), escape: () => open && show(open),
      arrowup: () => isFull() && (v.volume = Math.min(1, v.volume + .1)), arrowdown: () => isFull() && (v.volume = Math.max(0, v.volume - .1)) };
    if (k === " " && !onBtn) { e.preventDefault(); return toggle(); }
    if (e.target.type === "range" && k.startsWith("arrow")) return;
    if (m[k]) { if (k.startsWith("arrow") && (k.length > 9 || isFull())) e.preventDefault(); m[k](); wake(); }
  });
  const session = () => { if (!("mediaSession" in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({ title: film.sa + " · " + film.en, artist: "Sanskrit Manthan Creations", artwork: [{ src: `/films-art/${film.art || film.id}-wide.webp`, sizes: "1600x900", type: "image/webp" }] });
    for (const [a, fn] of [["play", () => v.play()], ["pause", () => v.pause()], ["seekbackward", () => skip(-10)], ["seekforward", () => skip(10)]]) try { navigator.mediaSession.setActionHandler(a, fn); } catch {}
  };
  session(); v.addEventListener("play", session);
  subs(); state(); document.body.classList.remove("lights-down");
}
