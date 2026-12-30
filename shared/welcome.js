// The welcome of the films page (only there, by the owner's word; no Skip button): the Telugu couplet lights up syllable by syllable with its music, once in a visit.
// A browser does not let a page sound before the visitor touches it. Where it refuses, the visitor taps "Enter".
// Lines > words > syllables: [syllable, second at which it is sung in welcome-couplet.mp3].
const LINES = [
  [[["షో", 1.96], ["డ", 2.58], ["శ", 2.76], ["క", 3.06], ["ళా", 3.29], ["ని", 3.78], ["ధి", 4.06], ["కి", 4.33]],
   [["షో", 4.55], ["డ", 5.08], ["శో", 5.31], ["ప", 5.88], ["చా", 6.11], ["ర", 6.56], ["ము", 6.76], ["లు", 7.06]]],
  [[["జా", 7.77], ["డ", 8.31], ["తో", 8.61], ["డ", 9.09]],
   [["ని", 9.26], ["చ్చ", 9.71], ["లు", 9.99], ["ను", 10.34]],
   [["స", 10.69], ["మ", 10.99], ["ర్ప", 11.39], ["యా", 11.67], ["మి", 12.14]]]];
const seen = () => { try { return sessionStorage.getItem("welcome-films"); } catch { return ""; } }, mark = () => { try { sessionStorage.setItem("welcome-films", "1"); } catch {} };
if (!seen()) {
  const css = document.createElement("style");
  css.textContent = `.wl{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;border:0;padding:24px;box-sizing:border-box;background:radial-gradient(70% 60% at 50% 45%,#6b2a14 0,#250d10 55%,#0a0608);color:#fff;overflow:hidden;opacity:1;transition:opacity 1.2s}
.wl[open]{display:grid;place-content:center;justify-items:center;gap:clamp(22px,4vh,40px)}.wl.bye{opacity:0}.wl::backdrop{background:#0a0608}
.wl img{width:clamp(84px,13vh,128px);height:auto;border-radius:22px;border:1px solid #e9b85a;box-shadow:0 0 70px #ffb84766}
.wl p{margin:0;text-align:center;font:700 clamp(23px,5vw,62px)/1.75 "Noto Serif Telugu","Nirmala UI",serif}.wl p span{display:block}
.wl b{font-weight:700;color:#ffd98a;opacity:.22;transition:opacity .28s,text-shadow .5s}.wl p i{font-style:normal;white-space:nowrap}.wl b.on{opacity:1;text-shadow:0 0 34px #ffb847aa}
.wl.wait b{opacity:.85}
.wl div{display:flex;gap:12px;min-height:50px}.wl button{font:700 17px/1.2 "Noto Sans Devanagari",system-ui,sans-serif;padding:14px 30px;border-radius:999px;cursor:pointer;border:1px solid #ffffff66;background:#0000;color:#fff}.wl .go{background:linear-gradient(#ffd77a,#f0a53a);color:#2a1606;border-color:#0000}.wl button[hidden]{display:none}
.wl button:focus-visible{outline:3px solid #ffc93c;outline-offset:3px}@media(prefers-reduced-motion:reduce){.wl,.wl b{transition:none}}`;
  const font = Object.assign(document.createElement("link"), { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Noto+Serif+Telugu:wght@700&display=swap" });
  document.head.append(font, css);
  const d = document.createElement("dialog"), au = new Audio("/sounds/welcome-couplet.mp3"); d.className = "wl"; d.setAttribute("aria-label", "Welcome"); au.preload = "auto";
  d.innerHTML = `<img src="/films-art/manthan-logo.webp" alt="Sanskrit Manthan" width="240" height="240"><p lang="te">${LINES.map(l => `<span>${l.map(w => `<i>${w.map(x => `<b data-t="${x[1]}">${x[0]}</b>`).join("")}</i>`).join(" ")}</span>`).join("")}</p><div><button class="go" hidden>Enter</button></div>`;
  document.body.append(d); d.showModal();
  const go = d.querySelector(".go"), words = [...d.querySelectorAll("b")]; let over = false, raf;
  const bye = () => {
    if (over) return; over = true; mark(); cancelAnimationFrame(raf); d.classList.add("bye");
    const v = au.volume, t0 = performance.now(), f = setInterval(() => { const k = 1 - (performance.now() - t0) / 1000; if (k <= 0) { clearInterval(f); au.pause(); d.remove(); } else au.volume = v * k; }, 50);
  };
  const tick = () => { words.forEach(w => w.classList.toggle("on", au.currentTime >= +w.dataset.t)); raf = requestAnimationFrame(tick); };
  const play = () => au.play().then(() => { if (over) return au.pause(); go.hidden = true; d.classList.remove("wait"); tick(); });
  go.onclick = () => play().catch(bye);
  d.addEventListener("cancel", e => { e.preventDefault(); bye(); });
  au.onended = bye; au.onerror = bye;
  // If the sound stops coming (a poor connection), the page opens all the same.
  let last = -1, still = 0; const watch = setInterval(() => { if (over) return clearInterval(watch); if (!go.hidden) return; still = au.currentTime === last ? still + 1 : 0; last = au.currentTime; if (still >= 8) bye(); }, 1000);
  play().catch(e => { if (e.name === "NotAllowedError") { go.hidden = false; d.classList.add("wait"); go.focus(); } else bye(); });
}
