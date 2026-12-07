/* Concept, design and content (c) Dr. Mantha Srinivasu, sanskritmanthan.in. Derivation engine: Vidyut (MIT licence). Sutra data: ashtadhyayi.com. */
/* पाणिनिलोकः · सङ्गम-क्रीडा: lesson junction game (levers, points, answer sheds). Engine from Vyakarana Junction. */
'use strict';
(function(){
/* painted art kit (artwork by ChatGPT, OpenAI) */
const ART={},ARTN=['coach','steam','diesel','tree1','palm','mango','banyan','hut','shrine','ground'];let ARTOK=0;
ARTN.forEach(n=>{const im=new Image();im.onload=()=>{ART[n]=im;if(++ARTOK===ARTN.length&&typeof G!=='undefined'&&G&&typeof renderBg==='function'){try{renderBg();}catch(e){}}};im.src='/express-art/'+n+'.webp';});
const ok=n=>ART[n]&&ART[n].complete&&ART[n].naturalWidth;
/* ---------- overlay (built once) ---------- */
(function(){
  const st=document.createElement('style');
  st.textContent=`
#sgm{position:fixed;inset:0;z-index:9000;display:none;flex-direction:column;background:#1b130d;color:#fff;font-family:"Noto Sans Devanagari","Nirmala UI","Kohinoor Devanagari",Mangal,system-ui,sans-serif;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
#sgm.show{display:flex}
#sgm *{box-sizing:border-box}
#sg_hud{display:flex;align-items:center;gap:8px;padding:4px 8px;min-height:46px;background:linear-gradient(#3a2416,#26170d);border-bottom:3px solid #f2c318}
#sg_hud button{min-width:44px;height:38px;border-radius:8px;border:2px solid #f2c318;background:#1b120b;color:#f2c318;font:800 15px/1 inherit;font-family:inherit;cursor:pointer;padding:0 8px}
#sg_ff.on{background:#f2c318;color:#111}
#sg_lives{display:flex;gap:2px;font-size:19px;color:#e53935;letter-spacing:1px}#sg_lives i{color:#4a3a2c;font-style:normal}
#sg_prog{flex:1;text-align:center;font-weight:800;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#sg_score{font-weight:900;font-size:16px;color:#ffd84a;min-width:40px;text-align:right}
#sg_q{padding:7px 12px 6px;background:#2a1a10;border-bottom:1px solid #4a3a2c;max-height:30vh;overflow:auto}
#sg_qt{margin:0;font-size:15.5px;line-height:1.45;font-weight:700;color:#fff3d6}
#sg_qs{margin-top:5px;padding:6px 10px;border-radius:8px;background:#fff8e6;color:#1a0f08;font-size:17px;font-weight:800;line-height:1.5;overflow-wrap:anywhere}
#sg_qs u{text-decoration:none;border-radius:5px;padding:0 5px}#sg_qs u.ok{background:#b7f5a8}#sg_qs u.fix{background:#ffe27a}
#sg_body{flex:1;min-height:0;display:flex;flex-direction:column}
#sg_wrap{flex:1;min-height:150px;position:relative;overflow:hidden;touch-action:none}
#sg_c{position:absolute;left:0;top:0;width:100%;height:100%;display:block}
#sg_side{background:#241810;border-top:3px solid #f2c318;padding:6px 8px;max-height:36vh;overflow:auto}
#sg_opts{display:grid;gap:5px}
.sgo{display:flex;align-items:center;gap:8px;padding:5px 8px;border-radius:8px;background:#fff8e6;color:#1a0f08;font-size:15px;font-weight:700;line-height:1.35;border:2px solid transparent;overflow-wrap:anywhere}
.sgo em{flex:none;width:28px;height:28px;border-radius:50%;background:#fff;border:4px solid #888;display:flex;align-items:center;justify-content:center;font-style:normal;font-weight:900;font-size:14px;color:#111}
.sgo.ok{background:#b7f5a8;border-color:#2e9e2e}.sgo.no{background:#ffc2ba;border-color:#d63a2a}.sgo.dim{opacity:.55}
#sg_fb{position:absolute;left:8px;right:8px;top:8px;display:none;padding:9px 12px;border-radius:10px;font-size:14.5px;line-height:1.45;box-shadow:0 6px 18px rgba(0,0,0,.5);max-height:80%;overflow:auto}
#sg_fb.show{display:block}#sg_fb.ok{background:rgba(22,84,30,.96);border:2px solid #7CFF6B}#sg_fb.no{background:rgba(120,20,14,.96);border:2px solid #ffb4a8}
#sg_fb b{display:block;font-size:16px;margin-bottom:3px}#sg_fb span{display:block;color:#fff3d6}
#sg_fb button{margin-top:8px;width:100%;min-height:44px;border-radius:10px;border:3px solid #111;background:#f4c414;color:#111;font:900 16px/1 inherit;font-family:inherit;cursor:pointer}
#sgm.cls #sg_side{display:none}#sgm.cls #sg_qt{font-size:13.5px;font-weight:600}
@media (min-aspect-ratio:1/1){
 #sg_body{flex-direction:row}
 #sg_side{width:min(40%,380px);max-height:none;border-top:0;border-left:3px solid #f2c318}
 #sg_q{max-height:24vh}
}`;
  document.head.appendChild(st);
  const d=document.createElement('div');d.id='sgm';
  d.innerHTML='<div id="sg_hud"><button id="sg_x" aria-label="close">✕</button><div id="sg_lives"></div><div id="sg_prog"></div><div id="sg_score">0</div><button id="sg_ff" aria-label="fast">▶▶</button><button id="sg_snd" aria-label="sound">🔊</button></div>'
   +'<div id="sg_q"><p id="sg_qt"></p><div id="sg_qs"></div></div>'
   +'<div id="sg_body"><div id="sg_wrap"><canvas id="sg_c"></canvas><div id="sg_fb"></div></div><div id="sg_side"><div id="sg_opts"></div></div></div>';
  document.body.appendChild(d);
})();
const DN=['१','२','३','४','५','६'];

const $=id=>document.getElementById('sg_'+id);
const cv=$('c'),ctx=cv.getContext('2d');
const bg=document.createElement('canvas'),bctx=bg.getContext('2d');
const HUD_H=0,WARN=2.4;
const FONT='"Noto Sans Devanagari","Nirmala UI","Kohinoor Devanagari",Mangal,sans-serif';
const KEYS='1234567890QWERTYUIOASDFGHJKLZXCVBNM';
const FINE=(()=>{try{return matchMedia('(hover:hover) and (pointer:fine)').matches}catch(e){return false}})();
const COLORS=[
 {n:'Red',c:'#e53935',d:'#8e1c1a',s:'circle'},
 {n:'Blue',c:'#1e88e5',d:'#0d4f91',s:'square'},
 {n:'Green',c:'#43a047',d:'#1f5f22',s:'triangle'},
 {n:'Yellow',c:'#fdd835',d:'#a08400',s:'diamond'},
 {n:'Purple',c:'#a052d6',d:'#5a1f80',s:'star'},
 {n:'Orange',c:'#fb8c00',d:'#a35400',s:'hex'}];
const TOWNS=['CHAIPUR','LADDUGANJ','JALEBIPUR','KULFIGARH','SAMOSAPET','IMLIWADI','GULABPUR','MOTIGANJ','NEELAPUR','TARAGANJ','KESARGAON','PEDANAGAR','RABRIGHAT','BARFIPUR','PAANWADI','MALAIPUR'];
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const range=n=>Array.from({length:n},(_,i)=>i);
function rng(seed){let a=seed>>>0;return function(){a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function shuffle(arr,R){for(let i=arr.length-1;i>0;i--){const j=Math.floor(R()*(i+1));const tmp=arr[i];arr[i]=arr[j];arr[j]=tmp;}return arr;}

/* ---------- save ---------- */
const SAVE_KEY='paniniSangama.v1';
function loadSave(){
  let d=null;try{d=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');}catch(e){d=null;}
  const s={stars:{},scores:{},unlocked:1,best:0,sound:true,pace:'n',rev:false};
  if(d&&typeof d==='object'){
    if(d.stars&&typeof d.stars==='object')for(const k in d.stars){const v=+d.stars[k];if(v>=0&&v<=3)s.stars[k]=v|0;}
    if(d.scores&&typeof d.scores==='object')for(const k in d.scores){const v=+d.scores[k];if(isFinite(v)&&v>=0)s.scores[k]=v|0;}
    if(isFinite(+d.unlocked))s.unlocked=clamp(+d.unlocked|0,1,99);
    if(isFinite(+d.best))s.best=Math.max(0,+d.best|0);
    if(typeof d.sound==='boolean')s.sound=d.sound;
    if(['a','n','d'].includes(d.pace))s.pace=d.pace;if(typeof d.rev==='boolean')s.rev=d.rev;
  }
  return s;
}
const save=loadSave();
function writeSave(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(save));}catch(e){}}

/* ---------- sound ---------- */
const Snd={ac:null,nb:null,
  unlock(){
    if(!this.ac){try{const A=window.AudioContext||window.webkitAudioContext;if(A){this.ac=new A();const n=this.ac.sampleRate|0,b=this.ac.createBuffer(1,n,this.ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;this.nb=b;}}catch(e){this.ac=null;}}
    if(this.ac&&this.ac.state==='suspended'){try{this.ac.resume();}catch(e){}}
  },
  ok(){return save.sound&&this.ac&&this.ac.state==='running';},
  tone(f,dur,type,vol,delay,f2){if(!this.ok())return;try{const ac=this.ac,t=ac.currentTime+(delay||0),o=ac.createOscillator(),g=ac.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+0.012);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+dur+0.03);}catch(e){}},
  noise(dur,vol,ft,freq,delay,f2){if(!this.ok()||!this.nb)return;try{const ac=this.ac,t=ac.currentTime+(delay||0),s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=this.nb;f.type=ft;f.frequency.setValueAtTime(freq,t);if(f2)f.frequency.exponentialRampToValueAtTime(f2,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);s.connect(f);f.connect(g);g.connect(ac.destination);s.start(t);s.stop(t+dur+0.03);}catch(e){}},
  click(){this.noise(0.05,0.3,'highpass',2500);this.tone(260,0.07,'square',0.05);this.tone(520,0.04,'square',0.04,0.03);},
  whistle(){if(!this.ok())return;try{const ac=this.ac,t=ac.currentTime,g=ac.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.05,t+0.06);g.gain.setValueAtTime(0.05,t+0.42);g.gain.exponentialRampToValueAtTime(0.0001,t+0.7);g.connect(ac.destination);[740,932,1108].forEach(f=>{const o=ac.createOscillator();o.type='triangle';o.frequency.setValueAtTime(f*0.95,t);o.frequency.linearRampToValueAtTime(f,t+0.09);o.connect(g);o.start(t);o.stop(t+0.72);});}catch(e){}this.noise(0.55,0.04,'bandpass',1600);},
  good(){[660,880,1320].forEach((f,i)=>this.tone(f,0.2,'triangle',0.14,i*0.07));},
  bad(){this.tone(220,0.38,'sawtooth',0.11,0,90);this.tone(150,0.42,'square',0.05,0.05,70);},
  crash(){this.noise(1.1,0.7,'lowpass',3000,0,90);this.tone(80,0.9,'sine',0.45,0,28);this.noise(0.3,0.4,'highpass',3000,0.05);},
  win(){[523,659,784,1047,1319].forEach((f,i)=>this.tone(f,0.28,'triangle',0.13,i*0.11));},
  tick(){this.tone(1400,0.05,'square',0.035);}
};
/* recorded sounds and the Sanskrit voice (shared/music.js), when present; the synth above stays as a fallback */
if(window.SMAudio){const M=window.SMAudio,sy=()=>M.setOn(!!save.sound),P=(n,v)=>{sy();return save.sound&&M.play(n,v||.8)};
  const old={whistle:Snd.whistle,crash:Snd.crash,click:Snd.click,tick:Snd.tick};
  Snd.unlock=(u=>function(){u.call(this);M.unlock();sy();})(Snd.unlock);
  Snd.whistle=function(){P('trainwhistle',.6)||old.whistle.call(this)};
  Snd.crash=function(){P('traincrash',1)||old.crash.call(this)};
  Snd.click=function(){P('tap',.4)||old.click.call(this)};
  Snd.tick=function(){P('tick',.5)||old.tick.call(this)};
  Snd.good=function(){sy();M.event('right')};Snd.bad=function(){sy();M.event('wrong')};Snd.win=function(){sy();M.event('win')};
  window.__seAmb=on=>{sy();if(on){M.ambient('trainchug',.3);M.announce(['a-train1','a-train2'],{chime:'airportchime',min:26,max:44,first:8});}else{M.stopAmbient();M.stopAnnounce();}};
}

/* ---------- grammar data ---------- */
const CATS={
 dirgha:['दीर्घसन्धिः','अकः सवर्णे दीर्घः'],guna:['गुणसन्धिः','आद् गुणः'],vrddhi:['वृद्धिसन्धिः','वृद्धिरेचि'],
 yan:['यण्सन्धिः','इको यणचि'],ayadi:['अयादिसन्धिः','एचोऽयवायावः'],purvarupa:['पूर्वरूपम्','एङः पदान्तादति'],
 jashtva:['जश्त्वम्','झलां जशोऽन्ते'],shcutva:['श्चुत्वम्','स्तोः श्चुना श्चुः'],shtutva:['ष्टुत्वम्','ष्टुना ष्टुः'],anusvara:['अनुस्वारः','मोऽनुस्वारः'],
 satva:['सत्वम्','विसर्जनीयस्य सः'],utva:['उत्वम्','अः → ओ (हशि च)'],rutva:['रुत्वम्','ससजुषो रुः'],vlopa:['विसर्गलोपः','अः/आः + स्वरः/मृदुः'],
 v1:['प्रथमा','कर्ता'],v2:['द्वितीया','कर्म'],v3:['तृतीया','करणम्'],v4:['चतुर्थी','सम्प्रदानम्'],v5:['पञ्चमी','अपादानम्'],v6:['षष्ठी','सम्बन्धः'],v7:['सप्तमी','अधिकरणम्'],v8:['सम्बोधनम्','हे …'],
 ek:['एकवचनम्','एकः'],dvi:['द्विवचनम्','द्वौ'],bahu:['बहुवचनम्','त्रयः, अधिकाः'],
 lat:['लट्','वर्तमानकालः'],lan:['लङ्','अनद्यतनभूतः'],lrt:['लृट्','भविष्यत्कालः'],lot:['लोट्','आज्ञा'],vidhi:['विधिलिङ्','विधिः, सम्भावना'],lit:['लिट्','परोक्षभूतः'],
 pp:['प्रथमपुरुषः','सः'],mp:['मध्यमपुरुषः','त्वम्'],up:['उत्तमपुरुषः','अहम्'],
 tat:['तत्पुरुषः','उत्तरपदप्रधानः'],karma:['कर्मधारयः','विशेषण-विशेष्यम्'],dvigu:['द्विगुः','सङ्ख्यापूर्वः'],dvandva:['द्वन्द्वः','उभयपदप्रधानः'],bv:['बहुव्रीहिः','अन्यपदप्रधानः'],avy:['अव्ययीभावः','पूर्वपदप्रधानः']
};
// form | small line | accepted categories (comma = either is right)
const RAW=`
रामालयः|राम + आलयः|dirgha
विद्यालयः|विद्या + आलयः|dirgha
हिमालयः|हिम + आलयः|dirgha
देवालयः|देव + आलयः|dirgha
कवीन्द्रः|कवि + इन्द्रः|dirgha
गिरीशः|गिरि + ईशः|dirgha
भानूदयः|भानु + उदयः|dirgha
गुरूपदेशः|गुरु + उपदेशः|dirgha
पितॄणम्|पितृ + ऋणम्|dirgha
दैत्यारिः|दैत्य + अरिः|dirgha
लक्ष्मीशः|लक्ष्मी + ईशः|dirgha
वधूत्सवः|वधू + उत्सवः|dirgha
देवेन्द्रः|देव + इन्द्रः|guna
गणेशः|गण + ईशः|guna
महेशः|महा + ईशः|guna
सूर्योदयः|सूर्य + उदयः|guna
हितोपदेशः|हित + उपदेशः|guna
गङ्गोदकम्|गङ्गा + उदकम्|guna
महर्षिः|महा + ऋषिः|guna
देवर्षिः|देव + ऋषिः|guna
नरेन्द्रः|नर + इन्द्रः|guna
रमेशः|रमा + ईशः|guna
परमेश्वरः|परम + ईश्वरः|guna
यथोचितम्|यथा + उचितम्|guna
सदैव|सदा + एव|vrddhi
तथैव|तथा + एव|vrddhi
एकैकः|एक + एकः|vrddhi
महौषधिः|महा + ओषधिः|vrddhi
वनौषधिः|वन + ओषधिः|vrddhi
महैश्वर्यम्|महा + ऐश्वर्यम्|vrddhi
जलौघः|जल + ओघः|vrddhi
देवैश्वर्यम्|देव + ऐश्वर्यम्|vrddhi
परमौदार्यम्|परम + औदार्यम्|vrddhi
मतैक्यम्|मत + ऐक्यम्|vrddhi
इत्यादि|इति + आदि|yan
यद्यपि|यदि + अपि|yan
प्रत्येकम्|प्रति + एकम्|yan
अत्यधिकम्|अति + अधिकम्|yan
स्वागतम्|सु + आगतम्|yan
अन्वयः|अनु + अयः|yan
मध्वरिः|मधु + अरिः|yan
पित्राज्ञा|पितृ + आज्ञा|yan
मात्रानन्दः|मातृ + आनन्दः|yan
नद्यम्बु|नदी + अम्बु|yan
इत्युक्त्वा|इति + उक्त्वा|yan
गुर्वादेशः|गुरु + आदेशः|yan
नयनम्|ने + अनम्|ayadi
भवनम्|भो + अनम्|ayadi
पवनः|पो + अनः|ayadi
गायकः|गै + अकः|ayadi
पावकः|पौ + अकः|ayadi
नायकः|नै + अकः|ayadi
भावुकः|भौ + उकः|ayadi
हरये|हरे + ए|ayadi
विष्णवे|विष्णो + ए|ayadi
शयनम्|शे + अनम्|ayadi
श्रवणम्|श्रो + अनम्|ayadi
हरेऽव|हरे + अव|purvarupa
विष्णोऽव|विष्णो + अव|purvarupa
लोकेऽस्मिन्|लोके + अस्मिन्|purvarupa
वनेऽस्मिन्|वने + अस्मिन्|purvarupa
ग्रामेऽपि|ग्रामे + अपि|purvarupa
तेऽपि|ते + अपि|purvarupa
सर्वेऽपि|सर्वे + अपि|purvarupa
गृहेऽस्ति|गृहे + अस्ति|purvarupa
प्रभोऽत्र|प्रभो + अत्र|purvarupa
वागीशः|वाक् + ईशः|jashtva
जगदीशः|जगत् + ईशः|jashtva
दिगम्बरः|दिक् + अम्बरः|jashtva
अजन्तः|अच् + अन्तः|jashtva
षडाननः|षट् + आननः|jashtva
सुबन्तः|सुप् + अन्तः|jashtva
सदाचारः|सत् + आचारः|jashtva
चिदानन्दः|चित् + आनन्दः|jashtva
तदेव|तत् + एव|jashtva
वागर्थौ|वाक् + अर्थौ|jashtva
सच्चित्|सत् + चित्|shcutva
उच्चारणम्|उत् + चारणम्|shcutva
सच्चरित्रम्|सत् + चरित्रम्|shcutva
यज्ञः|यज् + नः|shcutva
शार्ङ्गिञ्जय|शार्ङ्गिन् + जय|shcutva
सज्जनः|सत् + जनः|shcutva,jashtva
उज्ज्वलः|उत् + ज्वलः|shcutva,jashtva
तज्जलम्|तत् + जलम्|shcutva,jashtva
तट्टीका|तत् + टीका|shtutva
बृहट्टीका|बृहत् + टीका|shtutva
इष्टः|इष् + तः|shtutva
पेष्टा|पेष् + ता|shtutva
रामष्षष्ठः|रामस् + षष्ठः|shtutva
चक्रिण्ढौकसे|चक्रिन् + ढौकसे|shtutva
उड्डयनम्|उत् + डयनम्|shtutva,jashtva
हरिं वन्दे|हरिम् + वन्दे|anusvara
रामं भज|रामम् + भज|anusvara
सत्यं वद|सत्यम् + वद|anusvara
धर्मं चर|धर्मम् + चर|anusvara
गृहं गच्छ|गृहम् + गच्छ|anusvara
फलं खादति|फलम् + खादति|anusvara
पुस्तकं पठ|पुस्तकम् + पठ|anusvara
जलं पिब|जलम् + पिब|anusvara
नमस्ते|नमः + ते|satva
रामस्तत्र|रामः + तत्र|satva
हरिश्चन्द्रः|हरिः + चन्द्रः|satva
कृष्णश्च|कृष्णः + च|satva
धनुष्टङ्कारः|धनुः + टङ्कारः|satva
निश्चलः|निः + चलः|satva
गुरुस्तिष्ठति|गुरुः + तिष्ठति|satva
ततस्ततः|ततः + ततः|satva
बालकश्चलति|बालकः + चलति|satva
रामो गच्छति|रामः + गच्छति|utva
बालो हसति|बालः + हसति|utva
मनोरथः|मनः + रथः|utva
यशोदा|यशः + दा|utva
मनोहरः|मनः + हरः|utva
पयोधरः|पयः + धरः|utva
शिवो वन्द्यः|शिवः + वन्द्यः|utva
देवो जयति|देवः + जयति|utva
तपोवनम्|तपः + वनम्|utva
सरोजम्|सरः + जम्|utva
हरिरागच्छति|हरिः + आगच्छति|rutva
गुरुर्वदति|गुरुः + वदति|rutva
निर्धनः|निः + धनः|rutva
दुर्जनः|दुः + जनः|rutva
निराशा|निः + आशा|rutva
भानुरुदेति|भानुः + उदेति|rutva
कविर्वदति|कविः + वदति|rutva
निर्भयः|निः + भयः|rutva
दुरात्मा|दुः + आत्मा|rutva
राम आगच्छति|रामः + आगच्छति|vlopa
देवा आगताः|देवाः + आगताः|vlopa
बाला गच्छन्ति|बालाः + गच्छन्ति|vlopa
नरा हसन्ति|नराः + हसन्ति|vlopa
एष विष्णुः|एषः + विष्णुः|vlopa
स गच्छति|सः + गच्छति|vlopa
छात्रा पठन्ति|छात्राः + पठन्ति|vlopa
अश्वा धावन्ति|अश्वाः + धावन्ति|vlopa
बालक इच्छति|बालकः + इच्छति|vlopa
रामः|राम · पुं. एक.|v1
देवः|देव · पुं. एक.|v1
हरिः|हरि · पुं. एक.|v1
गुरुः|गुरु · पुं. एक.|v1
बालकः|बालक · पुं. एक.|v1
भानुः|भानु · पुं. एक.|v1
रामम्|राम · पुं. एक.|v2
देवम्|देव · पुं. एक.|v2
हरिम्|हरि · पुं. एक.|v2
गुरुम्|गुरु · पुं. एक.|v2
बालकम्|बालक · पुं. एक.|v2
भानुम्|भानु · पुं. एक.|v2
रामेण|राम · पुं. एक.|v3
देवेन|देव · पुं. एक.|v3
हरिणा|हरि · पुं. एक.|v3
गुरुणा|गुरु · पुं. एक.|v3
बालकेन|बालक · पुं. एक.|v3
भानुना|भानु · पुं. एक.|v3
रामाय|राम · पुं. एक.|v4
देवाय|देव · पुं. एक.|v4
हरये|हरि · पुं. एक.|v4
गुरवे|गुरु · पुं. एक.|v4
बालकाय|बालक · पुं. एक.|v4
भानवे|भानु · पुं. एक.|v4
रामात्|राम · पुं. एक.|v5
देवात्|देव · पुं. एक.|v5
बालकात्|बालक · पुं. एक.|v5
हरेः|हरि · पुं. एक.|v5,v6
गुरोः|गुरु · पुं. एक.|v5,v6
भानोः|भानु · पुं. एक.|v5,v6
रामस्य|राम · पुं. एक.|v6
देवस्य|देव · पुं. एक.|v6
बालकस्य|बालक · पुं. एक.|v6
रामे|राम · पुं. एक.|v7
देवे|देव · पुं. एक.|v7
बालके|बालक · पुं. एक.|v7
हरौ|हरि · पुं. एक.|v7
गुरौ|गुरु · पुं. एक.|v7
भानौ|भानु · पुं. एक.|v7
हे राम|राम · पुं. एक.|v8
हे देव|देव · पुं. एक.|v8
हे हरे|हरि · पुं. एक.|v8
हे गुरो|गुरु · पुं. एक.|v8
हे बालक|बालक · पुं. एक.|v8
हे भानो|भानु · पुं. एक.|v8
रामः|राम · प्रथमा|ek
देवः|देव · प्रथमा|ek
हरिः|हरि · प्रथमा|ek
गुरुः|गुरु · प्रथमा|ek
बालकः|बालक · प्रथमा|ek
रामौ|राम · प्रथमा|dvi
देवौ|देव · प्रथमा|dvi
हरी|हरि · प्रथमा|dvi
गुरू|गुरु · प्रथमा|dvi
बालकौ|बालक · प्रथमा|dvi
रामाः|राम · प्रथमा|bahu
देवाः|देव · प्रथमा|bahu
हरयः|हरि · प्रथमा|bahu
गुरवः|गुरु · प्रथमा|bahu
बालकाः|बालक · प्रथमा|bahu
भवति|√भू · प्र.पु. एक.|lat
गच्छति|√गम् · प्र.पु. एक.|lat
पठति|√पठ् · प्र.पु. एक.|lat
वदति|√वद् · प्र.पु. एक.|lat
लिखति|√लिख् · प्र.पु. एक.|lat
पश्यति|√दृश् · प्र.पु. एक.|lat
अभवत्|√भू · प्र.पु. एक.|lan
अगच्छत्|√गम् · प्र.पु. एक.|lan
अपठत्|√पठ् · प्र.पु. एक.|lan
अवदत्|√वद् · प्र.पु. एक.|lan
अलिखत्|√लिख् · प्र.पु. एक.|lan
अपश्यत्|√दृश् · प्र.पु. एक.|lan
भविष्यति|√भू · प्र.पु. एक.|lrt
गमिष्यति|√गम् · प्र.पु. एक.|lrt
पठिष्यति|√पठ् · प्र.पु. एक.|lrt
वदिष्यति|√वद् · प्र.पु. एक.|lrt
लेखिष्यति|√लिख् · प्र.पु. एक.|lrt
द्रक्ष्यति|√दृश् · प्र.पु. एक.|lrt
भवतु|√भू · प्र.पु. एक.|lot
गच्छतु|√गम् · प्र.पु. एक.|lot
पठतु|√पठ् · प्र.पु. एक.|lot
वदतु|√वद् · प्र.पु. एक.|lot
लिखतु|√लिख् · प्र.पु. एक.|lot
पश्यतु|√दृश् · प्र.पु. एक.|lot
भवेत्|√भू · प्र.पु. एक.|vidhi
गच्छेत्|√गम् · प्र.पु. एक.|vidhi
पठेत्|√पठ् · प्र.पु. एक.|vidhi
वदेत्|√वद् · प्र.पु. एक.|vidhi
लिखेत्|√लिख् · प्र.पु. एक.|vidhi
पश्येत्|√दृश् · प्र.पु. एक.|vidhi
बभूव|√भू · प्र.पु. एक.|lit
जगाम|√गम् · प्र.पु. एक.|lit
पपाठ|√पठ् · प्र.पु. एक.|lit
उवाद|√वद् · प्र.पु. एक.|lit
लिलेख|√लिख् · प्र.पु. एक.|lit
ददर्श|√दृश् · प्र.पु. एक.|lit
पठति|√पठ् · लट् एक.|pp
गच्छति|√गम् · लट् एक.|pp
वदति|√वद् · लट् एक.|pp
भवति|√भू · लट् एक.|pp
लिखति|√लिख् · लट् एक.|pp
पठसि|√पठ् · लट् एक.|mp
गच्छसि|√गम् · लट् एक.|mp
वदसि|√वद् · लट् एक.|mp
भवसि|√भू · लट् एक.|mp
लिखसि|√लिख् · लट् एक.|mp
पठामि|√पठ् · लट् एक.|up
गच्छामि|√गम् · लट् एक.|up
वदामि|√वद् · लट् एक.|up
भवामि|√भू · लट् एक.|up
लिखामि|√लिख् · लट् एक.|up
राजपुरुषः|राज्ञः पुरुषः|tat
गङ्गाजलम्|गङ्गायाः जलम्|tat
ग्रामगतः|ग्रामं गतः|tat
चोरभयम्|चोरात् भयम्|tat
कृष्णाश्रितः|कृष्णम् आश्रितः|tat
हरित्रातः|हरिणा त्रातः|tat
भूतबलिः|भूतेभ्यः बलिः|tat
विद्यालयः|विद्यायाः आलयः|tat
नीलोत्पलम्|नीलम् उत्पलम्|karma
महापुरुषः|महान् पुरुषः|karma
घनश्यामः|घनः इव श्यामः|karma
चन्द्रमुखम्|चन्द्रः इव मुखम्|karma
नरसिंहः|नरः सिंहः इव|karma
महाराजः|महान् राजा|karma
सज्जनः|सन् जनः|karma
त्रिभुवनम्|त्रयाणां भुवनानां समाहारः|dvigu
पञ्चवटी|पञ्चानां वटानां समाहारः|dvigu
नवरात्रम्|नवानां रात्रीणां समाहारः|dvigu
त्रिलोकी|त्रयाणां लोकानां समाहारः|dvigu
चतुर्युगम्|चतुर्णां युगानां समाहारः|dvigu
पञ्चपात्रम्|पञ्चानां पात्राणां समाहारः|dvigu
रामलक्ष्मणौ|रामः च लक्ष्मणः च|dvandva
पितरौ|माता च पिता च|dvandva
हरिहरौ|हरिः च हरः च|dvandva
पाणिपादम्|पाणी च पादौ च|dvandva
सीतारामौ|सीता च रामः च|dvandva
धर्मार्थौ|धर्मः च अर्थः च|dvandva
देवासुराः|देवाः च असुराः च|dvandva
शिवकेशवौ|शिवः च केशवः च|dvandva
पीताम्बरः|पीतम् अम्बरं यस्य सः|bv
लम्बोदरः|लम्बम् उदरं यस्य सः|bv
चक्रपाणिः|चक्रं पाणौ यस्य सः|bv
दशाननः|दश आननानि यस्य सः|bv
चन्द्रशेखरः|चन्द्रः शेखरे यस्य सः|bv
नीलकण्ठः|नीलः कण्ठः यस्य सः|bv
महात्मा|महान् आत्मा यस्य सः|bv
यथाशक्ति|शक्तिम् अनतिक्रम्य|avy
प्रतिदिनम्|दिनं दिनं प्रति|avy
उपगङ्गम्|गङ्गायाः समीपम्|avy
निर्मक्षिकम्|मक्षिकाणाम् अभावः|avy
अनुरूपम्|रूपस्य योग्यम्|avy
आजीवनम्|जीवनपर्यन्तम्|avy
यथाविधि|विधिम् अनतिक्रम्य|avy
उपकृष्णम्|कृष्णस्य समीपम्|avy`;
const ITEMS=RAW.trim().split('\n').map(l=>{const p=l.split('|');return{f:p[0],s:p[1],a:p[2].split(',')};});
const LDEF=[
 ['स्वरसन्धिः',['dirgha','guna']],['स्वरसन्धिः',['dirgha','guna','vrddhi']],['स्वरसन्धिः',['yan','ayadi','purvarupa']],
 ['स्वरसन्धिः',['dirgha','guna','vrddhi','yan']],['विभक्तिः',['v1','v2','v3']],['विभक्तिः',['v4','v5','v6','v7']],
 ['वचनम्',['ek','dvi','bahu']],['लकारः',['lat','lan','lrt']],['पुरुषः',['pp','mp','up']],
 ['व्यञ्जनसन्धिः',['jashtva','shcutva','shtutva','anusvara']],['विसर्गसन्धिः',['satva','utva','rutva','vlopa']],['समासः',['tat','dvandva','bv']],
 ['लकारः',['lot','vidhi','lit','lat']],['समासः',['avy','karma','dvigu','tat']],['विभक्तिः',['v3','v5','v7','v8']],
 ['सन्धिमिश्रणम्',['ayadi','purvarupa','rutva','satva']],['विभक्तिमिश्रणम्',['v1','v4','v6','v8']],['महामिश्रणम्',['dirgha','v3','lan','bv']]
];
const LEVELS=LDEF.length;
// Levels open one after another; on a reviewer's device (opened once with the staff key) every level stays open.
const UNLOCK_ALL=(function(){try{return /(?:^|;\s*)smrev=1/.test(document.cookie);}catch(e){return false;}})();
const SANDHI=['dirgha','guna','vrddhi','yan','ayadi','purvarupa','jashtva','shcutva','shtutva','anusvara','satva','utva','rutva','vlopa'];
const VIBH=['v1','v2','v3','v4','v5','v6','v7','v8'];
const ENDLESS_SETS=LDEF.map(d=>d[1]).filter(c=>c.length>=3);
function levelCfg(n){
  const i=n-1,cats=LDEF[i][1],lanes=cats.length;
  return {n,topic:LDEF[i][0],cats,lanes,cols:clamp(lanes+Math.floor(i/5),2,7),entries:lanes<=2?1:i<6?1:i<12?2:3,
    total:7+Math.floor(i*0.65),crossTime:Math.max(11,24-i*0.75),spawnGap:Math.max(3.2,6.6-i*0.2),cars:3,
    style:['steam','diesel','electric'][Math.floor(i/6)],night:n%2===0,seed:2000+n*7919,
    pool:i===15?SANDHI:i===16?VIBH:i===17?Object.keys(CATS):null,shuffleEvery:i>=15?5:0,
    types:i<6?[]:i<9?[['exp',.2]]:i<12?[['exp',.2],['tun',.18]]:[['exp',.18],['tun',.15],['goods',.15]],
    signals:i>=4,midSignals:i>=9,tunnels:i>=9,
    tip:{5:'New: tap a signal lamp to hold a train',7:'New: express trains · faster, double score',10:'New: tunnel trains hide their word',13:'New: goods trains · long and slow'}[n]||''};
}
function endlessCfg(){
  const pool=Object.keys(CATS),R=Math.random,cats=shuffle(pool.slice(),R).slice(0,4);
  return {n:0,endless:true,topic:'सर्वम्',cats,lanes:4,cols:6,entries:3,total:Infinity,crossTime:18,spawnGap:5.2,cars:3,style:'mixed',night:false,seed:(R()*1e9)|0,pool:pool,shuffleEvery:12,types:[['exp',.18],['tun',.15],['goods',.15]],signals:true,midSignals:true,tunnels:true,tip:''};
}
const NUM={dirgha:'६.१.१०१',guna:'६.१.८७',vrddhi:'६.१.८८',yan:'६.१.७७',ayadi:'६.१.७८',purvarupa:'६.१.१०९'};
const PADAS=[['संज्ञा, परिभाषा','कित्-ङित्, प्रातिपदिकम्','इत्, आत्मने-परस्मै','पदम्, कारकम्'],
 ['समासः','समासः','विभक्तिः','लुक्, आदेशाः'],
 ['सनादि, विकरणाः','कृत्, लकाराः','कृत्, लकाराः','कृत्, तिङ्'],
 ['सुप्, स्त्री, तद्धितः','तद्धितः','तद्धितः','तद्धितः'],
 ['तद्धितः','तद्धितः','तद्धितः','तद्धितः, समासान्तः'],
 ['द्वित्वम्, अच्सन्धिः','स्वरः','अलुक्, उत्तरपदम्','अङ्गकार्यम्'],
 ['प्रत्ययादेशाः','इट्, वृद्धिः','गुणः, वृद्धिः','अभ्यासः'],
 ['द्विर्वचनम्, पदम्','त्रिपादी: लोपः','रुत्वम्, षत्वम्','णत्वम्, जश्त्वम्']];
const DEVN=['१','२','३','४','५','६','७','८'];
const ROUTE=['3.4','3.1','7.3','6.1','1.4'];
const YSETS=[['dirgha','guna'],['dirgha','guna','vrddhi'],['yan','ayadi','purvarupa'],['dirgha','guna','vrddhi','yan','ayadi','purvarupa']];
const DH={'भू':{vik:'shap',gun:'भो',stem:'भव',gana:'भ्वादिः'},'नी':{vik:'shap',gun:'ने',stem:'नय',gana:'भ्वादिः'},'जि':{vik:'shap',gun:'जे',stem:'जय',gana:'भ्वादिः'},
 'पठ्':{vik:'shap',gun:'',stem:'पठ',gana:'भ्वादिः'},'वद्':{vik:'shap',gun:'',stem:'वद',gana:'भ्वादिः'},
 'तुद्':{vik:'sha',gun:'',stem:'तुद',gana:'तुदादिः'},'लिख्':{vik:'sha',gun:'',stem:'लिख',gana:'तुदादिः'}};
const JOPT={tip:['तिप्','३.४.७८ · प्रथमपुरुषः'],sip:['सिप्','३.४.७८ · मध्यमपुरुषः'],shap:['कर्तरि शप्','३.१.६८'],sha:['तुदादिभ्यः शः','३.१.७७'],
 gun:['सार्वधातुकार्धधातुकयोः','७.३.८४ · गुणः'],nogun:['गुणः न','इक् नास्ति / १.१.५'],ay:['एचोऽयवायावः','६.१.७८'],join:['वर्णमेलनम्','सन्धिकार्यं न']};
const JSTAGES=[{name:'तिङ्',opt:['tip','sip']},{name:'विकरणः',opt:['shap','sha']},{name:'गुणः',opt:['gun','nogun']},{name:'सन्धिः',opt:['ay','join']}];
const JSETS=[{d:['भू','पठ्'],tk:['sa'],label:'भू · पठ्'},{d:['भू','नी','जि','पठ्','वद्'],tk:['sa','tvam'],label:'+ नी जि वद्'},{d:['भू','नी','जि','पठ्','वद्','तुद्','लिख्'],tk:['sa','tvam'],label:'+ तुद् लिख्'}];
function jT(t){return t.j.tk==='sa'?'ति':'सि';}
function jTicket(o){return (o.j.tk==='sa'?'सः':'त्वम्')+' · लट्';}
function jCorrect(t,k){const d=DH[t.j.d];return k===0?(t.j.tk==='sa'?'tip':'sip'):k===1?d.vik:k===2?(d.gun?'gun':'nogun'):(d.gun?'ay':'join');}
function jApply(t,k){
  const d=DH[t.j.d],T=jT(t),n=t.j.d;
  if(k===0){t.j.cur=n+' + '+T;jPark(t,'लट्');return 'लट् → '+(t.j.tk==='sa'?'तिप्':'सिप्');}
  if(k===1){t.j.cur=n+' + अ + '+T;t.cars=3;return d.vik==='shap'?'+ शप्':'+ श';}
  if(k===2){if(d.gun){t.j.cur=d.gun+' + अ + '+T;return n+' → '+d.gun;}return 'गुणः न';}
  t.j.cur=d.stem+T;t.cars=2;jPark(t,'अ');return d.gun?d.gun+' + अ → '+d.stem:'मेलनम्';
}
function jPark(t,label){
  const ps=carPoses(t),p=ps[ps.length-1],off=G.gauge*3.2;if(!p)return;
  G.parked.push({x:p.x-Math.sin(p.a)*off,y:p.y+Math.cos(p.a)*off,a:p.a,label,life:5,max:5});
}
function drawParked(c){
  if(!G.parked)return;
  for(const q of G.parked){
    const L=G.carLen*0.92,Wd=G.carW;c.globalAlpha=Math.min(1,q.life/1.5);
    c.save();c.translate(q.x,q.y);c.rotate(q.a);c.fillStyle='#6d5a46';rr(c,-L/2,-Wd/2,L,Wd,3);c.fill();c.strokeStyle='#2a1a10';c.lineWidth=1.5;c.stroke();c.restore();
    c.font='800 12px '+FONT;c.textAlign='center';c.textBaseline='middle';const w=c.measureText(q.label).width+10;
    c.fillStyle='#fff8e6';rr(c,q.x-w/2,q.y-9,w,18,5);c.fill();c.fillStyle='#6b4a22';c.fillText(q.label,q.x,q.y+0.5);c.globalAlpha=1;
  }
}
function jWhy(t,k){
  const d=DH[t.j.d],n=t.j.d;
  if(k===0)return t.j.tk==='sa'?'सः → प्रथमपुरुषः':'त्वम् → मध्यमपुरुषः';
  if(k===1)return n+' '+d.gana;
  if(k===2)return d.gun?'अङ्गम् इगन्तम् → गुणः':d.vik==='sha'?'शः ङिद्वत् (१.२.४) → गुणनिषेधः':'अङ्गं न इगन्तम्';
  return d.gun?'एच् + अच् → अय्/अव्':'एच् नास्ति → केवलं मेलनम्';
}
function PS(){return save.pace==='n'?'':save.pace;}
function yardCfg(i){
  const cats=YSETS[i],lanes=cats.length;
  return {id:'Y61_'+(i+1),kind:'yard',title:'६.१ · '+DEVN[i],topic:'अच्सन्धिः',n:0,cats,lanes,cols:lanes<4?lanes+1:6,entries:i<2?1:i<3?2:3,total:8+i*2,
    crossTime:24-i*1.5,spawnGap:6.4-i*0.3,cars:3,style:'steam',night:i%2===1,seed:6100+i*131,pool:null,shuffleEvery:0,types:[],signals:i>=2,midSignals:false,tunnels:false,
    tip:'Send each pair to the sūtra that joins it',again:()=>startCustom(yardCfg(i)),next:i<3?()=>startCustom(yardCfg(i+1)):null};
}
function journeyCfg(i){
  const js=JSETS[i];
  return {id:'J1_'+(i+1),kind:'journey',title:'यात्रा '+DEVN[i],topic:'लट्',n:0,cats:['dirgha','guna'],lanes:2,cols:4,entries:2,total:8+i*2,crossTime:32-i*2,spawnGap:9-i*0.5,cars:3,
    style:'steam',night:i%2===1,seed:7300+i*97,pool:null,shuffleEvery:0,types:[],signals:true,midSignals:false,tunnels:false,stages:JSTAGES,dhatus:js.d,tickets:js.tk,
    tip:'Take the gate whose sūtra applies · wrong gate derails',again:()=>startCustom(journeyCfg(i)),next:i<2?()=>startCustom(journeyCfg(i+1)):null};
}
function journeyMap(cfg){return {ent:[0,1],cols:range(cfg.cols).map(()=>[{from:0,to:1},{from:1,to:0}]),reach:[new Set([0,1]),new Set([0,1])],stationColor:[1,2],stationCat:['dirgha','dirgha']};}
const TYPES={pass:{spd:1,cars:3,mul:1},exp:{spd:1.35,cars:3,mul:2},goods:{spd:0.72,cars:5,mul:1},tun:{spd:1,cars:3,mul:1}};
const PACE={a:{t:1.5,name:'अभ्यास'},n:{t:1,name:'सामान्य'},d:{t:0.72,name:'द्रुत'}};
const MORPH=new Set(['v1','v2','v3','v4','v5','v6','v7','v8','ek','dvi','bahu','lat','lan','lrt','lot','vidhi','lit','pp','mp','up']);
function clueOf(it,cat){return MORPH.has(cat)?it.s.split(' · ')[0]+' · '+CATS[cat][0]:it.s;}
function SK(n){return n+(save.pace==='n'?'':save.pace)+(save.rev?'r':'');}
function freshCats(pool,n,cur){
  for(let k=0;k<20;k++){const c=shuffle(pool.slice(),Math.random).slice(0,n);if(!cur||c.filter(x=>cur.includes(x)).length<n-1)return c;}
  return shuffle(pool.slice(),Math.random).slice(0,n);
}

/* ---------- map generation (topology) ---------- */
function genMap(cfg){
  const R=rng(cfg.seed),L=cfg.lanes;let best=null,bs=-1;
  for(let at=0;at<500;at++){
    const ent=shuffle(range(L),R).slice(0,cfg.entries).sort((a,b)=>a-b);
    const live=new Set(ent),cols=[];
    for(let k=0;k<cfg.cols;k++){
      const used=new Set(),xs=[],want=1+Math.floor(R()*Math.max(1,Math.floor(L/2)));
      for(const p of shuffle(range(L-1),R)){
        if(xs.length>=want)break;if(used.has(p)||used.has(p+1))continue;
        const o=[];if(live.has(p))o.push([p,p+1]);if(live.has(p+1))o.push([p+1,p]);
        if(!o.length)continue;const ab=o[Math.floor(R()*o.length)];
        used.add(p);used.add(p+1);xs.push({from:ab[0],to:ab[1]});
      }
      xs.forEach(x=>live.add(x.to));cols.push(xs);
    }
    if(live.size<L)continue;
    const reach=ent.map(e=>{const s=new Set([e]);cols.forEach(c=>{const add=[];c.forEach(x=>{if(s.has(x.from))add.push(x.to);});add.forEach(v=>s.add(v));});return s;});
    if(reach.some(s=>s.size<(cfg.full?L:Math.min(2,L))))continue;
    const sc=reach.reduce((a,s)=>a+s.size,0)+cols.reduce((a,c)=>a+c.length,0)*0.3+R()*0.2;
    if(sc>bs){bs=sc;best={ent,cols,reach};}
  }
  if(!best){cfg.seed=(cfg.seed+7)|0;return genMap(cfg);}
  best.stationColor=shuffle(range(COLORS.length),R).slice(0,L);
  best.stationCat=shuffle(cfg.cats.slice(),R);
  return best;
}

/* ---------- game state ---------- */
let W=0,H=0,DPR=1,G=null,lastT=0;

function newGame(cfg,state){
  const map=cfg.kind==='journey'?journeyMap(cfg):genMap(cfg);
  G={cfg,map,state,sw:{},trains:[],parts:[],floats:[],smoke:[],lives:3,score:0,correct:0,wrong:0,spawned:0,streak:0,
     spawnT:2.4,pending:null,time:0,shake:0,night:cfg.night,toast:null,crashT:0,nextId:1,
     crossTime:cfg.crossTime*PACE[save.pace].t,spawnGap:cfg.spawnGap*PACE[save.pace].t,showKeys:FINE,ended:false,mistakes:[],bags:{},relabel:false,relabelWarn:0,
     pace:save.pace,pm:PACE[save.pace].t,rev:cfg.id?false:save.rev,sk:cfg.id?cfg.id+PS():SK(cfg.n),kind:cfg.kind||'class',parked:[],gflash:{},gopt:[],gateF:[],jbag:null,sigRed:{},stItem:{},signals:[],hold:false,fast:1,auto:0,optLane:null,curQ:null,qn:0,
     maxCars:(cfg.types||[]).some(x=>x[0]==='goods')?5:3};
  if(G.kind==='journey')G.gopt=cfg.stages.map(st=>Math.random()<0.5?[st.opt[0],st.opt[1]]:[st.opt[1],st.opt[0]]);
  layout();
  if(G.rev){G.stations.forEach(st=>refreshStation(st));G.stations.forEach(st=>{st.flash=0;});}
  renderBg();updateHud();
  if(state==='play'){
    G.toast={t:2.8,text:cfg.kind==='patha'?cfg.title:cfg.endless?'ENDLESS · सर्वम्':cfg.id?cfg.title+' · '+cfg.topic:'LINE '+cfg.n+' · '+cfg.topic,sub:cfg.endless?'All topics · stations change':(cfg.tip||(cfg.lanes+' stations · '+cfg.total+' trains'+(cfg.night?' · night':'')))};if(cfg.tip)G.toast.t=4.2;
  }
}

function P(f,c){return G.portrait?{x:c,y:f}:{x:f,y:c};}
function bez(p0,p1,p2,p3,t){const u=1-t,a=u*u*u,b=3*u*u*t,c=3*u*t*t,d=t*t*t;return[a*p0[0]+b*p1[0]+c*p2[0]+d*p3[0],a*p0[1]+b*p1[1]+c*p2[1]+d*p3[1]];}
function mkEdge(a,b,fc){
  const pts=fc.map(p=>P(p[0],p[1])),cum=[0];
  for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y));
  return {key:a.key+'>'+b.key,from:a,to:b,pts,cum,len:cum[cum.length-1],cross:fc.length>2};
}
function posAt(e,d){
  const cum=e.cum,pts=e.pts,n=pts.length-1;
  if(d<=0)return{x:pts[0].x,y:pts[0].y,a:Math.atan2(pts[1].y-pts[0].y,pts[1].x-pts[0].x)};
  if(d>=e.len)return{x:pts[n].x,y:pts[n].y,a:Math.atan2(pts[n].y-pts[n-1].y,pts[n].x-pts[n-1].x)};
  let lo=0,hi=n;while(hi-lo>1){const m=(lo+hi)>>1;if(cum[m]<=d)lo=m;else hi=m;}
  const t=(d-cum[lo])/((cum[hi]-cum[lo])||1),a=pts[lo],b=pts[hi];
  return{x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,a:Math.atan2(b.y-a.y,b.x-a.x)};
}

