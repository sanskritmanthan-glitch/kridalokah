// The inaugural film (lokārpaṇam, 1 January 2027): played once in a visit before the films page opens. In its last seconds an
// arrow clicks "kridalokah.in/films", the picture turns to gold, and the page opens out of the same gold.
// SHOW: 0 = off, 30 or 60 = which film is shown (the owner's word). Files: /films-trailer/inaugural-30/, /films-trailer/inaugural-60/.
const SHOW = 60;
// From this moment on (12 noon IST). Before it the page opens in its usual way; a page left open at noon starts the film by itself.
// /films?inaugural shows it at any time, for a test.
const START = Date.parse("2027-01-01T12:00:00+05:30"), TEST = /[?&]inaugural\b/.test(location.search), EARLY = Date.now() < START && !TEST;
if (SHOW && EARLY && START - Date.now() < 36e5) setTimeout(() => { if (!document.querySelector("dialog[open]")) location.reload(); }, START - Date.now() + 300);
const KEY = "inaugural-films", get = () => { if (TEST) return ""; try { return sessionStorage.getItem(KEY); } catch { return ""; } }, mark = () => { if (TEST) return; try { sessionStorage.setItem(KEY, "1"); } catch {} };
const lib = () => window.Hls ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement("script"); s.src = "/shared/hls.light.min.js"; s.onload = ok; s.onerror = no; document.head.append(s); });
// Resolves to true when the film was shown, false when the page should open in its usual way.
export const inaugural = !SHOW || EARLY || get() ? Promise.resolve(false) : new Promise(done => {
  const css = document.createElement("style");
  css.textContent = `.ina{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;border:0;padding:0;background:radial-gradient(90% 70% at 50% 50%,#5a0a10,#1a0406);overflow:hidden;outline:0;color:#ffe9b8;cursor:default}
.ina::backdrop{background:#1a0406}.ina video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
.ina .g{position:absolute;inset:0;background:radial-gradient(circle at 50% 83%,#fffdf0,#ffe9a8 45%,#f0bb4e);opacity:0;pointer-events:none}
.ina button{position:absolute;font:700 clamp(16px,2vw,22px)/1.3 "Noto Serif Devanagari","Nirmala UI",serif;color:#ffe9b8;background:#4a070cdd;border:2px solid #e6b450;border-radius:99px;padding:9px 20px;cursor:pointer}
.ina button:focus-visible{outline:3px solid #fff;outline-offset:3px}.ina [hidden]{display:none}
.ina .s{left:50%;bottom:max(18px,env(safe-area-inset-bottom));transform:translateX(-50%);animation:ina 1.4s infinite;white-space:nowrap}
.ina .e{right:max(14px,env(safe-area-inset-right));top:max(14px,env(safe-area-inset-top));font-size:clamp(13px,1.4vw,16px);padding:6px 14px;opacity:.85}
.ina .p{left:50%;top:50%;transform:translate(-50%,-50%);font-size:clamp(20px,3vw,34px);padding:16px 34px;white-space:nowrap}
@keyframes ina{50%{box-shadow:0 0 0 9px #ffb84733,0 0 26px #ffb847}}@media(orientation:portrait){.ina .s{bottom:22%}}`;
  document.head.append(css);
  const d = document.createElement("dialog"); d.className = "ina"; d.tabIndex = -1; d.setAttribute("aria-label", "लोकार्पणम् · Inauguration");
  d.innerHTML = `<video playsinline preload="auto" poster="/films-trailer/inaugural.jpg" disableremoteplayback></video><div class="g"></div><button class="s" lang="sa" aria-label="Sound on" hidden>🔊 ध्वनये स्पृशतु</button><button class="p" lang="sa" aria-label="Play" hidden>▶ लोकार्पणं पश्यतु</button><button class="e" lang="sa" aria-label="Skip to the films">प्रविशतु ›</button>`;
  document.body.append(d); d.showModal(); d.focus();
  const v = d.querySelector("video"), $ = c => d.querySelector(c); let over = false, hls = null, started = false;
  const end = async gold => {
    if (over) return; over = true; clearTimeout(late); mark(); v.pause(); scrollTo(0, 0);
    if (gold) { $(".g").style.opacity = 1; v.remove(); d.style.background = "none"; }
    d.querySelectorAll("button").forEach(b => b.remove());
    done(started);
    try { await d.animate([{ opacity: 1 }, { opacity: 0 }], { duration: gold ? 1300 : 500, easing: "ease-in", fill: "forwards" }).finished; } catch {}
    hls?.destroy(); d.remove(); css.remove();
  };
  const late = setTimeout(() => { if (!started) end(false); }, 12000);   // the film cannot come: the page opens without it
  const on = () => { started = true; clearTimeout(late); };
  v.addEventListener("playing", on); v.addEventListener("ended", () => end(true));
  const sound = () => { if (!v.muted) return; v.muted = false; v.volume = 1; if (v.currentTime < 8) v.currentTime = 0; $(".s").hidden = true; v.play().catch(() => {}); };
  const go = async () => {
    try { v.muted = false; await v.play(); } catch (e) {
      if (over) return;
      try { v.muted = true; await v.play(); $(".s").hidden = false; } catch { if (over) return; clearTimeout(late); v.muted = false; $(".p").hidden = false; }
    }
  };
  d.addEventListener("click", e => { if (e.target.closest(".e")) return end(false); if (!$(".p")?.hidden) { $(".p").hidden = true; v.muted = false; v.play().catch(() => end(false)); return; } sound(); });
  d.addEventListener("keydown", e => { if (!/^(Tab|Shift|Control|Alt|Meta|Escape)$/.test(e.key)) sound(); });
  d.addEventListener("cancel", e => { e.preventDefault(); end(false); });
  const src = `/films-trailer/inaugural-${SHOW}/master.m3u8`;
  lib().catch(() => {}).then(() => {
    if (over) return;
    if (window.Hls && Hls.isSupported()) {
      hls = new Hls({ capLevelToPlayerSize: true, startLevel: -1, maxBufferLength: 60 }); let n = 0;
      hls.on(Hls.Events.ERROR, (_, x) => { if (!x.fatal) return; if (n++ < 4) x.type === "mediaError" ? hls.recoverMediaError() : setTimeout(() => hls.startLoad(), 900); else end(false); });
      hls.on(Hls.Events.MANIFEST_PARSED, go); hls.loadSource(src); hls.attachMedia(v);
    } else if (v.canPlayType("application/vnd.apple.mpegurl")) { v.addEventListener("error", () => end(false)); v.src = src; go(); }
    else end(false);
  });
});
