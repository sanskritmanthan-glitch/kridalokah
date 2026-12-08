/* यानलोकः v2 — engine for the bus stand (sandhi) and car park (samāsa).
   Concept and game design (c) Dr. Mantha Srinivasu, sanskritmanthan.in */
(function(){'use strict';
const CFG=window.YANA_CFG,YD=window.YANA_DATA,ITEMS=YD[CFG.data],CAT=CFG.cats,LV=CFG.levels,KIND=CFG.kind;
const $=id=>document.getElementById(id);
const LOCK=!(function(){try{return /(?:^|;\s*)smrev=1/.test(document.cookie)}catch(e){return false}})();
let sv={stars:{},best:{},snd:1,total:0,weak:{}};try{const d=JSON.parse(localStorage.getItem(CFG.key)||'null');if(d&&d.stars)sv=Object.assign(sv,d)}catch(e){}
const save=()=>{try{localStorage.setItem(CFG.key,JSON.stringify(sv))}catch(e){}};
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const fmt=s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const HALL=CFG.hall||34,GAME=300,VIPT=20;
const BODY=['#e0473a','#1f6fd1','#38a169','#d69e2e','#805ad5','#dd6b20','#319795','#b83280'];

// ---------- sound and voice ----------
let AC=null;function beep(f,d,t,v){if(!sv.snd)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();o.type=t||'sine';o.frequency.value=f;o.connect(g);g.connect(AC.destination);const n=AC.currentTime;g.gain.setValueAtTime(v||.05,n);g.gain.exponentialRampToValueAtTime(.0001,n+d);o.start(n);o.stop(n+d)}catch(e){}}
const S={key:()=>beep(880,.05,'square',.03),ok:()=>{beep(988,.1);setTimeout(()=>beep(1318,.14),90)},no:()=>beep(200,.3,'sawtooth',.06),scan:()=>{beep(1400,.06,'square',.03);setTimeout(()=>beep(1700,.08,'square',.03),110)},
 go:()=>{beep(330,.25,'square',.04);setTimeout(()=>beep(440,.3,'square',.04),260)},chime:()=>{beep(784,.35,'sine',.05);setTimeout(()=>beep(622,.5,'sine',.05),330)}};
if(window.SMAudio){const sync=()=>SMAudio.setOn(!!sv.snd);sync();setInterval(sync,700);
 const P=(n,v,r)=>{sync();sv.snd&&SMAudio.play(n,v||.8,0,r||1)};
 const win=()=>{sync();setTimeout(()=>SMAudio.event(G.score>=((G.lv&&G.lv.tg)?G.lv.tg[0]:1)?'win':'lose'),80)};
 const BUS=(window.YANA_CFG||{}).kind==='bus';
 S.key=()=>P('tap',.35);S.ok=()=>{sync();SMAudio.event('right')};S.no=()=>{sync();SMAudio.event('wrong')};S.scan=()=>P('tick',.6);
 S.go=()=>P(BUS?'bushorn':'engine',.8);S.chime=()=>P('airportchime',.7);
 window.__smWin=win;}
let VOICE=null;function speak(t){if(!sv.snd||sv.voice===0)return;try{const ss=window.speechSynthesis;if(!ss)return;if(!VOICE){VOICE=ss.getVoices().find(x=>/^(sa|hi)/i.test(x.lang))||null}
 const u=new SpeechSynthesisUtterance(t.replace(/[·—]/g,','));u.lang=VOICE?VOICE.lang:'hi-IN';if(VOICE)u.voice=VOICE;u.rate=.92;ss.cancel();ss.speak(u)}catch(e){}}
function pa(m,say){$('pa').innerHTML='<span>🔊 '+m+'</span>';if(say){S.chime();setTimeout(()=>speak(say),900)}}

// ---------- career ranks ----------
const RANKS=CFG.ranks;
function rankOf(n){let r=0;RANKS.forEach((x,i)=>{if((n||0)>=x[0])r=i});return r}
function renderRank(){const r=RANKS[rankOf(sv.total)];$('rk').innerHTML='🎖 '+(r[4]?r[4]+' ':'')+r[1]}

// ---------- smart queue: weak categories come more often ----------
function weakNote(cat,on){sv.weak=sv.weak||{};sv.weak[cat]=Math.max(0,(sv.weak[cat]||0)+(on?1:-.25));if(!sv.weak[cat])delete sv.weak[cat]}
const weakW=cat=>1+Math.min(3,((sv.weak||{})[cat]||0)*.5);

// ---------- figures ----------
const ART=CFG.art||null;
function figSVG(c){c=c||rnd(BODY);if(ART&&ART.figs){const k=Math.max(0,BODY.indexOf(c))%ART.figs.length;return `<img src="${ART.figs[k]}" alt="" draggable="false">`}return KIND==='car'
 ?`<svg viewBox="0 0 11 19"><rect class="bd" x="1" y="1" width="9" height="17" rx="3" fill="${c}" stroke="#0007" stroke-width=".6"/><rect x="2.2" y="4" width="6.6" height="3.2" rx="1" fill="#bfe3ff"/><rect x="2.2" y="12" width="6.6" height="2.6" rx="1" fill="#bfe3ff"/><rect x="2.5" y="8" width="6" height="3.4" fill="#0002"/></svg>`
 :`<svg viewBox="0 0 11 19"><path class="bd" d="M1.5 18.5v-6.5a4 4 0 0 1 8 0v6.5z" fill="${c}"/><circle class="hd" cx="5.5" cy="4.3" r="3.6" fill="#f1c27d"/></svg>`}
function face(red){return red?'<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="9" fill="#ff4b5c" stroke="#8a0013"/><path d="M4.5 6.5l3.5 1.6M15.5 6.5L12 8.1" stroke="#3a0008" stroke-width="1.4" stroke-linecap="round"/><circle cx="7" cy="9.3" r="1.3" fill="#3a0008"/><circle cx="13" cy="9.3" r="1.3" fill="#3a0008"/><path d="M6.5 16c2-2.2 5-2.2 7 0" stroke="#3a0008" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>'
 :'<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="9" fill="#f6cf8f" stroke="#7a5530"/><circle cx="7" cy="8.3" r="1.3" fill="#2a1a0a"/><circle cx="13" cy="8.3" r="1.3" fill="#2a1a0a"/><path d="M6.3 13.4c2 2.4 5.4 2.4 7.4 0" stroke="#5a2a0a" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>'}
const CLERK='<svg viewBox="0 0 14 24"><rect x="3" y="9" width="8" height="14" rx="2" fill="#203a7a"/><circle cx="7" cy="5" r="4" fill="#d9a066"/><rect x="2.6" y="0.6" width="8.8" height="3" rx="1" fill="#fff" stroke="#203a7a" stroke-width=".5"/></svg>';

// ---------- state ----------
let L=Math.min(sv.cur||0,LV.length-1),G=null,raf=0,last=0,uid=0;
function unlocked(i){return !LOCK||i===0||(sv.stars[i-1]||0)>=1}
const ALLC=Object.keys(CAT);
const BAG={};function itemOf(cat){if(!BAG[cat]||!BAG[cat].length)BAG[cat]=shuf(ITEMS.filter(x=>x[2]===cat));return BAG[cat].pop()}
function newBay(i,cat,initial){const lv=G.lv;return {i,uid:++uid,cat,n:0,res:0,cap:lv.cap||CFG.cap,state:initial?'board':'arrive',st:initial?0:2.8,dest:CFG.dest?rnd(CFG.dest):null,no:(CFG.noPre||'')+(10+Math.floor(Math.random()*89)),seats:[],called:false}}
function nextCat(){const lv=G.lv,on=new Set(G.bays.map(b=>b&&b.cat));const free=lv.cats.filter(c=>!on.has(c));return free.length?rnd(free):rnd(lv.cats)}
function newGame(){const lv=LV[L];const nb=lv.bays||Math.min(lv.cats.length,5);
 G={lv,nb,score:0,time:lv.untimed?Infinity:GAME,done:0,full:0,wrong:0,lost:0,streak:0,best:0,okc:0,mistakes:[],queue:[],desk:null,bays:[],walkers:[],chkBusy:0,running:false,over:false,started:false,rank0:sv.total||0};
 const order=shuf(lv.cats);for(let i=0;i<nb;i++)G.bays.push(null);for(let i=0;i<nb;i++)G.bays[i]=newBay(i,order[i%order.length],true);
 fillQueue();buildScene();render();renderKeys()}
function open(b){return b&&b.state!=='go'&&b.n+b.res<b.cap}
function targets(cat){return G.bays.filter(b=>open(b)&&b.cat===cat)}
function makeItem(){const lv=G.lv;
 if(lv.nf&&Math.random()<lv.nf){const on=new Set(G.bays.map(b=>b.cat));const pool=(lv.nfc||ALLC).filter(c=>!on.has(c)&&ITEMS.some(x=>x[2]===c));
  if(pool.length){const c=rnd(pool);return mk(itemOf(c))}}
 const opts=G.bays.filter(open);if(!opts.length)return null;
 let tw=0;const w=opts.map(b=>{const x=weakW(b.cat)*(1+b.n/b.cap);tw+=x;return x});let r=Math.random()*tw,k=0;while(k<w.length-1&&r>w[k]){r-=w[k];k++}
 return mk(itemOf(opts[k].cat))}
function mk(it){const lv=G.lv;const split=lv.mode==='split'||(lv.mode==='mix'&&Math.random()<.5);return {id:++uid,it,split,red:0,vip:lv.vip&&Math.random()<lv.vip?1:0,vt:VIPT,c:rnd(BODY),tno:Math.floor(1000+Math.random()*8999)}}
function fillQueue(){let n=0;while(G.queue.length<6&&n++<10){const q=makeItem();if(!q)break;G.queue.push(q)}}
const shown=q=>q.split?q.it[1]:q.it[0];
const other=q=>q.split?q.it[0]:q.it[1];
function deskValid(q){return targets(q.it[2]).length||G.lv.nf}
function nextDesk(){if(G.desk)return;while(G.queue.length){const q=G.queue.shift();if(deskValid(q)||q.red){G.desk=q;break}}fillQueue();if(G.desk)G.desk.hint=0}

// ---------- decisions ----------
function issue(k){if(!G||!G.running)return;const q=G.desk;if(!q)return;const b=G.bays[k];if(!b)return;S.key();
 if(b.state==='go'){toast(CFG.words.gone,'bad');return}
 if(b.n+b.res>=b.cap){toast(CFG.words.full,'bad');return}
 const ok=b.cat===q.it[2];
 if(!G.lv.walk){if(ok){goodPass(q,b);sendTo(q,b,false)}else{badPass(q,b.cat);shakeVeh(b)}return}
 // walk levels: the pass is printed at once; the checker judges it on the way
 G.desk=null;if(ok)b.res++;sendTo(q,b,true,ok);nextDesk();render()}
function noVeh(){if(!G||!G.running||!G.lv.nf)return;const q=G.desk;if(!q)return;
 if(!targets(q.it[2]).length){G.desk=null;G.score+=1;G.done++;G.okc++;G.streak++;if(G.streak>G.best)G.best=G.streak;S.ok();pts($('tk'),'+1','g');toast('✓ '+CFG.words.nfok,'good');weakNote(q.it[2],false);sv.total=(sv.total||0)+1;nextDesk();render()}
 else badPass(q,'none')}
function goodPass(q,b){const v=q.hint?0:1+(q.vip&&q.vt>0?2:0);G.score+=v;G.done++;G.okc++;G.streak++;if(G.streak>G.best)G.best=G.streak;
 if(G.streak%5===0){G.score+=2;pts($('sc'),'🔥 +2','g')}sv.total=(sv.total||0)+1;weakNote(q.it[2],false);S.ok();pts($('tk'),v?'+'+v:'✓','g');
 pa(`✓ ${shown(q)} ${q.split?'→':'='} ${other(q)} · ${CAT[q.it[2]][0]}`)}
function badPass(q,gave){G.wrong++;G.streak=0;S.no();weakNote(q.it[2],true);G.mistakes.push({it:q.it,split:q.split,gave});
 const tk=$('tk');tk.classList.remove('shake');void tk.offsetWidth;tk.classList.add('shake');
 if(q.red){G.score-=3;G.lost++;pts(tk,'−3','r');toast('✗ '+shown(q)+' · −3 · '+CFG.words.lost,'bad');if(G.desk===q)G.desk=null;nextDesk()}
 else{G.score-=2;q.red=1;pts(tk,'−2','r');toast('✗ '+shown(q)+' · −2','bad')}
 render()}
function shakeVeh(b){const e=document.querySelector('.veh[data-i="'+b.i+'"]');if(e){e.classList.remove('shake');void e.offsetWidth;e.classList.add('shake')}}
function hint(){if(!G||!G.running||!G.desk)return;const q=G.desk;q.hint=1;const t=targets(q.it[2]);clearHints();
 if(!t.length){const n=$('nf');if(n)n.classList.add('hint');toast('💡 '+CFG.words.nfhint,'');return}
 const b=t[0];document.querySelectorAll('.brow[data-i="'+b.i+'"],.veh[data-i="'+b.i+'"],.keys button[data-k="'+b.i+'"]').forEach(e=>e.classList.add('hint'));
 toast('💡 '+CAT[b.cat][0]+' — '+CAT[b.cat][2],'')}
function clearHints(){document.querySelectorAll('.hint').forEach(e=>e.classList.remove('hint'))}

// ---------- the scene ----------
const W=()=>$('scene').clientWidth||360;
const bayX=i=>HALL+((i+.5)/G.nb)*(100-HALL);
const DESK=()=>[HALL*.42,KIND==='car'?112:62];
const CHK=()=>[HALL-5,KIND==='car'?112:60];
function qpos(i){if(KIND==='car'){const a=[[HALL*.42-7,112],[HALL*.42-14,112]];const b=[[4,132],[11,132],[18,132],[25,132]];const all=a.filter(p=>p[0]>2).concat(b);return all[i]}
 const r1=[],r2=[];for(let x=HALL*.42;x>3;x-=4.2)r1.push([x,84]);for(let x=4;x<HALL-4;x+=4.2)r2.push([x,108]);const all=r1.slice(1).concat(r2);return all[i]}
function buildScene(){const sc=$('scene');sc.className='scene '+KIND;sc.style.setProperty('--hall',HALL+'%');
 let h=`<div class="sl"><span class="hall">${CFG.words.hall}</span>${G.bays.map((b,i)=>`<span>${CFG.words.bay} ${i+1}</span>`).join('')}</div><div class="floor"></div><div class="yard"></div><div class="lane"></div>`;
 if(KIND==='bus'){h+=`<div class="rope" style="left:3%;width:${HALL-7}%;top:105px"></div><div class="rope" style="left:3%;width:${HALL-7}%;top:129px"></div>`}
 const [dx,dy]=DESK(),[cx,cy]=CHK();
 h+=`<div class="clerk" style="left:${dx}%;top:${KIND==='car'?80:30}px">${CLERK}</div><div class="desk" style="left:${dx}%;top:${KIND==='car'?98:50}px">${CFG.words.desk}</div>`;
 h+=`<div class="chk" id="chk" style="left:${cx}%;top:${KIND==='car'?cy-44:cy-26}px"><i>${KIND==='car'?'📷':'🎫'}</i>${CFG.words.chk}</div>`;
 G.bays.forEach((b,i)=>{h+=`<div class="bsign" style="left:${bayX(i)}%">${i+1}</div>`});
 sc.innerHTML=h;G.bays.forEach(b=>placeVeh(b,true))}
function vehHTML(b){if(KIND==='car'){let s='';for(let k=0;k<b.cap;k++)s+=`<i></i>`;return `<div class="zs"><b>${b.i+1}</b>${CAT[b.cat][0]}</div><div class="bays" style="--c:${Math.ceil(b.cap/2)}">${s}</div>`}
 const rows=Math.ceil(b.cap/2);let seats='';for(let k=0;k<b.cap;k++)seats+=`<circle cx="${k%2?20:10}" cy="${17+Math.floor(k/2)*(36/rows)}" r="3.6" fill="${b.seats[k]||'#ffffff22'}" stroke="#0004" stroke-width=".5" data-s="${k}"/>`;
 if(ART&&ART.bus){let sa='';for(let k=0;k<b.cap;k++)sa+=`<circle cx="${k%2?17.6:12.4}" cy="${18+Math.floor(k/2)*(32/rows)}" r="2.3" fill="${b.seats[k]||'#ffffff55'}" data-s="${k}"/>`;return `<img class="vimg" src="${b.cap>6&&ART.busL?ART.busL:ART.bus}" alt="" draggable="false"><svg class="seatov" viewBox="0 0 30 60">${sa}</svg><span class="lab">${CAT[b.cat][0]}</span>`}
 return `<svg viewBox="0 0 30 60"><rect x="1" y="1" width="28" height="58" rx="6" fill="${CFG.busColor||'#e0473a'}" stroke="#6a1a14" stroke-width="1.2"/><rect x="4" y="3" width="22" height="7" rx="2" fill="#9fd6ff"/><rect x="3" y="12" width="24" height="44" rx="3" fill="#00000030"/>${seats}<rect x="5" y="55" width="20" height="3" rx="1" fill="#ffb000"/></svg><span class="lab">${CAT[b.cat][0]}</span>`}
function placeVeh(b,initial){const sc=$('scene');let e=sc.querySelector('.veh[data-u="'+b.uid+'"]');
 if(!e){e=document.createElement('div');e.className='veh '+KIND;e.dataset.u=b.uid;e.dataset.i=b.i;e.style.left=bayX(b.i)+'%';e.innerHTML=vehHTML(b);e.onclick=()=>issue(b.i);
  if(KIND==='car'){e.style.width=`calc(${(100-HALL)/G.nb}% - 6px)`}sc.appendChild(e);
  if(!initial){if(KIND==='bus')arriveBus(e);else{e.animate([{opacity:0,transform:'translateX(-50%) scale(.9)'},{opacity:1,transform:'translateX(-50%)'}],{duration:600})}}}
 return e}
const ROAD=127,BUST=40;
function arriveBus(e){const dx=-(W()*bayX(+e.dataset.i)/100)-40,dy=ROAD-BUST-30;
 e.animate([{transform:`translate(-50%,0) translate(${dx}px,${dy}px) rotate(90deg)`,opacity:.3},{transform:`translate(-50%,0) translate(${dx+30}px,${dy}px) rotate(90deg)`,opacity:1,offset:.1},{transform:`translate(-50%,0) translate(0px,${dy}px) rotate(90deg)`,offset:.7},{transform:`translate(-50%,0) translate(0px,${dy}px) rotate(0deg)`,offset:.85},{transform:'translate(-50%,0)'}],{duration:2700,easing:'ease-out',fill:'both'})}
function departBus(e){const end=W()*(100-bayX(+e.dataset.i))/100+60,dy=ROAD-BUST-30;e.classList.add('gone');
 e.animate([{transform:'translate(-50%,0)'},{transform:`translate(-50%,0) translate(0px,${dy}px)`,offset:.25},{transform:`translate(-50%,0) translate(0px,${dy}px) rotate(90deg)`,offset:.4},{transform:`translate(-50%,0) translate(${end}px,${dy}px) rotate(90deg)`}],{duration:3000,easing:'ease-in',fill:'forwards'});setTimeout(()=>e.remove(),3000)}
function departCars(b,e){const cars=(b.cars||[]);cars.forEach((c,k)=>{setTimeout(()=>{c.classList.add('h');c.style.transition='top .5s linear,left 1.4s linear';c.style.top=ROAD-10+'px';setTimeout(()=>{c.style.left='106%'},500);setTimeout(()=>c.remove(),2000)},k*120)});b.cars=[];
 setTimeout(()=>{e.classList.add('gone');e.animate([{opacity:1},{opacity:0}],{duration:400,fill:'forwards'});setTimeout(()=>e.remove(),420)},Math.max(800,cars.length*120+900))}
function seatXY(b,k){const x=bayX(b.i);if(KIND==='car'){const cols=Math.ceil(b.cap/2),ww=W()*(100-HALL)/100/G.nb-6;const cw=ww/cols;return [x+(((k%cols)+.5)*cw-ww/2)/W()*100,k<cols?44:72]}return [x,70]}
// figures: the walker moves leg by leg with CSS transitions
function fig(q,x,y){const d=document.createElement('div');d.className='fig'+(q.red?' red':'')+(q.vip?' vip':'')+(KIND==='car'?' car':'');d.innerHTML=figSVG(q.c);d.style.left=x+'%';d.style.top=y+'px';$('scene').appendChild(d);return d}
function go(el,x,y,t){el.style.transition=`left ${t}s linear,top ${t}s linear`;el.style.left=x+'%';el.style.top=y+'px'}
function sendTo(q,b,walk,ok){const [dx,dy]=DESK(),[cx,cy]=CHK();const el=fig(q,dx,dy);if(KIND==='car')el.classList.add('h');
 if(!walk)b.res++;const w={q,b,ok:walk?ok:true,walk,el,t:0,ph:walk?'toC':'toB',slot:(!walk||ok)?b.n+b.res-1:-1};
 if(!walk){G.desk=null;nextDesk();render()}
 requestAnimationFrame(()=>requestAnimationFrame(()=>{if(w.ph==='toC')go(el,cx-3,cy,1);else legB(w,true)}));G.walkers.push(w)}
function legB(w,fromDesk){const b=w.b;const [cx,cy]=CHK();const el=w.el;const tx=bayX(b.i);
 if(KIND==='car'){go(el,tx,ROAD-12,1.1);setTimeout(()=>{const s=seatXY(b,Math.max(0,Math.min(b.cap-1,w.slot)));el.classList.remove('h');go(el,s[0],s[1],.45)},1100)}
 else{go(el,cx+2,30,.35);setTimeout(()=>go(el,tx,30,.9),350);setTimeout(()=>go(el,tx,52,.3),1250)}}
const T_C=1,T_S=.7,T_B=1.6,T_BK=1;
function tickWalkers(dt){G.walkers.forEach(w=>{w.t+=dt;
 if(w.ph==='toC'&&w.t>=T_C){if(G.chkBusy>0)return;w.ph='scan';w.t=0;G.chkBusy=T_S;chk('scan');S.scan()}
 else if(w.ph==='scan'&&w.t>=T_S){w.t=0;
  if(w.ok){w.ph='toB';chk('ok');goodPass(w.q,w.b);w.el.classList.add('ok');bubble(CHK()[0],'✓ '+shown(w.q),'ok');legB(w)}
  else{w.ph='back';chk('no');w.el.classList.add('no','red');bubble(CHK()[0],'✗ '+shown(w.q),'no');const [dx,dy]=DESK();go(w.el,dx,dy,T_BK);judgeBack(w)}}
 else if(w.ph==='toB'&&w.t>=T_B){w.ph='done';const b=w.b;b.res--;b.n++;
  if(KIND==='car'){w.el.classList.remove('ok');w.keep=1;(b.cars=b.cars||[]).push(w.el);const z=document.querySelector('.veh[data-u="'+b.uid+'"] .bays i:nth-child('+(w.slot+1)+')');if(z)z.classList.add('f')}
  else{b.seats[w.slot]=w.q.c;const s=document.querySelector('.veh[data-u="'+b.uid+'"] circle[data-s="'+w.slot+'"]');if(s){s.setAttribute('fill',w.q.c)}}
  if(b.n>=b.cap)depart(b);else if(b.cap-b.n===1&&!b.called){b.called=true;pa(`${CFG.words.last} · ${CAT[b.cat][0]} · ${CFG.words.bay} ${b.i+1}`,CFG.words.lastSay)}
  render()}
 else if(w.ph==='back'&&w.t>=T_BK){w.ph='done';G.queue.unshift(w.q);if(!G.desk)nextDesk();render()}});
 G.walkers.filter(w=>w.ph==='done'&&!w.keep).forEach(w=>w.el.remove());G.walkers=G.walkers.filter(w=>w.ph!=='done');if(G.chkBusy>0)G.chkBusy-=dt}
function judgeBack(w){const q=w.q;G.wrong++;G.streak=0;S.no();weakNote(q.it[2],true);G.mistakes.push({it:q.it,split:q.split,gave:w.b.cat});
 if(q.red){G.score-=3;G.lost++;pts($('chk'),'−3','r');w.ph='lostgo';toast('✗ '+shown(q)+' · −3 · '+CFG.words.lost,'bad');setTimeout(()=>w.el.remove(),900);w.ph='done';w.keep=1}
 else{G.score-=2;q.red=1;pts($('chk'),'−2','r')}}
let chkT;function chk(st){const e=$('chk');if(!e)return;e.className='chk '+st;clearTimeout(chkT);if(st!=='scan')chkT=setTimeout(()=>e.className='chk',st==='no'?1300:600)}
function bubble(x,t,cls){const d=document.createElement('div');d.className='bub '+cls;d.textContent=t;d.style.left=x+'%';d.style.top='22px';$('scene').appendChild(d);setTimeout(()=>d.remove(),1600)}
function depart(b){b.state='go';const bon=CFG.bonus;G.score+=bon;G.full++;S.go();const e=document.querySelector('.veh[data-u="'+b.uid+'"]');pts(e,'+'+bon,'g');
 if(KIND==='bus'){pa(`${b.dest?b.dest[1]+' प्रति ':''}${CFG.words.vehSa} ${b.no} ${CFG.words.goneSa} · ${CFG.words.goneEn}${b.dest?' '+b.dest[0]:''} · +${bon}`,`${b.dest?b.dest[1]+' प्रति ':''}${CFG.words.vehSa} ${CFG.words.goneSa}`);if(e)departBus(e)}
 else{pa(`${CFG.words.bay} ${b.i+1} — ${CFG.words.goneSa} · ${CFG.words.goneEn} · +${bon}`,`${CFG.words.bay} ${b.i+1}, ${CFG.words.goneSa}`);if(e)departCars(b,e)}
 setTimeout(()=>{if(!G||G.bays[b.i]!==b)return;const nb=newBay(b.i,nextCat(),false);G.bays[b.i]=nb;placeVeh(nb,false);
  pa(`${nb.dest?nb.dest[1]+' प्रति ':''}${CFG.words.vehSa} — ${CFG.words.bay} ${b.i+1} · ${CAT[nb.cat][0]} · ${CFG.words.arrEn} ${b.i+1}`);render();renderKeys()},KIND==='bus'?2400:1800)}

// ---------- loop ----------
function tick(ts){if(!G||!G.running){raf=0;return}const dt=Math.min(.1,(ts-last)/1000||0);last=ts;
 G.time-=dt;G.bays.forEach(b=>{if(b.state==='arrive'){b.st-=dt;if(b.st<=0)b.state='board'}});
 if(G.desk&&G.desk.vip&&G.desk.vt>0)G.desk.vt-=dt;
 if(G.desk&&!G.desk.red&&!deskValid(G.desk)){G.desk=null}
 tickWalkers(dt);fillQueue();nextDesk();
 if(G.time<=0){G.time=0;end();return}
 if(!tick.n||ts-tick.n>200){tick.n=ts;render()}
 raf=requestAnimationFrame(tick)}
function start(){if(G.over)newGame();G.running=true;G.started=true;document.body.classList.add('playing');last=performance.now();nextDesk();if(!raf)raf=requestAnimationFrame(tick);render();renderKeys()}
{const _st=start;start=function(){_st.apply(this,arguments);if(L===0&&true&&window.Coach)setTimeout(()=>{if(G&&G.running)Coach.once((CFG.kind==='bus'?'bus-stand':'car-park'),()=>(CFG.kind==='bus'?[
 {el:'#tk',text:'A passenger shows a <b>ticket</b>: a word joined by <b>sandhi</b> (later, its two parts).'},
 {el:'#brows',text:'The board: each bay\'s bus runs on <b>one sandhi rule</b>. Work out which rule made this word.'},
 {el:'#keys',text:'<b>Press that bay\'s number</b> (or tap the board row or the bus). The passenger walks to the bus.'},
 {el:'#keys',noHand:1,text:'Score <b>'+LV[L].tg[0]+'</b> before time runs out to earn your first star and open the next level.'}]:[
 {el:'#tk',text:'A car arrives. <b>Read its number plate</b>: a <b>compound word (samāsa)</b>.'},
 {el:'#brows',text:'Each parking zone takes <b>one type of samāsa</b>. Work out which type this compound is.'},
 {el:'#keys',text:'<b>Press that zone\'s number</b> (or tap the board row or the zone) to park the car.'},
 {el:'#keys',noHand:1,text:'Score <b>'+LV[L].tg[0]+'</b> before time runs out to earn your first star and open the next level.'}]),{pause,resume:()=>{if(!G||G.over)return;G.running=true;document.body.classList.add('playing');last=performance.now();if(!raf)raf=requestAnimationFrame(tick)}})},900)};window.__coachTr=()=>Coach.run((CFG.kind==='bus'?[
 {el:'#tk',text:'A passenger shows a <b>ticket</b>: a word joined by <b>sandhi</b> (later, its two parts).'},
 {el:'#brows',text:'The board: each bay\'s bus runs on <b>one sandhi rule</b>. Work out which rule made this word.'},
 {el:'#keys',text:'<b>Press that bay\'s number</b> (or tap the board row or the bus). The passenger walks to the bus.'},
 {el:'#keys',noHand:1,text:'Score <b>'+LV[L].tg[0]+'</b> before time runs out to earn your first star and open the next level.'}]:[
 {el:'#tk',text:'A car arrives. <b>Read its number plate</b>: a <b>compound word (samāsa)</b>.'},
 {el:'#brows',text:'Each parking zone takes <b>one type of samāsa</b>. Work out which type this compound is.'},
 {el:'#keys',text:'<b>Press that zone\'s number</b> (or tap the board row or the zone) to park the car.'},
 {el:'#keys',noHand:1,text:'Score <b>'+LV[L].tg[0]+'</b> before time runs out to earn your first star and open the next level.'}]),{pause,resume:()=>{if(!G||G.over)return;G.running=true;document.body.classList.add('playing');last=performance.now();if(!raf)raf=requestAnimationFrame(tick)}});}

function pause(){if(G)G.running=false;document.body.classList.remove('playing')}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&G&&G.running){pause();modal(`<h2>विरामः · Paused</h2><div class="btns"><button class="btn pri" data-x="start">▶ Resume</button></div>`)}});