function layout(){
  const cfg=G.cfg,m=G.map,L=cfg.lanes;
  // remember train progress as fractions
  if(G.edgeMap)G.trains.forEach(t=>{const e=G.edgeMap[t.route[t.route.length-1]];t._f=t.s/e.len;t._d=t.dist/G.flowLen;});
  G.portrait=H>W*1.05;
  let fs0,fs1,c0,c1;
  if(G.portrait){c0=8;c1=W-8;fs0=HUD_H+3;fs1=H-4;}else{c0=HUD_H+6;c1=H-6;fs0=0;fs1=W-4;}
  G.oc0=c0;G.oc1=c1;
  if(G.kind==='journey'){const mid=(c0+c1)/2,half=Math.min(120,(c1-c0)*0.31);c0=mid-half;c1=mid+half;}
  const g=(c1-c0)/L;
  const SZ=G.portrait?clamp(H*0.15,92,132):clamp(W*0.2,110,190);
  const fS=fs1-SZ;
  Object.assign(G,{fs0,fs1,c0,c1,g,SZ,fS});
  G.gauge=clamp(g*0.13,4.5,8);G.carLen=clamp(g*0.36,14,28);G.carW=clamp(g*0.22,9,16);
  G.carSp=G.carLen*1.1;G.trainLen=G.maxCars*G.carSp;
  const entryRun=G.kind==='journey'?60:Math.max(g*0.7,48),r0=fs0+entryRun,r1=fS-24,colSp=(r1-r0)/cfg.cols;
  const D=G.kind==='journey'?colSp*0.5:Math.min(colSp*0.7,g*2.2);
  G.gateF=range(cfg.cols).map(k=>r0+k*colSp+(colSp-D)*0.3+D+0.3*(colSp-D));
  G.D=D;G.colSp=colSp;G.tapR=clamp(Math.min(g,colSp)*0.46,22,40);G.entryRun=entryRun;
  G.flowLen=fS-fs0;
  const laneC=i=>c0+g*(i+0.5);G.laneC=laneC;
  const laneNodes=range(L).map(()=>[]);
  const nodes=[],edges=[],edgeMap={},switches=[],stations=[],entries={};
  const add=n=>{n.pos=P(n.f,laneC(n.lane));nodes.push(n);laneNodes[n.lane].push(n);return n;};
  m.ent.forEach(l=>{entries[l]=add({type:'entry',key:'E'+l,lane:l,f:-(G.trainLen+24)});});
  const xs=[];
  m.cols.forEach((col,k)=>{
    const f0=r0+k*colSp+(colSp-D)*0.3;
    col.forEach(x=>{
      const s=add({type:'switch',key:'S'+k+'_'+x.from,lane:x.from,f:f0,col:k});
      const mg=add({type:'merge',key:'M'+k+'_'+x.to,lane:x.to,f:f0+D,col:k});
      s.target=x.to;xs.push([s,mg]);switches.push(s);
    });
  });
  range(L).forEach(l=>{const st=add({type:'station',key:'T'+l,lane:l,f:fS,color:m.stationColor[l],cat:m.stationCat[l],item:G.stItem[l]||null});stations[l]=st;});
  laneNodes.forEach(arr=>{
    arr.sort((a,b)=>a.f-b.f);
    for(let i=0;i<arr.length-1;i++){
      const a=arr[i],b=arr[i+1],c=laneC(a.lane);
      const e=mkEdge(a,b,[[a.f,c],[b.f,c]]);a.next=e;edges.push(e);edgeMap[e.key]=e;
    }
  });
  xs.forEach(([s,mg])=>{
    const ca=laneC(s.lane),cb=laneC(mg.lane),p0=[s.f,ca],p1=[s.f+D*0.5,ca],p2=[mg.f-D*0.5,cb],p3=[mg.f,cb];
    const fc=[];for(let i=0;i<=28;i++)fc.push(bez(p0,p1,p2,p3,i/28));
    const e=mkEdge(s,mg,fc);s.alt=e;edges.push(e);edgeMap[e.key]=e;
  });
  switches.sort((a,b)=>a.col-b.col||a.lane-b.lane);
  switches.forEach((s,i)=>{s.keyLabel=KEYS[i]||'';if(G.sw[s.key]==null)G.sw[s.key]=0;});
  const sigs=[];
  if(cfg.signals){
    m.ent.forEach(l=>sigs.push({key:'G'+l,lane:l,f:fs0+entryRun*0.62}));
    if(cfg.midSignals&&cfg.cols>=4){const k=Math.floor(cfg.cols/2)-1,f=r0+k*colSp+(colSp-D)*0.3+D+0.35*(colSp-D);range(L).forEach(l=>{if(laneNodes[l][0].f<f-4)sigs.push({key:'H'+l,lane:l,f});});}
  }
  sigs.forEach((sg,i)=>{const side=g*0.4;sg.pos=P(sg.f,laneC(sg.lane)+side);sg.tpos=P(sg.f,laneC(sg.lane));sg.keyLabel=KEYS[switches.length+i]||'';});
  Object.assign(G,{nodes,edges,edgeMap,switches,stations,entries,signals:sigs});
  G.entryEdge={};m.ent.forEach(l=>{G.entryEdge[l]=entries[l].next.key;});
  setSpeed();
  G.trains.forEach(t=>{const e=edgeMap[t.route[t.route.length-1]];if(e&&t._f!=null)t.s=t._f*e.len;if(t._d!=null)t.dist=t._d*G.flowLen;});
  G.parts=[];G.smoke=[];
}
function setSpeed(){G.speed=G.flowLen/G.crossTime;G.gap=Math.max(G.spawnGap,G.trainLen*2.2/G.speed);}

