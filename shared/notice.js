// Krīḍālokaḥ — a small dismissible notice while the site is being developed and reviewed.
(() => {
  const KEY = "kl-notice-closed";
  try { const t = Number(localStorage.getItem(KEY) || 0); if (Date.now() - t < 3 * 864e5) return; } catch {}
  const mail = "jnanmanthan" + "@" + "gmail.com";
  const css = `.kl-notice{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:9999;width:min(94vw,640px);box-sizing:border-box;display:flex;gap:.8rem;align-items:flex-start;justify-content:space-between;
background:#fff7e0;color:#3a2606;border:1.5px solid #d9a441;border-radius:14px;box-shadow:0 10px 30px #0006;padding:.7rem .8rem .7rem 1rem;font:500 14px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif}
.kl-notice b{font-weight:700}.kl-notice a{color:#8a3a0c;font-weight:700}
.kl-notice button{flex:none;border:0;background:#3a2606;color:#fff7e0;width:28px;height:28px;border-radius:50%;font-size:18px;line-height:1;cursor:pointer}
@media (max-width:560px){.kl-notice{font-size:12.5px;bottom:8px;padding:.55rem .6rem .55rem .8rem}}`;
  const show = () => {
    const st = document.createElement("style"); st.textContent = css; document.head.append(st);
    const d = document.createElement("div"); d.className = "kl-notice"; d.setAttribute("role", "status");
    d.innerHTML = `<div><b>Krīḍālokaḥ is in its developing, testing and review phase</b> and will open for all soon. Reviews, feedback and comments are most welcome at <a href="mailto:${mail}?subject=Kr%C4%AB%E1%B8%8D%C4%81loka%E1%B8%A5%20feedback">${mail}</a>.</div><button type="button" aria-label="Close">×</button>`;
    d.querySelector("button").onclick = () => { d.remove(); try { localStorage.setItem(KEY, String(Date.now())); } catch {} };
    document.body.append(d);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", show); else show();
})();
