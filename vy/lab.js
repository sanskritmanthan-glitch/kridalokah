// vy/lab.js — भाषा-प्रयोगशाला · the Language Laboratory.
// Bench 1 (निर्माणम्): set the dials — upasarga, dhātu, sanādi, lakāra / kṛt, puruṣa, vacana, prayoga, or stem, liṅga,
// vibhakti, vacana — and watch the word built sound by sound; every step names its sūtra and shows the sūtra's anatomy,
// read from the vibhakti of its own words (Pāṇini's convention: 6th = what is replaced, 1st = what comes in, 7th = before
// what / in what sense, 5th = after what). Bench 2 (प्रयोगः): change one dial and see which rules switch on and off.
// Every form and every step comes from the Pāṇinian engine (vidyut-prakriyā); nothing is typed by hand except the short
// "when is it used" notes, each tied to its sūtra.
import * as C from './core.js';

const $ = (s, r = document) => r.querySelector(s), E = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const D = t => C.showD(t), F = slp => C.show(slp), RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isS = c => /^\d\.\d\.\d+$/.test(c);
const VIBN = ['प्रथमा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पञ्चमी', 'षष्ठी', 'सप्तमी', 'सम्बोधनम्'], VACN = ['एकवचनम्', 'द्विवचनम्', 'बहुवचनम्'];
const PURN = ['प्रथमपुरुषः', 'मध्यमपुरुषः', 'उत्तमपुरुषः'], LIN = { P: 'पुंलिङ्गम्', S: 'स्त्रीलिङ्गम्', N: 'नपुंसकलिङ्गम्' };
const LAK = [['लट्', 'present'], ['लिट्', 'perfect'], ['लुट्', 'periphrastic future'], ['लृट्', 'simple future'], null, ['लोट्', 'imperative'], ['लङ्', 'imperfect'], ['विधिलिङ्', 'optative'], ['आशीर्लिङ्', 'benedictive'], ['लुङ्', 'aorist'], ['लृङ्', 'conditional']];
const SAN = [['', '—'], ['Ric', 'णिच् · causative'], ['san', 'सन् · desiderative'], ['yaN', 'यङ् · intensive']];
// when a choice is used — each with the sūtra that assigns it
const WHEN_L = { 0: ['वर्तमाने लट्', '3.2.123', 'action going on now'], 1: ['परोक्षे लिट्', '3.2.115', 'past, not witnessed by the speaker'], 2: ['अनद्यतने लुट्', '3.3.15', 'future, not today'], 3: ['लृट् शेषे च', '3.3.13', 'future in general'],
  5: ['लोट् च', '3.3.162', 'command, request, blessing'], 6: ['अनद्यतने लङ्', '3.2.111', 'past, not today'], 7: ['विधिनिमन्त्रणामन्त्रणाधीष्टसम्प्रश्नप्रार्थनेषु लिङ्', '3.3.161', 'should / may — instruction, invitation, wish'],
  8: ['आशिषि लिङ्लोटौ', '3.3.173', 'blessing'], 9: ['लुङ्', '3.2.110', 'past in general'], 10: ['लिङ्निमित्ते लृङ् क्रियातिपत्तौ', '3.3.139', '"had it happened…" — a condition not fulfilled'] };
const WHEN_V = [['प्रातिपदिकार्थलिङ्गपरिमाणवचनमात्रे प्रथमा', '2.3.46', 'naming the thing itself; the subject of an active verb'], ['कर्मणि द्वितीया', '2.3.2', 'the object'], ['कर्तृकरणयोस्तृतीया', '2.3.18', 'the means, or the doer in a passive sentence'],
  ['चतुर्थी सम्प्रदाने', '2.3.13', 'the one something is given to, or for whom'], ['अपादाने पञ्चमी', '2.3.28', 'the point something moves away from'], ['षष्ठी शेषे', '2.3.50', 'relation — of, belonging to'], ['सप्तम्यधिकरणे च', '2.3.36', 'the place or time — in, on, at'], ['सम्बोधने च', '2.3.47', 'calling someone — O …!']];
const ROLE = { 6: ['स्थानी', 'what is replaced', 'r6'], 1: ['आदेशः / कार्यम्', 'what comes in', 'r1'], 7: ['निमित्तम्', 'before what / in what sense', 'r7'], 5: ['पूर्वम्', 'after what', 'r5'], 3: ['सह', 'with / by', 'r3'], 4: ['अर्थे', 'for', 'r3'], 2: ['', '', 'r0'], 0: ['', '', 'r0'] };
let AN = null, SUT = null, DHP = [], STEMS = {};
// model stems, grouped by ending — the same paradigms as the शब्दरूपाणि page; every other indexed stem is under "other"
const MODELS = [
  ['अजन्ताः पुंलिङ्गाः · vowel stems, masculine', [['rAma', 'P'], ['hari', 'P'], ['guru', 'P'], ['pitf', 'P'], ['dAtf', 'P'], ['sKi', 'P'], ['go', 'P'], ['rE', 'P']]],
  ['अजन्ताः स्त्रीलिङ्गाः · vowel stems, feminine', [['ramA', 'S'], ['mati', 'S'], ['nadI', 'S'], ['Denu', 'S'], ['vaDU', 'S'], ['mAtf', 'S'], ['SrI', 'S'], ['strI', 'S'], ['lakzmI', 'S']]],
  ['अजन्ताः नपुंसकलिङ्गाः · vowel stems, neuter', [['vana', 'N'], ['vAri', 'N'], ['maDu', 'N'], ['jYAtf', 'N']]],
  ['हलन्ताः · consonant stems', [['rAjan', 'P'], ['Atman', 'P'], ['Bagavat', 'P'], ['mahat', 'P'], ['vidvas', 'P'], ['marut', 'P'], ['vAc', 'S'], ['sraj', 'S'], ['dik', 'S'], ['manas', 'N'], ['nAman', 'N'], ['jagat', 'N'], ['payas', 'N'], ['karman', 'N']]],
  ['सर्वनामानि · pronouns', [['sarva', 'P'], ['sarva', 'S'], ['sarva', 'N'], ['tad', 'P'], ['tad', 'S'], ['tad', 'N'], ['yad', 'P'], ['etad', 'P'], ['idam', 'P'], ['idam', 'S'], ['idam', 'N'], ['adas', 'P'], ['kim', 'P'], ['kim', 'S'], ['asmad', 'P'], ['yuzmad', 'P'], ['Bavat', 'P']]],
  ['सङ्ख्याः · numerals', [['eka', 'P'], ['dvi', 'P'], ['tri', 'P'], ['tri', 'S'], ['catur', 'P'], ['catur', 'S'], ['paYcan', 'P'], ['zaz', 'P'], ['saptan', 'P'], ['azwan', 'P'], ['navan', 'P'], ['daSan', 'P']]]];
const LINS = { P: 'पुं', S: 'स्त्री', N: 'नपुं' };