// ---------- rendering ----------
function render(){if(!G)return;
 $('sc').textContent=G.score;$('tm').textContent=fmt(G.time);$('tmb').classList.toggle('low',G.time<=30);$('dn').textContent=G.done;$('fl').textContent=G.full;$('stk').textContent=G.streak>=2?'🔥'+G.streak:'';
 let h='';G.bays.forEach((b,i)=>{const c=CAT[b.cat];let st,cls;
  if(b.state==='arrive'){st=CFG.words.stArr;cls='a'}else if(b.state==='go'){st=CFG.words.stGo;cls='d'}else if(b.cap-b.n<=1){st=CFG.words.last;cls='f'}else{st=CFG.words.stOn;cls='b'}
  h+=`<div class="brow" data-i="${i}"><div class="gt">${i+1}</div><div class="fl"><b>${c[0]}</b><small>${KIND==='bus'&&b.dest?b.no+' → '+b.dest[0]+' · ':''}${c[1]}</small></div><div><div class="cap"><i style="width:${100*b.n/b.cap}%"></i></div><div class="capn">${b.n}/${b.cap}</div></div><div class="ss ${cls}">${st}</div></div>`});
 $('brows').innerHTML=h;document.querySelectorAll('.brow').forEach(r=>r.onclick=()=>issue(+r.dataset.i));
 const q=G.desk,tk=$('tk');const sig=q?q.id+':'+q.red+':'+G.queue.length:'-';
 if(tk.dataset.sig!==sig){tk.dataset.sig=sig;clearHints();
  tk.className='ticket'+(q&&q.vip?' vip':'');
  tk.innerHTML=q?`${q.vip?'<div class="vbar" id="vbar"></div>':''}<div class="tl"><span><i class="face">${face(q.red)}</i>${q.vip?'👑 ':''}${CFG.words.ticket}</span><span>${CFG.words.tno} ${q.tno}</span></div><div class="fm">${shown(q)}</div><div class="sub">${q.split?CFG.words.splitAsk:CFG.words.joinAsk}</div>${q.red?'<div class="rm">2nd TRY</div>':''}`
   :`<div class="tl"><span>${CFG.words.ticket}</span></div><div class="fm" style="opacity:.4">…</div>`}
 if(q&&q.vip){const v=$('vbar');if(v)v.style.width=Math.max(0,100*q.vt/VIPT)+'%'}
 $('qn').textContent=G.queue.length+(G.desk?1:0);
 // queue figures
 const sc=$('scene');const want=new Map();if(q)want.set(q.id,{q,p:DESK()});G.queue.slice(0,12).forEach((x,i)=>{const p=qpos(i);if(p)want.set(x.id,{q:x,p})});
 sc.querySelectorAll('.qf').forEach(e=>{if(!want.has(+e.dataset.id))e.remove()});
 want.forEach((v,id)=>{let e=sc.querySelector('.qf[data-id="'+id+'"]');if(!e){e=document.createElement('div');e.className='fig qf'+(KIND==='car'?' car h':'');e.dataset.id=id;e.innerHTML=figSVG(v.q.c);e.style.left='-3%';e.style.top=(KIND==='car'?132:108)+'px';sc.appendChild(e);void e.offsetWidth}
  e.style.left=v.p[0]+'%';e.style.top=v.p[1]+'px';e.classList.toggle('red',!!v.q.red);e.classList.toggle('vip',!!v.q.vip)});
 renderKeys(true)}