/* ---------- static background ---------- */
const THEMES={
  day:{ground:'#b2c46f',patch:['#9fb862','#c4c27c','#c9ad73','#a3c06c','#b9b46a'],tree:'#3d7a34',tree2:'#2f6128',shade:'rgba(40,50,10,.25)',ballast:'#9a8d7c',ballast2:'#857967',sleeper:'#6a4a2e',rail:'#555a62',hi:'#d2d7de',hut:'#c0603a',hutR:'#8f3f22',board:'#f4c414',boardT:'#111',fx:'#fff7c2'},
  night:{ground:'#1b2838',patch:['#1f2f43','#18232f','#22324a','#1c2b3d','#172331'],tree:'#14302a',tree2:'#0e231e',shade:'rgba(0,0,0,.35)',ballast:'#3b404b',ballast2:'#2f333c',sleeper:'#352b25',rail:'#8792a4',hi:'#c5d3ea',hut:'#4a3a3a',hutR:'#2f2424',board:'#e8bb14',boardT:'#111',fx:'#ffe9a0'}
};
function theme(){return G.night?THEMES.night:THEMES.day;}
function rr(c,x,y,w,h,r){r=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
function shapePath(c,s,x,y,r){
  c.beginPath();
  if(s==='circle')c.arc(x,y,r,0,Math.PI*2);
  else if(s==='square')c.rect(x-r*.82,y-r*.82,r*1.64,r*1.64);
  else if(s==='triangle'){c.moveTo(x,y-r*1.05);c.lineTo(x+r,y+r*.8);c.lineTo(x-r,y+r*.8);c.closePath();}
  else if(s==='diamond'){c.moveTo(x,y-r*1.15);c.lineTo(x+r,y);c.lineTo(x,y+r*1.15);c.lineTo(x-r,y);c.closePath();}
  else if(s==='star'){for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.48:r*1.1;const px=x+Math.cos(a)*q,py=y+Math.sin(a)*q;i?c.lineTo(px,py):c.moveTo(px,py);}c.closePath();}
  else{for(let i=0;i<6;i++){const a=i*Math.PI/3+Math.PI/6;const px=x+Math.cos(a)*r,py=y+Math.sin(a)*r;i?c.lineTo(px,py):c.moveTo(px,py);}c.closePath();}
}
function icon(c,colorIdx,x,y,r,bgFill){
  const C=COLORS[colorIdx];
  if(bgFill){c.beginPath();c.arc(x,y,r*1.55,0,Math.PI*2);c.fillStyle=bgFill;c.fill();}
  shapePath(c,C.s,x,y,r);c.fillStyle=C.c;c.fill();c.lineWidth=Math.max(1.2,r*0.22);c.strokeStyle='#111';c.stroke();
}
function samples(e,step){const out=[],n=Math.max(1,Math.ceil(e.len/step));for(let i=0;i<=n;i++)out.push(posAt(e,e.len*i/n));return out;}
function strokePts(c,pts){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.stroke();}

