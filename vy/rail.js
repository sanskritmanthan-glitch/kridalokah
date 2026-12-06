// vy/rail.js — धूमयानस्थानकम्: the railway junction at the top of the Grammar page.
// Seven lines take turns — sandhi, noun endings, verb endings, kṛt, taddhita, strī and samāsa: two coaches roll in and
// couple with a clank into one word while the signal board names the rule and its sūtras. The station board below lists the
// grammar sections as platforms (it replaces the plain tiles of the hub).
import * as C from './core.js';
import { join, RULES } from './sandhi.js';

const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const E = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const PAIRS = [['rAma', 'ISaH'], ['deva', 'AlayaH'], ['iti', 'Adi'], ['mahA', 'ozaDiH'], ['rAmaH', 'gacCati'], ['BAnu', 'udayaH'], ['vidyA', 'Alayam'],
  ['su', 'Agatam'], ['gaRa', 'ISaH'], ['vane', 'atra'], ['sat', 'cit'], ['jagat', 'ISaH'], ['tat', 'lInaH'], ['vAk', 'mayam'], ['namaH', 'te'],
  ['bAlaH', 'atra'], ['devAH', 'gacCanti'], ['hariH', 'gacCati'], ['sUrya', 'udayaH'], ['pitf', 'AjYA'], ['tat', 'Sivam'], ['eka', 'ekam'], ['sadA', 'eva']];
/* every example below was checked with the site's Pāṇinian engine (vidyut-prakriyā): the form it derives and the cited sūtras in its derivation;
   compounds are the checked examples of Samāsa Detective; sūtra texts come from the site's Aṣṭādhyāyī data */