/* ---------------- deriving and reading the steps ---------------- */
const phon = slp => { const o = []; for (const ch of slp.replace(/[\\^]/g, '')) { if (ch === '~' && o.length) o[o.length - 1] += ch; else o.push(ch) } return o };
function steps(p) { const out = []; let prev = null;
  for (const h of p.history) { const c = h.rule.code; if (!isS(c)) continue; const terms = h.result.map(t => ({ t: t.text, ch: t.wasChanged }));
    const key = terms.map(x => x.t).join('+'); if (out.length && out[out.length - 1].c === c && out[out.length - 1].key === key) continue; out.push({ c, terms, key, prev }); prev = terms }
  return out }
function lcs(a, b) { const n = a.length, m = b.length, L = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const keepA = new Set(), keepB = new Set(); let i = 0, j = 0; while (i < n && j < m) { if (a[i] === b[j]) { keepA.add(i); keepB.add(j); i++; j++ } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++ } return [keepA, keepB] }
function kind(st) { const a = st.prev ? st.prev.map(x => x.t) : [], b = st.terms.map(x => x.t);
  if (!st.prev) return ['आरम्भः', 'the material is taken'];
  if (a.join('') === b.join('')) return a.length === b.length ? ['संज्ञा', 'a name is given — nothing changes in sound'] : ['विभागः', 'the pieces are regrouped'];
  if (b.length > a.length) return ['आगमः / प्रत्ययः', 'a new piece joins'];
  if (b.length < a.length) return ['एकादेशः', 'two pieces become one'];
  const A = a.join(''), B = b.join(''); if (B.length < A.length && A.includes(B.replace(/~/g, ''))) return ['लोपः', 'a sound disappears'];
  return ['आदेशः', 'a sound is replaced'] }
function tiles(st) { // the state after this step, sound by sound; changed sounds lit, vanished ones shown faint
  const prevBy = st.prev || [];
  return st.terms.map((t, ti) => { const ph = phon(t.t), old = prevBy[ti] && prevBy.length === st.terms.length ? phon(prevBy[ti].t) : null;
    let html = '';
    if (t.ch && old) { const [ka, kb] = lcs(old, ph); let i = 0, j = 0;
      while (i < old.length || j < ph.length) { if (i < old.length && !ka.has(i)) { html += `<i class="ph gone">${E(F(old[i]))}</i>`; i++; continue }
        if (j < ph.length && !kb.has(j)) { html += `<i class="ph new">${E(F(ph[j]))}</i>`; j++; continue } if (i < old.length) { html += `<i class="ph">${E(F(ph[j]))}</i>`; i++; j++ } else j++ } }
    else html = ph.map(x => `<i class="ph${t.ch && !old ? ' new' : ''}">${E(F(x))}</i>`).join('');
    return `<span class="mol${t.ch ? ' ch' : ''}">${html}</span>` }).join('<b class="plus">+</b>') }
function card(code) { const a = AN[code] || { p: [], a: [], t: [] }, text = SUT[`ashtadhyayi:${code}`] || '', vidhi = a.t.includes('vidhi');
  const words = a.p.map(([w, v]) => { const r = vidhi ? ROLE[v] || ROLE[0] : ROLE[0]; return `<span class="rw ${r[2]}" title="${v ? 'vibhakti ' + v : ''}">${E(D(w))}${r[0] ? `<small>${r[0]} · ${r[1]}</small>` : ''}</span>` }).join('');
  return `<div class="rc"><a class="rcode" href="${C.sutraHref('ashtadhyayi', code) || '#'}" target="_blank" rel="noopener">${code}</a> <span class="rtext">${E(D(C.s2d(text)))}</span>
    <div class="rws">${words}${a.a.length ? `<span class="rw ra">${a.a.map(w => E(D(w))).join(', ')}<small>अनुवृत्तिः · carried from earlier sūtras</small></span>` : ''}</div></div>` }

/* ---------------- the dials ---------------- */
function dials(side) { // side = 'a' or 'b'
  const id = k => `lb-${side}-${k}`;
  return `<div class="dials" data-side="${side}">
   <div class="kinds"><label><input type="radio" name="${id('k')}" value="sup" checked> नाम · noun</label><label><input type="radio" name="${id('k')}" value="tin"> क्रिया · verb</label><label><input type="radio" name="${id('k')}" value="krt"> कृदन्तम् · verbal noun</label></div>
   <div class="row g-sup"><label>प्रातिपदिकम्<select id="${id('ss')}">${MODELS.map(([t, l]) => `<optgroup label="${E(t)}">${l.map(([st, g]) => `<option value="${st}.${g}">${E(F(st))} · ${LINS[g]}</option>`).join('')}</optgroup>`).join('')}<option value="_">अन्यत् · any other word of the Amarakośa (${Object.keys(STEMS).length.toLocaleString('en-IN')}) …</option></select></label>
     <div class="oth" hidden><label>search a word — any spelling<input id="${id('stem')}" value="" size="14" autocomplete="off" placeholder="sita · krishna · देव"></label><div class="hits" id="${id('hits')}"></div></div><label>लिङ्गम्<select id="${id('g')}">${Object.entries(LIN).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label><p class="gnote" id="${id('gn')}"></p>
     <label>विभक्तिः<select id="${id('vi')}">${VIBN.map((v, i) => `<option value="${i}">${v}</option>`).join('')}</select></label><label>वचनम्<select id="${id('va')}">${VACN.map((v, i) => `<option value="${i}">${v}</option>`).join('')}</select></label></div>
   <div class="row g-tin g-krt" hidden><label>उपसर्गः<select id="${id('up')}"><option value="">—</option>${Object.entries(C.UPD).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label>
     <label>धातुः — any spelling<input id="${id('dh')}" value="भू" size="9" autocomplete="off" placeholder="bhu · gam · kri"></label><label>गणः · अर्थः<select id="${id('di')}"></select></label><label class="g-tin">सनादिः<select id="${id('san')}">${SAN.map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label><div class="hits dh" id="${id('dhits')}"></div></div>
   <div class="row g-tin" hidden><label>लकारः<select id="${id('la')}">${LAK.map((v, i) => v ? `<option value="${i}">${v[0]} · ${v[1]}</option>` : '').join('')}</select></label><label>पुरुषः<select id="${id('pu')}">${PURN.map((v, i) => `<option value="${i}">${v}</option>`).join('')}</select></label>
     <label>वचनम्<select id="${id('tva')}">${VACN.map((v, i) => `<option value="${i}">${v}</option>`).join('')}</select></label><label>प्रयोगः<select id="${id('pr')}"><option value="0">कर्तरि · active</option><option value="1">कर्मणि · passive</option><option value="2">भावे · impersonal</option></select></label></div>
   <div class="row g-krt" hidden><label>कृत्-प्रत्ययः<select id="${id('kr')}">${C.KRTL.map(([k, d, en]) => `<option value="${k}">${d} · ${en}</option>`).join('')}</select></label></div></div>` }