function fitFont(c,txt,w,size,weight){let fs=size;c.font=weight+' '+fs+'px '+FONT;const tw=c.measureText(txt).width;if(tw>w){fs=Math.max(7,fs*w/tw);c.font=weight+' '+fs+'px '+FONT;}return fs;}
function boardText(c,txt,bx,by,bw,bh){
  if(!txt)return;const mx=Math.min(bh*0.42,17);c.fillStyle='#111';c.textAlign='center';c.textBaseline='middle';
  c.font='800 '+mx+'px '+FONT;const w1=c.measureText(txt).width;
  if(w1<=bw-6||mx*(bw-6)/w1>=10.5){fitFont(c,txt,bw-6,mx,'800');c.fillText(txt,bx+bw/2,by+bh*0.56);return;}
  const ws=txt.split(' ');let best=null;
  for(let i=1;i<ws.length;i++){const a=ws.slice(0,i).join(' '),b=ws.slice(i).join(' '),m=Math.max(c.measureText(a).width,c.measureText(b).width);if(!best||m<best.m)best={a,b,m};}
  const m2=Math.min(bh*0.3,13);
  if(best){c.font='800 '+m2+'px '+FONT;const m=Math.max(c.measureText(best.a).width,c.measureText(best.b).width),fs=m>bw-6?m2*(bw-6)/m:m2;
    if(fs>=8){c.font='800 '+fs+'px '+FONT;c.fillText(best.a,bx+bw/2,by+bh*0.36);c.fillText(best.b,bx+bw/2,by+bh*0.72);return;}}
  let s=txt;c.font='800 10px '+FONT;while(s.length>3&&c.measureText(s+'…').width>bw-6)s=s.slice(0,-1);c.fillText(s+'…',bx+bw/2,by+bh*0.56);
}
function drawBoard(c,st,bx,by,bw,bh,T){
  const cat=CATS[st.cat];let main=G.rev&&st.item?st.item.f:cat[0],sub=G.rev?'':cat[1];
  if(G.kind==='journey'){main='पदम्';sub='१.४.१४';}else if(G.kind==='yard'){main=cat[1];sub=NUM[st.cat]||'';}
  c.fillStyle='#3b2e24';const pw=Math.max(2,bw*0.05);c.fillRect(bx+bw*0.18,by+bh-2,pw,6);c.fillRect(bx+bw*0.78,by+bh-2,pw,6);
  c.fillStyle='rgba(0,0,0,.3)';c.fillRect(bx+2,by+3,bw,bh);
  c.fillStyle=T.board;c.fillRect(bx,by,bw,bh);c.lineWidth=2;c.strokeStyle='#111';c.strokeRect(bx+1,by+1,bw-2,bh-2);
  c.fillStyle=COLORS[st.color].c;c.fillRect(bx+2,by+2,bw-4,Math.max(3,bh*0.1));
  c.fillStyle='#111';c.textAlign='center';c.textBaseline='middle';
  if(G.kind==='patha'){boardText(c,G.optLane&&G.curQ?G.curQ.o[G.optLane[st.lane]]:'',bx,by,bw,bh);}
  else if(sub){fitFont(c,main,bw-6,Math.min(bh*0.36,17),'800');c.fillText(main,bx+bw/2,by+bh*0.42);
  c.fillStyle='#4a3418';fitFont(c,sub,bw-6,Math.min(bh*0.24,11),'600');c.fillText(sub,bx+bw/2,by+bh*0.77);}
  else{fitFont(c,main,bw-6,Math.min(bh*0.44,19),'800');c.fillText(main,bx+bw/2,by+bh*0.56);}
}
function renderBg(){
  bg.width=Math.max(1,Math.round(W*DPR));bg.height=Math.max(1,Math.round(H*DPR));
  const c=bctx,T=theme();c.setTransform(DPR,0,0,DPR,0,0);
  c.fillStyle=T.ground;c.fillRect(0,0,W,H);
  if(ok('ground')){c.save();c.fillStyle=c.createPattern(ART.ground,'repeat');c.globalAlpha=G.night?0.55:1;c.fillRect(0,0,W,H);c.restore();}
  const R=rng(G.cfg.seed*3+(G.night?11:0));
  // track sample points for avoidance
  const tp=[];G.edges.forEach(e=>samples(e,10).forEach(p=>tp.push(p)));
  const near=(x,y,r)=>{for(const p of tp){const dx=p.x-x,dy=p.y-y;if(dx*dx+dy*dy<r*r)return true;}return false;};
  const inStation=(x,y)=>{const f=G.portrait?y:x;return f>G.fS-G.carLen;};
  // field patches
  const area=W*H;
  for(let i=0;i<area/7000;i++){
    const x=R()*W,y=R()*H,w=30+R()*90,h=20+R()*60;
    c.save();c.translate(x,y);c.rotate((R()-.5)*0.5);c.fillStyle=T.patch[(R()*T.patch.length)|0];c.globalAlpha=ok('ground')?(G.night?0.45:0.22):0.75;rr(c,-w/2,-h/2,w,h,8);c.fill();
    // furrows
    c.globalAlpha=0.12;c.strokeStyle='#000';c.lineWidth=1;for(let k=-w/2+5;k<w/2;k+=6){c.beginPath();c.moveTo(k,-h/2+3);c.lineTo(k,h/2-3);c.stroke();}
    c.restore();
  }
  // specks
  c.globalAlpha=0.18;for(let i=0;i<area/250;i++){c.fillStyle=R()<.5?'#000':'#fff';c.fillRect(R()*W,R()*H,1.2,1.2);}c.globalAlpha=1;
  // huts
  for(let i=0,placed=0;i<60&&placed<Math.max(2,area/60000);i++){
    const x=R()*W,y=HUD_H+R()*(H-HUD_H),s=9+R()*7;
    if(near(x,y,s*1.8+G.gauge*2)||inStation(x,y))continue;placed++;
    if(ok('hut')){const im=R()<.25&&ok('shrine')?ART.shrine:ART.hut,hh=s*2.6,ww=hh*im.width/im.height;c.drawImage(im,x-ww/2,y-hh/2,ww,hh);
      if(G.night){c.fillStyle='#ffd257';c.globalAlpha=.9;c.fillRect(x-1.5,y+hh*0.18,3,2);c.globalAlpha=1;}continue;}
    c.fillStyle=T.shade;c.fillRect(x-s+3,y-s*.7+3,s*2,s*1.4);
    c.fillStyle=T.hut;c.fillRect(x-s,y-s*.7,s*2,s*1.4);
    c.fillStyle=T.hutR;c.fillRect(x-s,y-1,s*2,2);
    if(G.night){c.fillStyle='#ffd257';c.globalAlpha=.9;c.fillRect(x-s*.5,y+s*.72,3,2);c.globalAlpha=1;}
  }
  // trees
  for(let i=0,placed=0;i<500&&placed<area/3800;i++){
    const x=R()*W,y=R()*H,r=6+R()*9;
    if(near(x,y,r+G.gauge*2.2)||inStation(x,y))continue;placed++;
    if(ok('tree1')){const k=R(),im=ART[k<.4?'tree1':k<.65?'mango':k<.85?'palm':'banyan'],hh=r*2.9*(im===ART.banyan?1.25:1),ww=hh*im.width/im.height;
      c.fillStyle=T.shade;c.beginPath();c.ellipse(x+2,y+hh*0.42,ww*0.32,hh*0.08,0,0,Math.PI*2);c.fill();c.drawImage(im,x-ww/2,y-hh/2,ww,hh);continue;}
    c.fillStyle=T.shade;c.beginPath();c.arc(x+3,y+3,r,0,Math.PI*2);c.fill();
    c.fillStyle=T.tree2;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
    c.fillStyle=T.tree;c.beginPath();c.arc(x-r*.25,y-r*.25,r*.72,0,Math.PI*2);c.fill();
  }
  if(G.night&&ok('ground')){c.fillStyle='rgba(8,16,34,.55)';c.fillRect(0,0,W,H);}
  // tracks: ballast, sleepers, rails
  const gg=G.gauge,sm=G.edges.map(e=>({e,p:samples(e,4)}));
  c.lineCap='round';c.lineJoin='round';
  c.strokeStyle=T.ballast2;c.lineWidth=gg*3;sm.forEach(o=>strokePts(c,o.p));
  c.strokeStyle=T.ballast;c.lineWidth=gg*2.5;sm.forEach(o=>strokePts(c,o.p));
  c.strokeStyle=T.sleeper;c.lineWidth=Math.max(1.5,gg*0.38);c.lineCap='butt';
  sm.forEach(o=>{const e=o.e,n=Math.ceil(e.len/(gg*1.15));for(let i=0;i<=n;i++){const p=posAt(e,e.len*i/n),nx=-Math.sin(p.a),ny=Math.cos(p.a),h=gg*1.15;c.beginPath();c.moveTo(p.x+nx*h,p.y+ny*h);c.lineTo(p.x-nx*h,p.y-ny*h);c.stroke();}});
  c.lineCap='round';
  [[T.rail,Math.max(1.4,gg*0.22)],[T.hi,Math.max(0.6,gg*0.07)]].forEach(([col,lw])=>{
    c.strokeStyle=col;c.lineWidth=lw;
    sm.forEach(o=>{[-1,1].forEach(sg=>{c.beginPath();o.p.forEach((p,i)=>{const nx=-Math.sin(p.a)*gg*0.5*sg,ny=Math.cos(p.a)*gg*0.5*sg;i?c.lineTo(p.x+nx,p.y+ny):c.moveTo(p.x+nx,p.y+ny);});c.stroke();});});
  });
  // entry signal posts
  G.map.ent.forEach(l=>{const p=P(G.fs0+10,G.laneC(l)-G.g*0.33);c.fillStyle='#222';c.fillRect(p.x-3,p.y-3,6,6);});
}

