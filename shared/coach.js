/* Krīḍālokaḥ coach: a short first-time guide that points at the real screen.
   Coach.once(key, steps, opts) shows it only the first time (per game);
   Coach.run(steps, opts) shows it now; Coach.help(key, stepsFn, opts) adds a "?" button that replays it.
   A step is { el: selector | function returning an element (optional), text: html }.
   opts.pause() / opts.resume() let the game stop its clock while the guide is open. */
(() => {
  const css = `
  .kc-dim{position:fixed;inset:0;z-index:90;background:transparent}
  .kc-ring{position:fixed;z-index:91;border-radius:14px;box-shadow:0 0 0 4px #ffd54a,0 0 0 9999px rgba(8,10,30,.62);transition:all .25s;pointer-events:none}
  .kc-ring.none{box-shadow:0 0 0 9999px rgba(8,10,30,.62);width:0!important;height:0!important}
  .kc-card{position:fixed;z-index:93;left:50%;transform:translateX(-50%);width:min(92vw,380px);background:#fffdf4;color:#2b2416;border-radius:16px;
    padding:14px 16px 12px;box-shadow:0 10px 30px rgba(0,0,0,.45);font:500 15px/1.45 Inter,system-ui,sans-serif}
  .kc-card b{color:#0c5f74}.kc-card .kc-sa{font-family:'Noto Serif Devanagari','Noto Sans Devanagari',serif;font-weight:800}
  .kc-card .kc-top{font:800 11px Inter,sans-serif;letter-spacing:1.5px;color:#c67a12;margin-bottom:4px}
  .kc-row{display:flex;justify-content:space-between;align-items:center;margin-top:10px;gap:8px}
  .kc-row button{border:0;border-radius:10px;padding:9px 16px;font:700 14px Inter,sans-serif;cursor:pointer}
  .kc-next{background:#ff9f1c;color:#fff}.kc-skip{background:transparent;color:#7a6c52}
  .kc-hand{position:fixed;z-index:92;font-size:40px;pointer-events:none;filter:drop-shadow(0 3px 4px rgba(0,0,0,.5));animation:kcTap 1s infinite}
  @keyframes kcTap{0%,100%{transform:translate(0,0)}50%{transform:translate(0,-10px)}}
  .kc-help{position:fixed;left:58px;bottom:10px;z-index:60;width:40px;height:40px;border-radius:50%;border:0;background:rgba(20,14,40,.72);
    color:#fff;font:800 20px Inter,sans-serif;cursor:pointer;box-shadow:0 3px 10px rgba(0,0,0,.35)}`;
  let styled = false, open = null;
  const style = () => { if (styled) return; styled = true; const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s); };
  const seen = k => { try { return localStorage.getItem("kl-coach-" + k) === "1"; } catch { return false; } };
  const mark = k => { try { localStorage.setItem("kl-coach-" + k, "1"); } catch {} };
  const find = el => { try { return typeof el === "function" ? el() : el ? document.querySelector(el) : null; } catch { return null; } };

  function run(steps, opts = {}) {
    if (open) close(true);
    style(); opts.pause && opts.pause();
    const dim = document.createElement("div"), ring = document.createElement("div"), card = document.createElement("div"), hand = document.createElement("div");
    dim.className = "kc-dim"; ring.className = "kc-ring"; card.className = "kc-card"; hand.className = "kc-hand"; hand.textContent = "👆";
    document.body.append(dim, ring, hand, card);
    let i = 0;
    open = { close: done => { [dim, ring, card, hand].forEach(n => n.remove()); open = null; removeEventListener("resize", place); if (!done) opts.resume && opts.resume(); } };
    function place() {
      const st = steps[i], el = find(st.el), r = el && el.getBoundingClientRect();
      const ok = r && r.width > 0 && r.height > 0;
      if (ok) {
        const p = 6; Object.assign(ring.style, { left: r.left - p + "px", top: r.top - p + "px", width: r.width + 2 * p + "px", height: r.height + 2 * p + "px" });
        ring.classList.remove("none"); hand.style.display = st.noHand ? "none" : "";
        hand.style.left = Math.min(innerWidth - 50, r.left + r.width / 2 - 14) + "px";
        // the card goes on whichever side of the target has more room; the hand points at it from that side
        const below = r.top + r.height / 2 < innerHeight / 2;
        if (below) { card.style.top = Math.min(innerHeight - 180, r.bottom + 54) + "px"; card.style.bottom = ""; hand.style.top = r.bottom + 2 + "px"; hand.textContent = "👆"; }
        else { card.style.bottom = Math.min(innerHeight - 180, innerHeight - r.top + 54) + "px"; card.style.top = ""; hand.style.top = r.top - 46 + "px"; hand.textContent = "👇"; }
      } else {
        ring.classList.add("none"); hand.style.display = "none";
        card.style.top = "30%"; card.style.bottom = "";
      }
      // keep the card fully on screen whatever the target's size or position
      const c = card.getBoundingClientRect();
      if (c.top < 8) { card.style.bottom = ""; card.style.top = "8px"; }
      else if (c.bottom > innerHeight - 8) { card.style.bottom = ""; card.style.top = Math.max(8, innerHeight - 8 - c.height) + "px"; }
    }
    function show() {
      const st = steps[i], last = i === steps.length - 1;
      card.innerHTML = `<div class="kc-top">HOW TO PLAY · ${i + 1} / ${steps.length}</div><div>${st.text}</div>
        <div class="kc-row"><button class="kc-skip">${last ? "" : "Skip"}</button><button class="kc-next">${last ? "Got it, let's play!" : "Next ›"}</button></div>`;
      card.querySelector(".kc-next").onclick = e => { e.stopPropagation(); if (last) close(); else { i++; show(); } };
      const sk = card.querySelector(".kc-skip"); if (last) sk.style.visibility = "hidden"; else sk.onclick = e => { e.stopPropagation(); close(); };
      place();
    }
    function close() { open && open.close(); opts.onDone && opts.onDone(); }
    dim.onclick = e => e.stopPropagation();
    addEventListener("resize", place);
    show();
  }
  function close(silent) { if (open) open.close(silent); }
  function once(key, steps, opts) { if (seen(key)) return false; mark(key); run(typeof steps === "function" ? steps() : steps, opts); return true; }
  function help(key, stepsFn, opts = {}) {
    style(); const b = document.createElement("button"); b.className = "kc-help"; b.type = "button"; b.textContent = "?"; b.title = "How to play";
    b.onclick = e => { e.stopPropagation(); if (opts.can && !opts.can()) return; run(stepsFn(), opts); };
    document.body.appendChild(b); return b;
  }
  window.Coach = { run, once, help, close, seen };
})();