// "any other stem": typed in any script; its liṅga is taken from the forms index when the stem is known
// Gender is not made by the rules — "लिङ्गमशिष्यं लोकाश्रयत्वाल्लिङ्गस्य" (Mahābhāṣya): it is learnt from usage, recorded in
// the kośas. So every stem carries the Amarakośa's own liṅga marks: P S N, V = वाच्यलिङ्गम् (adjective — all three),
// with B = used only in the plural, D = only in the dual. The dials allow only what the kośa allows.
const GW = { P: 'पुंलिङ्गम्', S: 'स्त्रीलिङ्गम्', N: 'नपुंसकलिङ्गम्' }, NW = { B: 'only in the plural (नित्यं बहुवचनम्)', D: 'only in the dual (नित्यं द्विवचनम्)' };
function marks(slp) { const m = STEMS[slp]; if (!m) return null; const per = { P: [], S: [], N: [] };
  for (const [t, num, ar0] of m) { const ar = (ar0 || '').replace(/_/g, ' '); (t[0] === 'V' ? ['P', 'S', 'N'] : [t[0]]).forEach(g => per[g].push({ n: t.slice(1), num, ar, v: t[0] === 'V' })) }
  return { per, adj: m.some(x => x[0][0] === 'V') } }
// the liṅga is set by the kośa, not by the learner: one gender → fixed and the dial is hidden; several (different meanings,
// or an adjective) → the learner chooses by meaning; a word the kośa does not have → all three open, with a warning
// readers type loosely — "sita", "krishna", "seetha", "deva", or Devanagari, Telugu, IAST — so both the query and every
// Amarakośa word are folded to a rough Roman key (no length, no aspiration, ś/ṣ/s alike, ṛ = ri = ru …) and the matches are
// offered as buttons; the learner taps the right word, so the engine always gets the exact stem
const SA = { a: 'a', A: 'a', i: 'i', I: 'i', u: 'u', U: 'u', f: 'r', F: 'r', x: 'l', X: 'l', e: 'e', E: 'ai', o: 'o', O: 'au', M: 'm', H: '', '~': '', k: 'k', K: 'k', g: 'g', G: 'g', N: 'n', c: 'c', C: 'c', j: 'j', J: 'j', Y: 'n', w: 't', W: 't', q: 'd', Q: 'd', R: 'n', t: 't', T: 't', d: 'd', D: 'd', n: 'n', p: 'p', P: 'p', b: 'b', B: 'b', m: 'm', y: 'y', r: 'r', l: 'l', v: 'v', S: 's', z: 's', s: 's', h: 'h' };
const fold = r => r.toLowerCase().replace(/aa/g, 'a').replace(/ee|ii/g, 'i').replace(/oo|uu/g, 'u').replace(/w/g, 'v').replace(/x/g, 'ks').replace(/(?<=[^aeiou])h/g, '')
  .replace(/ri|ru/g, 'r').replace(/(.)\1+/g, '$1').replace(/[^a-z]/g, '');
const keyS = slp => fold([...slp].map(c => SA[c] ?? c).join(''));
let KEYS = null;
function search(q) { q = q.trim(); if (!q) return []; if (!KEYS) KEYS = Object.keys(STEMS).map(st => [st, keyS(st)]);
  const ascii = /^[\x20-\x7e]+$/.test(q), exact = C.toSLP(q), k = ascii ? fold(q) : keyS(exact), ka = k.replace(/a$/, '');
  const sc = ([st, kk]) => st === exact ? 0 : kk === k ? 1 : kk.replace(/a$/, '') === ka ? 2 : kk.startsWith(k) ? 3 : 9;
  return KEYS.map(x => [x[0], sc(x), x[1].length]).filter(x => x[1] < 9).sort((a, b) => a[1] - b[1] || a[2] - b[2]).slice(0, 12).map(x => x[0]) }
const LBL = x => { const [t, , a0] = x, ar = (a0 || '').replace(/_/g, ' '); return (t[0] === 'V' ? 'विशेषणम्' : LINS[t[0]]) + (t[1] === 'B' ? ' बहु' : t[1] === 'D' ? ' द्वि' : '') + (ar ? ' · ' + ar : ''); }
function showHits(side) { const inp = $(`#lb-${side}-stem`), box = $(`#lb-${side}-hits`), q = inp.value.trim(); inp.dataset.slp = '';
  const hits = search(q);
  box.innerHTML = !q ? '' : hits.length ? hits.map(st => `<button type="button" data-st="${st}"><b>${E(F(st))}</b> <small>${E(STEMS[st].map(LBL).join(' | '))}</small></button>`).join('')
    : `<p class="gnote">No Amarakośa word matches “${E(q)}”. Try another spelling, or <button type="button" class="lnk" data-st="">use “${E(F(C.toSLP(q)))}” anyway</button>.</p>`;
  stemUI(side) }
function pickHit(side, st) { const inp = $(`#lb-${side}-stem`); inp.dataset.slp = st || C.toSLP(inp.value); inp.dataset.free = st ? '' : '1'; inp.value = F(inp.dataset.slp);
  $(`#lb-${side}-hits`).innerHTML = ''; stemUI(side) }