const LINES=[{"id":"sup","sa":"सुप्-मार्गः","en":"NOUN-ENDING LINE","c":["#b3261e","#e8d7b0","#7a1a14"],"items":[{"a":"राम","b":"टा","o":"रामेण","t":"तृतीया-एकवचनम्","k":[["7.1.12","wANasiNasAminAtsyAH"],["8.4.2","awkupvANnumvyavAye'pi"]]},{"a":"राम","b":"सुप्","o":"रामेषु","t":"सप्तमी-बहुवचनम्","k":[["7.3.103","bahuvacane Jalyet"],["8.3.59","AdeSapratyayayoH"]]},{"a":"हरि","b":"ङस्","o":"हरेः","t":"षष्ठी-एकवचनम्","k":[["7.3.111","GerNiti"],["6.1.110","NasiNasoSca"]]},{"a":"नदी","b":"ङि","o":"नद्याम्","t":"सप्तमी-एकवचनम्","k":[["7.3.116","NerAmnadyAmnIByaH"],["7.3.112","ARnadyAH"]]},{"a":"वन","b":"जस्","o":"वनानि","t":"प्रथमा-बहुवचनम्","k":[["7.1.20","jaSSasoH SiH"],["7.1.72","napuMsakasya JalacaH"]]},{"a":"गुरु","b":"ङे","o":"गुरवे","t":"चतुर्थी-एकवचनम्","k":[["7.3.111","GerNiti"],["6.1.78","eco'yavAyAvaH"]]},{"a":"लता","b":"टा","o":"लतया","t":"तृतीया-एकवचनम्","k":[["7.3.105","ANi cApaH"]]},{"a":"पितृ","b":"सु","o":"पिता","t":"प्रथमा-एकवचनम्","k":[["7.1.94","fduSanaspurudaMso'nehasAM ca"]]},{"a":"राजन्","b":"सु","o":"राजा","t":"प्रथमा-एकवचनम्","k":[["8.2.7","nalopaH prAtipadikAntasya"]]}]},{"id":"tin","sa":"तिङ्-मार्गः","en":"VERB-ENDING LINE","c":["#1e4f8b","#cfe0f5","#123766"],"items":[{"a":"भू","b":"तिप् (लट्)","o":"भवति","t":"लट् · प्रथमपुरुषः · एकवचनम्","k":[["3.1.68","kartari Sap"],["7.3.84","sArvaDAtukArDaDAtukayoH"]]},{"a":"गम्","b":"तिप् (लट्)","o":"गच्छति","t":"लट् · प्रथमपुरुषः · एकवचनम्","k":[["7.3.77","izugamiyamAM CaH"]]},{"a":"पठ्","b":"तिप् (लङ्)","o":"अपठत्","t":"लङ् · प्रथमपुरुषः · एकवचनम्","k":[["6.4.71","luNlaNlfNkzvaqudAttaH"]]},{"a":"कृ","b":"तिप् (लट्)","o":"करोति","t":"लट् · प्रथमपुरुषः · एकवचनम्","k":[["3.1.79","tanAdikfYBya uH"]]},{"a":"अस्","b":"तिप् (लट्)","o":"अस्ति","t":"लट् · प्रथमपुरुषः · एकवचनम्","k":[["2.4.72","adipraBftiByaH SapaH"]]},{"a":"भू","b":"तिप् (लृट्)","o":"भविष्यति","t":"लृट् · प्रथमपुरुषः · एकवचनम्","k":[["3.1.33","syatAsI lfluwoH"],["7.2.35","ArDaDAtukasyeq valAdeH"]]},{"a":"ज्ञा","b":"तिप् (लट्)","o":"जानाति","t":"लट् · प्रथमपुरुषः · एकवचनम्","k":[["3.1.81","kryAdiByaH SnA"],["7.3.79","jYAjanorjA"]]}]},{"id":"krt","sa":"कृत्-मार्गः","en":"VERBAL-SUFFIX LINE","c":["#c2560a","#fbe1c8","#8a3c06"],"items":[{"a":"गम्","b":"क्त्वा","o":"गत्वा","t":"कृत्-प्रत्ययः · क्त्वा","k":[["6.4.37","anudAttopadeSavanatitanotyAdInAmanunAsika lopo Jali kNiti"]]},{"a":"पठ्","b":"तुमुन्","o":"पठितुम्","t":"कृत्-प्रत्ययः · तुमुन्","k":[["3.3.10","tumunRvulO kriyAyAM kriyArTAyAm"],["7.2.35","ArDaDAtukasyeq valAdeH"]]},{"a":"आ + गम्","b":"क्त्वा","o":"आगत्य","t":"कृत्-प्रत्ययः · क्त्वा","k":[["7.1.37","samAse'naYpUrve ktvo lyap"],["6.4.38","vA lyapi"],["6.1.71","hrasvasya piti kfti tuk"]]},{"a":"कृ","b":"तव्यत्","o":"कर्तव्य","t":"कृत्-प्रत्ययः · तव्यत्","k":[["3.1.96","tavyattavyAnIyaraH"],["7.3.84","sArvaDAtukArDaDAtukayoH"]]},{"a":"पच्","b":"तव्यत्","o":"पक्तव्य","t":"कृत्-प्रत्ययः · तव्यत्","k":[["8.2.30","coH kuH"]]},{"a":"कृ","b":"ण्वुल्","o":"कारक","t":"कृत्-प्रत्ययः · ण्वुल्","k":[["7.1.1","yuvoranAkO"],["7.2.115","aco YRiti"]]},{"a":"भू","b":"क्त","o":"भूत","t":"कृत्-प्रत्ययः · क्त","k":[["3.2.102","nizWA"]]}]},{"id":"tad","sa":"तद्धित-मार्गः","en":"TADDHITA LINE","c":["#6a2c91","#e6d5f2","#4a1d66"],"items":[{"a":"दशरथ","b":"इञ्","o":"दाशरथि","t":"तद्धित-प्रत्ययः · इञ् · अपत्यार्थे","k":[["4.1.95","ata iY"],["7.2.117","tadDitezvacAmAdeH"]]},{"a":"उपगु","b":"अण्","o":"औपगव","t":"तद्धित-प्रत्ययः · अण् · अपत्यार्थे","k":[["4.1.92","tasyApatyam"],["6.4.146","orguRaH"]]},{"a":"मनु","b":"अण्","o":"मानव","t":"तद्धित-प्रत्ययः · अण् · अपत्यार्थे","k":[["4.1.92","tasyApatyam"],["6.4.146","orguRaH"]]},{"a":"भृगु","b":"अण्","o":"भार्गव","t":"तद्धित-प्रत्ययः · अण् · अपत्यार्थे","k":[["4.1.92","tasyApatyam"],["6.4.146","orguRaH"]]},{"a":"शिव","b":"अण्","o":"शैव","t":"तद्धित-प्रत्ययः · अण् · अपत्यार्थे","k":[["4.1.112","SivAdiByo'R"],["7.2.117","tadDitezvacAmAdeH"]]}]},{"id":"stri","sa":"स्त्री-मार्गः","en":"FEMININE-SUFFIX LINE","c":["#b0306a","#f7d6e6","#7d1f4a"],"items":[{"a":"अज","b":"टाप्","o":"अजा","t":"स्त्री-प्रत्ययः · टाप्","k":[["4.1.4","ajAdyatazwAp"]]},{"a":"बाल","b":"टाप्","o":"बाला","t":"स्त्री-प्रत्ययः · टाप्","k":[["4.1.4","ajAdyatazwAp"]]},{"a":"कुमार","b":"ङीप्","o":"कुमारी","t":"स्त्री-प्रत्ययः · ङीप्","k":[["4.1.20","vayasi praTame"]]},{"a":"गौर","b":"ङीष्","o":"गौरी","t":"स्त्री-प्रत्ययः · ङीष्","k":[["4.1.41","zidgOrAdiByaSca"]]},{"a":"नर्तक","b":"ङीष्","o":"नर्तकी","t":"स्त्री-प्रत्ययः · ङीष्","k":[["4.1.41","zidgOrAdiByaSca"]]}]},{"id":"sam","sa":"समास-मार्गः","en":"COMPOUND LINE","c":["#0f7a73","#cdeeea","#0a524d"],"items":[{"a":"कृष्णस्य","b":"समीपम्","o":"उपकृष्णम्","t":"अव्ययीभावः · विग्रहः: कृष्णस्य समीपम्","k":[["2.1.6","avyayaM viBaktisamIpasamfdDivyfdDyarTABAvAtyayAsampratiSabdaprAdurBAvapaScAdyaTAnupUrvyayOgapadyasAdfSyasampattisAkalyAntavacanezu"]]},{"a":"ग्रामं","b":"गतः","o":"ग्रामगतः","t":"द्वितीयातत्पुरुषः · विग्रहः: ग्रामं गतः","k":[["2.1.24","dvitIyA SritAtItapatitagatAtyastaprAptApannEH"]]},{"a":"हरिणा","b":"त्रातः","o":"हरित्रातः","t":"तृतीयातत्पुरुषः · विग्रहः: हरिणा त्रातः","k":[["2.1.30","tftIyA tatkftArTena guRavacanena"],["2.1.32","kartfkaraRe kftA bahulam"]]},{"a":"भूतेभ्यः","b":"बलिः","o":"भूतबलिः","t":"चतुर्थीतत्पुरुषः · विग्रहः: भूतेभ्यः बलिः","k":[["2.1.36","caturTI tadarTArTabalihitasuKarakzitEH"]]},{"a":"चोरात्","b":"भयम्","o":"चोरभयम्","t":"पञ्चमीतत्पुरुषः · विग्रहः: चोरात् भयम्","k":[["2.1.37","paYcamI Bayena"]]},{"a":"राज्ञः","b":"पुरुषः","o":"राजपुरुषः","t":"षष्ठीतत्पुरुषः · विग्रहः: राज्ञः पुरुषः","k":[["2.2.8","zazWI"]]},{"a":"वने","b":"वासः","o":"वनवासः","t":"सप्तमीतत्पुरुषः · विग्रहः: वने वासः","k":[["2.1.40","saptamI SORqEH"],["2.1.41","sidDaSuzkapakvabanDESca"]]},{"a":"न","b":"ब्राह्मणः","o":"अब्राह्मणः","t":"नञ्तत्पुरुषः · विग्रहः: न ब्राह्मणः","k":[["2.2.6","naY"]]},{"a":"कुम्भं","b":"करोतीति","o":"कुम्भकारः","t":"उपपदतत्पुरुषः · विग्रहः: कुम्भं करोतीति","k":[["2.2.19","upapadamatiN"]]},{"a":"नीलम्","b":"उत्पलम्","o":"नीलोत्पलम्","t":"कर्मधारयः · विग्रहः: नीलम् उत्पलम्","k":[["2.1.57","viSezaRaM viSezyeRa bahulam"]]},{"a":"घन","b":"इव श्यामः","o":"घनश्यामः","t":"उपमानकर्मधारयः · विग्रहः: घन इव श्यामः","k":[["2.1.55","upamAnAni sAmAnyavacanEH"],["2.1.56","upamitaM vyAGrAdiBiH sAmAnyAprayoge"]]},{"a":"पञ्चानां","b":"वटानां समाहारः","o":"पञ्चवटी","t":"द्विगुः · विग्रहः: पञ्चानां वटानां समाहारः","k":[["2.1.52","saMKyApUrvo dviguH"]]},{"a":"रामश्च","b":"लक्ष्मणश्च","o":"रामलक्ष्मणौ","t":"इतरेतरद्वन्द्वः · विग्रहः: रामश्च लक्ष्मणश्च","k":[["2.2.29","cArTe dvandvaH"]]},{"a":"पीतम्","b":"अम्बरं यस्य सः","o":"पीताम्बरः","t":"बहुव्रीहिः · विग्रहः: पीतम् अम्बरं यस्य सः","k":[["2.2.24","anekamanyapadArTe"]]},{"a":"पुत्रेण","b":"सह","o":"सपुत्रः","t":"सहबहुव्रीहिः · विग्रहः: पुत्रेण सह","k":[["2.2.28","tena saheti tulyayoge"]]}]}];
const SANDHI_ST={"6.1.101":"akaH savarRe dIrGaH","6.1.87":"AdguRaH","6.1.88":"vfdDireci","6.1.77":"iko yaRaci","6.1.78":"eco'yavAyAvaH","6.1.109":"eNaH padAntAdati","8.2.66":"sasajuzo ruH","6.1.114":"haSi ca","6.1.113":"ato roraplutAdaplute","8.3.17":"BoBagoaGoapUrvasya yo'Si","8.4.40":"stoH ScunA ScuH","8.3.34":"visarjanIyasya saH","8.3.15":"KaravasAnayorvisarjanIyaH","8.2.39":"JalAM jaSo'nte","8.4.45":"yaro'nunAsike'nunAsiko vA","8.3.23":"mo'nusvAraH","8.4.60":"torli","8.4.63":"SaSCo'wi"};
const NUM = '०१२३४५६७८९';
const dn = n => String(n).replace(/\d/g, x => NUM[x]);