function renderKeys(light){const box=$('keys');const n=G.nb;box.style.setProperty('--kn',Math.min(n,5));
 const sig=G.bays.map(b=>b.uid+b.state+(open(b)?1:0)).join(',');if(light&&box.dataset.sig===sig)return;box.dataset.sig=sig;
 box.innerHTML=G.bays.map((b,i)=>`<button data-k="${i}" ${b.state==='go'?'disabled':''}>${i+1}<small>${CAT[b.cat][0]}</small></button>`).join('');
 box.querySelectorAll('button').forEach(e=>e.onclick=()=>issue(+e.dataset.k));
 $('nf').style.display=G.lv.nf?'':'none'}
function toast(m,c){const t=$('toast');t.textContent=m;t.className='toast show '+(c||'');clearTimeout(toast.t);toast.t=setTimeout(()=>t.className='toast',1800)}
function pts(el,txt,c){if(!el)return;const r=el.getBoundingClientRect();const d=document.createElement('div');d.className='pts '+c;d.textContent=txt;d.style.left=(r.left+r.width/2)+'px';d.style.top=(r.top+r.height/2)+'px';document.body.appendChild(d);setTimeout(()=>d.remove(),1200)}
function modal(h){const m=$('modal');m.querySelector('.card').innerHTML=h;m.classList.add('show');
 m.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{const x=b.dataset.x;m.classList.remove('show');
  if(x==='start'){if(!G||G.over)newGame();start()}else if(x==='again'){newGame();start()}else if(x==='next'){L=Math.min(L+1,LV.length-1);sv.cur=L;save();levels();newGame();intro()}else if(x==='intro')intro()})}
