// The welcome of the films page (only there, by the owner's word): the Telugu couplet, sung, every syllable lit as it is sung.
// 1. Where the browser lets the page sound: the full opening, once in a visit. After the shloka the text glides down to its
//    place below the films and the curtain falls with it. No buttons.
// 2. Where the browser refuses sound before a touch: no silent show. The page is live at once and the couplet stands on a
//    band at the foot of the screen with a speaker sign; the first touch or key anywhere (not a link) starts the voice.
// 3. In its place below the films the couplet can always be heard again by a touch.
// Lines > words > syllables: [syllable, second at which it is sung in welcome-couplet.mp3].
const LINES = [
  [[["షో", 1.96], ["డ", 2.58], ["శ", 2.76], ["క", 3.06], ["ళా", 3.29], ["ని", 3.78], ["ధి", 4.06], ["కి", 4.33]],
   [["షో", 4.55], ["డ", 5.08], ["శో", 5.31], ["ప", 5.88], ["చా", 6.11], ["ర", 6.56], ["ము", 6.76], ["లు", 7.06]]],
  [[["జా", 7.77], ["డ", 8.31], ["తో", 8.61], ["డ", 9.09]],
   [["ని", 9.26], ["చ్చ", 9.71], ["లు", 9.99], ["ను", 10.34]],
   [["స", 10.69], ["మ", 10.99], ["ర్ప", 11.39], ["యా", 11.67], ["మి", 12.14]]]];
// Owner, 2 Jan 2027 (while the ads run): the films are seen at once, no full-screen opening; the couplet stands on the band at the
// foot and is sung only when the band, or the couplet in its place, is touched. To bring the full opening back: true.
const FULL_OPENING = false;
const END = 14; // the last note has faded (the tanpura and the bell play on)
const seen = () => { try { return sessionStorage.getItem("welcome-films"); } catch { return ""; } }, mark = () => { try { sessionStorage.setItem("welcome-films", "1"); } catch {} };
const css = document.createElement("style");
css.textContent = `.cp i{font-style:normal;white-space:nowrap}.cp b{font-weight:700;transition:opacity .28s,text-shadow .5s}.cp.sing b{opacity:.24}.cp.sing b.on{opacity:1;text-shadow:0 0 34px #ffb847aa,0 2px 10px #000}
.wl{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;border:0;padding:24px;box-sizing:border-box;background:none;color:#fff;overflow:hidden;outline:0}
.wl[open]{display:grid;place-content:center;justify-items:center;gap:clamp(22px,4vh,40px)}.wl::backdrop{background:none}
.wl .cur{position:absolute;inset:0;background:radial-gradient(70% 60% at 50% 45%,#6b2a14 0,#250d10 55%,#0a0608)}.wl .cur::before{content:"";position:absolute;left:0;right:0;bottom:100%;height:22vh;background:linear-gradient(0deg,#0a0608,#0a060800)}
.wl img{position:relative;width:clamp(84px,13vh,128px);height:auto;border-radius:22px;border:1px solid #e9b85a;box-shadow:0 0 70px #ffb84766}
.wl p{position:relative;margin:0;text-align:center;color:#ffd98a;font:700 clamp(23px,5vw,62px)/1.65 "Noto Serif Telugu","Nirmala UI",serif;will-change:transform}.wl p span{display:block}
.soda.wait{visibility:hidden}.soda{cursor:pointer}
.say{display:inline-grid;place-items:center;flex:none;width:46px;height:46px;padding:0;border-radius:50%;border:1px solid #e9b85a;background:#2a1208;color:#ffd98a;cursor:pointer}.say svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.say:focus-visible{outline:3px solid #ffc93c;outline-offset:3px}
.soda .say{margin-top:8px;text-shadow:none}
.bd{position:fixed;z-index:25;left:0;right:0;bottom:0;display:flex;align-items:center;justify-content:center;gap:clamp(12px,2vw,24px);padding:12px 16px calc(12px + env(safe-area-inset-bottom));background:linear-gradient(0deg,#3a160c,#1d0b0cf5);border-top:1px solid #e9b85a;box-shadow:0 -14px 44px #000c;cursor:pointer;transition:transform .9s cubic-bezier(.55,.05,.35,1),visibility .9s}
.bd.off{transform:translateY(115%);visibility:hidden}.bd p{margin:0;color:#ffd98a;text-align:center;font:700 clamp(16px,2.1vw,26px)/1.55 "Noto Serif Telugu","Nirmala UI",serif}.bd p span{display:block}
.bd:not(.live) .say{animation:say 1.5s infinite}@keyframes say{50%{box-shadow:0 0 0 9px #ffb84733,0 0 26px #ffb847;background:#7a3a14}}
@media(prefers-reduced-motion:reduce){.bd,.cp b{transition:none}.bd .say{animation:none!important}}`;
document.head.append(css);
const lines2 = LINES.map(l => `<span>${l.map(w => `<i>${w.map(x => `<b data-t="${x[1]}">${x[0]}</b>`).join("")}</i>`).join(" ")}</span>`), words = lines2.join("");
const sign = '<button class="say" aria-label="Listen to the shloka"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4.2 4.2 0 0 1 0 6M18.2 6.3a8 8 0 0 1 0 11.4"/></svg></button>';
const soda = document.querySelector(".soda"), au = new Audio("/sounds/welcome-couplet.mp3"); au.preload = "auto";
if (soda) { soda.classList.add("cp"); const nd = soda.querySelector(".nd"); soda.innerHTML = lines2[0] + lines2[1] + sign; if (nd) soda.children[0].after(nd); }
const light = (box, t) => box.querySelectorAll("b").forEach(b => b.classList.toggle("on", t >= +b.dataset.t));