/* ---------- gameplay ---------- */
const LIVERIES=[{c:'#b0412e',d:'#5e1a10'},{c:'#3a6fb5',d:'#173a6b'},{c:'#4f8a4a',d:'#21461f'},{c:'#c27a2c',d:'#6b3c0c'},{c:'#7a6650',d:'#3a2d20'},{c:'#f2f2f2',d:'#e8590c'}];
function drawItem(cat){
  G.bags=G.bags||{};let b=G.bags[cat];
  if(!b||!b.length){b=G.bags[cat]=shuffle(ITEMS.filter(it=>it.a.includes(cat)),Math.random);}
  // avoid a word that is still on the map
  for(let k=0;k<b.length;k++){const it=b[b.length-1-k];if(!G.trains.some(t=>t.item===it)){b.splice(b.length-1-k,1);return it;}}
  return b.pop();
}
function pickType(){const r=Math.random();let acc=0;for(const x of (G.cfg.types||[])){acc+=x[1];if(r<acc)return x[0];}return 'pass';}
function refreshStation(st){
  const pool=G.cfg.pool||G.cfg.cats;let cat,it;
  for(let k=0;k<12;k++){cat=pool[(Math.random()*pool.length)|0];it=drawItem(cat);if(it&&!G.stations.some(o=>o!==st&&o.item&&o.item.f===it.f))break;}
  st.cat=cat;st.item=it;G.map.stationCat[st.lane]=cat;G.stItem[st.lane]=it;st.flash=1.2;
}
function pickSpawn(){
  const m=G.map,i=(Math.random()*m.ent.length)|0,lane=m.ent[i],reach=[...m.reach[i]];
  if(G.kind==='patha'){const q=G.cfg.qs[G.spawned],ord=shuffle(shuffle(range(q.o.length).filter(k=>k!==q.a),Math.random).slice(0,G.cfg.lanes-1).concat([q.a]),Math.random);G.qn=G.spawned+1;setQ(q,ord);
    const type=pickType();return{lane,item:{f:q.tag,s:'',a:[]},clue:'',type,style:type==='exp'?'electric':G.cfg.style,livery:type==='exp'?5:(Math.random()*4)|0,q};}
  if(G.kind==='journey'){
    if(!G.jbag||!G.jbag.length){G.jbag=[];for(const d of G.cfg.dhatus)for(const tk of G.cfg.tickets)G.jbag.push([d,tk]);shuffle(G.jbag,Math.random);}
    const x=G.jbag.pop();
    return{lane,item:null,clue:'',type:'pass',style:G.cfg.style,livery:(Math.random()*4)|0,j:{d:x[0],tk:x[1],step:0,cur:x[0]+' + लट्'}};
  }
  let pool=reach;
  if(G.rev){const busy=new Set(G.trains.filter(t=>!t.arrived).map(t=>t.item));pool=reach.filter(l=>!busy.has(G.stations[l].item));if(!pool.length)return null;}
  let cand=pool.filter(l=>l!==lane);if(!cand.length||Math.random()<0.25)cand=pool;
  const tl=cand[(Math.random()*cand.length)|0],type=pickType();
  const st=type==='exp'?'electric':type==='goods'?'diesel':G.cfg.style==='mixed'?['steam','diesel','electric'][(Math.random()*3)|0]:G.cfg.style;
  const item=G.rev?G.stations[tl].item:drawItem(m.stationCat[tl]);
  return{lane,item,clue:G.rev?clueOf(item,G.stations[tl].cat):'',type,style:st,livery:type==='goods'?4:type==='exp'?5:(Math.random()*4)|0};
}
function entryClear(lane){return !G.trains.some(t=>t.lane===lane&&t.dist<G.trainLen*2.4);}
function spawnTrain(p){
  const ty=TYPES[p.type];
  G.trains.push({id:G.nextId++,lane:p.lane,item:p.item,clue:p.clue,type:p.type,spd:ty.spd,cars:ty.cars,livery:p.livery,style:p.style,route:[G.entryEdge[p.lane]],s:0,dist:0,arrived:false,done:false,smokeT:0,held:false,revealed:p.type!=='tun',j:p.j?Object.assign({},p.j):null});
  if(p.j)G.trains[G.trains.length-1].cars=2;
  if(p.q)G.trains[G.trains.length-1].q=p.q;
  G.spawned++;Snd.whistle();
}
function labelFor(o){return G.kind==='journey'?[o.j.cur,jTicket(o)]:G.kind==='yard'?[o.item.s,'']:G.rev?[o.clue,'']:[o.item.f,o.item.s];}
function tagOf(t){
  if(!t.revealed)return['?','सुरङ्गः'];
  const x=labelFor(t);
  if(t.type==='exp')x[1]=(x[1]?x[1]+' · ':'')+'×2';
  return x;
}
function toggleSignal(sg){G.sigRed[sg.key]=!G.sigRed[sg.key];sg.anim=1;Snd.click();}
function flip(n){
  G.sw[n.key]=G.sw[n.key]?0:1;n.anim=1;Snd.click();
}
function jGate(t,lane){
  const k=t.j.step,opt=G.gopt[k][lane],want=jCorrect(t,k),gp=P(G.gateF[k],G.laneC(lane));
  if(opt===want){
    const msg=jApply(t,k);t.j.step++;G.gflash[k+'_'+lane]={t:1,ok:true};
    G.floats.push({x:gp.x,y:gp.y-18,text:msg,col:'#7CFF6B',life:1.5});Snd.tick();return true;
  }
  G.wrong++;G.streak=0;if(G.pace!=='a')G.lives--;G.gflash[k+'_'+lane]={t:1,ok:false};
  G.mistakes.push({f:t.j.cur,s:jTicket(t),wantT:JOPT[want][0],gotT:JOPT[opt][0]});
  G.explain={t:5,a:t.j.cur+'  ('+jTicket(t)+')',b:'→ '+JOPT[want][0]+'  ·  '+jWhy(t,k)};
  G.floats.push({x:gp.x,y:gp.y-18,text:'✗ अपशब्दः',col:'#ff5a4e',life:1.5});
  for(let i=0;i<22;i++){const a=Math.random()*Math.PI*2,v=30+Math.random()*120;G.parts.push({x:gp.x,y:gp.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.5+Math.random()*.6,max:1.1,col:['#888','#555','#ffb300'][(Math.random()*3)|0],r:2+Math.random()*3});}
  Snd.bad();G.shake=Math.max(G.shake,0.25);t.done=true;
  if(G.lives<=0){G.lives=0;endGame('lives');}
  updateHud();return false;
}
function deliver(t,st){
  if(G.kind==='patha'){
    const T=st.pos,q=t.q,pick=G.optLane[st.lane],ok=pick===q.a;
    if(ok){G.correct++;G.streak++;const pts=(100+Math.min(100,(G.streak-1)*10))*TYPES[t.type].mul;G.score+=pts;
      G.floats.push({x:T.x,y:T.y-G.g*0.45,text:'✓ +'+pts,col:'#7CFF6B',life:1.4});
      for(let i=0;i<14;i++)G.parts.push({x:T.x,y:T.y,vx:(Math.random()-.5)*140,vy:(Math.random()-.5)*140,life:.8,max:.8,col:COLORS[st.color].c,r:2+Math.random()*2.5});Snd.good();}
    else{G.wrong++;G.streak=0;G.lives--;G.mistakes.push({q,pick});G.floats.push({x:T.x,y:T.y-G.g*0.45,text:'✗',col:'#ff5a4e',life:1.4});st.bad=1;Snd.bad();G.shake=Math.max(G.shake,0.25);
      const rs=G.stations.find(s=>G.optLane[s.lane]===q.a);if(rs)rs.flash=3;}
    G.hold=true;G.fast=1;answered(q,pick,ok);updateHud();return;
  }
  if(G.kind==='journey'){
    G.correct++;G.streak++;const pts=100+Math.min(100,(G.streak-1)*10);G.score+=pts;
    G.floats.push({x:st.pos.x,y:st.pos.y-G.g*0.5,text:t.j.cur+' ✓',col:'#7CFF6B',life:2});
    for(let i=0;i<14;i++)G.parts.push({x:st.pos.x,y:st.pos.y,vx:(Math.random()-.5)*140,vy:(Math.random()-.5)*140,life:.8,max:.8,col:COLORS[st.color].c,r:2+Math.random()*2.5});
    Snd.good();updateHud();return;
  }
  const T=st.pos,it=t.item,rev=G.rev,ok=rev?(st.item&&it.f===st.item.f):it.a.includes(st.cat);
  if(ok){
    G.correct++;G.streak++;const pts=(100+Math.min(100,(G.streak-1)*10))*TYPES[t.type].mul;G.score+=pts;
    G.floats.push({x:T.x,y:T.y-G.g*0.45,text:G.kind==='yard'?it.f+' ✓':'✓ +'+pts,col:'#7CFF6B',life:G.kind==='yard'?2:1.3});
    for(let i=0;i<14;i++)G.parts.push({x:T.x,y:T.y,vx:(Math.random()-.5)*140,vy:(Math.random()-.5)*140,life:.8,max:.8,col:COLORS[st.color].c,r:2+Math.random()*2.5});
    Snd.good();
    if(G.cfg.endless){
      G.crossTime=Math.max(9,18-0.15*G.correct)*G.pm;G.spawnGap=Math.max(2.8,5.2-0.05*G.correct)*G.pm;setSpeed();
    }
  }else{
    G.wrong++;G.streak=0;if(G.pace!=='a')G.lives--;
    if(rev){
      G.mistakes.push({f:t.clue,s:'',wantT:it.f,gotT:st.item?st.item.f:''});
      G.explain={t:4.5,a:t.clue,b:'→ '+it.f};
    }else{
      const right=it.a.filter(a=>G.stations.some(s=>s.cat===a))[0]||it.a[0];
      G.mistakes.push({f:it.f,s:it.s,wantT:CATS[right][0],gotT:CATS[st.cat][0]});
      G.explain={t:4.5,a:it.f+'  ('+it.s+')',b:'→ '+CATS[right][0]+'  ·  '+CATS[right][1]};
      const bag=G.bags[right];if(bag)bag.splice(Math.max(0,bag.length-3),0,it);
    }
    G.floats.push({x:T.x,y:T.y-G.g*0.45,text:'✗',col:'#ff5a4e',life:1.4});
    st.bad=1;Snd.bad();G.shake=Math.max(G.shake,0.25);
    if(G.lives<=0){G.lives=0;endGame('lives');}
  }
  if(rev){const tgt=G.stations.find(o=>o.item===it);if(tgt)refreshStation(tgt);}
  const done=G.correct+G.wrong;
  if(!rev&&G.cfg.shuffleEvery&&G.lives>0&&done%G.cfg.shuffleEvery===0&&done<G.cfg.total-1){G.relabel=true;G.relabelWarn=0;}
  updateHud();
}
function doRelabel(){
  G.relabel=false;G.cfg.cats=freshCats(G.cfg.pool,G.cfg.lanes,G.cfg.cats);G.map.stationCat=shuffle(G.cfg.cats.slice(),Math.random);
  G.stations.forEach(s=>{s.cat=G.map.stationCat[s.lane];s.flash=2.5;});G.bags={};
  if(G.cfg.endless)G.night=!G.night;renderBg();Snd.whistle();
  G.toast={t:2.6,text:'स्थानकपरिवर्तनम्!',sub:'Stations now show new rules'+(G.cfg.endless?' · trains are faster':'')};
}
function carPoses(t){
  const out=[],E=G.edgeMap,last=t.route.length-1;
  for(let k=0;k<t.cars;k++){
    let idx=last,e=E[t.route[idx]],d=t.s-G.carLen*0.5-k*G.carSp;
    while(d<0&&idx>0){idx--;e=E[t.route[idx]];d+=e.len;}
    let vis=d>=0;if(idx===last&&d>e.len)vis=false;
    const p=posAt(e,clamp(d,0,e.len));p.vis=vis;out.push(p);
  }
  return out;
}
function stepTrain(t,dt){
  let mv=G.speed*t.spd*dt;t.held=false;
  if(!t.arrived&&G.signals.length){
    const e0=G.edgeMap[t.route[t.route.length-1]],hp=posAt(e0,t.s),hf=G.portrait?hp.y:hp.x,hc=G.portrait?hp.x:hp.y;
    for(const sg of G.signals){if(!G.sigRed[sg.key]||Math.abs(hc-G.laneC(sg.lane))>1.5)continue;const d=sg.f-hf;if(d>=-0.6&&d<=mv+0.01){mv=Math.max(0,d);t.held=true;break;}}
  }
  t.s+=mv;t.dist+=mv;
  if(!t.revealed&&G.entries[t.lane].f+t.dist>=G.fs0+G.entryRun*0.5){t.revealed=true;Snd.tick();}
  if(G.kind==='journey'&&!t.arrived&&t.j.step<G.cfg.cols){
    const e1=G.edgeMap[t.route[t.route.length-1]],hp=posAt(e1,t.s),hf=G.portrait?hp.y:hp.x,hc=G.portrait?hp.x:hp.y;
    if(hf>=G.gateF[t.j.step]){const ln=Math.abs(hc-G.laneC(0))<2?0:Math.abs(hc-G.laneC(1))<2?1:-1;if(ln>=0&&!jGate(t,ln))return;}
  }
  for(;;){
    const e=G.edgeMap[t.route[t.route.length-1]];
    if(t.s<e.len)break;
    const n=e.to;
    if(n.type==='station'){
      if(!t.arrived){t.arrived=true;deliver(t,n);}
      if(t.s-G.carLen*0.5-(t.cars-1)*G.carSp>e.len+1)t.done=true;
      break;
    }
    t.s-=e.len;
    const ne=(n.type==='switch'&&G.sw[n.key])?n.alt:n.next;
    t.route.push(ne.key);if(t.route.length>12)t.route.shift();
  }
}
function update(dt){
  G.time+=dt;
  if(G.shake>0)G.shake=Math.max(0,G.shake-dt);
  if(G.toast){G.toast.t-=dt;if(G.toast.t<=0)G.toast=null;}
  G.switches.forEach(s=>{if(s.anim)s.anim=Math.max(0,s.anim-dt*3);});
  G.signals.forEach(s=>{if(s.anim)s.anim=Math.max(0,s.anim-dt*3);});
  for(const q of G.parked)q.life-=dt;G.parked=G.parked.filter(q=>q.life>0);
  for(const k in G.gflash){G.gflash[k].t-=dt*1.2;if(G.gflash[k].t<=0)delete G.gflash[k];}
  G.stations.forEach(s=>{if(s.bad)s.bad=Math.max(0,s.bad-dt*0.8);});
  updFx(dt);
  if(G.state==='crash'){G.crashT-=dt;if(G.crashT<=0){G.state='over';showResult('crash');}return;}
  if(G.state!=='play')return;
  // spawning
  G.spawnT-=dt;
  if(G.relabel){G.relabelWarn+=dt;if(!G.pending&&G.trains.length===0&&G.relabelWarn>1.2)doRelabel();}
  G.stations.forEach(s=>{if(s.flash)s.flash=Math.max(0,s.flash-dt);});
  if(G.explain){G.explain.t-=dt;if(G.explain.t<=0)G.explain=null;}
  if(!G.pending&&!G.hold&&!G.relabel&&G.spawned<G.cfg.total&&G.spawnT<=WARN&&!(G.kind==='patha'&&G.trains.some(t=>!t.arrived)))G.pending=pickSpawn();
  if(G.pending&&G.spawnT<=0&&entryClear(G.pending.lane)){spawnTrain(G.pending);G.pending=null;G.spawnT=G.gap;}
  // move
  for(const t of G.trains){stepTrain(t,dt);if(G.state!=='play')break;}
  G.trains=G.trains.filter(t=>!t.done);
  if(G.state!=='play')return;
  // smoke
  for(const t of G.trains){
    if(t.style!=='steam')continue;t.smokeT-=dt;
    if(t.smokeT<=0){t.smokeT=0.09;const p=carPoses(t)[0];if(p.vis){const fx=Math.cos(p.a),fy=Math.sin(p.a),q=G.carLen*0.22;G.smoke.push({x:p.x+fx*q,y:p.y+fy*q,vx:-fx*10+(Math.random()-.5)*8,vy:-fy*10+(Math.random()-.5)*8,r:G.carW*0.28,life:1.1,max:1.1});}}
  }
  // collisions
  const ps=G.trains.map(carPoses),lim=G.carLen*0.8;
  for(let i=0;i<ps.length;i++)for(let j=i+1;j<ps.length;j++)for(const a of ps[i]){if(!a.vis)continue;for(const b of ps[j]){if(!b.vis)continue;
    if(Math.hypot(a.x-b.x,a.y-b.y)<lim){crash((a.x+b.x)/2,(a.y+b.y)/2);return;}}}
  // level complete
  if(G.kind!=='patha'&&!G.cfg.endless&&G.spawned>=G.cfg.total&&G.trains.length===0&&G.state==='play'){G.state='won';setTimeout(()=>showResult('won'),500);Snd.win();}
}
function crash(x,y){
  G.state='crash';G.crashT=1.5;G.shake=0.8;Snd.crash();
  for(let i=0;i<46;i++){const a=Math.random()*Math.PI*2,v=40+Math.random()*220;G.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.6+Math.random()*.9,max:1.5,col:['#ffb300','#ff5722','#ffe082','#555','#333'][(Math.random()*5)|0],r:2+Math.random()*4});}
  for(let i=0;i<14;i++)G.smoke.push({x,y,vx:(Math.random()-.5)*60,vy:(Math.random()-.5)*60,r:G.carW*0.6,life:2,max:2});
  G.crashAt={x,y};
}
function endGame(why){G.state='over';setTimeout(()=>showResult(why),700);}
function updFx(dt){
  for(const p of G.parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=0.94;p.vy*=0.94;p.life-=dt;}
  G.parts=G.parts.filter(p=>p.life>0);
  for(const p of G.smoke){p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=dt*G.carW*0.45;p.life-=dt;}
  G.smoke=G.smoke.filter(p=>p.life>0);if(G.smoke.length>260)G.smoke.splice(0,G.smoke.length-260);
  for(const f of G.floats){f.y-=dt*28;f.life-=dt;}
  G.floats=G.floats.filter(f=>f.life>0);
}

