"use strict";
// Sandhi Run engine. The current world's levels drive the course, drawing and collisions.
let worldIndex=0,levels,seals,total,stretches,obstacles;
const patterns = [
  [[16,"crack"],[56,"rubble"]], [[18,"rubble"],[53,"crack"]],
  [[14,"crack"],[50,"rubble"]], [[14,"rubble"],[48,"crack"],[69,"rubble"]]
];
function setWorld(i){
  worldIndex=i;levels=seals=worlds[i].levels;total=levels.length;
  for(const L of levels)if(L.choices)L.lane=L.choices.findIndex(([b])=>b===L.b)-1;
  stretches=levels.map(L=>[L.pick,L.lane]);
  obstacles=levels.map((L,n)=>i===0&&n===0?[[18,"rubble"]]:n<3&&i===0?[[18,n===2?"crack":"rubble"]]:patterns[(n+i)%4]);
}
setWorld(0);
const guided=g=>worldIndex===0&&g.stage===0;

function inscriptions(stage){
  const L=levels[stage];
  if(!L.choices)return [{lane:L.lane,glyph:L.b,result:L.out}];
  return L.choices.map(([glyph,result],i)=>({lane:i-1,glyph,result}));
}
const tileLength = 100;
const pickupAt = 36, sealAt = 78, riftAt = 85;
const laneName = lane => ["left","centre","right"][lane+1];
function newRun(stage=0){
  return {stage,d:0,lane:0,x:0,jump:0,air:0,speed:8.4+stage*.3,hearts:3,charged:false,joined:false,
    bolts:[],effects:[],clock:0,flash:0,cooldown:0,missed:false,obstacleIndex:0,crossed:false,notice:"",noticeTime:0,restored:[],state:"running"};
}
function feedback(g,text,seconds=1.1){g.notice=text;g.noticeTime=seconds}
function action(g,command){
  if(g.state!=="running")return;
  if(command==="left")g.lane=Math.max(-1,g.lane-1);
  if(command==="right")g.lane=Math.min(1,g.lane+1);
  if(command==="jump" && g.air<=0){g.air=.99;return "jump"}
  if(command==="cast"){
    if(!g.charged){if(guided(g) && !g.joined)feedback(g,"Catch the cyan अ before casting.");return}
    if(g.joined || g.cooldown>0)return;
    g.bolts.push({lane:g.lane,at:g.d+1,age:0,hit:false});g.cooldown=.37;
    return "cast";
  }
}
function checkpoint(g){
  return Object.assign(newRun(g.stage),{hearts:g.hearts,restored:g.restored.slice()});
}
function wound(g,reason){
  g.hearts--;g.flash=1;g.state=g.hearts>0?"checkpoint":"lost";g.reason=reason;
  return "hurt";
}
function tick(g,dt){
  if(g.state!=="running")return;
  const prev=g.d;g.clock+=dt;g.d+=g.speed*dt;
  g.x+=(g.lane-g.x)*(1-Math.exp(-14*dt));
  g.air=Math.max(0,g.air-dt);g.jump=g.air>0?Math.sin(Math.PI*g.air/.99):0;
  g.cooldown=Math.max(0,g.cooldown-dt);g.flash=Math.max(0,g.flash-dt*2);g.noticeTime=Math.max(0,g.noticeTime-dt);
  for(const e of g.effects)e.age+=dt;
  g.effects=g.effects.filter(e=>e.age<1.1);
  const [pick,stone]=stretches[g.stage];
  const hazard=obstacles[g.stage][g.obstacleIndex];
  if(guided(g)){
    // Hold at each practice point while input, lateral motion and shots keep updating.
    if(hazard && g.jump<.3 && g.d>=hazard[0])g.d=hazard[0]-.01;
    if(!g.charged && !g.joined)g.d=Math.min(g.d,pickupAt);
    if(g.charged && !g.joined)g.d=Math.min(g.d,sealAt-14);
    if(!g.crossed && Math.abs(g.x-stone)>.54)g.d=Math.min(g.d,riftAt-.01);
  }
  if(hazard && g.d>=hazard[0]){
    g.obstacleIndex++;
    if(g.jump<.25)return wound(g,hazard[1]==="rubble"?"You hit the fallen stones. Jump earlier.":"You fell into the crack. Jump earlier.");
  }
  let event;
  if(!g.charged && !g.joined && Math.abs(g.d-pickupAt)<2.9 && Math.abs(g.x-pick)<.52){
    g.charged=true;g.effects.push({kind:"charge",at:pickupAt,lane:pick,age:0});event="charge";
  }
  if(!g.charged && !g.joined && g.d>pickupAt+4 && !g.missed){
    g.missed=true;return wound(g,"You left the "+levels[g.stage].a+" behind. Steer into the cyan letter to collect it.");
  }
  for(const bolt of g.bolts){
    const previous=bolt.at;bolt.at+=65*dt;bolt.age+=dt;
    if(!bolt.hit && previous<=sealAt && bolt.at>=sealAt && !g.joined){
      bolt.hit=true;
      if(bolt.lane===stone){
        g.joined=true;g.charged=false;g.flash=.56;
        g.effects.push({kind:"join",at:sealAt,lane:stone,age:0});event="join";
      }else if(guided(g)){feedback(g,"Your cast missed. Aim from the right lane.")}
      else{
        const struck=inscriptions(g.stage).find(r=>r.lane===bolt.lane);
        if(struck){feedback(g,levels[g.stage].a+" + "+struck.glyph+" → "+struck.result+" · not "+levels[g.stage].out+". Try again.",1.6);event="wrong"}
        else feedback(g,"No inscription in that lane.",1.1);
      }
    }
  }
  g.bolts=g.bolts.filter(b=>b.at<g.d+125 && b.age<2.3 && !(b.hit && g.joined));
  if(!g.joined && g.d>sealAt-1)return wound(g,"The seal was still closed. Cast "+levels[g.stage].a+" from the lane of the right inscription.");
  if(prev<riftAt && g.d>=riftAt){
    if(!g.joined || Math.abs(g.x-stone)>.54)return wound(g,"You missed the restored bridge. Stay in the glowing lane.");
    g.crossed=true;g.restored.push(g.stage);event="cross";
  }
  if(g.d>=tileLength){
    if(g.stage===total-1){g.state="won";return "win"}
    const next=checkpoint(g);next.stage++;next.speed=8.4+next.stage*.3;
    next.lane=g.lane;next.x=g.x;next.clock=g.clock;Object.assign(g,next);return "stage";
  }
  return event;
}
function joinLine(L){return L.ex[0]+" + "+L.ex[1]+" → "+L.ex[2]}
function guidance(g){
  const s=levels[g.stage];
  if(!guided(g)){
    if(g.joined)return [s.a+" + "+s.b+" → "+s.out+" · "+joinLine(s),s.sutra+" "+s.sutraText+(s.note?" · "+s.note:""),""];
    if(g.noticeTime>0)return [g.notice,"",""];
    if(s.choices)return ["Seal required · "+s.out,"Carry "+s.a+" and cast it into the inscription that makes "+s.out+".",""];
    if(g.d<pickupAt+3)return ["New join · "+s.a+" + "+s.b,s.rule+" · collect the cyan "+s.a+" first.",""];
    return ["Cast "+s.a+" into "+s.b,s.rule,""];
  }
  if(g.obstacleIndex===0){
    return [g.d<10?"You run automatically. A fallen wall lies ahead.":"Jump over the fallen wall",
      "Press Space or ↑ · Swipe up or tap Jump","jump"];
  }
  if(!g.charged && !g.joined){
    if(g.lane===-1)return ["Collect the cyan अ","Stay in this lane to collect its light.",""];
    return ["Steer left to collect अ","Press ← or A · Swipe left or tap ◀","left"];
  }
  if(!g.joined){
    if(g.lane!==1)return [g.noticeTime>0?g.notice:"Aim at the gold इ in the right lane",
      "Press → or D once per lane · Swipe right or tap ▶","right"];
    return ["Cast अ into इ","Press F or Enter · Tap the track or Cast","cast"];
  }
  if(g.crossed)return ["First seal restored · "+joinLine(s),"Level 2 begins ahead. From here, read the course yourself.",""];
  if(g.lane!==1)return ["Return to the glowing bridge","Press → or D · Swipe right or tap ▶","right"];
  return ["अ + इ → ए · "+joinLine(s),"6.1.87 आद्गुणः · Stay in the glowing lane to cross the rift.",""];
}