const css = `#rail{margin:6px 0 18px}
.rl{border-radius:16px;overflow:hidden;background:linear-gradient(180deg,#9fd0f0 0%,#d9eef9 55%,#efe2c4 56%,#e3d2ac 100%);box-shadow:0 6px 20px rgba(0,0,0,.14);position:relative;font-family:system-ui,sans-serif}
.rl-sig{display:flex;justify-content:center;padding:12px 10px 0}
.rl-sig div{max-width:94%;background:#ffd21f;color:#111;border:3px solid #111;border-radius:6px;padding:5px 14px 6px;text-align:center;min-width:min(92%,360px);box-shadow:0 3px 0 rgba(0,0,0,.25);transition:transform .25s}
.rl-sig b{display:block;font:700 1.08rem/1.35 "Tiro Devanagari Sanskrit","Noto Serif Devanagari",serif}.rl-sig small{display:block;font:700 .72rem/1.35 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.04em}
.rl-sig div.pop{transform:scale(1.04)}.rl-ln{display:inline-block;font:700 .62rem system-ui,sans-serif;letter-spacing:.1em;color:#fff;font-style:normal;border-radius:99px;padding:1px 9px;margin-bottom:3px}.rl-sig .rl-rule{font:700 .86rem/1.4 'Tiro Devanagari Sanskrit','Noto Serif Devanagari',serif;letter-spacing:0}.rl-su{white-space:normal;overflow-wrap:anywhere;word-break:break-word}.rl-sig small{font-family:'Noto Serif Devanagari',ui-monospace,monospace}
.rl-yard{position:relative;height:150px;overflow:hidden}
.rl-track{position:absolute;left:0;right:0;bottom:22px;height:10px;background:repeating-linear-gradient(90deg,#6b4a2b 0 6px,transparent 6px 22px);border-top:3px solid #555;border-bottom:3px solid #555}
.rl-co{position:absolute;bottom:30px;height:62px;display:flex;align-items:center;justify-content:center;padding:0 14px;min-width:96px;border-radius:9px 9px 4px 4px;background:#8b1e1e;color:#fff;box-shadow:inset 0 -6px 0 rgba(0,0,0,.25);transition:transform 1.4s cubic-bezier(.25,.7,.3,1);will-change:transform;white-space:nowrap}
.rl-co::before{content:"";position:absolute;left:8px;right:8px;top:9px;height:26px;background:#f4e7c6;border-radius:4px}
.rl-co span{position:relative;font:600 1.18rem "Tiro Devanagari Sanskrit","Noto Serif Devanagari",serif;color:#5a1010;top:-8px}
.rl-co i{position:absolute;bottom:-9px;width:16px;height:16px;border-radius:50%;background:#2b2b2b;border:3px solid #888}.rl-co i:nth-of-type(1){left:12px}.rl-co i:nth-of-type(2){right:12px}
.rl-co.r{background:#1e4f8b}.rl-co.r span{color:#10305a}.rl-co.j{background:#0f6b3f;min-width:150px}.rl-co span{color:#2b1d14}
.rl-co.shake{animation:rlSh .35s}.rl-co.sm{padding:0 8px;min-width:0}.rl-co.sm span{font-size:.82rem}
@keyframes rlSh{0%,100%{margin-left:0}25%{margin-left:-3px}75%{margin-left:3px}}
.rl-post{position:absolute;right:6%;bottom:32px;width:6px;height:86px;background:#444}.rl-post::before{content:"";position:absolute;left:-9px;top:-4px;width:24px;height:44px;background:#222;border-radius:5px}.rl-post i{position:absolute;left:-4px;width:14px;height:14px;border-radius:50%;background:#3a3a3a}.rl-post i:nth-child(1){top:1px}.rl-post i:nth-child(2){top:21px}.rl-post #rl-r.on{background:#ff3b30;box-shadow:0 0 8px #ff3b30}.rl-post #rl-g.on{background:#34c759;box-shadow:0 0 8px #34c759}
.rl-hut{position:absolute;left:4%;bottom:32px;width:84px;height:54px;background:#c96a3a;border-radius:3px}.rl-hut::before{content:"";position:absolute;left:-8px;right:-8px;top:-16px;border-bottom:16px solid #8b1e1e;border-left:12px solid transparent;border-right:12px solid transparent}.rl-hut b{position:absolute;left:6px;right:6px;top:8px;background:#ffd21f;color:#111;border:1.5px solid #111;font:700 .62rem 'Tiro Devanagari Sanskrit',serif;text-align:center;border-radius:2px}
@media(max-width:560px){.rl-hut{display:none}}
.rl-clank{position:absolute;left:50%;bottom:96px;transform:translateX(-50%) scale(.6);font:800 .95rem "Tiro Devanagari Sanskrit",serif;color:#b4531f;opacity:0;transition:opacity .2s,transform .3s}
.rl-clank.on{opacity:1;transform:translateX(-50%) scale(1)}
.rl-sm{position:absolute;width:12px;height:12px;border-radius:50%;background:rgba(255,255,255,.85);opacity:0}
.rl-st{background:#2b1d14;padding:10px 10px 12px}
.rl-st h3{margin:0 4px 8px;font:700 .74rem system-ui,sans-serif;letter-spacing:.14em;color:#ffd21f}
.rl-pf{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px}
.rl-pf a{display:flex;gap:10px;align-items:center;background:#ffd21f;color:#111;border:2px solid #111;border-radius:6px;padding:6px 10px;text-decoration:none;transition:transform .12s}
.rl-pf a:hover,.rl-pf a:focus-visible{transform:translateY(-2px);box-shadow:0 3px 0 #000}
.rl-pf .no{font:800 1.1rem ui-monospace,Menlo,Consolas,monospace;border-right:2px solid #111;padding-right:8px;min-width:2.2em;text-align:center}
.rl-pf b{display:block;font:700 1rem/1.3 "Tiro Devanagari Sanskrit","Noto Serif Devanagari",serif}.rl-pf small{display:block;font:.72rem system-ui,sans-serif;color:#333}
@media(max-width:560px){.rl-pf{grid-template-columns:1fr 1fr}.rl-pf a{padding:5px 7px;gap:6px}.rl-pf .no{min-width:1.4em;padding-right:5px}.rl-pf b{font-size:.88rem}.rl-pf small{font-size:.64rem}.rl-yard{height:140px}.rl-co{min-width:80px;padding:0 10px}.rl-co span{font-size:1rem}}
@media(prefers-reduced-motion:reduce){.rl-co{transition:none}.rl-co.shake{animation:none}}`;