// ---------- the voice on the live page: from the band, or from the couplet in its place
let band = null, live = false;
const boxes = () => [soda, band?.querySelector("p")].filter(Boolean);
const rest = () => { live = false; boxes().forEach(b => b.classList.remove("sing")); band?.classList.remove("live"); };
function sing() {
  if (live) return; live = true; au.currentTime = 0;
  au.play().then(() => {
    mark(); deaf(); boxes().forEach(b => b.classList.add("sing")); band?.classList.add("live");
    const step = () => { if (!live) return; const t = au.currentTime; boxes().forEach(b => light(b, t)); if (t >= END || au.ended || au.error) { rest(); tuck(); } else requestAnimationFrame(step); };
    step();
  }, rest);
}
const first = e => { if (e.type === "keydown" ? !/^(Tab|Shift|Control|Alt|Meta|Escape)$/.test(e.key) : !e.target.closest?.("a")) sing(); };
const deaf = () => { removeEventListener("pointerup", first, true); removeEventListener("keydown", first, true); };
const tuck = () => { deaf(); if (band) { const b = band; band = null; b.classList.add("off"); setTimeout(() => b.remove(), 1000); } };
soda?.addEventListener("click", e => { if (!e.target.closest(".nd")) sing(); });
function foot() {
  if (band) return;
  band = document.createElement("div"); band.className = "bd off"; band.innerHTML = `<p lang="te" class="cp">${words}</p>${sign}`; document.body.append(band);
  requestAnimationFrame(() => requestAnimationFrame(() => band?.classList.remove("off")));
  band.addEventListener("click", sing); if (FULL_OPENING) { addEventListener("pointerup", first, true); addEventListener("keydown", first, true); }
  if (soda) new IntersectionObserver(([x]) => band?.classList.toggle("off", x.isIntersecting), { threshold: .6 }).observe(soda);
}

// ---------- the full opening
function opening() {
  const d = document.createElement("dialog"); d.className = "wl"; d.tabIndex = -1; d.setAttribute("aria-label", "Welcome");
  d.innerHTML = `<div class="cur"></div><img src="/films-art/manthan-logo.webp" alt="Sanskrit Manthan" width="240" height="240"><p lang="te" class="cp sing">${words}</p>`;
  document.body.append(d); soda?.classList.add("wait"); d.showModal(); d.focus();
  const text = d.querySelector("p"); let over = false, sung = false, last = -1, moved = 0, base = 0, from = 0;
  const shut = () => { over = true; soda?.classList.remove("wait"); d.remove(); };
  const now = () => {
    const n = performance.now(); if (from) return base + (n - from) / 1000; if (!sung) return 0;
    if (au.currentTime !== last) { last = au.currentTime; moved = n; } else if (n - moved > 2500) { base = last; from = n; }   // the sound has stopped coming: the text goes on
    return au.currentTime;
  };
  const down = async () => {
    if (over) return; over = true; mark(); light(text, 99);
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) await d.animate([{ opacity: 1 }, { opacity: 0 }], 600).finished;
    else {
      // the two lines part on the way: one stands above the nine Durgās, the other below
      const k = soda ? parseFloat(getComputedStyle(soda).fontSize) / parseFloat(getComputedStyle(text).fontSize) : 1, L = soda ? [...soda.children].filter(x => x.matches("span")) : [];
      const o = { duration: 3200, easing: "cubic-bezier(.55,.05,.35,1)", fill: "forwards" };
      d.querySelector("img").animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, fill: "forwards" });
      d.querySelector(".cur").animate([{ transform: "none" }, { transform: "translateY(125%)" }], o);
      const go = [...text.children].map((s, i) => { const a = s.getBoundingClientRect(), z = L[i]?.getBoundingClientRect(), goal = z?.height ? z.top + z.height / 2 : Infinity;
        return [s, Math.min(goal, innerHeight + a.height * (i + 1)) - (a.top + a.height / 2)]; });
      await Promise.all(go.map(([s, y]) => s.animate([{ transform: "none" }, { transform: `translateY(${y}px) scale(${k})` }], o).finished));
    }
    shut();
  };
  const tick = () => { if (over) return; const t = now(); light(text, t); t >= END ? down() : requestAnimationFrame(tick); };
  const refuse = () => { if (over || sung) return; shut(); foot(); };   // no sound now: the live page, with the couplet at its foot
  au.play().then(() => { if (over) return au.pause(); sung = true; moved = performance.now(); tick(); }, refuse);
  setTimeout(refuse, 4000);
  d.addEventListener("cancel", e => { e.preventDefault(); au.pause(); down(); });
}
// On the day of the inaugural film (shared/inaugural.js) the film is the opening: the couplet then waits in its place below the films.
import { inaugural } from "/shared/inaugural.js?v=2";
inaugural.then(shown => { if (shown) mark(); else if (!seen()) { if (FULL_OPENING) opening(); else { mark(); foot(); } } });
