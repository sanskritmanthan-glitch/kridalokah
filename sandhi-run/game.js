"use strict";
(() => {
  const id=name=>document.getElementById(name);
  const canvas=id("world"),paint=createScene(canvas);
  let g=newRun(),view="intro",last=0,idle=0,gesture=null;
  // Progress per world: furthest level reached, best distance, and how many worlds are open.
  const store={get(k,d=0){try{return Number(localStorage.getItem("sandhi-run-"+k))||d}catch{return d}},set(k,v){try{localStorage.setItem("sandhi-run-"+k,String(v))}catch{}}};
  let span,best,reached,opened=store.get("opened",0);
  // On a reviewer's device (opened once with the site's staff key) every world stays open, as in the other Krīḍālokaḥ games.
  try{if(/(?:^|;\s*)smrev=1/.test(document.cookie))opened=worlds.length-1}catch{}
  function chooseWorld(i){setWorld(i);span=total*tileLength;best=Math.min(span,store.get("best-"+i));reached=Math.min(total-1,store.get("level-"+i));paint.preload&&paint.preload()}
  chooseWorld(Math.min(store.get("last",0),opened));
  // Music and sound come from the shared Krīḍālokaḥ engine (../shared/music.js).
  const PRAISE=["साधु!","उत्तमम्!","शोभनम्!","अतिसुन्दरम्!","सम्यक्!"];
  let streak=0;
  function tone(event){
    if(!event)return;
    SMAudio.sfx(event);
    if(event==="join"){streak++;const el=id("praise");el.textContent=streak>=3?"साधु साधु! ×"+streak:PRAISE[Math.floor(Math.random()*PRAISE.length)];
      el.classList.remove("pop");void el.offsetWidth;el.classList.add("pop")}
    if(event==="hurt"||event==="wrong")streak=0;
  }
  function soundLabel(){const on=SMAudio.isOn();id("sound").textContent=on?"Sound on":"Sound off";id("sound").setAttribute("aria-pressed",String(on))}
  function record(){
    if(g.stage>reached){reached=g.stage;store.set("level-"+worldIndex,reached)}
    if(g.state==="won"&&worldIndex>=opened&&worldIndex<worlds.length-1){opened=worldIndex+1;store.set("opened",opened)}
    const metres=Math.min(span,Math.floor(g.stage*tileLength+g.d));if(metres<=best)return;
    best=metres;store.set("best-"+worldIndex,best)
  }
  const buttons=[...document.querySelectorAll("[data-act]")];
  function updateHud(){
    const s=seals[g.stage];id("distance").textContent=Math.min(span,Math.floor(g.stage*tileLength+g.d))+" m";
    id("seals").textContent=g.restored.length+" / "+total;id("lives").textContent=g.hearts+" / 3";
    id("progress").style.width=Math.min(100,(g.stage+g.d/tileLength)*100/total)+"%";
    const [message,hint,control]=guidance(g);
    id("chapter").textContent=worlds[worldIndex].name.toUpperCase()+" · LEVEL "+(g.stage+1)+" / "+total+" · "+(guided(g)?"GUIDED":s.choices?"CHOOSE THE INSCRIPTION":"NEW JOIN");
    id("chapter").title=s.rule;
    id("directive").textContent=message;id("directive").hidden=!message;
    id("hint").textContent=hint;id("hint").hidden=!hint;
    for(const button of buttons)button.classList.toggle("prompted",control===button.dataset.act);
  }
  function renderWorlds(){
    const W=worlds[worldIndex],list=id("worlds");
    id("kicker-text").textContent="WORLD "+(worldIndex+1)+" · "+W.name.toUpperCase()+" · ";id("kicker-sa").textContent=W.sa;
    id("front-copy").textContent=W.blurb+(W.preview?" (Scene preview: its Sanskrit levels are being written.)":"");
    id("start").textContent=worldIndex===0?"Enter the causeway":"Enter "+W.name.replace(/^The /,"the ");
    id("best").textContent=best?"Personal best here · "+best+" m":"";
    id("resume").hidden=!reached;id("resume").textContent="Continue from level "+(reached+1);
    list.replaceChildren(...worlds.map((w,i)=>{const b=document.createElement("button"),locked=i>opened&&!w.preview;
      b.className="tile"+(i===worldIndex?" on":"");b.disabled=locked;b.style.backgroundImage="url(art/"+w.key+"/scene.webp)";
      b.setAttribute("aria-pressed",String(i===worldIndex));
      b.innerHTML="<small>"+(i+1)+"</small><b lang='sa'>"+w.sa+"</b><span>"+w.topic+(locked?" · locked":w.preview?" · preview":"")+"</span>";
      b.onclick=()=>{chooseWorld(i);store.set("last",i);renderWorlds()};return b}));
  }
  function setView(name){
    view=name;gesture=null;
    id("intro").hidden=view!=="intro";id("help").hidden=view!=="help";id("break").hidden=view!=="break";
    id("live").hidden=view!=="play";id("hud").hidden=!["play","break"].includes(view);
    id("pause").hidden=view!=="play";id("foot").hidden=!["intro"].includes(view);
    id("stage").classList.toggle("playing",view==="play"||view==="break");
    renderWorlds();
    if(view==="play"){updateHud();canvas.focus({preventScroll:true});SMAudio.start(worlds[worldIndex].raga,worlds[worldIndex].bpm)}
    else SMAudio.stop();
  }
  function start(at=0){SMAudio.unlock();streak=0;g=newRun(at);last=0;setView("play")}
  function showBreak(){
    record();updateHud();setView("break");
    let title,tag,copy,button;
    if(g.state==="paused"){tag="CAUSEWAY PAUSED";title="Take a breath.";copy="Your next seal is waiting where you left it.";button="Resume run"}
    else if(g.state==="checkpoint"){tag="CHECKPOINT · "+g.hearts+" LIGHT REMAINING";title="Find your footing.";copy=g.reason;button="Retry this seal"}
    else if(g.state==="won"){tag="THE SEVENTH SEAL";title="The causeway is whole.";const W=worlds[worldIndex];copy=W.preview?"This was a scene preview of "+W.name+". Its own Sanskrit levels ("+W.topic.toLowerCase()+") are being written.":"You crossed "+span+" metres and restored all "+total+" seals of "+W.topic.toLowerCase()+"."+(worldIndex<worlds.length-1?" "+worlds[worldIndex+1].name+" is now open.":"")+" These are the joins you made, with their sūtras.";tag=W.name.toUpperCase()+" · COMPLETE";title="The path is whole.";button="Run again"}
    else{tag="RUN ENDED";title="The light has faded.";copy=g.reason+" You restored "+g.restored.length+" of "+total+" seals. Continue from the level you reached.";button="Start a new run"}
    id("break-title").textContent=title;id("break-kicker").textContent=tag;id("break-copy").textContent=copy;id("continue").textContent=button;
    id("journal").replaceChildren();if(g.state!=="paused")for(const i of g.restored){
      const s=seals[i],line=document.createElement("span");line.textContent=joinLine(s)+" · "+s.sutra+" "+s.sutraText;line.title=s.rule;id("journal").append(line)
    }
    id("continue").focus({preventScroll:true});
  }
  function pause(){if(view==="play"){g.state="paused";showBreak()}}
  function resume(){
    if(g.state==="paused")g.state="running";else if(g.state==="checkpoint")g=checkpoint(g);else return start();
    last=0;setView("play")
  }
  function control(command){if(view!=="play")return;tone(action(g,command));updateHud()}
  id("start").onclick=()=>start(0);id("resume").onclick=()=>start(reached);id("pause").onclick=pause;id("continue").onclick=resume;
  id("instructions").onclick=()=>{setView("help");id("close-help").focus()};
  id("close-help").onclick=()=>{setView("intro");id("instructions").focus()};
  id("home").onclick=()=>{setView("intro");id("start").focus()};
  id("sound").onclick=()=>{SMAudio.unlock();SMAudio.toggle();soundLabel();if(SMAudio.isOn())SMAudio.sfx("charge");if(view==="play")canvas.focus({preventScroll:true})};
  soundLabel();
  for(const el of document.querySelectorAll("[data-act]")){
    el.addEventListener("pointerdown",e=>{e.preventDefault();control(el.dataset.act)});
    el.addEventListener("click",e=>{if(e.detail===0)control(el.dataset.act)});
  }
  const keys={ArrowLeft:"left",KeyA:"left",ArrowRight:"right",KeyD:"right",ArrowUp:"jump",KeyW:"jump",Space:"jump",KeyF:"cast",Enter:"cast"};
  document.addEventListener("keydown",e=>{
    if(e.code==="Escape"||e.code==="KeyP"){
      if(view==="play"){e.preventDefault();pause()}else if(view==="break"&&g.state==="paused"){e.preventDefault();resume()}else if(view==="help"){id("close-help").click()}return
    }
    if(view!=="play"||!keys[e.code]||e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.target.closest?.("button,a") && (e.code==="Enter"||e.code==="Space"))return;
    e.preventDefault();if(!e.repeat)control(keys[e.code])
  });
  canvas.tabIndex=-1;canvas.onpointerdown=e=>{if(view!=="play")return;canvas.setPointerCapture(e.pointerId);gesture={x:e.clientX,y:e.clientY,id:e.pointerId}};
  canvas.onpointerup=e=>{
    if(!gesture||gesture.id!==e.pointerId||view!=="play")return;
    const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;gesture=null;
    if(Math.max(Math.abs(dx),Math.abs(dy))<22)control("cast");
    else if(Math.abs(dx)>Math.abs(dy))control(dx<0?"left":"right");else if(dy<0)control("jump")
  };
  canvas.onpointercancel=()=>{gesture=null};
  window.addEventListener("blur",pause);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)pause()});
  let hudTime=0;
  function frame(now){
    const dt=last?Math.min(.065,(now-last)/1000):0;last=now;
    if(view==="play"){
      let remaining=dt;while(remaining>.0001 && g.state==="running"){
        const step=Math.min(remaining,1/60),event=tick(g,step);remaining-=step;if(event){tone(event);hudTime=0}
      }
      // Tension rises when an obstacle is close or the seal ahead is still closed; a heartbeat on the last life.
      const hz=obstacles[g.stage][g.obstacleIndex],near=hz&&hz[0]-g.d>0&&hz[0]-g.d<20,sealNear=!g.joined&&g.d>sealAt-32;
      SMAudio.setTension(near||sealNear?1:0);SMAudio.setHeart(g.hearts===1);
      if(g.state!=="running")showBreak();
      if(hudTime<=0){updateHud();hudTime=.09}hudTime-=dt;
    }
    if(view==="intro"||view==="help"){idle+=dt;paint({clock:idle},false)}else paint(g,true);
    requestAnimationFrame(frame)
  }
  setView("intro");requestAnimationFrame(frame)
})();