let el = null, k = 0, timers = [], live = false;
const T = (f, ms) => timers.push(setTimeout(f, ms));
function build() {
  const st = document.createElement('style'); st.textContent = css; document.head.append(st);
  el = document.createElement('div'); el.id = 'rail';
  el.innerHTML = `<div class="rl" role="region" aria-label="Grammar railway junction"><div class="rl-sig"><div id="rl-sg"><b>व्याकरणस्थानकम्</b><small>GRAMMAR JUNCTION · SEVEN LINES · WATCH THE COACHES COUPLE</small></div></div>
   <div class="rl-yard" aria-live="polite"><div class="rl-track"></div><div class="rl-post"><i id="rl-r" class="on"></i><i id="rl-g"></i></div><div class="rl-hut"><b>व्याकरणम्</b></div><div class="rl-clank" id="rl-ck">ठण्!</div></div>
   <div class="rl-st"><h3>स्थानकफलकम् · PLATFORMS</h3><div class="rl-pf" id="rl-pf"></div></div></div>`;
}
function coach(cls, text) { const c = document.createElement('div'); c.className = 'rl-co ' + cls; c.innerHTML = `<span>${E(text)}</span><i></i><i></i>`; return c }
let li = 0; const pos = {}; // line in turn, and the next train of each line
const sut = (code, slp) => `<span class="rl-su">${E(code)} ${E(C.showD(C.s2d(slp || '')))}</span>`;
function nextTrain() {
  const n = LINES.length + 1, i = li++ % n;
  if (i === 0) { // sandhi, worked out live by the sandhi engine
    const [a, b] = PAIRS[(pos.s = (pos.s ?? -1) + 1) % PAIRS.length], r = join(a, b), rule = RULES[r.rule] || RULES.none;
    return { line: 'सन्धि-मार्गः', en: 'SANDHI LINE', c: ['#8b1e1e', '#1e4f8b', '#0f6b3f'], two: true, a: C.show(a), b: C.show(b), o: C.show(r.out),
      t: C.showD(rule[0]), s: (rule[1] ? `<span class="rl-su">सूत्रम् ${E(rule[1])}</span> · ` : '') + E(rule[2]) };
  }
  const L = LINES[i - 1], it = L.items[(pos[L.id] = (pos[L.id] ?? -1) + 1) % L.items.length];
  return { line: L.sa, en: L.en, c: L.c, a: C.showD(it.a), b: C.showD(it.b), o: C.showD(it.o), t: C.showD(it.t), s: it.k.map(([c, x]) => sut(c, x)).join(' · ') };
}
function run() {
  if (!live) return;
  const yard = el.querySelector('.rl-yard'), sg = el.querySelector('#rl-sg'), ck = el.querySelector('#rl-ck');
  yard.querySelectorAll('.rl-co').forEach(c => c.remove());
  const tr = nextTrain(), W = yard.clientWidth || 600;
  const L = coach('l', tr.a), R = coach('r', tr.b); L.style.background = tr.c[0]; R.style.background = tr.two ? tr.c[1] : tr.c[0]; R.style.filter = tr.two ? '' : 'brightness(1.25)';
  yard.append(L, R);
  if (L.offsetWidth + R.offsetWidth > W - 12) { L.classList.add('sm'); R.classList.add('sm') }
  const lw = L.offsetWidth, rw = R.offsetWidth, mid = W / 2, x0 = Math.max(2, (W - lw - rw) / 2);
  L.style.transform = `translateX(${-lw - 20}px)`; R.style.transform = `translateX(${W + 20}px)`;
  sg.innerHTML = `<i class="rl-ln" style="background:${tr.c[2]}">${E(tr.line)} · ${E(tr.en)}</i><b>${E(tr.a)} + ${E(tr.b)} = ?</b><small>COACHES ARRIVING · किं भविष्यति?</small>`;
  void L.offsetWidth;
  el.querySelector('#rl-r').classList.add('on'); el.querySelector('#rl-g').classList.remove('on');
  L.style.transform = `translateX(${x0}px)`; R.style.transform = `translateX(${x0 + lw + 2}px)`;
  T(() => { // clank and couple
    L.classList.add('shake'); R.classList.add('shake'); ck.classList.add('on');
    T(() => { ck.classList.remove('on');
      const J = coach('j', tr.o); J.style.transition = 'none'; J.style.background = tr.c[2]; yard.append(J);
      if (J.offsetWidth > W - 8) J.classList.add('sm'); const jw = J.offsetWidth; J.style.transform = `translateX(${Math.max(4, mid - jw / 2)}px)`; L.remove(); R.remove();
      sg.innerHTML = `<i class="rl-ln" style="background:${tr.c[2]}">${E(tr.line)} · ${E(tr.en)}</i><b>${E(tr.a)} + ${E(tr.b)} = ${E(tr.o)}</b><small class="rl-rule">${E(tr.t)}</small><small>${tr.s}</small>`; sg.classList.add('pop'); T(() => sg.classList.remove('pop'), 300);
      T(() => { el.querySelector('#rl-r').classList.remove('on'); el.querySelector('#rl-g').classList.add('on'); J.style.transition = 'transform 1.3s cubic-bezier(.5,0,.8,.4)'; void J.offsetWidth; J.style.transform = `translateX(${W + 40}px)`;
        T(run, 1500) }, 4200);
    }, 380);
  }, RM ? 50 : 1500);
}
function platforms(app) {
  const tiles = app.querySelector('.tiles'); if (!tiles) return;
  const pf = el.querySelector('#rl-pf');
  pf.innerHTML = [...tiles.querySelectorAll('a')].map((a, i) => `<a href="${E(a.getAttribute('href'))}"><span class="no">${dn(i + 1)}</span><span><b>${a.querySelector('b')?.innerHTML || ''}</b><small>${a.querySelector('small')?.innerHTML || ''}</small></span></a>`).join('');
  tiles.style.display = 'none'; // the station board takes their place
}
export function mountRail() {
  if (!el) build();
  const app = document.getElementById('app');
  const go = () => { const home = !location.hash || location.hash === '#' || location.hash === '#/';
    if (!home) { if (el.isConnected) el.remove(); live = false; timers.forEach(clearTimeout); timers = []; return }
    const anchor = app.querySelector('#sr') || app.querySelector('.vimana-sl') || app.querySelector('h1'); if (!anchor) return;
    if (anchor.nextElementSibling !== el) anchor.after(el);
    platforms(app);
    if (!live) { live = true; timers.forEach(clearTimeout); timers = []; T(run, 300) } };
  new MutationObserver(go).observe(app, { childList: true }); addEventListener('hashchange', go); go();
}
