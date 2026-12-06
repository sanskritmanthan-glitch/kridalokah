// vy/wheel.js — मेलाचक्रम्: the fair wheel at the top of the Play & Learn page.
// Every game is a cabin (children's games warm, 14+ arenas blue). The wheel turns slowly; tap a cabin and the
// wheel brings it down to the platform, the cabin bounces, and the game opens. New games add cabins by themselves.
import * as C from './core.js';
import { GAMES, YUVA, goldenGame } from './games.js';

const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const E = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const KIDS = ['#e8892a', '#d6456b', '#2f9a5e', '#8a52c9', '#e0b21c', '#1d9bb0', '#e5663a', '#5b8f2b'];
const TEEN = ['#2f5fa8', '#21477f', '#3a6fbf', '#284f8f'];
const GOLD = goldenGame();
const CAB = [...GAMES.map((g, i) => ({ gold: g.id === GOLD, href: '#' + g.id, icon: g.icon, t: g.t, en: g.en, col: KIDS[i % KIDS.length], kid: 1 })),
             // अमरक्रीडा (18 Nov 2026): the Amarakośa picture games — a children's cabin that opens its own page
             { href: 'amarakosha-games.html', icon: 'अ', t: 'अमरक्रीडा', en: 'Amarakośa games', col: KIDS[GAMES.length % KIDS.length], kid: 1 },
             ...YUVA.map((g, i) => ({ href: g.href, icon: g.icon, t: g.t, en: g.en, col: TEEN[i % TEEN.length], kid: 0 }))];
const N = CAB.length, CX = 240, CY = 186, R = 140, PERIOD = 60000; // one turn a minute

const css = `#mela{margin:6px 0 18px}
.ml{position:relative;border-radius:16px;overflow:hidden;background:#3b3f7a;box-shadow:0 6px 20px rgba(0,0,0,.18)}
.ml svg{display:block;width:100%;height:auto;max-height:560px;background:linear-gradient(180deg,#1d2b4f 0%,#3b3f7a 50%,#c9775a 100%)}
.ml .cab{cursor:pointer;outline:none}.ml .bx.gold{filter:drop-shadow(0 0 6px rgba(255,215,0,.85))}.ml .cab:hover .bx,.ml .cab:focus-visible .bx{filter:brightness(1.18) drop-shadow(0 0 5px rgba(255,230,160,.9))}
.ml .bulb{animation:mlB 1.6s ease-in-out infinite}.ml .bulb:nth-child(3n){animation-delay:-.5s}.ml .bulb:nth-child(3n+1){animation-delay:-1.1s}
@keyframes mlB{0%,100%{opacity:.35}50%{opacity:1}}
.ml-cap{padding:8px 14px 10px;background:#2a1d14;color:#fff3dc;font:600 .95rem/1.35 "Tiro Devanagari Sanskrit","Noto Serif Devanagari",serif;text-align:center;min-height:2.6em;pointer-events:none}
.ml-cap small{display:block;font:600 .72rem system-ui,sans-serif;letter-spacing:.06em;color:#ffd58a}
.ml-key{display:flex;justify-content:center;gap:14px;flex-wrap:wrap;font:.75rem system-ui,sans-serif;color:var(--muted);margin:6px 0 0}.ml-key i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px;vertical-align:-1px}
@media(prefers-reduced-motion:reduce){.ml .bulb{animation:none}}`;

