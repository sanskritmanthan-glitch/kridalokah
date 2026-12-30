// The welcome of the films page (only there, by the owner's word; no buttons): the Telugu couplet lights up syllable by
// syllable as it is sung, once in a visit. Then the text glides down to its own place below the films, and the curtain
// falls with it: the live page stands open above. Where a browser refuses sound before the first touch, the text runs in
// silence at the same pace, and the voice joins it at the first touch or key.
// Lines > words > syllables: [syllable, second at which it is sung in welcome-couplet.mp3].
const LINES = [
  [[["షో", 1.96], ["డ", 2.58], ["శ", 2.76], ["క", 3.06], ["ళా", 3.29], ["ని", 3.78], ["ధి", 4.06], ["కి", 4.33]],
   [["షో", 4.55], ["డ", 5.08], ["శో", 5.31], ["ప", 5.88], ["చా", 6.11], ["ర", 6.56], ["ము", 6.76], ["లు", 7.06]]],
  [[["జా", 7.77], ["డ", 8.31], ["తో", 8.61], ["డ", 9.09]],
   [["ని", 9.26], ["చ్చ", 9.71], ["లు", 9.99], ["ను", 10.34]],
   [["స", 10.69], ["మ", 10.99], ["ర్ప", 11.39], ["యా", 11.67], ["మి", 12.14]]]];
const END = 14; // the last note has faded: the text goes down (the tanpura and the bell play on)
const seen = () => { try { return sessionStorage.getItem("welcome-films"); } catch { return ""; } }, mark = () => { try { sessionStorage.setItem("welcome-films", "1"); } catch {} };
if (!seen()) {
  const css = document.createElement("style");
  css.textContent = `.wl{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;border:0;padding:24px;box-sizing:border-box;background:none;color:#fff;overflow:hidden;outline:0}
.wl[open]{display:grid;place-content:center;justify-items:center;gap:clamp(22px,4vh,40px)}.wl::backdrop{background:none}
.wl .cur{position:absolute;inset:0;background:radial-gradient(70% 60% at 50% 45%,#6b2a14 0,#250d10 55%,#0a0608)}.wl .cur::before{content:"";position:absolute;left:0;right:0;bottom:100%;height:22vh;background:linear-gradient(0deg,#0a0608,#0a060800)}
.wl img{position:relative;width:clamp(84px,13vh,128px);height:auto;border-radius:22px;border:1px solid #e9b85a;box-shadow:0 0 70px #ffb84766}
.wl p{position:relative;margin:0;text-align:center;font:700 clamp(23px,5vw,62px)/1.65 "Noto Serif Telugu","Nirmala UI",serif;will-change:transform}.wl p span{display:block}.wl p i{font-style:normal;white-space:nowrap}
.wl b{font-weight:700;color:#ffd98a;opacity:.22;transition:opacity .28s,text-shadow .5s}.wl b.on{opacity:1;text-shadow:0 0 34px #ffb847aa,0 2px 10px #000}
.soda.wait{visibility:hidden}`;
  document.head.append(css);
  const d = document.createElement("dialog"), au = new Audio("/sounds/welcome-couplet.mp3"), soda = document.querySelector(".soda"); d.className = "wl"; d.tabIndex = -1; d.setAttribute("aria-label", "Welcome"); au.preload = "auto";
  d.innerHTML = `<div class="cur"></div><img src="/films-art/manthan-logo.webp" alt="Sanskrit Manthan" width="240" height="240"><p lang="te">${LINES.map(l => `<span>${l.map(w => `<i>${w.map(x => `<b data-t="${x[1]}">${x[0]}</b>`).join("")}</i>`).join(" ")}</span>`).join("")}</p>`;
  document.body.append(d); soda?.classList.add("wait"); d.showModal(); d.focus();
  const text = d.querySelector("p"), syl = [...d.querySelectorAll("b")], calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  let over = false, sung = false, base = 0, from = 0, last = -1, moved = 0;      // sung: the voice is the clock; otherwise base + the time since `from`
  const join = () => { if (over || sung) return; const t = now(); au.currentTime = t; au.play().then(() => { if (over) return; sung = true; last = -1; moved = performance.now(); }, () => {}); };
  const ears = f => ["pointerup", "keydown"].forEach(e => f(e, join, true));
  const now = () => {
    const n = performance.now();
    if (!sung) return from ? base + (n - from) / 1000 : 0;
    if (au.currentTime !== last) { last = au.currentTime; moved = n; } else if (n - moved > 2500) { sung = false; base = last; from = n; }   // the sound has stopped coming
    return au.currentTime;
  };
  const down = async () => {
    if (over) return; over = true; mark(); ears(removeEventListener.bind(window)); syl.forEach(b => b.classList.add("on"));
    if (calm || !d.animate) { await d.animate?.([{ opacity: 1 }, { opacity: 0 }], 600).finished; }
    else {
      const a = text.getBoundingClientRect(), z = soda?.getBoundingClientRect(), k = soda ? parseFloat(getComputedStyle(soda).fontSize) / parseFloat(getComputedStyle(text).fontSize) : 1;
      const mid = a.top + a.height / 2, goal = z?.height ? z.top + z.height / 2 : Infinity, far = innerHeight + a.height, y = Math.min(goal, far) - mid, o = { duration: 3200, easing: "cubic-bezier(.55,.05,.35,1)", fill: "forwards" };
      d.querySelector("img").animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, fill: "forwards" });
      d.querySelector(".cur").animate([{ transform: "none" }, { transform: "translateY(125%)" }], o);
      await text.animate([{ transform: "none" }, { transform: `translateY(${y}px) scale(${k})` }], o).finished;
    }
    soda?.classList.remove("wait"); d.remove();
  };
  const tick = () => { if (over) return; const t = now(); syl.forEach(b => b.classList.toggle("on", t >= +b.dataset.t)); t >= END ? down() : requestAnimationFrame(tick); };
  const silent = () => { if (!over && !sung && !from) { from = performance.now(); ears(addEventListener.bind(window)); } };
  au.play().then(() => { if (from) return au.pause(); sung = true; moved = performance.now(); }, silent);
  setTimeout(silent, 4000);                      // the sound has not come: begin without it
  d.addEventListener("cancel", e => { e.preventDefault(); au.pause(); down(); });
  tick();
}