const stemOf = raw => [C.toSLP(raw)];
function stemUI(side) { const ss = $(`#lb-${side}-ss`), typed = ss.value === '_', gs = $(`#lb-${side}-g`), note = $(`#lb-${side}-gn`), gl = gs.closest('label');
  ss.closest('.row').querySelector('.oth').hidden = !typed; $(`#lb-${side}-g`).closest('label').classList.toggle('wait', typed && !$(`#lb-${side}-stem`).dataset.slp);
  let mk = null, msg = '', raw = '';
  if (!typed) { const [, g] = ss.value.split('.'); mk = { per: { P: [], S: [], N: [] } }; mk.per[g] = [{ n: '' }]; msg = `${LIN[g]} — model paradigm` }
  else { const inp = $(`#lb-${side}-stem`), slp = inp.dataset.slp; raw = slp ? F(slp) : ''; mk = slp ? marks(slp) : null;
    if (!slp) msg = inp.value.trim() ? '👆 tap the word you mean' : 'type a word in any script or spelling, then tap it in the list';
    else if (!mk) msg = `⚠ ${E(raw)} is not in the Amarakośa list here, so its gender is not known — choose it yourself; the engine will apply the rules to whatever you choose.` }
  const ok = Object.keys(LIN).filter(g => !mk || mk.per[g].length);
  [...gs.options].forEach(o => { const e = mk && mk.per[o.value][0]; o.disabled = o.hidden = !ok.includes(o.value); o.textContent = LIN[o.value] + (e && e.ar ? ' · ' + (e.v ? 'adj. ' : '') + e.ar : '') });
  if (!ok.includes(gs.value)) gs.value = ok[0];
  gl.hidden = ok.length === 1;
  if (typed && mk) { const g = gs.value, e = mk.per[g][0], nb = x => x.n === 'B' ? ', only in the plural (नित्यं बहुवचनम्)' : x.n === 'D' ? ', only in the dual (नित्यं द्विवचनम्)' : '';
    msg = ok.length === 1 ? `📖 ${E(raw)} — <b>${LIN[g]}</b>${nb(e)} · ${E(e.ar)} <small>(अमरकोशः ${e.num}) — set automatically</small>`
      : `📖 ${E(raw)} — the Amarakośa gives: ${STEMS[$(`#lb-${side}-stem`).dataset.slp].map(([t, num, a0], i, _, ar = (a0 || '').replace(/_/g, ' ')) => `${t[0] === 'V' ? 'विशेषणम् (takes the gender of its noun)' : LIN[t[0]]}${nb({ n: t.slice(1) })} = ${E(ar)} <small>(${num})</small>`).join(' · ')} — ${STEMS[$(`#lb-${side}-stem`).dataset.slp].every(x => x[0][0] === 'V') ? 'an adjective: choose the gender of the noun it describes' : 'choose the gender by the meaning you want'}` }
  numUI(side, mk); note.innerHTML = msg }
function numUI(side, mk) { const g = $(`#lb-${side}-g`).value, va = $(`#lb-${side}-va`), ns = (mk && mk.per[g] || [{ n: '' }]).map(x => x.n);
  const only = ns.includes('') ? null : ns.includes('B') ? 2 : ns.includes('D') ? 1 : null;
  [...va.options].forEach((o, i) => o.disabled = only != null && i !== only); if (only != null) va.value = only }
function readDials(side) { const v = k => $(`#lb-${side}-${k}`), kd = $(`[name="lb-${side}-k"]:checked`).value;
  if (kd === 'sup') { const ss = v('ss').value, typed = ss === '_', [st] = typed ? [v('stem').dataset.slp || C.toSLP(v('stem').value.trim())] : ss.split('.');
    return { kd, stem: F(st), slp: st, g: v('g').value, vi: +v('vi').value, va: +v('va').value } }
  return { kd, up: v('up').value, di: +v('di').value, san: v('san').value, la: +v('la').value, pu: +v('pu').value, va: +v('tva').value, pr: +v('pr').value, kr: v('kr').value } }
// dhātus, like nouns, are found by a forgiving search: "bhu", "kri", "gam", भू, భూ, bhū — tap the right one (gaṇa and meaning shown)
let DK = null, COMMON = new Set();  // the 97 most-used dhātus (the games' list) come first among equal matches
function dhSearch(q) { q = q.trim(); if (!q) return []; if (!DK) DK = DHP.map((p, i) => [i, C.toSLP(p), keyS(C.toSLP(p))]);
  const ascii = /^[\x20-\x7e]+$/.test(q), exact = C.toSLP(q), k = ascii ? fold(q) : keyS(exact);
  const sc = ([, sl, kk]) => sl === exact ? 0 : kk === k ? 1 : kk.startsWith(k) ? 3 : 9;
  return DK.map(x => [x[0], sc(x), x[1].length]).filter(x => x[1] < 9).sort((a, b) => a[1] - b[1] || COMMON.has(b[0]) - COMMON.has(a[0]) || a[2] - b[2] || a[0] - b[0]).slice(0, 12).map(x => x[0]) }
function showDh(side) { const inp = $(`#lb-${side}-dh`), box = $(`#lb-${side}-dhits`), q = inp.value.trim();
  if (DHP.includes(q)) { box.innerHTML = ''; return }
  const hits = dhSearch(q);
  box.innerHTML = !q ? '' : hits.length ? hits.map(i => `<button type="button" data-di="${i}"><b>${E(D(DHP[i]))}</b> <small>${E(C.GANAD[C.DH[i][2]])} · ${E(F(C.DH[i][4]))}</small></button>`).join('')
    : `<p class="gnote">No dhātu of the Dhātupāṭha matches “${E(q)}” — try another spelling.</p>` }
function fillDhatu(side) { const q = $(`#lb-${side}-dh`).value.trim(), sel = $(`#lb-${side}-di`), keep = sel.value;
  const hits = DHP.map((p, i) => [p, i]).filter(([p]) => p === q).slice(0, 12);
  sel.innerHTML = hits.length ? hits.map(([, i]) => `<option value="${i}">${E(C.GANAD[C.DH[i][2]])} · ${E(F(C.DH[i][4]))}</option>`).join('') : '<option value="-1">— no such dhātu —</option>';
  if ([...sel.options].some(o => o.value === keep)) sel.value = keep }
function showKind(side) { const kd = $(`[name="lb-${side}-k"]:checked`).value, box = $(`.dials[data-side="${side}"]`);
  box.querySelectorAll('.row').forEach(r => r.hidden = !r.classList.contains('g-' + kd)); box.querySelectorAll('label.g-tin').forEach(l => l.hidden = kd !== 'tin') }
// for active verbs show the parasmaipada form first (करोति before कुरुते), the ātmanepada one is listed as optional
const first = ps => { const p = ps.find(x => x.history.some(h => h.rule.code === '1.3.78')); return p ? [p, ...ps.filter(x => x !== p)] : ps };
async function derive(d) { await C.engine();
  if (d.kd === 'sup') { const stem = d.slp || C.toSLP(d.stem); return { ps: C.sup(stem, d.g, d.vi, d.va), from: `${d.stem} + ${VIBN[d.vi]}-${VACN[d.va]} (${LIN[d.g]})` } }
  if (d.di < 0) return { ps: [], from: '' };
  const opt = { pre: d.up ? [d.up] : [] }, dh = D(C.dhatuPlain(C.DH[d.di][1])), up = d.up ? C.UPD[d.up] + ' + ' : '';
  if (d.kd === 'tin') { if (d.san) opt.san = [d.san]; return { ps: first(C.tin(d.di, d.la, d.pr, d.pu, d.va, opt)), from: `${up}${dh}${d.san ? ' + ' + SAN.find(x => x[0] === d.san)[1].split(' ')[0] : ''} + ${LAK[d.la][0]} · ${PURN[d.pu]} · ${VACN[d.va]} · ${['कर्तरि', 'कर्मणि', 'भावे'][d.pr]}` } }
  const kd = C.KRTL.find(x => x[0] === d.kr); return { ps: C.krt(d.di, d.kr, opt), from: `${up}${dh} + ${kd ? kd[1] : d.kr}` } }
function whenNote(d) { const w = d.kd === 'sup' ? WHEN_V[d.vi] : d.kd === 'tin' ? WHEN_L[d.la] : null, kd = d.kd === 'krt' ? C.KRTL.find(x => x[0] === d.kr) : null;
  if (w) return `<p class="when">🕰 <b>कदा · when is it used?</b> ${E(w[2])} — <a href="${C.sutraHref('ashtadhyayi', w[1])}" target="_blank" rel="noopener">${w[1]} ${E(w[0])}</a>${d.kd === 'tin' && d.pr ? ` · ${d.pr === 1 ? 'passive: the object becomes the subject' : 'impersonal: the action itself is the subject'}` : ''}</p>`;
  if (kd) return `<p class="when">🕰 <b>कदा · when is it used?</b> ${E(kd[2])} — <a href="${C.sutraHref('ashtadhyayi', kd[3])}" target="_blank" rel="noopener">${kd[3]}</a></p>`; return '' }

/* ---------------- bench 1: build — the learner runs the machine ---------------- */
// other words from the same family, made by the engine, to guess between
async function family(d, truth) { const got = new Set([truth]), tries = [];
  if (d.kd === 'sup') for (let vi = 0; vi < 8; vi++) for (let va = 0; va < 3; va++) tries.push({ ...d, vi, va });
  else if (d.kd === 'tin') for (let pu = 0; pu < 3; pu++) for (let va = 0; va < 3; va++) tries.push({ ...d, pu, va }), tries.push({ ...d, la: d.la ? 0 : 6, pu, va });
  else for (const k of C.shuffle(C.KRTL).slice(0, 12)) tries.push({ ...d, kr: k[0] });
  for (const t of C.shuffle(tries)) { if (got.size >= 4) break; const r = await derive(t); if (r.ps[0]) got.add(r.ps[0].text) }
  return C.shuffle([...got]) }
const stTxt = terms => terms.map(x => F(x.t)).join(' + '), changes = s => s.prev && s.prev.map(x => x.t).join('') !== s.terms.map(x => x.t).join('');
let RUN = null;
async function build() { const d = readDials('a'), { ps, from } = await derive(d), out = $('#lb-out');
  if (!ps.length) { out.innerHTML = '<p class="warn">The engine gives no form for this combination — try another (some dhātus have no forms in some lakāras or prayogas).</p>'; return }
  const p = ps[0], st = steps(p), alts = [...new Set(ps.map(x => x.text))].filter(x => x !== p.text), fam = await family(d, p.text);
  out.innerHTML = `<div class="res"><div class="from">${E(from)}</div><div class="arrow">⟶</div><div class="word" id="lb-word"><span class="qm">?</span></div></div>
   <div class="guess" id="lb-guess"><b>🎯 पहले अनुमान · first, guess!</b> Which word will the machine make? ${fam.map(x => `<button data-g="${E(x)}">${E(F(x))}</button>`).join('')}</div>
   <div class="ctl"><button data-a="next" class="eng">⚙ अग्रिमं सूत्रम् · apply the next sūtra</button><label class="qz"><input type="checkbox" id="lb-quiz" checked> ask me before each change</label><button data-a="all">show all</button><span class="cnt" id="lb-cnt"></span></div>
   <div id="lb-q" aria-live="polite"></div>
   <ol class="steps">${st.map((s, k) => { const [kn, ke] = kind(s); return `<li data-k="${k}"><div class="sn">${k + 1}</div><div class="sb"><div class="kind">${kn} <small>${ke}</small></div><div class="state">${tiles(s)}</div>${card(s.c)}</div></li>` }).join('')}</ol>
   <div id="lb-end" hidden><div id="lb-score"></div>${alts.length ? `<p class="alts">The same choice also gives: ${alts.map(x => `<b>${E(F(x))}</b>`).join(', ')} (optional forms)</p>` : ''}${whenNote(d)}</div>`;
  RUN = { n: st.length, k: -1, st, p, guess: null, right: 0, asked: 0, q: null, done: false }; reveal(0) }
function reveal(k) { RUN.k = k; document.querySelectorAll('#lb-out .steps li').forEach((li, i) => { li.hidden = i > k; li.classList.toggle('now', i === k) });
  $('#lb-cnt').textContent = `step ${k + 1} of ${RUN.n}` + (RUN.asked ? ` · ✓ ${RUN.right}/${RUN.asked}` : '');
  const li = document.querySelector(`#lb-out .steps li[data-k="${k}"]`); if (li && k > 0) li.scrollIntoView({ block: 'nearest', behavior: RM ? 'auto' : 'smooth' });
  if (k >= RUN.n - 1) finish() }
// before a step that changes the sounds: three possible results — the real one, the word as it stands, and a later stage
function ask(k) { const s = RUN.st[k], truth = stTxt(s.terms), opts = [truth];
  for (const c of [stTxt(s.prev), ...RUN.st.slice(k + 1).map(x => stTxt(x.terms)), ...RUN.st.slice(0, k).reverse().map(x => stTxt(x.terms))]) if (opts.length < 3 && !opts.includes(c)) opts.push(c);
  RUN.q = { k, truth };
  $('#lb-q').innerHTML = `<div class="q"><b>सूत्रम् ${s.c} — what will the word become?</b> <span class="rtext">${E(D(C.s2d(SUT['ashtadhyayi:' + s.c] || '')))}</span><div class="qo">${C.shuffle(opts).map(o => `<button data-o="${E(o)}">${E(o)}</button>`).join('')}</div></div>` }
function answer(o) { const q = RUN.q; if (!q) return; RUN.q = null; RUN.asked++; const ok = o === q.truth; if (ok) RUN.right++;
  $('#lb-q').innerHTML = `<p class="${ok ? 'ok' : 'no'}">${ok ? '✓ साधु! Right — see how the sūtra did it.' : `✗ Not this time — it becomes <b>${E(q.truth)}</b>. Read the sūtra below to see why.`}</p>`; reveal(q.k) }
function next() { if (!RUN || RUN.q || RUN.k >= RUN.n - 1) return; const k = RUN.k + 1;
  if ($('#lb-quiz').checked && changes(RUN.st[k])) return ask(k); $('#lb-q').innerHTML = ''; reveal(k) }
function finish() { if (RUN.done) return; RUN.done = true; const w = $('#lb-word'); w.textContent = F(RUN.p.text); w.classList.add('pop');
  const g = RUN.guess, gOk = g === RUN.p.text, tok = RUN.right + (gOk ? 3 : 0); if (tok) C.award(tok);
  $('#lb-guess').querySelectorAll('button').forEach(b => { b.disabled = true; b.classList.toggle('ok', b.dataset.g === RUN.p.text) });
  $('#lb-score').innerHTML = `<p class="score">🏁 <b>${E(F(RUN.p.text))}</b> is built — ${RUN.n} sūtras. ${g == null ? '' : gOk ? '🎯 Your first guess was right! ' : `Your guess was ${E(F(g))}. `}${RUN.asked ? `You predicted ${RUN.right} of ${RUN.asked} changes. ` : ''}${tok ? `<b>+${tok} tokens 🪙</b>` : ''}</p>`;
  $('#lb-end').hidden = false }

/* ---------------- bench 2: experiment ---------------- */
async function experiment() { const A = readDials('a'), B = readDials('b'), out = $('#lb-exp-out');
  const [ra, rb] = await Promise.all([derive(A), derive(B)]); if (!ra.ps.length || !rb.ps.length) { out.innerHTML = '<p class="warn">One side gives no form — change the dials.</p>'; return }
  const sa = steps(ra.ps[0]), sb = steps(rb.ps[0]), ca = new Set(sa.map(s => s.c)), cb = new Set(sb.map(s => s.c));
  const onlyA = [...ca].filter(c => !cb.has(c)), onlyB = [...cb].filter(c => !ca.has(c));
  const col = (st, mine, other, cls) => st.map(s => `<li class="${other.has(s.c) ? 'same' : cls}"><span class="c">${s.c}</span> <span>${E(D(C.s2d(SUT['ashtadhyayi:' + s.c] || '')))}</span><div class="state sm">${tiles(s)}</div></li>`).join('');
  const fam = (await family(B, rb.ps[0].text)).filter(x => x !== ra.ps[0].text).slice(0, 2), opts = C.shuffle([...new Set([ra.ps[0].text, rb.ps[0].text, ...fam])]);
  out.innerHTML = `<div class="q" id="lb-xq"><b>🔮 Predict first: after your change, what will B be?</b> <span class="from">A is ${E(F(ra.ps[0].text))} · B = ${E(rb.from)}</span>
    <div class="qo">${opts.map(o => `<button data-x="${E(o)}">${E(F(o))}</button>`).join('')}</div></div><div id="lb-xr" hidden>`;
  XT = rb.ps[0].text; out.innerHTML += `<div class="xres"><div><div class="from">A · ${E(ra.from)}</div><div class="word">${E(F(ra.ps[0].text))}</div></div><div class="vs">⇄</div><div><div class="from">B · ${E(rb.from)}</div><div class="word b">${E(F(rb.ps[0].text))}</div></div></div>
   <div class="xsum"><b>What the change did:</b> ${onlyA.length ? `<span class="ta">${onlyA.length} rule${onlyA.length > 1 ? 's' : ''} switched off: ${onlyA.join(', ')}</span>` : ''} ${onlyB.length ? `<span class="tb">${onlyB.length} rule${onlyB.length > 1 ? 's' : ''} switched on: ${onlyB.join(', ')}</span>` : ''} ${!onlyA.length && !onlyB.length ? 'the same rules apply — only what they act on differs' : ''}
    <small>${sa.length} steps in A · ${sb.length} in B · ${[...ca].filter(c => cb.has(c)).length} sūtras shared (grey)</small></div>
   ${[...new Set([...onlyA, ...onlyB])].slice(0, 6).map(card).join('')}
   <div class="xcols"><ol>${col(sa, ca, cb, 'oa')}</ol><ol>${col(sb, cb, ca, 'ob')}</ol></div>`;
  const r = $('#lb-xr'); [...out.children].slice(2).forEach(n => r.appendChild(n)) }
let XT = null;
function xanswer(b) { const ok = b.dataset.x === XT; if (ok) C.award(2);
  $('#lb-xq').querySelectorAll('button').forEach(x => { x.disabled = true; x.classList.toggle('ok', x.dataset.x === XT); x.classList.toggle('bad', x === b && !ok) });
  $('#lb-xq').insertAdjacentHTML('beforeend', `<p class="${ok ? 'ok' : 'no'}">${ok ? '✓ साधु! +2 tokens 🪙 — now see which sūtras made the difference.' : '✗ Not quite — the result is below, with the sūtras that made the difference.'}</p>`);
  $('#lb-xr').hidden = false }
const PRESETS = [
  ['राम → हरि (तृतीया)', { a: { kd: 'sup', stem: 'राम', g: 'P', vi: 2, va: 0 }, b: { kd: 'sup', stem: 'हरि', g: 'P', vi: 2, va: 0 } }],
  ['एकवचनम् → बहुवचनम् (राम, षष्ठी)', { a: { kd: 'sup', stem: 'राम', g: 'P', vi: 5, va: 0 }, b: { kd: 'sup', stem: 'राम', g: 'P', vi: 5, va: 2 } }],
  ['लट् → लङ् (भू)', { a: { kd: 'tin', dh: 'भू', la: 0 }, b: { kd: 'tin', dh: 'भू', la: 6 } }],
  ['कर्तरि → कर्मणि (गम्)', { a: { kd: 'tin', dh: 'गम्', pr: 0 }, b: { kd: 'tin', dh: 'गम्', pr: 1 } }],
  ['क्त्वा: गम् → आ + गम्', { a: { kd: 'krt', dh: 'गम्', kr: 'ktvA' }, b: { kd: 'krt', dh: 'गम्', kr: 'ktvA', up: 'AN' } }],
  ['भू → भू + णिच् (causative)', { a: { kd: 'tin', dh: 'भू' }, b: { kd: 'tin', dh: 'भू', san: 'Ric' } }]];
function setDials(side, v) { const s = k => $(`#lb-${side}-${k}`);
  $(`[name="lb-${side}-k"][value="${v.kd}"]`).checked = true; showKind(side);
  if (v.kd === 'sup') { const key = `${v.slp || C.toSLP(v.stem)}.${v.g}`, has = [...s('ss').options].some(o => o.value === key);
    s('ss').value = has ? key : '_'; s('stem').value = has ? '' : F(v.slp || C.toSLP(v.stem)); s('stem').dataset.slp = has ? '' : v.slp || C.toSLP(v.stem); s('hits').innerHTML = ''; stemUI(side); if (!s('g').querySelector(`[value="${v.g}"]`).disabled) s('g').value = v.g; stemUI(side); s('vi').value = v.vi; if (!s('va').options[v.va].disabled) s('va').value = v.va; return }
  s('dh').value = v.dh; fillDhatu(side); s('up').value = v.up || ''; s('san').value = v.san || ''; s('la').value = v.la ?? 0; s('pu').value = v.pu ?? 0; s('tva').value = v.va ?? 0; s('pr').value = v.pr ?? 0; if (v.kr) s('kr').value = v.kr }


/* ---------------- bench 3: sandhi — one word meets different sounds ---------------- */
// Hand-checked: each join, its main sūtra(s), and two wrong answers that are NOT optional forms. Optional
// alternatives allowed by the śāstra are named in the note, so no correct form is ever marked wrong.
const SANDHI = [
  ['रामः — the visarga after अ', 'रामः', [
    ['अत्र', 'रामोऽत्र', ['रामः अत्र', 'राम अत्र'], ['8.2.66', '6.1.113', '6.1.109'], 'स् → रु; before अ the रु becomes उ (अ + उ = ओ), and the next अ merges into ओ, shown by ऽ'],
    ['गच्छति', 'रामो गच्छति', ['रामः गच्छति', 'रामर्गच्छति'], ['8.2.66', '6.1.114'], 'before a soft consonant रु becomes उ: अ + उ = ओ'],
    ['आगच्छति', 'राम आगच्छति', ['रामो आगच्छति', 'रामोऽगच्छति'], ['8.3.17', '8.3.19'], 'before a vowel other than अ, रु → य्, and that य् is dropped (Śākalya); रामयागच्छति is the optional form'],
    ['तत्र', 'रामस्तत्र', ['रामः तत्र', 'रामो तत्र'], ['8.3.34'], 'before त्/थ् the visarga becomes स्'],
    ['चलति', 'रामश्चलति', ['रामस्चलति', 'रामो चलति'], ['8.3.34', '8.4.40'], 'visarga → स्, and स् next to च् becomes श्'],
    ['पठति', 'रामः पठति', ['रामो पठति', 'रामस्पठति'], ['8.3.15'], 'before a hard consonant the visarga stays (before प् it may also be the upadhmānīya, 8.3.37)']]],
  ['हरिः — the visarga after another vowel', 'हरिः', [
    ['अत्र', 'हरिरत्र', ['हरि अत्र', 'हरियत्र'], ['8.2.66'], 'स् → रु; after इ it does not become उ — it is heard as र्'],
    ['गच्छति', 'हरिर्गच्छति', ['हरिः गच्छति', 'हरी गच्छति'], ['8.2.66'], 'before a soft consonant too, र् stays'],
    ['तत्र', 'हरिस्तत्र', ['हरिः तत्र', 'हरिर्तत्र'], ['8.3.34'], 'before त् the visarga becomes स्, as after अ']]],
  ['vowel meets vowel', '', [
    ['विद्या + आलयः', 'विद्यालयः', ['विद्याआलयः', 'विद्येलयः'], ['6.1.101'], 'like vowels join into one long vowel'],
    ['महा + ईशः', 'महेशः', ['महाईशः', 'महैशः'], ['6.1.87'], 'अ/आ + इ/ई → ए (guṇa)'],
    ['सदा + एव', 'सदैव', ['सदेव', 'सदाएव'], ['6.1.88'], 'अ/आ + ए → ऐ (vṛddhi)'],
    ['इति + आदि', 'इत्यादि', ['इतीआदि', 'इतेदि'], ['6.1.77'], 'इ before an unlike vowel → य्'],
    ['सु + आगतम्', 'स्वागतम्', ['सूआगतम्', 'सोआगतम्'], ['6.1.77'], 'उ before an unlike vowel → व्'],
    ['नै + अकः', 'नायकः', ['नैअकः', 'नेकः'], ['6.1.78'], 'ऐ before a vowel → आय्'],
    ['वने + अत्र', 'वनेऽत्र', ['वनयत्र', 'वनात्र'], ['6.1.109'], 'final ए/ओ + अ: the अ merges into the ए/ओ (ऽ)']]],
  ['consonant meets consonant', '', [
    ['जगत् + ईशः', 'जगदीशः', ['जगतीशः', 'जगत्ईशः'], ['8.2.39'], 'a final hard stop becomes soft (त् → द्) before a voiced sound'],
    ['वाक् + ईशः', 'वागीशः', ['वाकीशः', 'वाङीशः'], ['8.2.39'], 'क् → ग्'],
    ['सत् + चित्', 'सच्चित्', ['सत्चित्', 'सद्चित्'], ['8.4.40'], 'त् next to च् becomes च्'],
    ['तत् + लयः', 'तल्लयः', ['तत्लयः', 'तद्लयः'], ['8.4.60'], 'त् before ल् becomes ल्'],
    ['जगत् + नाथः', 'जगन्नाथः', ['जगत्नाथः', 'जगम्नाथः'], ['8.2.39', '8.4.45'], 'त् → द्, then before a nasal it may become न् (optional — जगद्नाथः is also correct)'],
    ['सम् + कल्पः', 'संकल्पः', ['सम्कल्पः', 'सन्कल्पः'], ['8.3.23'], 'final म् before a consonant → anusvāra (सङ्कल्पः is the optional form, 8.4.59)']]]];
let SD = 0;
function sandhiBench() { const [title, L, rows] = SANDHI[SD], box = $('#lb-sd-out');
  box.innerHTML = `<p class="sub"><b>${E(D(title))}</b> — ${L ? `keep <b>${E(D(L))}</b> and change only the next word. ` : ''}Tap what you think the join becomes; then see the sūtra.</p>
   <div class="sdrows">${rows.map(([r, t, wrong], i) => `<div class="sdr" data-i="${i}"><div class="sdq">${E(D(L ? L + ' + ' + r : r))} → <span class="qm">?</span></div>
    <div class="qo">${C.shuffle([t, ...wrong]).map(o => `<button data-sd="${E(o)}">${E(D(o))}</button>`).join('')}</div><div class="sda"></div></div>`).join('')}</div>`;
  box.dataset.ok = 0 }
function sandhiAnswer(b) { const row = b.closest('.sdr'), [, , rows] = SANDHI[SD], [, t, , codes, note] = rows[+row.dataset.i], ok = b.dataset.sd === t;
  row.querySelectorAll('button').forEach(x => { x.disabled = true; x.classList.toggle('ok', x.dataset.sd === t); x.classList.toggle('bad', x === b && !ok) });
  row.querySelector('.qm').textContent = D(t); row.querySelector('.qm').className = 'word sm'; if (ok) C.award(1);
  row.querySelector('.sda').innerHTML = `<p class="${ok ? 'ok' : 'no'}">${ok ? '✓ साधु! +1 🪙' : `✗ Not that one — it is <b>${E(D(t))}</b>:`} ${E(note)}</p>${codes.map(card).join('')}` }

/* ---------------- bench 4: samāsa — one compound, two readings ---------------- */
// Hand-checked pairs: the same members read as two different samāsas. The case-forms are made by the engine; the
// vigrahas follow the Laghusiddhāntakaumudī. Gender: a tatpuruṣa/karmadhāraya takes its last member's (2.4.26),
// a bahuvrīhi describes someone else (2.2.24) and takes that one's gender.
const SAMASA = [
  ['pItAmbara', [['कर्मधारयः', 'पीतम् अम्बरम्', 'a yellow garment', 'N', ['2.1.57', '2.4.26']], ['बहुव्रीहिः', 'पीतम् अम्बरं यस्य सः', 'Hari, who wears a yellow garment', 'P', ['2.2.24']]]],
  ['nIlakaRWa', [['कर्मधारयः', 'नीलः कण्ठः', 'a blue throat', 'P', ['2.1.57', '2.4.26']], ['बहुव्रीहिः', 'नीलः कण्ठः यस्य सः', 'Śiva, whose throat is blue', 'P', ['2.2.24']]]],
  ['mahAbAhu', [['कर्मधारयः', 'महान् बाहुः', 'a mighty arm', 'P', ['2.1.57', '6.3.46']], ['बहुव्रीहिः', 'महान्तौ बाहू यस्य सः', 'Arjuna, the mighty-armed', 'P', ['2.2.24', '6.3.46']]]],
  ['lambodara', [['कर्मधारयः', 'लम्बम् उदरम्', 'a big belly', 'N', ['2.1.57', '2.4.26']], ['बहुव्रीहिः', 'लम्बम् उदरं यस्य सः', 'Gaṇeśa, whose belly is big', 'P', ['2.2.24']]]]];
let SM = 0;
async function samasaBench() { await C.engine(); const [st, reads] = SAMASA[SM], box = $('#lb-sm-out');
  const form = g => (C.sup(st, g, 0, 0)[0] || {}).text || '', forms = { P: form('P'), S: form('S'), N: form('N') };
  box.innerHTML = `<div class="smhead"><span class="word">${E(F(st))}</span> <small>the same two words — two samāsas</small></div><div class="smcols">${reads.map(([ty, vg, en, g, codes], i) => `<div class="smc" data-i="${i}">
    <div class="smm">“${E(en)}”</div><p class="sub">Which vigraha gives this meaning, and what is the word then?</p>
    <div class="qo">${C.shuffle(reads.map(r => r[1])).map(o => `<button data-vg="${E(o)}">${E(D(o))}</button>`).join('')}</div>
    <div class="qo q2" hidden>${[...new Set(Object.values(forms))].filter(Boolean).map(o => `<button data-fm="${E(o)}">${E(F(o))}</button>`).join('')}</div><div class="sma"></div></div>`).join('')}</div>`;
  box._forms = forms }
function samasaAnswer(b) { const c = b.closest('.smc'), [, reads] = SAMASA[SM], [ty, vg, en, g, codes] = reads[+c.dataset.i], forms = $('#lb-sm-out')._forms;
  if (b.dataset.vg != null) { const ok = b.dataset.vg === vg; c.querySelectorAll('[data-vg]').forEach(x => { x.disabled = true; x.classList.toggle('ok', x.dataset.vg === vg); x.classList.toggle('bad', x === b && !ok) });
    if (ok) C.award(1); c.querySelector('.sma').innerHTML = `<p class="${ok ? 'ok' : 'no'}">${ok ? '✓ +1 🪙' : '✗ Not that one — the vigraha is:'} <b>${E(D(ty))}</b>: ${E(D(vg))}. Now — in this meaning, which form?</p>`; c.querySelector('.q2').hidden = false; return }
  const t = forms[g], ok = b.dataset.fm === t; c.querySelectorAll('[data-fm]').forEach(x => { x.disabled = true; x.classList.toggle('ok', x.dataset.fm === t); x.classList.toggle('bad', x === b && !ok) });
  if (ok) C.award(1);
  c.querySelector('.sma').insertAdjacentHTML('beforeend', `<p class="${ok ? 'ok' : 'no'}">${ok ? '✓ +1 🪙' : '✗ Not that one — it is'} <b>${E(F(t))}</b> — ${LIN[g]}${ty.startsWith('बहु') ? ' (it describes ' + E(en.split(',')[0]) + ', so it takes that gender)' : ty.startsWith('द्विगु') ? ' (a samāhāra-dvigu is neuter singular)' : ' (it takes the gender of its last member)'}.</p>${codes.map(card).join('')}`) }

export async function startLab() {
  [AN, SUT] = await Promise.all([C.getJSON(new URL('./anatomy.json', import.meta.url).href), C.getJSON(new URL('./sutras.json', import.meta.url).href)]);
  await C.dhatus(); DHP = C.DH.map(e => C.dhatuPlain(e[1]));
  STEMS = await C.getJSON(new URL('./stems.json', import.meta.url).href);
  COMMON = new Set(await C.getJSON(new URL('./game_dhatus.json', import.meta.url).href));
  $('#lb-dl').innerHTML = [...new Set(DHP)].map(x => `<option value="${E(x)}">`).join('');
  $('#lb-a').innerHTML = dials('a'); $('#lb-b').innerHTML = dials('b');
  for (const side of ['a', 'b']) { fillDhatu(side); showKind(side); stemUI(side);
    $(`.dials[data-side="${side}"]`).addEventListener('change', e => { if (e.target.name === `lb-${side}-k`) showKind(side); if (e.target.id === `lb-${side}-ss`) stemUI(side);
      if (e.target.id === `lb-${side}-g`) stemUI(side) });
    $(`#lb-${side}-stem`).addEventListener('input', () => showHits(side));
    $(`#lb-${side}-hits`).addEventListener('click', e => { const b = e.target.closest('[data-st]'); if (b) pickHit(side, b.dataset.st) });
    $(`#lb-${side}-dh`).addEventListener('input', () => { fillDhatu(side); showDh(side) });
    $(`#lb-${side}-dhits`).addEventListener('click', e => { const b = e.target.closest('[data-di]'); if (!b) return; const i = +b.dataset.di;
      $(`#lb-${side}-dh`).value = DHP[i]; fillDhatu(side); $(`#lb-${side}-di`).value = i; $(`#lb-${side}-dhits`).innerHTML = '' }) }
  $('#lb-go').onclick = build;
  $('#lb-out').addEventListener('click', e => { if (!RUN) return; const g = e.target.closest('[data-g]'), o = e.target.closest('[data-o]'), a = e.target.closest('[data-a]')?.dataset.a;
    if (g && !RUN.done) { RUN.guess = g.dataset.g; $('#lb-guess').querySelectorAll('button').forEach(b => b.classList.toggle('sel', b === g)) }
    if (o) answer(o.dataset.o); if (a === 'next') next(); if (a === 'all') { RUN.q = null; $('#lb-q').innerHTML = ''; reveal(RUN.n - 1) } });
  $('#lb-copy').onclick = () => { const A = readDials('a'); setDials('b', { ...A, dh: $('#lb-a-dh').value }); $('#lb-b-di').value = $('#lb-a-di').value };
  $('#lb-xgo').onclick = experiment; $('#lb-exp-out').addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (b && !b.disabled) xanswer(b) });
  $('#lb-pre').innerHTML = PRESETS.map(([t], i) => `<button data-p="${i}">${E(t)}</button>`).join('');
  $('#lb-pre').onclick = e => { const b = e.target.closest('[data-p]'); if (!b) return; const P = PRESETS[+b.dataset.p][1]; setDials('a', P.a); setDials('b', P.b); experiment() };
  $('#lb-sd-pick').innerHTML = SANDHI.map(([t], i) => `<button data-sdp="${i}"${i ? '' : ' class="on"'}>${E(D(t.split(' — ')[0]))}</button>`).join('');
  $('#lb-sd-pick').onclick = e => { const b = e.target.closest('[data-sdp]'); if (!b) return; SD = +b.dataset.sdp; $('#lb-sd-pick').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); sandhiBench() };
  $('#lb-sd-out').addEventListener('click', e => { const b = e.target.closest('[data-sd]'); if (b && !b.disabled) sandhiAnswer(b) });
  $('#lb-sm-pick').innerHTML = SAMASA.map(([st], i) => `<button data-smp="${i}"${i ? '' : ' class="on"'}>${E(F(st))}</button>`).join('');
  $('#lb-sm-pick').onclick = e => { const b = e.target.closest('[data-smp]'); if (!b) return; SM = +b.dataset.smp; $('#lb-sm-pick').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); samasaBench() };
  $('#lb-sm-out').addEventListener('click', e => { const b = e.target.closest('[data-vg],[data-fm]'); if (b && !b.disabled) samasaAnswer(b) });
  sandhiBench(); samasaBench();
  build();
}