function catList(cats){return cats.map(c=>`<li><span class="sk">${CAT[c][0]}</span> — <small>${CAT[c][1]}</small><br>${CAT[c][2]}</li>`).join('')}
function intro(){const lv=LV[L];modal(`${ART&&ART.hero?'<div class="hero"></div>':''}<h2>${CFG.words.level} ${L+1} · ${lv.t}</h2><div>${lv.e}</div><ul>${catList(lv.cats)}</ul>${lv.walk?`<div>🚶 ${CFG.words.walkNote}</div>`:''}${lv.nf?`<div>✕ ${CFG.words.nfNote}</div>`:''}<div class="btns"><button class="btn" id="hx">?</button><button class="btn pri" data-x="start">${CFG.words.start}</button></div>`);const hx=$('hx');if(hx)hx.onclick=help}
function help(){pause();modal(CFG.help+`<h3>अङ्काः · Points</h3><ul><li>Correct +1 · wrong −2 and a red face (2nd try) · wrong again −3 and ${CFG.words.lost}.</li><li>A full ${CFG.words.vehEn} ${CFG.words.goneEn}: +${CFG.bonus}.</li><li>🔥 5 in a row +2 · 👑 VIP: +2 more if served within 20 s · 💡 hint shows the answer but earns no point.</li><li>From the level marked 🚶 every ${CFG.words.figEn} passes the ${CFG.words.chkEn}: a wrong pass is stopped there and comes back red to the counter.</li><li>★ score targets; ★★ also needs 75% accuracy, ★★★ 90%. A shift with no mistake (10+ correct) earns the gold निर्दोष-पाली stamp.</li><li>🎯 Smart queue: the rules you get wrong come back more often until you master them.</li><li>🎖 Career: ${RANKS.map(r=>r[1]).join(' → ')}.</li><li>Keys: 1–9 choose, N = ${CFG.words.nfShort}, H = hint.</li></ul><div class="btns"><button class="btn pri" data-x="${G&&G.started&&!G.over?'start':'intro'}">ठीकम् · OK</button></div>`)}
function end(){window.__smWin&&__smWin();G.running=false;G.over=true;document.body.classList.remove('playing');cancelAnimationFrame(raf);raf=0;const lv=G.lv;
 const ok=G.okc,acc=ok+G.wrong?ok/(ok+G.wrong):0;let n=G.score>=lv.tg[2]?3:G.score>=lv.tg[1]?2:G.score>=lv.tg[0]?1:0;if(n===3&&acc<.9)n=2;if(n>=2&&acc<.75)n=1;
 const flaw=G.wrong===0&&ok>=10,r0=rankOf(G.rank0),r1=rankOf(sv.total);
 if(n>(sv.stars[L]||0))sv.stars[L]=n;if(sv.best[L]==null||G.score>sv.best[L])sv.best[L]=G.score;save();levels();
 const seen=new Set();const mk=G.mistakes.filter(m=>{const k=m.it[0];if(seen.has(k))return false;seen.add(k);return true}).slice(0,8).map(m=>`<div class="mk"><span class="sk">${m.split?m.it[1]:m.it[0]}</span> ${m.split?'→ '+m.it[0]:'= '+m.it[1]}<br><span class="w">✗ ${m.gave==='none'?CFG.words.nfShort:CAT[m.gave][0]}</span> · <span class="c">✓ ${CAT[m.it[2]][0]}</span> <small>${CAT[m.it[2]][1]}</small></div>`).join('');
 const W2=sv.weak||{};const top=Object.entries(W2).filter(([k,v])=>v>=1.5&&CAT[k]).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([k])=>CAT[k][0]);
 modal(`<h2>${n?'शोभनम्!':'पुनः प्रयतस्व'} · Time up</h2><div class="stars">${'★'.repeat(n)}<span class="o">${'★'.repeat(3-n)}</span></div>${n===0?`<p style="text-align:center;margin:6px 0">Score <b>${lv.tg[0]}</b> to earn your first star and open the next level. Right answers raise the score; mistakes and lost passengers cost points.</p>`:''}
 <div class="res"><div>अङ्काः<b>${G.score}</b></div><div>${CFG.words.doneSa}<b>${G.done}</b></div><div>त्रुटयः<b>${G.wrong}</b></div><div>${CFG.words.fullSa}<b>${G.full}</b></div></div>
 ${flaw?'<div class="stamp">✦ निर्दोष-पाली ✦<small>Flawless shift</small></div>':''}${r1>r0?`<div class="promo">🎖 पदोन्नतिः! <b>${RANKS[r1][1]}</b><small>Promoted to ${RANKS[r1][2]}</small></div>`:''}
 <div style="text-align:center;font-size:12px;color:var(--mut)">Accuracy <b style="color:#fff">${Math.round(acc*100)}%</b> (★★ 75%, ★★★ 90%) · best streak ${G.best} · ★ ${lv.tg.join(' / ')}</div>
 <h3>त्रुटयः · Learn from your mistakes</h3>${mk||'<div style="color:#7be08f">No mistakes — perfect shift ✓</div>'}
 ${top.length?`<div class="weak">🎯 <b>Smart queue</b> — more ${CFG.words.figEn}s will come for <span class="sk">${top.join(', ')}</span> until you master them.</div>`:''}
 <div class="btns"><button class="btn" data-x="again">↻ पुनः · Again</button>${L<LV.length-1&&unlocked(L+1)?'<button class="btn pri" data-x="next">Next ›</button>':''}</div>`)}
