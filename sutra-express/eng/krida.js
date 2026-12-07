/* Concept, design and content (c) Dr. Mantha Srinivasu, sanskritmanthan.in. Derivation engine: Vidyut (MIT licence). Sutra data: ashtadhyayi.com. */
/* पाणिनिलोकः · व्याकरण-सङ्गमः: all lesson games as one stand-alone game (heads → lessons → three grades) plus the classic multi-train lines */
'use strict';
(function(){
// Levels open one after another, on the site and in the app; on a reviewer's device (opened once with the staff key) every level stays open.
const LOCK=!(function(){try{return /(?:^|;\s*)smrev=1/.test(document.cookie);}catch(e){return false;}})();
const KEY='paniniKrida.v1';
let sv={stars:{},lang:'hi'};try{const d=JSON.parse(localStorage.getItem(KEY)||'null');if(d&&d.stars)sv=d;}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(sv));}catch(e){}};
const L=(e,h)=>sv.lang==='hi'?h:e,dn=n=>String(n).replace(/\d/g,d=>'०१२३४५६७८९'[d]);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const TIER=[['Beginner','प्रारम्भिक','2 sheds','२ शेड'],['Middle','मध्यम','3 sheds','३ शेड'],['Advanced','उन्नत','4 sheds · express','४ शेड · द्रुत']];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const U={},wait={};let UNITS=null,S={v:'home'},standalone=false,onClose=null;
function script(src){return new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=()=>res();s.onerror=()=>rej(new Error(src));document.head.appendChild(s);});}
function loadUnit(id){if(U[id])return Promise.resolve(U[id]);return new Promise((res,rej)=>{(wait[id]=wait[id]||[]).push(res);if(wait[id].length>1)return;
  const prev=window.PM_PATHA;window.PM_PATHA=d=>{if(d&&d.id&&wait[d.id]){U[d.id]=d;wait[d.id].forEach(f=>f(d));delete wait[d.id];}if(typeof prev==='function')prev(d);};
  script('data/patha/'+id+'.js').catch(e=>{delete wait[id];rej(e);});});}
function boot(){const a=[];if(!window.SANGAMA)a.push(script('eng/sangama.js'));
  if(!UNITS){if(window.PM_PATHA_UNITS)UNITS=window.PM_PATHA_UNITS;else a.push(script('data/patha/index.js').then(()=>{UNITS=window.PM_PATHA_UNITS;}));}
  a.push(loadIdx().catch(()=>{}));a.push(loadSup().catch(()=>{}));
  return Promise.all(a);}
const st=k=>sv.stars[k]||0,star=n=>'★'.repeat(n)+'<s>'+'★'.repeat(3-n)+'</s>';
function css(){if(document.getElementById('krcss'))return;const s=document.createElement('style');s.id='krcss';s.textContent=`
#krida{position:fixed;inset:0;z-index:8000;display:none;overflow:auto;background:#3b4a22 radial-gradient(circle at 20% 10%,#4f6230,#2c3a18 70%);color:#fff;font-family:"Noto Sans Devanagari","Nirmala UI","Kohinoor Devanagari",Mangal,system-ui,sans-serif;-webkit-tap-highlight-color:transparent}
#krida.show{display:block}#krida *{box-sizing:border-box}
#krin{max-width:760px;margin:0 auto;padding:12px 12px 60px}
#krbar{display:flex;align-items:center;gap:8px;margin-bottom:10px}#krbar .sp{flex:1}
.krb{min-height:46px;padding:6px 14px;border-radius:10px;border:3px solid #111;background:#f4c414;color:#111;font:900 16px/1.25 inherit;font-family:inherit;cursor:pointer;box-shadow:0 4px 0 #6b4a1d}
.krb:active{transform:translateY(2px);box-shadow:0 2px 0 #6b4a1d}.krb.alt{background:#2d1d12;color:#f4c414;border-color:#f4c414;box-shadow:0 4px 0 #000}.krb.sm{min-height:44px;font-size:14px;padding:4px 10px}
.krboard{margin:6px auto 26px;width:max-content;max-width:100%;background:#f4c414;color:#111;border:4px solid #111;border-radius:6px;padding:8px 20px;text-align:center;box-shadow:0 6px 0 #6b4a1d,0 10px 24px rgba(0,0,0,.5);position:relative}
.krboard:before,.krboard:after{content:"";position:absolute;bottom:-22px;width:7px;height:18px;background:#4a3a2c}.krboard:before{left:22%}.krboard:after{right:22%}
.krboard b{display:block;font-weight:900;font-size:clamp(24px,7vw,40px);line-height:1.2}.krboard i{display:block;font-style:normal;font-weight:800;font-size:13px;letter-spacing:4px}
.krhero{margin:2px auto 14px;max-width:760px;aspect-ratio:16/8;border-radius:14px;background:url(/express-art/title.webp) center 60%/cover;border:3px solid #f4c414;box-shadow:0 8px 22px rgba(0,0,0,.5)}
.krcred{text-align:center;color:#d9c7a3;font-size:12px;line-height:1.5;margin:22px auto 8px;max-width:640px;opacity:.85}
.krstn{display:block;margin:0 auto -4px;width:min(300px,70%);filter:drop-shadow(0 6px 10px rgba(0,0,0,.5))}
.krsub{text-align:center;color:#f3e2c0;font-size:14.5px;line-height:1.5;margin:0 0 12px}
.krh{margin:16px 0 7px;font-size:14px;font-weight:800;color:#f4c414;letter-spacing:.5px}
.krg{display:grid;grid-template-columns:repeat(auto-fill,minmax(158px,1fr));gap:8px}
.krc{display:flex;flex-direction:column;gap:2px;min-height:84px;padding:8px 10px;text-align:left;border-radius:10px;border:3px solid #f4c414;background:#2d1d12;color:#fff;font:inherit;cursor:pointer;box-shadow:0 3px 0 #000}
.krc b{font-size:16.5px;color:#f4c414;line-height:1.3}.krc span{font-size:12px;color:#e6d6b6;line-height:1.35;flex:1}.krc i{font-style:normal;color:#ffcc1a;font-size:13px}
.krc.drv{border-color:#7fd6ff}.krc.drv b{color:#9fe0ff}
.krc.nid{border-color:#ffd76a;background:#3a2a10}.krc.nid b{color:#ffe08a}
.krhud{display:flex;justify-content:space-between;font-weight:800;font-size:17px;margin:0 0 8px}.krhud .lf{color:#ff5a52;letter-spacing:2px}
.krclue{background:#f6e7b8;color:#2a1d10;border:3px solid #111;border-radius:10px;padding:8px 12px;text-align:center;box-shadow:0 4px 0 #6b4a1d}.krclue small{display:block;font-size:12.5px;color:#6b4a1d}.krclue b{font-size:21px;line-height:1.4}
.krmsg{min-height:30px;margin:8px 0 6px;padding:4px 10px;border-radius:8px;font-size:14px;line-height:1.5;text-align:center;color:#ffd9d2}.krmsg.on{background:rgba(120,20,14,.9)}.krmsg b{color:#fff}
.krtiles{display:grid;gap:8px}.krtiles.n3{grid-template-columns:repeat(3,1fr)}.krtiles.n4{grid-template-columns:repeat(4,1fr)}
@media (max-width:430px){.krtiles.n4{grid-template-columns:repeat(3,1fr)}}
.krtiles button{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:64px;padding:6px 3px;border-radius:10px;border:3px solid #6b4a1d;background:#e9d6a0;color:#2a1d10;font:inherit;cursor:pointer;box-shadow:0 3px 0 #4a3210;overflow-wrap:anywhere}
.krtiles button b{font-size:17px;line-height:1.3}.krtiles button small{font-size:11.5px;color:#5a3d00}
.krtiles button.f{background:#ffd54a;border-color:#111;box-shadow:none;opacity:1}.krtiles button.x{background:#ffb4a8;border-color:#b3261e;animation:krsh .3s}
@keyframes krsh{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
.krlet{display:grid;grid-template-columns:repeat(7,1fr);gap:6px}.krlet button{min-height:46px;border-radius:9px;border:3px solid #6b4a1d;background:#e9d6a0;color:#2a1d10;font:inherit;font-size:20px;font-weight:800;box-shadow:0 3px 0 #4a3210;cursor:pointer;padding:0}.krlet button.f{background:#7CFF6B;border-color:#111;box-shadow:none}.krlet button.x{background:#ffb4a8;border-color:#b3261e;animation:krsh .3s}
.krc.setu{border-color:#8fe3a0;background:#17301c}.krc.setu b{color:#aef0bb}
.krbridge{position:relative;display:flex;flex-wrap:wrap;gap:5px;margin:12px 0 4px;padding:26px 6px 10px;border-radius:10px;background:linear-gradient(#1c4a6e,#123650);border:2px solid #0b2233}
.krbridge button{flex:1 1 70px;min-height:50px;padding:4px 6px;border-radius:6px;border:2px dashed #7fb6dc;background:rgba(255,255,255,.06);color:#2a1d10;font:inherit;font-size:17px;font-weight:800;cursor:pointer}
.krbridge button.on{border:2px solid #4a3210;background:#c9a56a;box-shadow:0 3px 0 #6b4a1d}
.krbridge.ok button.on{background:#b7f5a8;border-color:#2e9e2e}.krbridge.no button.on{background:#ffc2ba;border-color:#b3261e;transform:rotate(-2deg)}
.krtrain{position:absolute;left:4px;top:1px;font-size:20px;transition:left 1.6s ease-in}.krbridge.ok .krtrain{left:calc(100% - 30px)}
.krbank{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}.krbank button{min-height:50px;padding:6px 14px;border-radius:10px;border:3px solid #6b4a1d;background:#e9d6a0;color:#2a1d10;font:inherit;font-size:18px;font-weight:800;box-shadow:0 3px 0 #4a3210;cursor:pointer}.krbank button:disabled{opacity:.25;box-shadow:none}
.krc.big{border-color:#ff8a3c}.krc.big b{color:#ffb070}
.krl{margin:0 0 8px;padding:8px 10px;border-radius:10px;background:#2d1d12;border:2px solid #6b4a1d}
.krl h4{margin:0 0 6px;font-size:15.5px;line-height:1.35}.krl h4 em{font-style:normal;color:#f4c414;margin-right:6px}
.krt{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.krt button{display:flex;flex-direction:column;align-items:center;min-height:56px;padding:5px 2px;border-radius:9px;border:2px solid #111;background:#f4c414;color:#111;font:inherit;cursor:pointer;box-shadow:0 3px 0 #6b4a1d}
.krt button:nth-child(2){background:#ffb347}.krt button:nth-child(3){background:#ff8a5c}
.krt button:disabled{background:#4a3a2c;color:#9c8a73;box-shadow:none}
.krt b{font-size:13.5px}.krt i{font-style:normal;font-size:14px;letter-spacing:1px;color:#111}
s{text-decoration:none;opacity:.28}
.krres{text-align:center;margin:20px 0}.krres h2{margin:0;color:#f4c414;font-size:24px}.krres .big{font-size:52px;letter-spacing:8px;color:#ffcc1a}.krres p{color:#f3e2c0;font-size:16px;line-height:1.6;margin:6px 0}
.krm{text-align:left;background:#2d1d12;border:2px solid #6b4a1d;border-radius:10px;padding:8px 12px;margin:10px 0;font-size:14px;line-height:1.55;color:#f3e2c0}.krm b{color:#f4c414}.krm div{padding:5px 0;border-top:1px solid #4a3a2c}.krm div:first-of-type{border-top:0}.krm u{text-decoration:none;color:#7CFF6B;font-weight:800}
.krbs{display:grid;gap:9px;max-width:360px;margin:0 auto}
.krlang{display:flex;border:2px solid #f4c414;border-radius:10px;overflow:hidden}.krlang button{min-height:44px;padding:0 12px;border:0;background:#2d1d12;color:#f4c414;font:800 13px/1 inherit;font-family:inherit}.krlang button.on{background:#f4c414;color:#111}`;document.head.appendChild(s);}
function el(){let d=document.getElementById('krida');if(!d){css();d=document.createElement('div');d.id='krida';document.body.appendChild(d);
  d.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b&&!b.disabled)act(b.dataset.k,b.dataset.a,b.dataset.b);});}return d;}