/* ---------- drawing ---------- */
function partPts(e,d0,d1){const pts=[posAt(e,d0)];for(let i=0;i<e.cum.length;i++)if(e.cum[i]>d0&&e.cum[i]<d1)pts.push(e.pts[i]);pts.push(posAt(e,d1));return pts;}
function drawSwitches(c){
  const on=G.night?'#a6ff5c':'#ffe23b',gg=G.gauge;
  c.lineCap='round';c.lineJoin='round';
  for(const s of G.switches){
    const st=G.sw[s.key],act=st?s.alt:s.next,ina=st?s.next:s.alt;
    const len=Math.min(act.len,G.D*0.7);
    const pts=partPts(act,0,len);
    c.strokeStyle='rgba(0,0,0,.55)';c.lineWidth=gg*1.25;strokePts(c,pts);
    c.strokeStyle=on;c.lineWidth=gg*0.7;strokePts(c,pts);
    // stop bar on inactive branch
    const q=posAt(ina,Math.min(ina.len*0.5,gg*4.2)),nx=-Math.sin(q.a),ny=Math.cos(q.a),h=gg*1.35;
    c.strokeStyle='#d32f2f';c.lineWidth=Math.max(2.5,gg*0.55);c.beginPath();c.moveTo(q.x+nx*h,q.y+ny*h);c.lineTo(q.x-nx*h,q.y-ny*h);c.stroke();
  }
}
function drawLevers(c){
  const r=G.tapR*0.56,tut=G.cfg.n===1&&G.state==='play'&&G.time<9;
  for(const s of G.switches){
    const st=G.sw[s.key],act=st?s.alt:s.next,q=posAt(act,Math.min(act.len,G.D*0.6));
    const a=Math.atan2(q.y-s.pos.y,q.x-s.pos.x),x=s.pos.x,y=s.pos.y;
    let under=false;for(const t of G.trains){if(t._ps)for(const p of t._ps){if(p.vis&&Math.hypot(p.x-x,p.y-y)<r+G.carLen*0.4){under=true;break;}}if(under)break;}
    c.globalAlpha=under?0.45:1;
    if(tut){const k=(G.time*1.4)%1;c.strokeStyle='rgba(255,226,59,'+(1-k)+')';c.lineWidth=3;c.beginPath();c.arc(x,y,r*(1+k*1.2),0,Math.PI*2);c.stroke();}
    if(s.anim){c.strokeStyle='rgba(255,255,255,'+s.anim+')';c.lineWidth=3;c.beginPath();c.arc(x,y,r*(1.9-s.anim*0.7),0,Math.PI*2);c.stroke();}
    c.fillStyle='rgba(20,12,6,.62)';c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
    c.lineWidth=2.5;c.strokeStyle=G.night?'#a6ff5c':'#ffe23b';c.stroke();
    // arrow
    c.save();c.translate(x,y);c.rotate(a);c.fillStyle='#fff';
    c.beginPath();c.moveTo(r*0.62,0);c.lineTo(-r*0.05,-r*0.42);c.lineTo(-r*0.05,-r*0.15);c.lineTo(-r*0.55,-r*0.15);c.lineTo(-r*0.55,r*0.15);c.lineTo(-r*0.05,r*0.15);c.lineTo(-r*0.05,r*0.42);c.closePath();c.fill();
    c.restore();
    if(G.showKeys&&s.keyLabel){
      const kx=x+r*0.95,ky=y-r*0.95;c.fillStyle='#111';rr(c,kx-8,ky-8,16,16,3);c.fill();c.strokeStyle='#ffe23b';c.lineWidth=1.2;c.stroke();
      c.fillStyle='#ffe23b';c.font='800 10px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(s.keyLabel,kx,ky+0.5);
    }
    c.globalAlpha=1;
  }
}
function drawCar(c,p,k,t){
  const L=G.carLen*0.92,Wd=G.carW,C=LIVERIES[t.livery],night=G.night;
  c.save();c.translate(p.x,p.y);c.rotate(p.a);
  c.fillStyle='rgba(0,0,0,.28)';rr(c,-L/2+2,-Wd/2+2,L,Wd,3);c.fill();
  {const nm=k===0?(t.style==='steam'?'steam':'diesel'):'coach';
   if(ok(nm)&&!(k>0&&t.type==='goods')){const hh=Wd*0.95,LL=L*1.04;c.drawImage(night?darkArt(nm):ART[nm],-LL/2,-hh/2,LL,hh);
     if(k>0){c.fillStyle=C.c;c.globalAlpha=.85;c.fillRect(-L*0.3,-hh*0.08,L*0.6,hh*0.16);c.globalAlpha=1;if(night){c.fillStyle='#ffe58a';c.globalAlpha=.6;c.fillRect(-L*0.32,-hh*0.46,L*0.64,1.4);c.fillRect(-L*0.32,hh*0.46-1.4,L*0.64,1.4);c.globalAlpha=1;}}
     c.restore();return;}}
  if(k===0){
    if(t.style==='steam'){
      c.fillStyle='#1d1d1f';rr(c,-L/2,-Wd/2,L,Wd,Wd*0.25);c.fill();
      c.fillStyle='#3a3a40';rr(c,-L*0.12,-Wd*0.32,L*0.58,Wd*0.64,Wd*0.3);c.fill();
      c.strokeStyle='#b48a2c';c.lineWidth=1;for(const bx of[0.05,0.2,0.35]){c.beginPath();c.moveTo(L*bx,-Wd*0.32);c.lineTo(L*bx,Wd*0.32);c.stroke();}
      c.fillStyle=C.c;rr(c,-L/2+1,-Wd/2+1,L*0.34,Wd-2,2);c.fill();
      c.fillStyle='#111';c.beginPath();c.arc(L*0.3,0,Wd*0.17,0,Math.PI*2);c.fill();
      c.fillStyle='#c62828';c.fillRect(L/2-2.5,-Wd/2,2.5,Wd);
      c.fillStyle='#d8d2b8';c.beginPath();c.arc(L/2-3.5,0,1.6,0,Math.PI*2);c.fill();
    }else if(t.style==='diesel'){
      c.fillStyle=C.d;rr(c,-L/2,-Wd/2,L,Wd,Wd*0.3);c.fill();
      c.fillStyle='#f1e2bf';c.fillRect(-L/2+2,-Wd*0.1,L-4,Wd*0.2);
      c.fillStyle=C.c;rr(c,L*0.12,-Wd*0.38,L*0.32,Wd*0.76,2);c.fill();
      c.fillStyle='#222';c.fillRect(-L*0.38,-Wd*0.25,L*0.08,Wd*0.5);c.fillRect(-L*0.22,-Wd*0.25,L*0.08,Wd*0.5);
      c.fillStyle='#ffe082';c.fillRect(L/2-2,-Wd*0.15,2,Wd*0.3);
    }else{
      c.fillStyle='#ece6d6';rr(c,-L/2,-Wd/2,L,Wd,Wd*0.45);c.fill();
      c.fillStyle=C.c;c.fillRect(-L/2+2,-Wd/2,L-4,Wd*0.2);c.fillRect(-L/2+2,Wd*0.3,L-4,Wd*0.2);
      c.strokeStyle='#333';c.lineWidth=1;c.beginPath();c.moveTo(-L*0.25,-Wd*0.25);c.lineTo(-L*0.1,Wd*0.2);c.lineTo(L*0.05,-Wd*0.2);c.stroke();
      c.fillStyle='#223';rr(c,L/2-L*0.16,-Wd*0.32,L*0.12,Wd*0.64,2);c.fill();
    }
  }else{
    c.fillStyle=C.d;rr(c,-L/2,-Wd/2,L,Wd,Wd*0.22);c.fill();
    c.fillStyle=C.c;rr(c,-L/2+1.2,-Wd/2+1.2,L-2.4,Wd-2.4,Wd*0.2);c.fill();
    c.fillStyle='rgba(255,255,255,.28)';c.fillRect(-L/2+3,-Wd*0.12,L-6,Wd*0.24);
    c.fillStyle=night?'#ffe58a':'rgba(20,20,30,.55)';
    const n=Math.max(3,Math.floor(L/6)),sp=(L-6)/n;
    for(let i=0;i<n;i++){c.fillRect(-L/2+3+i*sp+sp*0.2,-Wd/2+0.6,sp*0.6,1.6);c.fillRect(-L/2+3+i*sp+sp*0.2,Wd/2-2.2,sp*0.6,1.6);}
  }
  c.fillStyle='#222';c.fillRect(-L/2-2,-1,2,2);
  c.restore();
}
function drawTrains(c){
  for(const t of G.trains){
    const ps=carPoses(t);t._ps=ps;
    for(let k=ps.length-1;k>=0;k--)if(ps[k].vis)drawCar(c,ps[k],k,t);
  }
}
function tagSize(){return clamp(G.g*0.19,12,17);}
function drawTag(c,x,y,main,sub,alpha,border){
  const fs=tagSize();c.globalAlpha=alpha==null?1:alpha;
  c.font='800 '+fs+'px '+FONT;const w1=c.measureText(main).width;c.font='600 '+(fs*0.66)+'px '+FONT;const w2=sub?c.measureText(sub).width:0;
  const w=Math.max(w1,w2)+12,h=sub?fs*2.15:fs*1.55;
  const bx=clamp(x-w/2,2,Math.max(2,W-w-2)),by=clamp(y-h/2,HUD_H+2,H-h-2);
  c.fillStyle='rgba(0,0,0,.3)';rr(c,bx+2,by+2,w,h,6);c.fill();
  c.fillStyle='#fff8e6';rr(c,bx,by,w,h,6);c.fill();c.lineWidth=border?2.6:1.6;c.strokeStyle=border||'#2a1a10';c.stroke();
  c.textAlign='center';c.textBaseline='middle';
  c.fillStyle='#1a0f08';c.font='800 '+fs+'px '+FONT;c.fillText(main,bx+w/2,by+(sub?h*0.36:h*0.54));
  if(sub){c.fillStyle='#6b4a22';c.font='600 '+(fs*0.66)+'px '+FONT;c.fillText(sub,bx+w/2,by+h*0.76);}
  c.globalAlpha=1;
}
const TBORDER={exp:'#e8590c',goods:'#555',tun:'#2a1a10',pass:''};
function drawTags(c){
  for(const t of G.trains){const ps=t._ps;if(!ps)continue;const hd=ps[0];if(!hd.vis)continue;
    if((G.portrait?hd.y:hd.x)<G.fs0+6)continue;
    const ic=ps[1]&&ps[1].vis?ps[1]:hd;
    if(t.arrived&&!ps[ps.length-1].vis)continue;const tg=tagOf(t);drawTag(c,ic.x,ic.y,tg[0],tg[1],1,TBORDER[t.type]);}
}
function drawGates(c){
  if(G.kind!=='journey')return;
  for(let k=0;k<G.cfg.cols;k++){
    const f=G.gateF[k];
    for(let l=0;l<2;l++){
      const o=JOPT[G.gopt[k][l]],cc=G.laneC(l);let x,y,w,h;
      if(G.portrait){h=48;y=f-h/2;if(l===0){x=4;w=cc-G.g*0.2-4;}else{x=cc+G.g*0.2;w=W-4-x;}}
      else{w=Math.min(G.colSp-6,150);x=f-w/2;if(l===0){const y1=cc-G.g*0.2;h=Math.min(48,y1-HUD_H-4);y=y1-h;}else{y=cc+G.g*0.2;h=Math.min(48,H-4-y);}}
      const tp=P(f,cc),bar=G.gauge*1.6;
      c.strokeStyle='#f4c414';c.lineWidth=4;c.lineCap='butt';c.beginPath();
      if(G.portrait){c.moveTo(tp.x-bar,tp.y);c.lineTo(tp.x+bar,tp.y);c.moveTo(l===0?x+w:x,tp.y);c.lineTo(l===0?tp.x-bar:tp.x+bar,tp.y);}
      else{c.moveTo(tp.x,tp.y-bar);c.lineTo(tp.x,tp.y+bar);c.moveTo(tp.x,l===0?y+h:y);c.lineTo(tp.x,l===0?tp.y-bar:tp.y+bar);}
      c.stroke();
      const fl=G.gflash[k+'_'+l];
      c.fillStyle='rgba(0,0,0,.3)';rr(c,x+2,y+3,w,h,6);c.fill();
      c.fillStyle=fl?(fl.ok?'#b9f5a5':'#ffb0a6'):'#fff8e6';rr(c,x,y,w,h,6);c.fill();c.lineWidth=2;c.strokeStyle='#2a1a10';c.stroke();
      c.fillStyle=['#1e88e5','#43a047','#fb8c00','#a052d6'][k];c.fillRect(x+2,y+2,w-4,4);
      c.textAlign='center';c.textBaseline='middle';c.fillStyle='#1a0f08';fitFont(c,o[0],w-8,15,'800');c.fillText(o[0],x+w/2,y+h*0.44);
      c.fillStyle='#6b4a22';fitFont(c,o[1],w-8,11,'600');c.fillText(o[1],x+w/2,y+h*0.8);
    }
    const m=P(f,(G.laneC(0)+G.laneC(1))/2),nm=G.cfg.stages[k].name;c.font='800 11px '+FONT;const tw=c.measureText(nm).width+12;
    c.fillStyle='rgba(20,12,6,.8)';rr(c,m.x-tw/2,m.y-10,tw,20,10);c.fill();c.fillStyle='#f4c414';c.textAlign='center';c.textBaseline='middle';c.fillText(nm,m.x,m.y+0.5);
  }
}
function drawTunnels(c){
  if(!G.cfg.tunnels)return;
  for(const l of G.map.ent){
    const cc=G.laneC(l),f0=G.fs0-6,f1=G.fs0+G.entryRun*0.42,w=G.g*0.66,a=P(f0,cc-w/2),b=P(f1,cc+w/2);
    const x=Math.min(a.x,b.x),y=Math.min(a.y,b.y),ww=Math.abs(b.x-a.x),hh=Math.abs(b.y-a.y);
    c.fillStyle=G.night?'#1a2a22':'#6f8a4a';rr(c,x,y,ww,hh,8);c.fill();c.lineWidth=2;c.strokeStyle=G.night?'#0c1611':'#4c6431';c.stroke();
    const m=P(f1,cc);c.fillStyle='#111';c.beginPath();c.arc(m.x,m.y,G.gauge*1.7,0,Math.PI*2);c.fill();
    c.strokeStyle='#8d8577';c.lineWidth=2.5;c.beginPath();c.arc(m.x,m.y,G.gauge*1.7,0,Math.PI*2);c.stroke();
  }
}
function drawSignals(c){
  const r=G.tapR*0.5;
  for(const sg of G.signals){
    const red=!!G.sigRed[sg.key],x=sg.pos.x,y=sg.pos.y;
    c.strokeStyle='#222';c.lineWidth=3;c.beginPath();c.moveTo(sg.tpos.x,sg.tpos.y);c.lineTo(x,y);c.stroke();
    if(red){const h=G.gauge*1.5;c.strokeStyle='#fff';c.lineWidth=5;c.lineCap='round';c.beginPath();
      if(G.portrait){c.moveTo(sg.tpos.x-h,sg.tpos.y);c.lineTo(sg.tpos.x+h,sg.tpos.y);}else{c.moveTo(sg.tpos.x,sg.tpos.y-h);c.lineTo(sg.tpos.x,sg.tpos.y+h);}
      c.stroke();c.strokeStyle='#e53935';c.lineWidth=3;c.stroke();}
    if(sg.anim){c.strokeStyle='rgba(255,255,255,'+sg.anim+')';c.lineWidth=3;c.beginPath();c.arc(x,y,r*(1.9-sg.anim*0.7),0,Math.PI*2);c.stroke();}
    c.fillStyle='#16110c';rr(c,x-r,y-r,r*2,r*2,r*0.45);c.fill();c.lineWidth=2;c.strokeStyle='#d9d2c4';c.stroke();
    c.fillStyle=red?'#ff3b30':'#2ecc40';c.beginPath();c.arc(x,y,r*0.55,0,Math.PI*2);c.fill();
    c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.arc(x-r*0.18,y-r*0.18,r*0.16,0,Math.PI*2);c.fill();
    if(G.showKeys&&sg.keyLabel){const kx=x+r*1.1,ky=y-r*1.1;c.fillStyle='#111';rr(c,kx-8,ky-8,16,16,3);c.fill();c.fillStyle='#fff';c.font='800 10px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(sg.keyLabel,kx,ky+0.5);}
  }
}
function drawRelabelNote(c){
  if(!G.relabel||G.state!=='play')return;const y=H-(G.portrait?G.SZ+40:30),w=Math.min(W-16,330);
  c.fillStyle='rgba(20,12,6,.85)';rr(c,W/2-w/2,y-15,w,30,8);c.fill();c.strokeStyle='#ffe23b';c.lineWidth=1.5;c.stroke();
  c.fillStyle='#ffe23b';c.textAlign='center';c.textBaseline='middle';fitFont(c,'Stations will change when the track is clear',w-12,13,'800');c.fillText('Stations will change when the track is clear',W/2,y);
}
function drawExplain(c){
  const e=G.explain;if(!e)return;const a=Math.min(1,e.t*1.5),y=(G.portrait?HUD_H:HUD_H)+8,w=Math.min(W-16,460);
  c.globalAlpha=a;c.fillStyle='rgba(120,20,14,.92)';rr(c,W/2-w/2,y,w,50,8);c.fill();c.strokeStyle='#ffb4a8';c.lineWidth=1.5;c.stroke();
  c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';fitFont(c,e.a,w-14,15,'800');c.fillText(e.a,W/2,y+16);
  c.fillStyle='#ffe0a0';fitFont(c,e.b,w-14,14,'700');c.fillText(e.b,W/2,y+36);c.globalAlpha=1;
}
function drawStations(c){
  const T=theme();
  for(const st of G.stations){
    const cc=G.laneC(st.lane),f0=G.fS-G.carLen*0.62,f1=G.fS+G.SZ*(G.portrait?0.5:0.44),w=G.g*0.8;
    const a=P(f0,cc-w/2),b=P(f1,cc+w/2),x=Math.min(a.x,b.x),y=Math.min(a.y,b.y),ww=Math.abs(b.x-a.x),hh=Math.abs(b.y-a.y);
    const C=COLORS[st.color];
    c.fillStyle='rgba(0,0,0,.35)';c.fillRect(x+3,y+3,ww,hh);
    c.fillStyle='#8d8577';c.fillRect(x-2,y-2,ww+4,hh+4);
    c.fillStyle=C.d;c.fillRect(x,y,ww,hh);
    c.fillStyle=C.c;
    if(G.portrait){for(let i=0;i<ww;i+=6)c.fillRect(x+i,y,3.5,hh);}else{for(let i=0;i<hh;i+=6)c.fillRect(x,y+i,ww,3.5);}
    c.fillStyle='rgba(255,255,255,.25)';G.portrait?c.fillRect(x+ww/2-1,y,2,hh):c.fillRect(x,y+hh/2-1,ww,2);
    if(st.bad){c.fillStyle='rgba(255,40,40,'+(st.bad*0.6)+')';c.fillRect(x-2,y-2,ww+4,hh+4);}
    if(st.flash&&((G.time*5)|0)%2===0){c.strokeStyle='#fff';c.lineWidth=4;c.strokeRect(x-4,y-4,ww+8,hh+8);}
    if(G.relabel&&((G.time*4)|0)%2===0){c.strokeStyle='#ffe23b';c.lineWidth=3;c.strokeRect(x-4,y-4,ww+8,hh+8);}
    const m=P((f0+f1)/2+G.carLen*0.25,cc);
    if(G.kind==='patha'){const r=Math.min(w,Math.abs(f1-f0))*0.3;c.beginPath();c.arc(m.x,m.y,r,0,Math.PI*2);c.fillStyle='#fff';c.fill();c.lineWidth=Math.max(2,r*0.16);c.strokeStyle='#111';c.stroke();
      c.fillStyle='#111';c.textAlign='center';c.textBaseline='middle';c.font='900 '+(r*1.25)+'px '+FONT;c.fillText(DN[st.lane],m.x,m.y+r*0.08);}
    else icon(c,st.color,m.x,m.y,Math.min(w,Math.abs(f1-f0))*0.2,'#fff');
    {let bx,by,bw,bh;
     if(G.portrait){bw=G.g*0.94;bh=clamp(G.SZ*0.44,34,52);bx=cc-bw/2;by=G.fS+G.SZ*0.47+(G.fs1-(G.fS+G.SZ*0.47)-bh)/2;}
     else{bx=G.fS+G.SZ*0.45;bw=G.fs1-bx-2;bh=clamp(G.g*0.74,34,56);by=cc-bh/2;}
     drawBoard(c,st,bx,by,bw,bh,T);}
    if(G.night){c.save();c.globalCompositeOperation='lighter';c.drawImage(stationGlow(G.g),m.x-G.g,m.y-G.g,G.g*2,G.g*2);c.restore();}
  }
}
// night: a darkened copy of each car picture, made once (a canvas filter on every car, every frame, is very slow on phones)
const DARK={};
function darkArt(nm){if(DARK[nm])return DARK[nm];const im=ART[nm],w=im.naturalWidth||im.width,h=im.naturalHeight||im.height;if(!w||!h)return im;
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;const x=cv.getContext('2d');x.drawImage(im,0,0);x.globalCompositeOperation='source-atop';x.fillStyle='rgba(0,0,0,.38)';x.fillRect(0,0,w,h);return DARK[nm]=cv;}
// night glows painted once per size and stamped each frame (building gradients every frame is slow on phones)
const GLOW={};
function stationGlow(g){const k='s'+Math.round(g);if(GLOW[k])return GLOW[k];const n=Math.max(2,Math.round(g*2)),cv=document.createElement('canvas');cv.width=cv.height=n;const x=cv.getContext('2d'),r=n/2;
  const gr=x.createRadialGradient(r,r,0,r,r,r*0.9);gr.addColorStop(0,'rgba(255,214,120,.28)');gr.addColorStop(1,'rgba(255,214,120,0)');x.fillStyle=gr;x.fillRect(0,0,n,n);return GLOW[k]=cv;}
function headCone(R){const k='h'+Math.round(R);if(GLOW[k])return GLOW[k];const n=Math.max(2,Math.round(R*2)),cv=document.createElement('canvas');cv.width=cv.height=n;const x=cv.getContext('2d'),r=n/2;
  const gr=x.createRadialGradient(r,r,0,r,r,r);gr.addColorStop(0,'rgba(255,240,170,.55)');gr.addColorStop(1,'rgba(255,240,170,0)');x.fillStyle=gr;x.beginPath();x.moveTo(r,r);x.arc(r,r,r,-0.42,0.42);x.closePath();x.fill();return GLOW[k]=cv;}
function drawLights(c){
  if(!G.night)return;
  c.save();c.globalCompositeOperation='lighter';
  for(const t of G.trains){const p=t._ps&&t._ps[0];if(!p||!p.vis)continue;
    const fx=Math.cos(p.a),fy=Math.sin(p.a),hx=p.x+fx*G.carLen*0.45,hy=p.y+fy*G.carLen*0.45,R=G.carLen*2.6;
    c.save();c.translate(hx,hy);c.rotate(p.a);c.drawImage(headCone(R),-R,-R,R*2,R*2);c.restore();}
  c.restore();
}
function drawSmoke(c){
  for(const s of G.smoke){const a=Math.max(0,s.life/s.max);c.fillStyle=G.night?'rgba(150,160,175,'+(a*0.35)+')':'rgba(235,235,235,'+(a*0.55)+')';c.beginPath();c.arc(s.x,s.y,s.r,0,Math.PI*2);c.fill();}
}
function drawEntries(c){
  for(const l of G.map.ent){
    const sp=P(G.fs0+10,G.laneC(l)-G.g*0.33),pend=G.pending&&G.pending.lane===l&&G.spawnT<=WARN;
    const blink=pend&&((G.time*6)|0)%2===0;
    c.fillStyle=pend?(blink?'#ffe23b':'#331'):'#2ecc40';c.beginPath();c.arc(sp.x,sp.y,3.4,0,Math.PI*2);c.fill();
    if(pend){
      const f=G.fs0+G.entryRun*0.42,cc=G.laneC(l),p=P(f,cc),k=(G.time*2)%1;
      c.strokeStyle='#ffe23b';c.lineWidth=3;c.lineCap='round';
      for(let i=0;i<2;i++){const ff=f+G.carW*0.75+i*7+k*5,q1=P(ff-5,cc-6),q2=P(ff,cc),q3=P(ff-5,cc+6);c.globalAlpha=1-k*0.6;c.beginPath();c.moveTo(q1.x,q1.y);c.lineTo(q2.x,q2.y);c.lineTo(q3.x,q3.y);c.stroke();}
      c.globalAlpha=1;
      const side=(l===0?1:-1)*G.g*0.5,tp=P(G.fs0+G.entryRun*0.5+(G.portrait?6:30),cc+side);const pd=G.pending,pt=pd.type==='tun'?['?','सुरङ्गः']:labelFor(pd);drawTag(c,tp.x,tp.y,pt[0],pt[1],0.8+0.2*Math.sin(G.time*8),TBORDER[pd.type]);
    }
  }
}
function drawFx(c){
  for(const p of G.parts){c.globalAlpha=Math.max(0,p.life/p.max);c.fillStyle=p.col;c.beginPath();c.arc(p.x,p.y,p.r,0,Math.PI*2);c.fill();}
  c.globalAlpha=1;c.textAlign='center';c.textBaseline='middle';
  for(const f of G.floats){c.globalAlpha=Math.min(1,f.life*1.5);c.font='900 17px system-ui,sans-serif';c.lineWidth=4;c.strokeStyle='#111';c.strokeText(f.text,f.x,f.y);c.fillStyle=f.col;c.fillText(f.text,f.x,f.y);}
  c.globalAlpha=1;
}
function drawToast(c){
  const t=G.toast;let msg=null,sub=null,a=1;
  if(t){msg=t.text;sub=t.sub;a=Math.min(1,t.t*1.6);}
  if(!msg)return;
  const y=G.portrait?H*0.42:H*0.5,w=Math.min(W*0.86,360);
  c.globalAlpha=a;c.fillStyle='rgba(20,12,6,.82)';rr(c,W/2-w/2,y-34,w,sub?66:46,10);c.fill();
  c.strokeStyle='#f4c414';c.lineWidth=2;c.stroke();
  c.fillStyle='#f4c414';fitFont(c,msg,w-16,22,'900');c.textAlign='center';c.textBaseline='middle';c.fillText(msg,W/2,y-12);
  if(sub){c.fillStyle='#f3e2c0';c.font='600 14px '+FONT;c.fillText(sub,W/2,y+14);}
  c.globalAlpha=1;
}
function drawTutorial(c){
  if(!(G.cfg.n===1||G.cfg.tut)||G.state!=='play'||G.time>11||G.toast||!G.switches.length)return;
  const s=G.switches[0],txt=G.cfg.tut||'Tap a lever · send each word to its rule',y=s.pos.y+(G.portrait?-G.tapR*1.6:G.tapR*1.7);
  c.font='800 14px '+FONT;const w=c.measureText(txt).width+18,x=clamp(s.pos.x,w/2+4,W-w/2-4);
  c.fillStyle='rgba(20,12,6,.85)';rr(c,x-w/2,y-14,w,28,8);c.fill();c.fillStyle='#ffe23b';c.textAlign='center';c.textBaseline='middle';c.fillText(txt,x,y);
}
function render(){
  ctx.setTransform(DPR,0,0,DPR,0,0);
  if(!G){ctx.fillStyle='#1b130d';ctx.fillRect(0,0,W,H);return;}
  ctx.save();
  if(G.shake>0){ctx.translate((Math.random()-.5)*G.shake*14,(Math.random()-.5)*G.shake*14);}
  ctx.drawImage(bg,0,0,W,H);
  drawSwitches(ctx);drawGates(ctx);drawParked(ctx);drawTrains(ctx);drawTunnels(ctx);drawStations(ctx);drawSmoke(ctx);drawLights(ctx);drawSignals(ctx);drawLevers(ctx);drawTags(ctx);drawEntries(ctx);drawFx(ctx);
  ctx.restore();
  drawExplain(ctx);drawRelabelNote(ctx);drawTutorial(ctx);drawToast(ctx);
}

/* ---------- पाठ-क्रीडा: HUD, question, feedback ---------- */
let OPEN=false,RAF=0;
const BLANK=/_{3,}|…{2,}|\.{4,}/;
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}
function Lx(e,h){return G&&G.cfg.lang==='hi'?h:e;}
function dn(n){return String(n).replace(/\d/g,d=>'०१२३४५६७८९'[d]);}
function updateHud(){
  if(!G)return;
  $('lives').innerHTML='♥'.repeat(Math.max(0,G.lives))+'<i>'+'♥'.repeat(3-Math.max(0,G.lives))+'</i>';
  $('prog').textContent=G.kind==='patha'?G.cfg.title+' · '+Lx('train','गाड़ी')+' '+dn(Math.max(1,G.qn))+' / '+dn(G.cfg.total):G.cfg.title+' · '+(G.cfg.endless?dn(G.correct)+' ✓':dn(G.correct+G.wrong)+' / '+dn(G.cfg.total));
  $('score').textContent=dn(G.score);
  $('ff').classList.toggle('on',G.fast>1);$('snd').textContent=save.sound?'🔊':'🔇';
}
function setQ(q,ord){
  G.optLane=ord;G.curQ=q;
  $('qt').textContent=q.t;const qs=$('qs');qs.style.display=q.s?'':'none';qs.innerHTML=esc(q.s||'');
  $('opts').innerHTML=ord.map((oi,l)=>'<div class="sgo" data-l="'+l+'"><em style="border-color:'+COLORS[G.stations[l].color].c+'">'+DN[l]+'</em><span>'+esc(q.o[oi])+'</span></div>').join('');
  $('fb').className='';$('fb').innerHTML='';G.stations.forEach(s=>{s.flash=1.2;});updateHud();
}
function answered(q,pick,ok){
  if(q.s&&BLANK.test(q.s))$('qs').innerHTML=esc(q.s).replace(BLANK,'<u class="'+(ok?'ok':'fix')+'">'+esc(q.fill||q.o[q.a])+'</u>');
  $('opts').querySelectorAll('.sgo').forEach(r=>{const oi=G.optLane[+r.dataset.l];r.classList.add(oi===q.a?'ok':oi===pick?'no':'dim');});
  const last=G.lives<=0||G.correct+G.wrong>=G.cfg.total,fb=$('fb');
  fb.innerHTML='<b>'+(ok?Lx('Right track.','सही पटरी।'):Lx('The right track was: ','सही पटरी थी: ')+esc(q.o[q.a]))+'</b><span>'+esc(q.w||'')+'</span><button id="sg_next">'+(last?Lx('Result','परिणाम'):Lx('Next train','अगली गाड़ी')+' →')+'</button>';
  fb.className='show '+(ok?'ok':'no');$('next').addEventListener('click',()=>{Snd.tick();nextTrain();});
  G.auto=ok&&!last?2.4:0;
}
function nextTrain(){
  if(!G||!G.hold)return;G.hold=false;G.auto=0;$('fb').className='';$('fb').innerHTML='';
  if(G.lives<=0){finish('lives');return;}
  if(G.correct+G.wrong>=G.cfg.total){Snd.win();finish('won');return;}
  G.spawnT=Math.min(G.spawnT,WARN);
}
function finish(why){
  if(!G||G.ended)return;G.ended=true;
  const cfg=G.cfg,r={kind:G.kind,why,ok:G.correct,wrong:G.wrong,total:cfg.total,score:G.score,lives:G.lives,mistakes:G.mistakes};
  close();if(cfg.onEnd)cfg.onEnd(r);
}
function showResult(why){finish(why);}
function close(){OPEN=false;window.__seAmb&&__seAmb(false);cancelAnimationFrame(RAF);document.getElementById('sgm').classList.remove('show');G=null;}