let ang = 0, target = null, last = 0, raf = 0, busy = false, el = null;
function build() {
  const st = document.createElement('style'); st.textContent = css; document.head.append(st);
  el = document.createElement('div'); el.id = 'mela';
  const bulbs = Array.from({ length: 36 }, (_, i) => { const a = i / 36 * 2 * Math.PI; return `<circle class="bulb" cx="${(CX + Math.cos(a) * (R + 6)).toFixed(1)}" cy="${(CY + Math.sin(a) * (R + 6)).toFixed(1)}" r="2.2" fill="${i % 2 ? '#ffe08a' : '#ff9d6a'}"/>` }).join('');
  const spokes = Array.from({ length: N }, (_, i) => { const a = i / N * 2 * Math.PI; return `<line x1="${CX}" y1="${CY}" x2="${(CX + Math.cos(a) * R).toFixed(1)}" y2="${(CY + Math.sin(a) * R).toFixed(1)}"/>` }).join('');
  const cabs = CAB.map((c, i) => `<g class="cab" data-i="${i}" tabindex="0" role="link" aria-label="${E(c.en)} — ${E(c.t)}"><title>${E(c.t)} · ${E(c.en)}</title>
    <line x1="0" y1="0" x2="0" y2="8" stroke="#3a2a1a" stroke-width="1.6"/><g class="bx${c.gold ? ' gold' : ''}"><path d="M-17 8h34a4 4 0 0 1 4 4v20a6 6 0 0 1-6 6h-30a6 6 0 0 1-6-6v-20a4 4 0 0 1 4-4z" fill="${c.col}" stroke="${c.gold ? '#ffd700' : '#2a1d12'}" stroke-width="${c.gold ? 2.6 : 1.2}"/>${c.gold ? '<text x="16" y="10" font-size="9" text-anchor="middle">🌟</text><text x="0" y="45" font-size="5.5" font-weight="800" text-anchor="middle" fill="#ffd700" font-family="system-ui">×2 TODAY</text>' : ''}
    <path d="M-19 8q19-9 38 0" fill="${c.kid ? '#fff3dc' : '#cfe0ff'}" stroke="#2a1d12" stroke-width="1"/><rect x="-13" y="14" width="26" height="12" rx="2" fill="rgba(255,255,255,.88)"/>
    <text x="0" y="24" font-size="10" font-weight="700" text-anchor="middle" fill="#1b1410" font-family="Tiro Devanagari Sanskrit,Noto Serif Devanagari,system-ui">${E(c.icon)}</text>
    <text x="0" y="34.5" font-size="4.6" text-anchor="middle" fill="#fff" font-family="system-ui,sans-serif" font-weight="700">${E(c.en.length > 16 ? c.en.slice(0, 15) + '…' : c.en)}</text></g></g>`).join('');
  el.innerHTML = `<div class="ml"><svg viewBox="0 0 480 410" aria-label="Fair wheel of games">
   <circle cx="430" cy="48" r="16" fill="#fdf0c8" opacity=".9"/>
   <g fill="#fff" opacity=".7"><circle cx="40" cy="40" r="1"/><circle cx="90" cy="22" r="1.2"/><circle cx="360" cy="24" r="1"/><circle cx="455" cy="120" r="1"/><circle cx="24" cy="130" r="1.1"/><circle cx="420" cy="200" r=".9"/></g>
   <path d="M0 384 Q120 368 240 378 T480 372 V410 H0Z" fill="#4a2e1f"/>
   <g stroke="#5a3a24" stroke-width="7" stroke-linecap="round"><line x1="${CX}" y1="${CY}" x2="${CX - 80}" y2="380"/><line x1="${CX}" y1="${CY}" x2="${CX + 80}" y2="380"/></g>
   <rect x="${CX - 46}" y="366" width="92" height="12" rx="3" fill="#8a5a34"/><text x="${CX}" y="375" font-size="7" text-anchor="middle" fill="#fff3dc" font-family="system-ui" font-weight="700">ARRIVAL PLATFORM</text>
   <g id="ml-rim"><circle cx="${CX}" cy="${CY}" r="${R}" fill="none" stroke="#f3c98b" stroke-width="3"/><circle cx="${CX}" cy="${CY}" r="${R - 16}" fill="none" stroke="#e0a86a" stroke-width="1.5"/>
   <g stroke="#f3c98b" stroke-width="1.4" opacity=".9">${spokes}</g>${bulbs}</g>
   <circle cx="${CX}" cy="${CY}" r="13" fill="#b4531f" stroke="#ffd58a" stroke-width="2.5"/><text x="${CX}" y="${CY + 3.5}" font-size="9" text-anchor="middle" fill="#fff3dc" font-family="Tiro Devanagari Sanskrit,serif">ॐ</text>
   <g id="ml-cabs">${cabs}</g>
   <g transform="translate(430 330)"><rect x="-30" y="0" width="60" height="44" rx="4" fill="#7a3b2a"/><path d="M-36 0 L0 -18 L36 0Z" fill="#d6456b"/><rect x="-22" y="10" width="44" height="18" rx="2" fill="#fff3dc"/><text x="0" y="23" font-size="8.5" text-anchor="middle" fill="#7a3b2a" font-family="system-ui" font-weight="800" id="ml-tk">🪙 0</text><text x="0" y="39" font-size="6" text-anchor="middle" fill="#ffd58a" font-family="system-ui" font-weight="700">YOUR TOKENS</text></g>
   <text x="18" y="400" font-size="11" fill="#ffd58a" font-family="Tiro Devanagari Sanskrit,serif">मेलाचक्रम्</text></svg>
   <div class="ml-cap" id="ml-cap">Tap a cabin to ride<small>${N} GAMES · THE WHEEL BRINGS YOURS DOWN</small></div></div>
   <div class="ml-key"><span><i style="background:${KIDS[0]}"></i>बालविभागः · children</span><span><i style="background:${TEEN[0]}"></i>युवविभागः · 14+</span></div>`;
  el.addEventListener('click', e => { const g = e.target.closest('.cab'); if (g) ride(+g.dataset.i) });
  el.addEventListener('keydown', e => { const g = e.target.closest && e.target.closest('.cab'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); ride(+g.dataset.i) } });
  el.addEventListener('mouseover', e => { const g = e.target.closest('.cab'); if (g && !busy) cap(CAB[+g.dataset.i], 'Tap to ride') });
}
const D = t => (C.showD ? C.showD(t) : t);
function cap(c, pre) { const k = el.querySelector('#ml-cap'); if (k) k.innerHTML = `${E(D(c.t))} · ${E(c.en)}<small>${pre.toUpperCase()}${c.kid ? ' · CHILDREN' : ' · 14+'}</small>` }
function place() {
  const rim = el.querySelector('#ml-rim'); if (rim) rim.setAttribute('transform', `rotate(${(ang * 180 / Math.PI).toFixed(2)} ${CX} ${CY})`);
  el.querySelectorAll('.cab').forEach((g, i) => { const a = ang + i / N * 2 * Math.PI; g.setAttribute('transform', `translate(${(CX + Math.cos(a) * R).toFixed(1)} ${(CY + Math.sin(a) * R).toFixed(1)})`) });
}
function frame(t) {
  const dt = last ? Math.min(60, t - last) : 0; last = t;
  if (target != null) { // ease the chosen cabin to the bottom
    const d = target - ang; ang += d * Math.min(1, dt / 260);
    if (Math.abs(d) < 0.002) { ang = target; target = null; arrive() }
  } else if (!RM && !busy) ang += dt / PERIOD * 2 * Math.PI;
  place(); raf = requestAnimationFrame(frame);
}
let pick = -1;
function ride(i) {
  if (busy) return; busy = true; pick = i; cap(CAB[i], 'Coming down to the platform…');
  const want = Math.PI / 2 - i / N * 2 * Math.PI; // angle that puts cabin i at the bottom
  let t = want; while (t < ang) t += 2 * Math.PI; if (t - ang > 2 * Math.PI) t -= 2 * Math.PI;
  target = RM ? null : t; if (RM) { ang = want; place(); arrive() }
}
function arrive() {
  const g = el.querySelector(`.cab[data-i="${pick}"] .bx`), c = CAB[pick];
  cap(c, 'All aboard!');
  if (g && !RM) g.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-6px)' }, { transform: 'translateY(0)' }, { transform: 'translateY(-3px)' }, { transform: 'translateY(0)' }], { duration: 520 });
  setTimeout(() => { busy = false; location.href = c.href }, RM ? 150 : 600);
}
function tokens() { try { const t = el.querySelector('#ml-tk'); if (t) t.textContent = '🪙 ' + C.wallet().tokens } catch (e) {} }
// put the wheel under the page verse on the hub only
export function mountWheel() {
  if (!el) build();
  const app = document.getElementById('app');
  const go = () => { const home = !location.hash || location.hash === '#' || location.hash === '#/';
    if (!home) { if (el.isConnected) el.remove(); cancelAnimationFrame(raf); raf = 0; return }
    const anchor = app.querySelector('.vimana-sl') || app.querySelector('h1'); if (!anchor) return;
    if (anchor.nextElementSibling !== el) anchor.after(el);
    tokens(); busy = false; target = null; const k = el.querySelector('#ml-cap'); if (k) k.innerHTML = `Tap a cabin to ride<small>${N} GAMES · THE WHEEL BRINGS YOURS DOWN</small>`;
    if (!raf) { last = 0; place(); raf = requestAnimationFrame(frame) } };
  new MutationObserver(go).observe(app, { childList: true }); addEventListener('hashchange', go); go();
}