/* ---------- चालक-क्रीडा: drive a verb from dhātu to finished word; at each junction choose the sūtra that works next (steps from the Vidyut derivations in data/<lakāra>/) ---------- */
const TV={a:'अ',A:'आ',i:'इ',I:'ई',u:'उ',U:'ऊ',f:'ऋ',F:'ॠ',x:'ऌ',X:'ॡ',e:'ए',E:'ऐ',o:'ओ',O:'औ'},TM={a:'',A:'ा',i:'ि',I:'ी',u:'ु',U:'ू',f:'ृ',F:'ॄ',x:'ॢ',X:'ॣ',e:'े',E:'ै',o:'ो',O:'ौ'};
const TC={k:'क',K:'ख',g:'ग',G:'घ',N:'ङ',c:'च',C:'छ',j:'ज',J:'झ',Y:'ञ',w:'ट',W:'ठ',q:'ड',Q:'ढ',R:'ण',t:'त',T:'थ',d:'द',D:'ध',n:'न',p:'प',P:'फ',b:'ब',B:'भ',m:'म',y:'य',r:'र',l:'ल',v:'व',S:'श',z:'ष',s:'स',h:'ह',L:'ळ'},TX={M:'ं',H:'ः','~':'ँ','\\':'','^':'',"'":'ऽ'};
function dev(s){let o='',pc=false;for(const ch of s){if(TC[ch]){if(pc)o+='्';o+=TC[ch];pc=true;}else if(TV[ch]!==undefined){o+=pc?TM[ch]:TV[ch];pc=false;}else{if(pc&&ch!=='\\'&&ch!=='^'){o+='्';pc=false;}o+=TX[ch]!==undefined?TX[ch]:ch;}}if(pc)o+='्';return o;}
const show1=c=>c.split(' ').filter(Boolean).map(dev).join(' + ');
const GANA=['भ्वादिः','अदादिः','जुहोत्यादिः','दिवादिः','स्वादिः','तुदादिः','रुधादिः','तनादिः','क्र्यादिः','चुरादिः'];
const DFORMS=['भवति','पठति','गच्छति','पश्यति','वदति','पिबति','तिष्ठति','नयति','लभते','सेवते','वर्तते','यजति','पचति','अस्ति','अत्ति','हन्ति','एति','ददाति','जुहोति','दीव्यति','जायते','शृणोति','सुनोति','तुदति','लिखति','रुणद्धि','तनोति','करोति','क्रीणाति','जानाति','चोरयति'];
const CELL=['प्रथमपुरुषः · एकवचनम्','प्रथमपुरुषः · द्विवचनम्','प्रथमपुरुषः · बहुवचनम्','मध्यमपुरुषः · एकवचनम्','मध्यमपुरुषः · द्विवचनम्','मध्यमपुरुषः · बहुवचनम्','उत्तमपुरुषः · एकवचनम्','उत्तमपुरुषः · द्विवचनम्','उत्तमपुरुषः · बहुवचनम्'];
let IDX=null,DLIST=null;const CH={},chw={};
function gunz(b64){const bin=atob(b64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text().then(t=>JSON.parse(t));}
function loadIdx(){if(IDX)return Promise.resolve();const prev=window.PM_INDEX;window.PM_INDEX=o=>{IDX=o;};
  return script('data/index.js').then(()=>{window.PM_INDEX=prev;if(!IDX)throw new Error('index');
    DLIST=[];DFORMS.forEach(f=>{const i=IDX.dh.findIndex(d=>String(d[4]).split('/').indexOf(f)>=0);if(i>=0)DLIST.push({di:i,f,g:+IDX.dh[i][0].slice(0,2)-1});});},e=>{window.PM_INDEX=prev;throw e;});}
function loadChunk(lk,n){const id=lk+'_'+n;if(CH[id])return Promise.resolve(CH[id]);return new Promise((res,rej)=>{(chw[id]=chw[id]||[]).push(res);if(chw[id].length>1)return;
  if(!loadChunk.h){loadChunk.h=1;const prev=window.PM_CHUNK;window.PM_CHUNK=function(cid,b64){if(chw[cid])gunz(b64).then(o=>{CH[cid]=o;(chw[cid]||[]).forEach(f=>f(o));delete chw[cid];}).catch(()=>{delete chw[cid];});else if(typeof prev==='function')prev.apply(null,arguments);};}
  script('data/'+lk+'/c'+String(n).padStart(3,'0')+'.js').catch(e=>{delete chw[id];rej(e);});});}
function ruleTxt(r){const R=IDX.rules[r];return R?(R[0]?'वा. ':'')+dn(R[1])+' '+R[2]:'?';}
function drvSteps(rec,cell,alt,di){const A=rec.c[cell][alt],s0=A[2]!==undefined?A[2]:IDX.dh[di][5];let prev=s0;const halts=[],all=new Set();
  for(const si of A[1]){const s=rec.s[si],k=s.indexOf('|'),r=+s.slice(0,k);let cur=s.slice(k+1),fc=false;if(cur.endsWith('\u0001')){fc=true;cur=cur.slice(0,-1);}all.add(r);if(cur!==prev||fc)halts.push({r,before:prev,after:cur});prev=cur;}
  return{form:dev(A[0]),start:s0,halts,all};}
const COMMON=['6.1.101','6.1.87','7.2.115','7.3.86','6.4.77','7.1.3','3.1.69','3.1.73','3.1.77','8.2.66','8.4.40','6.1.77','7.3.101','3.4.82','6.4.120'];
function drvQs(rec,cell,alt,di,tier){const D=drvSteps(rec,cell,alt,di),n=[2,3,4][tier];
  const other=new Set();rec.s.forEach(s=>{const r=+s.slice(0,s.indexOf('|'));if(!D.all.has(r))other.add(r);});
  COMMON.forEach(c=>{const r=IDX.rules.findIndex(R=>R[0]===0&&R[1]===c);if(r>=0&&!D.all.has(r))other.add(r);});
  const pool=[...other];
  const qs=D.halts.slice(0,14).map((h,i)=>{const used=new Set([h.r]),ds=[];
    if(tier===2){const later=shuffle(D.halts.slice(i+2).map(x=>x.r).filter(r=>!used.has(r)));if(later.length){ds.push(later[0]);used.add(later[0]);}}
    for(const r of shuffle(pool)){if(ds.length>=n-1)break;if(!used.has(r)){ds.push(r);used.add(r);}}
    const o=shuffle([h.r].concat(ds)),b=show1(h.before),a=show1(h.after),last=i===Math.min(D.halts.length,14)-1;
    return{t:L('Goal: ','लक्ष्य: ')+D.form+' · '+L('Which sūtra works on the word now?','अब पद पर कौन-सा सूत्र काम करेगा?'),s:b+'  →  ____',fill:a,o:o.map(ruleTxt),a:o.indexOf(h.r),tag:b.length<=24?b:b.slice(0,22)+'…',
      w:ruleTxt(h.r)+' : '+b+' → '+a+(last?'  ⇒  '+D.form:'')};});
  return{qs,form:D.form};}
function playDrive(d,lk,tier){
  const again=()=>playDrive(d,lk,tier),lkn=(IDX.lak.find(x=>x[0]===lk)||[lk,lk])[1];el().classList.remove('show');
  loadChunk(lk,Math.floor(d.di/IDX.ch)).then(ch=>{const rec=ch[d.di%IDX.ch]||ch[String(d.di%IDX.ch)]||ch[d.di];if(!rec)throw new Error('rec');
    const cells=rec.c.map((c,i)=>c&&c.length?i:-1).filter(i=>i>=0);if(!cells.length)throw new Error('cells');
    let cell=tier===0?0:tier===1?2:cells[1+Math.floor(Math.random()*(cells.length-1))]||cells[0];if(cells.indexOf(cell)<0)cell=cells[0];
    const alt=tier===2?Math.floor(Math.random()*rec.c[cell].length):0,Q=drvQs(rec,cell,alt,d.di,tier);if(!Q.qs.length)throw new Error('steps');
    const title=dev(IDX.dh[d.di][5])+' · '+lkn+' → '+Q.form;
    SANGAMA.open({title,lang:sv.lang,level:tier*3,tier,first:false,qs:Q.qs,tip:L('The train carries the word · send it to the sūtra that works next','गाड़ी पर पद है · उसे अगले सूत्र के शेड में भेजिए'),
      onQuit:()=>{S={v:'drv',d};show();},
      onEnd:r=>{const n=Q.qs.length,stars=r.why!=='won'?0:r.ok>=n?3:r.ok>=n-1?2:1,k='D'+d.di+'.'+lk+'_'+tier;sv.stars[k]=Math.max(st(k),stars);save();
        S={v:'res',r,stars,title:title+' · '+CELL[cell]+' · '+L(TIER[tier][0],TIER[tier][1]),again,next:stars>0&&tier<2?{label:L('Next grade: ','अगली श्रेणी: ')+L(TIER[tier+1][0],TIER[tier+1][1]),go:()=>playDrive(d,lk,tier+1)}:null,back:'backdrv',d};show();}});
  }).catch(()=>{S={v:'fail'};show();});
}

/* ---------- निधि-अन्वेषणम्: find forms by clue. Verbs: the nine forms of one lakāra, traps are real forms of the same root from look-alike lakāras. Nouns: the case forms of one stem (data/krida-sup.js, made with the engine). ---------- */
const PRON=['सः','तौ','ते','त्वम्','युवाम्','यूयम्','अहम्','आवाम्','वयम्'];
const ALIKE={lat:['lot','lan'],lot:['lat','vlin'],lan:['lun','lat'],vlin:['lot','alin'],lrt:['lrn','lut'],lrn:['lrt','lan'],lut:['lrt','lit'],lit:['lun','lan'],lun:['lan','lit'],alin:['vlin','lot']};
const lkName=lk=>(IDX.lak.find(x=>x[0]===lk)||[lk,lk])[1];
function recOf(d,lk){return loadChunk(lk,Math.floor(d.di/IDX.ch)).then(ch=>ch[d.di]||null);}
function board(H,tiles,traps){H.v='hunt';H.tiles=shuffle(tiles.concat(traps));H.order=shuffle(tiles.map(x=>x.cells[Math.floor(Math.random()*x.cells.length)]));H.k=0;H.lives=3;H.ok=0;H.miss=false;H.msg='';H.bad=-1;H.mistakes=[];H.n=tiles.length;S=H;render();}
function startHunt(d,lk,tier){
  const nTrap=[0,3,7][tier],others=tier===0?[]:ALIKE[lk].slice(0,tier===1?1:2);S={v:'wait'};show();
  Promise.all([recOf(d,lk)].concat(others.map(o=>recOf(d,o)))).then(rs=>{const rec=rs[0];if(!rec)throw new Error('rec');
    const tiles=[],seen=new Set();rec.c.forEach((c,i)=>{if(c&&c.length){const t=dev(c[0][0]);if(!seen.has(t)){seen.add(t);tiles.push({t,cells:[i]});}else{const o=tiles.find(x=>x.t===t);if(o)o.cells.push(i);}}});
    if(tiles.length<4)throw new Error('few');
    let traps=[];others.forEach((o,j)=>{const r=rs[j+1];if(!r)return;r.c.forEach((c,i)=>{if(c&&c.length){const t=dev(c[0][0]);if(!seen.has(t)){seen.add(t);traps.push({t,cells:[],info:lkName(o)+' · '+CELL[i]+' '+L('(another lakāra: a trap)','(दूसरा लकार: जाल)')});}}});});
    const clues={},name={},short={};for(let c=0;c<9;c++){clues[c]=tier===2?PRON[c]+' ____ · '+lkName(lk):lkName(lk)+' · '+CELL[c];name[c]=lkName(lk)+' · '+CELL[c];short[c]=PRON[c];}
    board({head:dev(IDX.dh[d.di][5]),clues,name,short,key:'N'+d.di+'.'+lk+'_'+tier,tier,title:dev(IDX.dh[d.di][5])+' · '+lkName(lk),again:()=>startHunt(d,lk,tier),up:()=>startHunt(d,lk,tier+1),back:'backnid',d},tiles,shuffle(traps).slice(0,nTrap));
  }).catch(()=>{S={v:'fail'};render();});
}
const VIB=['प्रथमा','द्वितीया','तृतीया','चतुर्थी','पञ्चमी','षष्ठी','सप्तमी','सम्बोधनम्'],VAC=['एकवचनम्','द्विवचनम्','बहुवचनम्'],VS=['एक','द्वि','बहु'],LNG=['पुं','स्त्री','नपुं'];
const KIM=[['कः','कौ','के','कम्','कौ','कान्','केन','काभ्याम्','कैः','कस्मै','काभ्याम्','केभ्यः','कस्मात्','काभ्याम्','केभ्यः','कस्य','कयोः','केषाम्','कस्मिन्','कयोः','केषु'],
 ['का','के','काः','काम्','के','काः','कया','काभ्याम्','काभिः','कस्यै','काभ्याम्','काभ्यः','कस्याः','काभ्याम्','काभ्यः','कस्याः','कयोः','कासाम्','कस्याम्','कयोः','कासु'],
 ['किम्','के','कानि','किम्','के','कानि','केन','काभ्याम्','कैः','कस्मै','काभ्याम्','केभ्यः','कस्मात्','काभ्याम्','केभ्यः','कस्य','कयोः','केषाम्','कस्मिन्','कयोः','केषु']];
let KSUP=null;
let KKRT=[],KPRAY=[],KVAK=null;
function loadSup(){if(KSUP)return Promise.resolve();return script('data/krida-sup.js').then(()=>{KSUP=window.PM_KSUP||[];KKRT=window.PM_KKRT||[];KPRAY=window.PM_KPRAY||[];KVAK=window.PM_KVAK||null;});}
function startSup(si,tier){const N=KSUP[si],stem=N[0],lg=N[2],F=N[3].map(dev);
  const cells=[];for(let c=0;c<24;c++){if(!F[c]||(N[4]&&c>=21))continue;if(tier===0?c%3===0:true)cells.push(c);}
  const tiles=[];cells.forEach(c=>{const o=tiles.find(x=>x.t===F[c]);if(o)o.cells.push(c);else tiles.push({t:F[c],cells:[c]});});
  const clues={},name={},short={};for(let c=0;c<24;c++){const v=Math.floor(c/3),n=c%3;name[c]=VIB[v]+' · '+VAC[n];short[c]=VIB[v].slice(0,v===7?3:VIB[v].length-(v<7?0:0)).replace('सम्बोधनम्','सम्')+'·'+VS[n];
    clues[c]=tier===2?(v===7?'हे ____ ! · '+VAC[n]:KIM[lg][c]+' ?'):name[c];}
  board({head:stem+' ('+LNG[lg]+')',clues,name,short,key:'S'+si+'_'+tier,tier,title:stem+' · '+L('case forms','विभक्ति-रूप'),again:()=>startSup(si,tier),up:()=>startSup(si,tier+1),back:'backsup',si},tiles,[]);}

/* ---------- more boards for the hunt: kṛdanta forms of a root, the four prayogas, and the pratyāhāra board ---------- */
const KRN=[['क्त्वा','having done','करके'],['तुमुन्','in order to do','करने के लिए'],['क्त','done (past, passive)','किया गया'],['क्तवतु','has done (past, active)','कर चुका'],['शतृ / शानच्','doing (while …)','करता हुआ'],['तव्य','ought to be done','करने योग्य / करना चाहिए'],['अनीयर्','ought to be done','करने योग्य / करना चाहिए'],['ल्युट्','the act of doing','करना (क्रिया का नाम)'],['ण्वुल्','a doer','करने वाला'],['तृच्','a doer','करने वाला']];
function startKrt(ri,tier){const rs=tier===2?[ri,(ri+1+Math.floor(Math.random()*(KKRT.length-1)))%KKRT.length]:[ri],tiles=[],clues={},name={},short={};
  rs.forEach((r,j)=>{const K=KKRT[r],root=dev(K[0]);K[2].forEach((f,k)=>{if(!f)return;const c=j*20+k,t=dev(f),o=tiles.find(x=>x.t===t);if(o)o.cells.push(c);else tiles.push({t,cells:[c]});
    name[c]=root+' + '+KRN[k][0];short[c]=KRN[k][0];clues[c]=(rs.length>1?root+' · ':'')+(tier===0?KRN[k][0]+' · '+L(KRN[k][1],KRN[k][2]):L(KRN[k][1],KRN[k][2]));});});
  board({head:rs.map(r=>dev(KKRT[r][0])).join(' · '),clues,name,short,key:'K'+ri+'_'+tier,tier,title:dev(KKRT[ri][0])+' · '+L('kṛt forms','कृदन्त-रूप'),again:()=>startKrt(ri,tier),up:()=>startKrt(ri,tier+1),back:'krtl'},tiles,[]);}
const PRN=[['कर्तरि','does','करता है'],['कर्मणि','is done','किया जाता है'],['णिच्','makes (someone) do','करवाता है'],['सन्','wishes to do','करना चाहता है']];
function startPray(tier){const rs=shuffle(KPRAY.map((x,i)=>i)).slice(0,[2,3,4][tier]),tiles=[],clues={},name={},short={};
  rs.forEach((r,j)=>{const P=KPRAY[r],root=dev(P[0]);P[1].forEach((f,k)=>{const c=j*10+k;tiles.push({t:dev(f),cells:[c]});name[c]=root+' · '+PRN[k][0];short[c]=PRN[k][0];clues[c]=root+' · '+(tier===2?L(PRN[k][1],PRN[k][2]):PRN[k][0]+' · '+L(PRN[k][1],PRN[k][2]));});});
  board({head:L('active, passive, causative, desiderative','कर्तरि · कर्मणि · णिच् · सन्'),clues,name,short,key:'Y_'+tier,tier,title:L('The four voices','चार प्रयोग'),again:()=>startPray(tier),up:()=>startPray(tier+1),back:'pray'},tiles,[]);}
const SHIV=[['अ','इ','उ','ण्'],['ऋ','ऌ','क्'],['ए','ओ','ङ्'],['ऐ','औ','च्'],['ह','य','व','र','ट्'],['ल','ण्'],['ञ','म','ङ','ण','न','म्'],['झ','भ','ञ्'],['घ','ढ','ध','ष्'],['ज','ब','ग','ड','द','श्'],['ख','फ','छ','ठ','थ','च','ट','त','व्'],['क','प','य्'],['श','ष','स','र्'],['ह','ल्']];
const LET=[];SHIV.forEach(su=>su.slice(0,-1).forEach(x=>{if(LET.indexOf(x)<0)LET.push(x);}));
function pratyOf(nm){const it=nm.slice(-2),st=nm.slice(0,-2),out=[];let on=false;for(const su of SHIV){for(const x of su.slice(0,-1)){if(!on&&x===st)on=true;if(on&&out.indexOf(x)<0)out.push(x);}if(on&&su[su.length-1]===it)return out;}return null;}
const PRT=[['अच्','हल्','इक्','अक्','एच्','यण्','एङ्','ऐच्'],['झल्','जश्','खर्','शल्','झश्','यर्','हश्','अल्','ञम्','चर्'],['झष्','भष्','अश्','वश्','बश्','छव्','यय्','मय्','झय्','खय्','चय्','झर्','शर्','वल्','रल्','यम्','ङम्','यञ्','अम्','इच्','उक्','अट्']];
function startPraty(tier){const list=shuffle(PRT[tier]).slice(0,5).filter(n=>pratyOf(n));S={v:'praty',tier,list,k:0,lives:3,ok:0,miss:false,found:{},bad:'',mistakes:[]};show();}
function pratyTap(x){const H=S;if(H.v!=='praty')return;const nm=H.list[H.k],mem=pratyOf(nm);if(H.found[x])return;
  if(mem.indexOf(x)>=0){H.found[x]=1;H.bad='';if(mem.every(m=>H.found[m])){if(!H.miss)H.ok++;H.k++;H.miss=false;H.found={};
      if(H.k>=H.list.length){pratyEnd('won');return;}}}
  else{H.lives--;H.bad=x;if(!H.miss)H.mistakes.push({f:nm,s:'',wantT:mem.join(' '),gotT:x});H.miss=true;if(H.lives<=0){pratyEnd('lives');return;}}
  S.keep=true;render();}
function pratyEnd(why){const H=S,n=H.list.length,tier=H.tier,stars=why!=='won'?0:H.ok>=n?3:H.ok>=n-1?2:1,key='P_'+tier;sv.stars[key]=Math.max(st(key),stars);save();
  S={v:'res',r:{why,ok:H.ok,total:n,score:H.ok*100+Math.max(0,H.lives)*50,mistakes:H.mistakes},stars,title:L('Pratyāhāra board','प्रत्याहार-पट')+' · '+L(TIER[tier][0],TIER[tier][1]),again:()=>startPraty(tier),next:stars>0&&tier<2?{label:L('Next grade: ','अगली श्रेणी: ')+L(TIER[tier+1][0],TIER[tier+1][1]),go:()=>startPraty(tier+1)}:null,back:'praty'};render();}
/* pattern-built sentences for the bridge: subject + object + verb in engine-made forms; kind 'k' = active sentence from its meaning, 'v' = turn the active sentence into the passive */
function genItem(kind,tier){const K=KVAK,Sb=K.S[Math.floor(Math.random()*K.S.length)],V=K.V[Math.floor(Math.random()*K.V.length)],O=K.O[V.objs[Math.floor(Math.random()*V.objs.length)]],nS=Math.floor(Math.random()*3),nO=O.one?0:Math.floor(Math.random()*3),D=x=>dev(x);
  const act=[D(Sb.n1[nS]),D(O.n2[nO]),D(V.kar[nS])],hiV=V.hi+(Sb.g===1?'ती':nS===0?'ता':'ते')+(nS===0?' है':' हैं');
  let w,extra,q;
  if(kind==='k'){w=act;extra=[D(Sb.n1[(nS+1)%3]),D(V.kar[(nS+1)%3]),D(Sb.n3[nS]),D(V.kar[(nS+2)%3]),D(O.n1[nO]),D(O.n2[(nO+1)%3]),D(V.karm[nO])];
    q={en:'Write in Sanskrit: "'+Sb.en[nS]+' '+V.en[nS===0?0:1]+' '+O.en[nO]+'."',hi:'संस्कृत में लिखिए: "'+Sb.hi[nS]+' '+O.hi[nO]+' '+hiV+'।"',we:'The doer is in the first case, the object in the second, and the verb takes the number of the doer.',wh:'कर्ता प्रथमा में, कर्म द्वितीया में, और क्रिया कर्ता के वचन में होती है।'};}
  else{w=[D(Sb.n3[nS]),D(O.n1[nO]),D(V.karm[nO])];extra=[D(Sb.n1[nS]),D(V.kar[nS]),D(V.karm[(nO+1)%3]),D(O.n2[nO]),D(Sb.n3[(nS+1)%3]),D(V.karm[(nO+2)%3]),D(O.n1[(nO+1)%3])];
    q={en:'Turn into the passive (कर्मणि): '+act.join(' ')+'।',hi:'कर्मणि प्रयोग में बदलिए: '+act.join(' ')+'।',we:'In the passive the doer goes into the third case, the object into the first, and the verb takes the number of the object.',wh:'कर्मणि प्रयोग में कर्ता तृतीया में, कर्म प्रथमा में, और क्रिया कर्म के वचन में होती है।'};}
  const ex=[];extra.forEach(x=>{if(w.indexOf(x)<0&&ex.indexOf(x)<0)ex.push(x);});
  return{q,ans:w.join(' ')+'।',w,bank:shuffle(w.concat(ex.slice(0,[2,4,6][tier]))).map(t=>({t,used:false}))};}
const GENU={k:{id:'gk',gen:'k',title:'कर्तरि-वाक्यम्'},v:{id:'gv',gen:'v',title:'वाच्य-परिवर्तनम्'}};
function clueOf(H){return H.clues[H.order[H.k]];}
function huntTap(i){const H=S;if(H.v!=='hunt')return;const T=H.tiles[i];if(T.found)return;const want=H.order[H.k],cw=H.clues[want];
  if(T.cells.indexOf(want)>=0||T.cells.some(c=>H.clues[c]===cw)){T.found=true;if(T.cells.indexOf(want)<0){for(let m=H.k+1;m<H.order.length;m++)if(T.cells.indexOf(H.order[m])>=0){H.order[m]=want;break;}}if(!H.miss)H.ok++;H.miss=false;H.msg='';H.bad=-1;H.k++;
    if(H.k>=H.order.length){huntEnd('won');return;}}
  else{H.lives--;H.bad=i;const right=H.tiles.find(x=>x.cells.indexOf(want)>=0);
    H.msg='<b>'+esc(T.t)+'</b> = '+esc(T.cells.length?T.cells.map(c=>H.name[c]).join(' / '):T.info);
    if(!H.miss)H.mistakes.push({f:cw,s:'',wantT:right?right.t:'',gotT:T.t});H.miss=true;
    if(H.lives<=0){huntEnd('lives');return;}}
  S.keep=true;render();}
function huntEnd(why){const H=S,n=H.n,tier=H.tier,stars=why!=='won'?0:H.ok>=n?3:H.ok>=n-1?2:1;sv.stars[H.key]=Math.max(st(H.key),stars);save();
  S={v:'res',r:{why,ok:H.ok,total:n,score:H.ok*100+H.lives*50,mistakes:H.mistakes},stars,title:H.title+' · '+L(TIER[tier][0],TIER[tier][1]),again:H.again,
    next:stars>0&&tier<2?{label:L('Next grade: ','अगली श्रेणी: ')+L(TIER[tier+1][0],TIER[tier+1][1]),go:H.up}:null,back:H.back,d:H.d,si:H.si};render();}

/* ---------- वाक्य-सेतुः: build the Sanskrit sentence for a given meaning from word tiles. Word order is free in Sanskrit, so any order of the right words is accepted; the wrong tiles are the differing words of the lesson's wrong options. ---------- */
const words=x=>x.replace(/[।॥?!,"“”]/g,' ').trim().split(/\s+/).filter(Boolean);
function setuItems(u){const all=[];u.lessons.forEach(l=>l.q.forEach(q=>all.push(q)));(u.test||[]).forEach(q=>all.push(q));const seen=new Set();
  return all.filter(q=>{const a=q.o[q.a];if(typeof a!=='string'||seen.has(a))return false;const w=words(a);
    if(w.length<3||w.length>7||!/[।?]\s*$/.test(a.trim())||!/["“]/.test(q.en||'')||!/write|means|sanskrit|translate/i.test(q.en||''))return false;seen.add(a);return true;});}
function startSetu(u,tier){if(u.gen){const items=[],seen={};for(let g=0;g<60&&items.length<6;g++){const it=genItem(u.gen,tier);if(!seen[it.ans]){seen[it.ans]=1;items.push(it);}}S={v:'setu',u,tier,items,k:0,lives:3,ok:0,pick:[],fb:null,mistakes:[]};show();return;}
  const pool=shuffle(setuItems(u)).slice(0,6);if(pool.length<3){S={v:'fail'};render();return;}
  const items=pool.map(q=>{const a=q.o[q.a],w=words(a),extra=[];q.o.forEach((o,i)=>{if(i!==q.a)words(o).forEach(x=>{if(w.indexOf(x)<0&&extra.indexOf(x)<0)extra.push(x);});});
    const ex=shuffle(extra).slice(0,[2,4,6][tier]);return{q,ans:a,w,bank:shuffle(w.concat(ex)).map(t=>({t,used:false}))};});
  S={v:'setu',u,tier,items,k:0,lives:3,ok:0,pick:[],fb:null,mistakes:[]};show();}
function setuTap(kind,i){const H=S;if(H.v!=='setu'||H.fb)return;const it=H.items[H.k];
  if(kind==='b'){const b=it.bank[i];if(b.used||H.pick.length>=it.w.length)return;b.used=true;H.pick.push(i);}
  else{const bi=H.pick[i];if(bi===undefined)return;it.bank[bi].used=false;H.pick.splice(i,1);}
  if(H.pick.length===it.w.length){const got=H.pick.map(x=>it.bank[x].t).slice().sort().join('|'),ok=got===it.w.slice().sort().join('|');
    H.fb={ok};if(ok)H.ok++;else{H.lives--;H.mistakes.push({f:L(it.q.en,it.q.hi),s:'',wantT:it.ans,gotT:H.pick.map(x=>it.bank[x].t).join(' ')});}}
  S.keep=true;render();}
function setuNext(){const H=S;if(H.lives<=0||H.k+1>=H.items.length){const n=H.items.length,why=H.lives<=0?'lives':'won',stars=why!=='won'?0:H.ok>=n?3:H.ok>=n-1?2:1,key='B'+H.u.id+'_'+H.tier,u=H.u,tier=H.tier;
    sv.stars[key]=Math.max(st(key),stars);save();S={v:'res',r:{why,ok:H.ok,total:n,score:H.ok*100+Math.max(0,H.lives)*50,mistakes:H.mistakes},stars,title:'🌉 '+u.title+' · '+L(TIER[tier][0],TIER[tier][1]),again:()=>startSetu(u,tier),
      next:stars>0&&tier<2?{label:L('Next grade: ','अगली श्रेणी: ')+L(TIER[tier+1][0],TIER[tier+1][1]),go:()=>startSetu(u,tier+1)}:null,back:'home'};render();return;}
  H.k++;H.pick=[];H.fb=null;render();}
const SETU=['u02','u03','u13','u14','u04','u15','u16','u05','u07','u08','u09','u10','u17','u19'];
function unitStars(id,n){let a=0;for(let i=0;i<n;i++)for(let t=0;t<3;t++)a+=st(id+'.'+i+'_'+t);return a;}
function render(){const d=el(),top=d.scrollTop;let h='<div id="krin"><div id="krbar">';
  if(S.v==='home')h+=(standalone?'':'<button class="krb alt sm" data-k="close">✕</button>');else h+='<button class="krb alt sm" data-k="'+(S.v==='res'&&S.back?S.back:S.v==='hunt'||S.v==='praty'?(S.back||'praty'):'home')+'">←</button>';
  h+='<span class="sp"></span><span class="krlang"><button data-k="lang" data-a="en" class="'+(sv.lang==='en'?'on':'')+'">English</button><button data-k="lang" data-a="hi" class="'+(sv.lang==='hi'?'on':'')+'">हिन्दी</button></span></div>';
  if(S.v==='home'){
    h+='<div class="krhero"></div><div class="krboard"><b>सूत्रयानम्</b><i>SŪTRA EXPRESS · पाणिनिलोकः</i></div><p class="krsub">'+L('Throw the points. Send every train to the shed of the right answer.','काँटा बदलिए। प्रत्येक गाड़ी को सही उत्तर के शेड में भेजिए।')+'</p>';
    h+='<div class="krh">'+L('TOPICS · one train at a time · three grades each','विषय · एक बार में एक गाड़ी · प्रत्येक की तीन श्रेणियाँ')+'</div><div class="krg">';
    UNITS.forEach((u,i)=>{h+='<button class="krc" data-k="unit" data-a="'+u[0]+'"><b>'+dn(i+1)+' · '+esc(u[1])+'</b><span>'+esc(L(u[2],u[3]))+'</span><i>★ '+dn(sv.us&&sv.us[u[0]]||0)+'</i></button>';});
    if(DLIST&&DLIST.length){h+='</div><div class="krh">'+L('DRIVER · take a verb from root to finished word · choose the sūtra at every junction','चालक-क्रीडा · धातु से सिद्ध पद तक · प्रत्येक सङ्गम पर सूत्र चुनिए')+'</div><div class="krg">';
      DLIST.forEach(d=>{let a=0;IDX.lak.forEach(l=>{for(let t=0;t<3;t++)a+=st('D'+d.di+'.'+l[0]+'_'+t);});h+='<button class="krc drv" data-k="drv" data-a="'+d.di+'"><b>'+esc(dev(IDX.dh[d.di][5]))+' · '+esc(d.f)+'</b><span>'+esc(GANA[d.g]||'')+' · '+esc(IDX.dh[d.di][2])+'</span><i>★ '+dn(a)+'</i></button>';});}
    if(DLIST&&DLIST.length){h+='</div><div class="krh">'+L('TREASURE HUNT · find all nine forms of a lakāra by clue · beware of forms from another lakāra','निधि-अन्वेषणम् · सङ्केत से लकार के नौ रूप खोजिए · दूसरे लकार के रूपों से सावधान')+'</div><div class="krg">';
      DLIST.forEach(d=>{let a=0;IDX.lak.forEach(l=>{for(let t=0;t<3;t++)a+=st('N'+d.di+'.'+l[0]+'_'+t);});h+='<button class="krc nid" data-k="nid" data-a="'+d.di+'"><b>💎 '+esc(dev(IDX.dh[d.di][5]))+' · '+esc(d.f)+'</b><span>'+esc(GANA[d.g]||'')+'</span><i>★ '+dn(a)+'</i></button>';});
      (KSUP||[]).forEach((N,i)=>{h+='<button class="krc nid" data-k="sup" data-a="'+i+'"><b>💎 '+esc(N[0])+' ('+LNG[N[2]]+')</b><span>'+L('noun · case forms','नाम · विभक्ति-रूप')+'</span><i>★ '+dn(st('S'+i+'_0')+st('S'+i+'_1')+st('S'+i+'_2'))+'</i></button>';});}
    if(KKRT.length)h+='<button class="krc nid" data-k="krtl"><b>💎 '+L('Kṛt forms','कृदन्त-रूप')+'</b><span>'+L('गत्वा, गन्तुम्, गतः … of 23 roots','२३ धातुओं के गत्वा, गन्तुम्, गतः …')+'</span><i>★ '+dn(KKRT.reduce((a,x,i)=>a+st('K'+i+'_0')+st('K'+i+'_1')+st('K'+i+'_2'),0))+'</i></button>';
    if(KPRAY.length)h+='<button class="krc nid" data-k="pray"><b>💎 '+L('The four voices','चार प्रयोग')+'</b><span>कर्तरि · कर्मणि · णिच् · सन्</span><i>'+star(Math.max(st('Y_0'),st('Y_1'),st('Y_2')))+'</i></button>';
    h+='<button class="krc nid" data-k="praty"><b>💎 '+L('Pratyāhāra board','प्रत्याहार-पट')+'</b><span>'+L('आरम्भः · tap every letter of अच्, हल्, इक् …','आरम्भः · अच्, हल्, इक् … के सभी वर्ण छुइए')+'</span><i>'+star(Math.max(st('P_0'),st('P_1'),st('P_2')))+'</i></button>';
    h+='</div><div class="krh">'+L('SENTENCE BRIDGE · build the Sanskrit sentence from word tiles · any word order is accepted','वाक्य-सेतुः · शब्द-टाइलों से संस्कृत वाक्य बनाइए · शब्दों का कोई भी क्रम मान्य')+'</div><div class="krg">';
    if(KVAK){h+='<button class="krc setu" data-k="setugen" data-a="k"><b>🌉 कर्तरि-वाक्यम्</b><span>'+L('doer + object + verb · endless sentences made by the engine','कर्ता + कर्म + क्रिया · इंजन से बने असीम वाक्य')+'</span><i>★ '+dn(st('Bgk_0')+st('Bgk_1')+st('Bgk_2'))+'</i></button><button class="krc setu" data-k="setugen" data-a="v"><b>🌉 वाच्य-परिवर्तनम्</b><span>'+L('turn the active sentence into the passive','कर्तरि वाक्य को कर्मणि में बदलिए')+'</span><i>★ '+dn(st('Bgv_0')+st('Bgv_1')+st('Bgv_2'))+'</i></button>';}
    UNITS.forEach((u,i)=>{if(SETU.indexOf(u[0])<0)return;h+='<button class="krc setu" data-k="setu" data-a="'+u[0]+'"><b>🌉 '+esc(u[1])+'</b><span>'+esc(L(u[2],u[3]))+'</span><i>★ '+dn(st('B'+u[0]+'_0')+st('B'+u[0]+'_1')+st('B'+u[0]+'_2'))+'</i></button>';});
    h+='</div><div class="krh">'+L('GRAND JUNCTION · many trains at once · do not let them crash','महासङ्गमः · एक साथ कई गाड़ियाँ · टकराने मत दीजिए')+'</div><div class="krg">';
    (window.SANGAMA?SANGAMA.LINES:[]).forEach((t,i)=>{h+='<button class="krc big" data-k="line" data-a="'+(i+1)+'"><b>'+dn(i+1)+' · '+esc(t)+'</b><span>'+L(i<6?'Beginner':i<12?'Middle':'Advanced',i<6?'प्रारम्भिक':i<12?'मध्यम':'उन्नत')+'</span><i>'+star(st('L'+(i+1)))+'</i></button>';});
    h+='<button class="krc big" data-k="line" data-a="0"><b>∞ · '+L('Endless','अनन्त-रेखा')+'</b><span>'+L('All topics, stations keep changing','सभी विषय, स्थानक बदलते रहते हैं')+'</span><i>'+L('best','सर्वोत्तम')+' '+dn(sv.best||0)+'</i></button></div>';
    h+='</div><p class="krcred">Developed for jnanamanthan.in by Dr. Mantha Srinivasu with AI assistance: game engine and code by Claude (Anthropic), artwork by ChatGPT (OpenAI) · derivations by the Vidyut engine (MIT) · sūtra data: ashtadhyayi.com</p><div>';
  }else if(S.v==='wait')h+='<p class="krsub" style="margin-top:40px">'+L('Loading …','लोड हो रहा है …')+'</p>';
  else if(S.v==='fail')h+='<p class="krsub" style="margin-top:40px;color:#ffb4a8">'+L('Could not load. Check the connection and try again.','लोड नहीं हो सका। सम्पर्क जाँचकर पुनः प्रयास कीजिए।')+'</p>';
  else if(S.v==='unit'){const u=S.u;let open=true;
    h+='<img class="krstn" src="/express-art/station.webp" alt=""><div class="krboard"><b>'+esc(u.title)+'</b><i>'+dn(u.lessons.length)+' '+L('LESSONS','पाठाः')+'</i></div><p class="krsub">'+esc(L(u.goal_en||u.en,u.goal_hi||u.hi))+'</p>';
    u.lessons.forEach((l,i)=>{h+='<div class="krl"><h4><em>'+dn(i+1)+'</em>'+esc(l.title)+'</h4><div class="krt">'+TIER.map((t,k)=>{const dis=LOCK&&!(open&&(k===0||st(u.id+'.'+i+'_'+(k-1))>0));return '<button data-k="play" data-a="'+i+'" data-b="'+k+'"'+(dis?' disabled':'')+'><b>'+L(t[0],t[1])+'</b><i>'+(dis?'🔒':star(st(u.id+'.'+i+'_'+k)))+'</i></button>';}).join('')+'</div></div>';open=open&&st(u.id+'.'+i+'_0')>0;});
  }else if(S.v==='drv'){const d=S.d;
    h+='<img class="krstn" src="/express-art/station.webp" alt=""><div class="krboard"><b>'+esc(dev(IDX.dh[d.di][5]))+' → '+esc(d.f)+'</b><i>'+esc(GANA[d.g]||'')+'</i></div><p class="krsub">'+L('The train starts with the root and a lakāra. At every junction read the word on the train and send it to the shed of the sūtra that works next. The word changes at each shed until the finished form arrives. Beginner: 3rd person singular, two sūtras to choose from. Middle: 3rd person plural, three. Advanced: any person and number, four, and one of them is a sūtra that is right but comes later.','गाड़ी धातु और लकार लेकर चलती है। प्रत्येक सङ्गम पर गाड़ी का पद पढ़िए और उसे उस सूत्र के शेड में भेजिए जो अब काम करेगा। प्रत्येक शेड पर पद बदलता है, अन्त में सिद्ध रूप पहुँचता है। प्रारम्भिक: प्रथमपुरुष एकवचन, दो सूत्रों में से चुनिए। मध्यम: प्रथमपुरुष बहुवचन, तीन में से। उन्नत: कोई भी पुरुष-वचन, चार में से, जिनमें एक सूत्र सही है पर बाद में आता है।')+'</p>';
    IDX.lak.forEach(l=>{h+='<div class="krl"><h4><em>'+esc(l[1])+'</em>'+esc(l[2]||'')+'</h4><div class="krt">'+TIER.map((t,k)=>'<button data-k="drive" data-a="'+l[0]+'" data-b="'+k+'"><b>'+L(t[0],t[1])+'</b><i>'+star(st('D'+d.di+'.'+l[0]+'_'+k))+'</i></button>').join('')+'</div></div>';});
  }else if(S.v==='nid'){const d=S.d;
    h+='<img class="krstn" src="/express-art/station.webp" alt=""><div class="krboard"><b>💎 '+esc(dev(IDX.dh[d.di][5]))+' → '+esc(d.f)+'</b><i>'+esc(GANA[d.g]||'')+'</i></div><p class="krsub">'+L('The nine forms of one lakāra are hidden among the tiles. A clue names a person and number; tap the form that fits. Beginner: only the nine forms. Middle: three forms from a look-alike lakāra are mixed in. Advanced: seven such forms, and the clue is only a pronoun. Every form on the board is a real form of this root. Three lives.','एक लकार के नौ रूप टाइलों में छिपे हैं। सङ्केत पुरुष और वचन बताता है; जो रूप ठीक बैठे उस पर स्पर्श कीजिए। प्रारम्भिक: केवल नौ रूप। मध्यम: मिलते-जुलते लकार के तीन रूप मिले हैं। उन्नत: ऐसे सात रूप, और सङ्केत केवल सर्वनाम है। पट पर हर रूप इसी धातु का वास्तविक रूप है। तीन जीवन।')+'</p>';
    IDX.lak.forEach(l=>{h+='<div class="krl"><h4><em>'+esc(l[1])+'</em>'+esc(l[2]||'')+'</h4><div class="krt">'+TIER.map((t,k)=>'<button data-k="hunt" data-a="'+l[0]+'" data-b="'+k+'"><b>'+L(t[0],t[1])+'</b><i>'+star(st('N'+d.di+'.'+l[0]+'_'+k))+'</i></button>').join('')+'</div></div>';});
  }else if(S.v==='krtl'){
    h+='<img class="krstn" src="/express-art/station.webp" alt=""><div class="krboard"><b>💎 '+L('Kṛt forms','कृदन्त-रूप')+'</b><i>'+dn(KKRT.length)+' '+L('ROOTS','धातवः')+'</i></div><p class="krsub">'+L('Ten kṛt forms of one root are on the board. Beginner: the clue names the suffix and its meaning. Middle: the meaning only. Advanced: two roots mixed. Where two suffixes have the same meaning (तव्य and अनीयर्; ण्वुल् and तृच्), either form is accepted.','एक धातु के दस कृदन्त-रूप पट पर हैं। प्रारम्भिक: सङ्केत प्रत्यय और उसका अर्थ बताता है। मध्यम: केवल अर्थ। उन्नत: दो धातुएँ मिली हुई। जहाँ दो प्रत्ययों का अर्थ एक है (तव्य और अनीयर्; ण्वुल् और तृच्), वहाँ कोई भी रूप मान्य है।')+'</p>';
    KKRT.forEach((K,i)=>{h+='<div class="krl"><h4><em>'+esc(dev(K[0]))+'</em>'+esc(K[1])+'</h4><div class="krt">'+TIER.map((t,k)=>'<button data-k="krtgo" data-a="'+i+'" data-b="'+k+'"><b>'+L(t[0],t[1])+'</b><i>'+star(st('K'+i+'_'+k))+'</i></button>').join('')+'</div></div>';});
  }else if(S.v==='tiers'){
    h+='<img class="krstn" src="/express-art/station.webp" alt=""><div class="krboard"><b>'+esc(S.title)+'</b><i>'+esc(S.sub||'')+'</i></div><p class="krsub">'+esc(S.desc)+'</p><div class="krt">'+TIER.map((t,k)=>'<button data-k="tiergo" data-a="'+k+'"><b>'+L(t[0],t[1])+'</b><i>'+star(st(S.kp+k))+'</i></button>').join('')+'</div>';
  }else if(S.v==='praty'){const H=S,nm=H.list[H.k],mem=pratyOf(nm),got=mem.filter(m=>H.found[m]).length;
    h+='<div class="krhud"><span>💎 '+dn(H.k+1)+' / '+dn(H.list.length)+'</span><span class="lf">'+'♥'.repeat(H.lives)+'<s>'+'♥'.repeat(3-H.lives)+'</s></span></div><div class="krclue"><small>'+L('tap every letter that belongs to','इस प्रत्याहार के सभी वर्ण छुइए')+'</small><b style="font-size:30px">'+esc(nm)+'</b><small>'+dn(got)+' / '+dn(mem.length)+'</small></div><div class="krmsg'+(H.bad?' on':'')+'">'+(H.bad?'<b>'+esc(H.bad)+'</b> '+L('is not in ','इसमें नहीं है: ')+esc(nm):'&nbsp;')+'</div>';
    h+='<div class="krlet">'+LET.map(x=>'<button data-k="let" data-a="'+x+'" class="'+(H.found[x]?'f':'')+(H.bad===x?' x':'')+'">'+x+'</button>').join('')+'</div><p class="krsub" style="margin-top:10px;font-size:12.5px">अइउण् ऋऌक् एओङ् ऐऔच् हयवरट् लण् ञमङणनम् झभञ् घढधष् जबगडदश् खफछठथचटतव् कपय् शषसर् हल्</p>';
  }else if(S.v==='sup'||S.v==='setuu'){const sup=S.v==='sup',N=sup?KSUP[S.si]:null;
    h+='<img class="krstn" src="/express-art/station.webp" alt=""><div class="krboard"><b>'+(sup?'💎 '+esc(N[0])+' ('+LNG[N[2]]+')':'🌉 '+esc(S.u.title))+'</b><i>'+(sup?esc(N[1]):L('SENTENCE BRIDGE','वाक्य-सेतुः'))+'</i></div><p class="krsub">'+(sup?L('Find the case forms of this noun by clue. Beginner: the eight singular forms. Middle: all forms in the three numbers. Advanced: all forms, and the clue is only the matching form of किम् (केन? कस्मै?). Where two cases share one form there is one tile. Three lives.','सङ्केत से इस शब्द के विभक्ति-रूप खोजिए। प्रारम्भिक: एकवचन के आठ रूप। मध्यम: तीनों वचनों के सभी रूप। उन्नत: सभी रूप, और सङ्केत केवल किम् का वैसा ही रूप है (केन? कस्मै?)। जहाँ दो विभक्तियों का रूप एक है वहाँ एक ही टाइल है। तीन जीवन।'):L('A meaning is given. Tap the word tiles to lay the planks of the bridge and build the Sanskrit sentence. Some tiles are wrong forms from the lesson. Sanskrit word order is free, so any order of the right words is accepted. Six sentences, three lives. Higher grades add more wrong tiles.','अर्थ दिया है। शब्द-टाइलों पर स्पर्श करके सेतु के पट्टे बिछाइए और संस्कृत वाक्य बनाइए। कुछ टाइलें पाठ के अशुद्ध रूप हैं। संस्कृत में शब्द-क्रम स्वतन्त्र है, इसलिए सही शब्दों का कोई भी क्रम मान्य है। छह वाक्य, तीन जीवन। ऊँची श्रेणियों में अशुद्ध टाइलें अधिक हैं।'))+'</p><div class="krt">'+TIER.map((t,k)=>'<button data-k="'+(sup?'supgo':'setugo')+'" data-a="'+k+'"><b>'+L(t[0],t[1])+'</b><i>'+star(st(sup?'S'+S.si+'_'+k:'B'+S.u.id+'_'+k))+'</i></button>').join('')+'</div>';
  }else if(S.v==='setu'){const H=S,it=H.items[H.k],fb=H.fb;
    h+='<div class="krhud"><span>🌉 '+dn(H.k+1)+' / '+dn(H.items.length)+'</span><span class="lf">'+'♥'.repeat(Math.max(0,H.lives))+'<s>'+'♥'.repeat(3-Math.max(0,H.lives))+'</s></span></div><div class="krclue"><small>'+esc(H.u.title)+'</small><b style="font-size:17px">'+esc(L(it.q.en,it.q.hi))+'</b></div>';
    h+='<div class="krbridge'+(fb?(fb.ok?' ok':' no'):'')+'">'+it.w.map((x,i)=>{const bi=H.pick[i];return '<button data-k="plank" data-a="'+i+'" class="'+(bi!==undefined?'on':'')+'"'+(fb?' disabled':'')+'>'+(bi!==undefined?esc(it.bank[bi].t):'&nbsp;')+'</button>';}).join('')+'<span class="krtrain">🚂</span></div>';
    if(fb)h+='<div class="krmsg on" style="background:'+(fb.ok?'rgba(22,84,30,.95)':'rgba(120,20,14,.92)')+';color:#fff;text-align:left"><b>'+(fb.ok?L('The bridge holds.','सेतु दृढ़ है।'):L('The bridge breaks. Right sentence: ','सेतु टूट गया। सही वाक्य: ')+esc(it.ans))+'</b><br>'+esc(L(it.q.we,it.q.wh)||'')+'</div><div class="krbs"><button class="krb" data-k="setunext">'+(H.lives<=0||H.k+1>=H.items.length?L('Result','परिणाम'):L('Next sentence','अगला वाक्य')+' →')+'</button></div>';
    else h+='<div class="krmsg">&nbsp;</div><div class="krbank">'+it.bank.map((b,i)=>'<button data-k="bank" data-a="'+i+'"'+(b.used?' disabled':'')+'>'+esc(b.t)+'</button>').join('')+'</div>';
  }else if(S.v==='hunt'){const H=S;
    h+='<div class="krhud"><span>💎 '+dn(H.k)+' / '+dn(H.order.length)+'</span><span class="lf">'+'♥'.repeat(H.lives)+'<s>'+'♥'.repeat(3-H.lives)+'</s></span></div><div class="krclue"><small>'+esc(H.head)+' · '+L('find the form for','इसका रूप खोजिए')+'</small><b>'+esc(clueOf(H))+'</b></div>';
    h+='<div class="krmsg'+(H.msg?' on':'')+'">'+(H.msg||'&nbsp;')+'</div><div class="krtiles n'+(H.tiles.length>9?4:3)+'">'+H.tiles.map((T,i)=>'<button data-k="tile" data-a="'+i+'" class="'+(T.found?'f':'')+(H.bad===i?' x':'')+'"'+(T.found?' disabled':'')+'><b>'+esc(T.t)+'</b>'+(T.found?'<small>'+esc(T.cells.map(c=>H.short[c]).join(' · '))+'</small>':'')+'</button>').join('')+'</div>';
  }else if(S.v==='res'){const r=S.r;
    h+='<div class="krres"><h2>'+esc(S.title)+'</h2><div class="big">'+star(S.stars)+'</div><p>'+(r.why==='crash'?L('Collision! Two trains met on the same track.','टक्कर! दो गाड़ियाँ एक ही पटरी पर मिल गईं।'):r.why==='lives'?L('Out of lives.','जीवन समाप्त।'):L('Line clear!','रेखा पूर्ण!'))+'<br>'+L('Right: ','सही: ')+'<b>'+dn(r.ok)+(isFinite(r.total)?' / '+dn(r.total):'')+'</b> · '+L('score','अंक')+' <b>'+dn(r.score)+'</b></p></div>';
    if(r.mistakes&&r.mistakes.length){h+='<div class="krm"><b>'+L('Revise','पुनरावृत्ति')+'</b>'+r.mistakes.slice(-8).map(m=>m.q?'<div>'+esc(m.q.t)+(m.q.s?' · '+esc(m.q.s):'')+'<br>→ <u>'+esc(m.q.o[m.q.a])+'</u><br>'+esc(m.q.w||'')+'</div>':'<div>'+esc(m.f)+(m.s?' ('+esc(m.s)+')':'')+' → <u>'+esc(m.wantT)+'</u></div>').join('')+'</div>';}
    h+='<div class="krbs">'+(S.next?'<button class="krb" data-k="next">'+esc(S.next.label)+' →</button>':'')+'<button class="krb alt" data-k="again">'+L('Play again','फिर खेलिए')+'</button><button class="krb alt" data-k="'+(S.back||'home')+'">'+L('All levels','सभी स्तर')+'</button></div>';}
  h+='</div>';d.innerHTML=h;d.scrollTop=S.keep?top:0;S.keep=false;}
function recount(u){sv.us=sv.us||{};sv.us[u.id]=unitStars(u.id,u.lessons.length);}
function playLesson(u,i,tier){
  let pool=shuffle(u.lessons[i].q);for(let j=i-1;j>=0&&pool.length<8;j--)pool=pool.concat(shuffle(u.lessons[j].q));
  const qs=pool.slice(0,8).map((q,n)=>{const o=shuffle(q.o),s=q.s||'';return{t:L(q.en,q.hi),s,o,a:o.indexOf(q.o[q.a]),w:L(q.we,q.wh),tag:s&&s.length<=22?s:L('Question','प्रश्नः')+' '+dn(n+1)};});
  const title=dn(i+1)+' · '+L(TIER[tier][0],TIER[tier][1]),again=()=>playLesson(u,i,tier);
  el().classList.remove('show');
  SANGAMA.open({title,lang:sv.lang,level:i,tier,first:!Object.keys(sv.stars).length,qs,
    onQuit:()=>{S={v:'unit',u};show();},
    onEnd:r=>{const stars=r.why==='won'||r.ok>=5?(r.ok>=7?3:r.ok>=6?2:r.ok>=5?1:0):0,k=u.id+'.'+i+'_'+tier;sv.stars[k]=Math.max(st(k),stars);recount(u);save();
      let next=null;if(stars>0){if(tier<2)next={label:L('Next grade: ','अगली श्रेणी: ')+L(TIER[tier+1][0],TIER[tier+1][1]),go:()=>playLesson(u,i,tier+1)};else if(i+1<u.lessons.length)next={label:L('Next lesson','अगला पाठ'),go:()=>playLesson(u,i+1,0)};}
      S={v:'res',r,stars,title:u.title+' · '+title,again,next,back:'backunit',u};show();}});
}
function playLine(n){
  const again=()=>playLine(n);el().classList.remove('show');
  SANGAMA.openLine({n,lang:sv.lang,onQuit:()=>{S={v:'home'};show();},
    onEnd:r=>{let stars=0;if(n&&r.why==='won'){const x=r.ok/r.total;stars=x>=1?3:x>=0.8?2:1;sv.stars['L'+n]=Math.max(st('L'+n),stars);}
      if(!n)sv.best=Math.max(sv.best||0,r.score);save();
      S={v:'res',r,stars,title:n?L('Line ','रेखा ')+dn(n)+' · '+SANGAMA.LINES[n-1]:L('Endless','अनन्त-रेखा'),again,next:n&&stars>0&&n<SANGAMA.LINES.length?{label:L('Next line','अगली रेखा'),go:()=>playLine(n+1)}:null,back:'home'};show();}});
}
function act(k,a,b){
  if(k==='close'){el().classList.remove('show');if(onClose)onClose();return;}
  if(k==='lang'){sv.lang=a;save();S.keep=true;render();return;}
  if(k==='home'){S={v:'home'};render();return;}
  if(k==='backnid'){S={v:'nid',d:S.d};render();return;}
  if(k==='krtl'){S={v:'krtl'};render();return;}
  if(k==='krtgo'){startKrt(+a,+b);return;}
  if(k==='pray'){S={v:'tiers',title:'💎 '+L('The four voices','चार प्रयोग'),sub:'कर्तरि · कर्मणि · णिच् · सन्',kp:'Y_',go:t=>startPray(t),desc:L('Forms of several roots in four voices are on the board: active (पठति), passive (पठ्यते), causative (पाठयति) and desiderative (पिपठिषति). Find the one the clue asks for. Beginner: two roots. Middle: three. Advanced: four roots, and the clue gives only the meaning.','कई धातुओं के चार प्रयोगों के रूप पट पर हैं: कर्तरि (पठति), कर्मणि (पठ्यते), णिजन्त (पाठयति) और सन्नन्त (पिपठिषति)। सङ्केत जो माँगे वह रूप खोजिए। प्रारम्भिक: दो धातुएँ। मध्यम: तीन। उन्नत: चार धातुएँ, और सङ्केत केवल अर्थ देता है।')};render();return;}
  if(k==='praty'){S={v:'tiers',title:'💎 '+L('Pratyāhāra board','प्रत्याहार-पट'),sub:'आरम्भः',kp:'P_',go:t=>startPraty(t),desc:L('A pratyāhāra is named. Tap every letter that belongs to it. A letter outside it costs a life. Five pratyāhāras a round. Beginner: अच्, हल्, इक् and the like. Middle: झल्, जश्, खर् and the like. Advanced: the rarer ones. The fourteen sūtras stay in view below the board.','एक प्रत्याहार का नाम दिया है। उसके सभी वर्ण छुइए। बाहर का वर्ण छूने पर एक जीवन जाता है। एक चक्र में पाँच प्रत्याहार। प्रारम्भिक: अच्, हल्, इक् आदि। मध्यम: झल्, जश्, खर् आदि। उन्नत: कम प्रचलित। चौदह सूत्र पट के नीचे दिखते रहते हैं।')};render();return;}
  if(k==='tiergo'){S.go(+a);return;}
  if(k==='let'){pratyTap(a);return;}
  if(k==='setugen'){S={v:'setuu',u:GENU[a]};render();return;}
  if(k==='backsup'){S={v:'sup',si:S.si};render();return;}
  if(k==='sup'){S={v:'sup',si:+a};render();return;}
  if(k==='supgo'){startSup(S.si,+a);return;}
  if(k==='setu'){S={v:'wait'};render();loadUnit(a).then(u=>{S={v:'setuu',u};render();}).catch(()=>{S={v:'fail'};render();});return;}
  if(k==='setugo'){startSetu(S.u,+a);return;}
  if(k==='bank'){setuTap('b',+a);return;}
  if(k==='plank'){setuTap('p',+a);return;}
  if(k==='setunext'){setuNext();return;}
  if(k==='nid'){S={v:'nid',d:DLIST.find(x=>x.di===+a)};render();return;}
  if(k==='hunt'){startHunt(S.d,a,+b);return;}
  if(k==='tile'){huntTap(+a);return;}
  if(k==='backdrv'){S={v:'drv',d:S.d};render();return;}
  if(k==='drv'){S={v:'drv',d:DLIST.find(x=>x.di===+a)};render();return;}
  if(k==='drive'){playDrive(S.d,a,+b);return;}
  if(k==='backunit'){S={v:'unit',u:S.u};render();return;}
  if(k==='unit'){S={v:'wait'};render();loadUnit(a).then(u=>{S={v:'unit',u};render();}).catch(()=>{S={v:'fail'};render();});return;}
  if(k==='play'){playLesson(S.u,+a,+b);return;}
  if(k==='line'){playLine(+a);return;}
  if(k==='again'){S.again();return;}
  if(k==='next'){S.next.go();return;}
}
function show(){el().classList.add('show');render();}
function open(o){o=o||{};standalone=!!o.standalone;onClose=o.onClose||null;S={v:'wait'};show();boot().then(()=>{S={v:'home'};render();}).catch(()=>{S={v:'fail'};render();});}
window.KRIDA={open,close:()=>act('close'),_t:{startKrt,startPray,startPraty,pratyTap,pratyOf,genItem,GENU,get KKRT(){return KKRT;},LET,PRT,startSup,startSetu,setuTap,setuNext,setuItems,get KSUP(){return KSUP;},startHunt,huntTap,drvQs,loadChunk,playDrive,get IDX(){return IDX;},get DLIST(){return DLIST;},act,get S(){return S;},get sv(){return sv;},loadUnit,playLesson,playLine}};
})();