/* ---------- input ---------- */
function tapAt(x,y){
  if(!G||G.state!=='play')return false;
  let best=null,bd=1e9;for(const s of G.switches){const d=Math.hypot(s.pos.x-x,s.pos.y-y);if(d<bd){bd=d;best=s;}}
  let bs=null,sd=1e9;for(const sg of G.signals){const d=Math.hypot(sg.pos.x-x,sg.pos.y-y);if(d<sd){sd=d;bs=sg;}}
  if(bs&&sd<bd&&sd<=G.tapR*1.15){toggleSignal(bs);return true;}
  if(best&&bd<=G.tapR*1.3){flip(best);return true;}
  if(bs&&sd<=G.tapR*1.15){toggleSignal(bs);return true;}return false;
}
cv.addEventListener('pointerdown',e=>{Snd.unlock();const r=cv.getBoundingClientRect();tapAt(e.clientX-r.left,e.clientY-r.top);e.preventDefault();},{passive:false});
document.getElementById('sgm').addEventListener('pointerdown',()=>Snd.unlock(),true);
window.addEventListener('keydown',e=>{
  if(!OPEN||!G)return;const k=e.key;
  if(k==='Escape'){const c=G.cfg;close();if(c.onQuit)c.onQuit();e.preventDefault();return;}
  if(k==='Enter'&&G.hold){nextTrain();e.preventDefault();return;}
  if(G.state==='play'&&k.length===1){const i=KEYS.indexOf(k.toUpperCase());if(i>=0&&i<G.switches.length){G.showKeys=true;flip(G.switches[i]);e.preventDefault();}else if(i>=G.switches.length&&i<G.switches.length+G.signals.length){G.showKeys=true;toggleSignal(G.signals[i-G.switches.length]);e.preventDefault();}}
});
$('x').addEventListener('click',()=>{if(!G)return;const c=G.cfg;close();if(c.onQuit)c.onQuit();});
$('ff').addEventListener('click',()=>{if(!G||G.hold)return;G.fast=G.fast>1?1:4;Snd.tick();updateHud();});
$('snd').addEventListener('click',()=>{save.sound=!save.sound;writeSave();Snd.unlock();Snd.tick();updateHud();});