function levels(){renderRank();$('lvls').innerHTML=LV.map((lv,i)=>`<button class="${i===L?'on':''} ${unlocked(i)?'':'lk'}" data-i="${i}"><b>${i+1}</b>${lv.t}${sv.stars[i]?`<span class="st">${'★'.repeat(sv.stars[i])}</span>`:''}${unlocked(i)?'':' 🔒'}</button>`).join('');
 $('lvls').querySelectorAll('button').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;if(!unlocked(i)){toast('🔒 Earn ★ on level '+i+' first','bad');return}L=i;sv.cur=i;save();levels();pause();newGame();intro()})}

// ---------- controls ----------
$('help').onclick=help;$('hint').onclick=hint;$('nf').onclick=noVeh;
$('snd').onclick=()=>{sv.snd=sv.snd?0:1;save();$('snd').textContent=sv.snd?'🔊':'🔇'};$('snd').textContent=sv.snd?'🔊':'🔇';
$('vc').onclick=()=>{sv.voice=sv.voice===0?1:0;save();$('vc').style.opacity=sv.voice===0?.35:1;toast(sv.voice===0?'🗣 Voice off':'🗣 Voice on');if(sv.voice!==0)speak('स्वागतम्')};$('vc').style.opacity=sv.voice===0?.35:1;
document.addEventListener('keydown',e=>{if(!G||!G.running)return;const k=e.key.toUpperCase();if(/^[1-9]$/.test(k)){const i=+k-1;if(i<G.nb)issue(i)}else if(k==='N'||k==='0')noVeh();else if(k==='H')hint();else if(k==='ESCAPE'){pause();modal(`<h2>विरामः · Paused</h2><div class="btns"><button class="btn pri" data-x="start">▶ Resume</button></div>`)}});
window.addEventListener('resize',()=>{if(G&&!G.running)buildScene()});
if(L>0&&!unlocked(L))L=0;
levels();newGame();sv.seen=1;save();intro()
if(/[?&]debug/.test(location.search))window.__Y2={get G(){return G},get sv(){return sv},LV,issue,noVeh,targets,newGame,start,setL(i){L=i;newGame()}};
})();