/* ---------- loop & resize ---------- */
function resize(){
  const r=$('wrap').getBoundingClientRect();W=Math.max(160,Math.round(r.width));H=Math.max(140,Math.round(r.height));DPR=Math.min(window.devicePixelRatio||1,2.5);
  cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);
  if(G){layout();renderBg();}
}
try{new ResizeObserver(()=>{if(OPEN){const r=$('wrap').getBoundingClientRect();if(Math.abs(r.width-W)>1||Math.abs(r.height-H)>1)resize();}}).observe($('wrap'));}catch(e){window.addEventListener('resize',()=>{if(OPEN)resize();});}
function frame(now){
  if(!OPEN)return;
  const dt=Math.min(0.05,Math.max(0,(now-lastT)/1000));lastT=now;
  try{
    if(G&&!document.hidden){const n=G.state==='play'?(G.fast||1):1;for(let i=0;i<n&&G;i++)update(dt);
      if(G&&G.auto>0){G.auto-=dt;if(G.auto<=0)nextTrain();}}
    if(G)render();
  }catch(err){console.error(err);}
  if(OPEN)RAF=requestAnimationFrame(frame);
}
/* qs: [{t:question, s:sentence with a blank (optional), o:[4 options], a:index of the right one, w:why, tag:short label on the train}] */
function begin(cfg){
  const el=document.getElementById('sgm');el.classList.add('show');el.classList.toggle('cls',cfg.kind!=='patha');OPEN=true;G=null;
  $('qt').textContent=cfg.kind==='patha'?'':cfg.hint||'';$('qs').style.display='none';$('opts').innerHTML='';$('fb').className='';
  resize();newGame(cfg,'play');updateHud();window.__seAmb&&__seAmb(true);
  try{document.fonts.load('800 16px "Noto Sans Devanagari"').then(()=>{if(G)renderBg();}).catch(()=>{});}catch(e){}
  cancelAnimationFrame(RAF);RAF=requestAnimationFrame(t=>{lastT=t;frame(t);});
}
/* classic lines: many trains at once, each word goes to the station of its rule. n = 1..LEVELS, 0 = endless */
function openLine(o){
  const cfg=o.n?levelCfg(o.n):endlessCfg(),hi=o.lang==='hi';
  cfg.title=o.n?(hi?'रेखा ':'Line ')+dn(o.n)+' · '+cfg.topic:(hi?'अनन्त-रेखा':'Endless');cfg.lang=o.lang||'en';cfg.onEnd=o.onEnd;cfg.onQuit=o.onQuit;
  cfg.hint=hi?'प्रत्येक गाड़ी का शब्द पढ़िए और उसे उसके नियम के स्थानक पर भेजिए। दो गाड़ियाँ टकराएँ तो खेल समाप्त।':'Read the word on each train and send it to the station of its rule. If two trains touch, the game is over.';
  if(cfg.tip)cfg.tip=hi?({5:'नया: सङ्केत-बत्ती पर स्पर्श करके गाड़ी रोकिए',7:'नया: द्रुत गाड़ियाँ · दुगुने अंक',10:'नया: सुरङ्ग वाली गाड़ी का शब्द छिपा रहता है',13:'नया: मालगाड़ी · लम्बी और धीमी'}[o.n]||cfg.tip):cfg.tip;
  begin(cfg);
}
function open(o){
  const lv=o.level||0,tier=o.tier==null?2:o.tier,sheds=Math.min(o.qs[0].o.length,[2,3,4][tier]);
  const cfg={kind:'patha',id:'P',title:o.title||'',topic:'',n:0,cats:['dirgha','guna','vrddhi','yan'],lanes:sheds,cols:sheds+1,entries:tier<2?1:2,full:true,total:o.qs.length,qs:o.qs,
    crossTime:Math.max(15,[30,26,23][tier]-lv*0.6),spawnGap:3,cars:3,style:['steam','diesel','electric'][lv%3],night:tier===2,seed:9100+lv*7919+tier*977+((o.seed||0)*131),
    pool:null,shuffleEvery:0,types:tier===2?[['exp',.3]]:[],signals:true,midSignals:false,tunnels:false,lang:o.lang||'en',onEnd:o.onEnd,onQuit:o.onQuit,
    tip:o.tip?o.tip:o.lang==='hi'?'लीवर पर स्पर्श करके काँटा बदलिए · गाड़ी सही उत्तर के शेड में भेजिए':'Tap a lever to throw the points · send the train to the shed of the right answer',
    tut:o.first?(o.lang==='hi'?'गोल लीवर पर स्पर्श कीजिए · काँटा बदलता है':'Tap a round lever · the points change'):''};
  begin(cfg);
}
window.SANGAMA={open,openLine,close,LINES:LDEF.map(d=>d[0]),get G(){return G;},_t:{nextTrain,flip,tapAt,carPoses:t=>carPoses(t)}};

})();
