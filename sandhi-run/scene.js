"use strict";
function createScene(canvas){
  const c=canvas.getContext("2d");
  function asset(path){const im=new Image();im.decoding="async";im.src="art/"+path;return im}
  // Each world's art loads only when that world is first shown.
  const cache={},title=asset("title.webp");
  function art(key){return cache[key]||(cache[key]={scene:asset(key+"/scene.webp"),runner:[asset(key+"/runner-1.webp"),asset(key+"/runner-2.webp")],rubble:asset(key+"/rubble.webp")})}
  let background,runner,rubbleArt;
  const tau=Math.PI*2;
  function polygon(points,color){c.fillStyle=color;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()}
  function ellipse(x,y,rx,ry,color){c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,tau);c.fillStyle=color;c.fill()}
  function light(x,y,size,colour){const grad=c.createRadialGradient(x,y,0,x,y,size);grad.addColorStop(0,colour);grad.addColorStop(1,"transparent");c.fillStyle=grad;c.fillRect(x-size,y-size,size*2,size*2)}
  function rune(x,y,r,text,lit,clock,seal){
    c.save();c.translate(x,y);const tone=lit?"#ffe198":"#8fffe8",edge=lit?"#cb8739":"#268d8c";
    light(0,0,r*2.1,lit?"#e5a43b68":"#32e9d566");
    c.lineWidth=Math.max(1,r*.065);c.strokeStyle=edge;c.fillStyle=seal?"#233738":"#134846";
    c.beginPath();for(let i=0;i<8;i++){const a=tau*i/8+Math.PI/8;const x=Math.cos(a)*r,y=Math.sin(a)*r;i?c.lineTo(x,y):c.moveTo(x,y)}c.closePath();c.fill();c.stroke();
    c.strokeStyle=tone;c.lineWidth=Math.max(1,r*.037);c.beginPath();c.arc(0,0,r*.8,0,tau);c.stroke();
    for(let i=0;i<8;i++){const a=tau*i/8+clock*.38;c.beginPath();c.arc(0,0,r*1.13,a,a+.23);c.stroke()}
    let fs=r*1.22;c.font="700 "+Math.round(fs)+"px Akshara, sans-serif";const tw=c.measureText(text).width;if(tw>r*1.4){fs*=r*1.4/tw;c.font="700 "+Math.round(fs)+"px Akshara, sans-serif"}c.textAlign="center";c.textBaseline="middle";c.fillStyle=tone;c.fillText(text,0,r*.12);c.restore()
  }
  function draw(g,playing){
    const W=worlds[worldIndex],A=art(W.key);background=playing?A.scene:title;runner=A.runner;rubbleArt=A.rubble;
    const w=canvas.clientWidth||900,h=canvas.clientHeight||640,dpr=Math.min(window.devicePixelRatio||1,2);
    if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}
    c.setTransform(dpr,0,0,dpr,0,0);c.fillStyle="#263d43";c.fillRect(0,0,w,h);
    const horizon=h*(w<h?.43:.49),foot=h*(w<h?.75:.83),span=Math.min(w*.262,h*.41),clock=g.clock;
    if(background.naturalWidth){const scale=Math.max(w/background.width,h/background.height),sw=background.width*scale,sh=background.height*scale;
      const vy=playing?W.vy:.6,sy=Math.max(h-sh,Math.min(0,horizon-sh*vy));
      // On the title screen keep the gopuram (about 68% across the picture) in view on narrow screens.
      const sx=playing?(w-sw)/2:Math.max(w-sw,Math.min(0,w*.62-sw*.68));c.drawImage(background,sx,sy,sw,sh)}
    if(!playing){for(let i=0;i<26;i++){const x=(w*(i*.2377)+Math.sin(clock*.5+i)*8)%w,y=h-(i*23+clock*(3+i%3))%h;ellipse(x,y,1.2,1.2,"#ffdd8990")}return}
    function pt(lane,at){const k=23/(23+Math.max(-9,at-g.d));return [w/2+span*lane*k,horizon+(foot-horizon)*k,k]}
    function strip(l,r,a,b,color){polygon([pt(l,a),pt(r,a),pt(r,b),pt(l,b)],color)}
    const end=g.d+150,start=g.d-9;
    const horizonPt=pt(0,end);const haze=c.createLinearGradient(0,horizonPt[1]-12,0,foot);
    haze.addColorStop(0,"#8a7b5230");haze.addColorStop(1,"#10252f00");
    const trackEnd=pt(1.53,start);polygon([[0,h],[w,h],[trackEnd[0],trackEnd[1]],pt(1.53,end),pt(-1.53,end),pt(-1.53,start)],"#34484b");
    const [pickup,stone]=stretches[g.stage],s=seals[g.stage];
    for(let row=Math.floor(end/4);row>=Math.floor(start/4);row--){
      const a=Math.max(start,row*4),b=row*4+4;if(a>=b)continue;
      for(let lane=-1;lane<=1;lane++){
        const nearL=pt(lane-.498,a),nearR=pt(lane+.498,a),farL=pt(lane-.498,b),farR=pt(lane+.498,b);
        const variation=((row+lane+90)%4);
        polygon([nearL,nearR,farR,farL],["#54535a","#524c48","#696052","#4b4b4b"][variation]);
        if(background.naturalWidth && nearL[1]-farL[1]>.35){
          // Sample the painted paving from this same temple and project it row by row.
          const tw=background.width,th=background.height;
          const x=tw*(.452+lane*.105),y=th*(.86+variation*.02);
          const left=Math.min(nearL[0],farL[0]),right=Math.max(nearR[0],farR[0]);
          c.save();c.beginPath();c.moveTo(nearL[0],nearL[1]);c.lineTo(nearR[0],nearR[1]);c.lineTo(farR[0],farR[1]);c.lineTo(farL[0],farL[1]);c.closePath();c.clip();
          c.drawImage(background,x,y,tw*.096,th*.05,left,farL[1],right-left,nearL[1]-farL[1]+.7);
          c.restore();
        }
        strip(lane-.498,lane+.498,b-.095,b,"#272a329e");
      }
      for(const side of [-1,1])strip(side*1.5-.022,side*1.5+.022,a,b,"#afa077");
    }
    // Deepen the painted paving so the cyan letters and the glowing bridge stand out.
    polygon([pt(-1.5,start),pt(1.5,start),pt(1.5,end),pt(-1.5,end)],"rgba(24,18,14,.30)");
    c.fillStyle=haze;c.fillRect(0,horizonPt[1],w,h-horizonPt[1]);
    function crack(a,b,restored){
      if(b<start||a>end)return;
      const n=Math.max(start,a),f=Math.min(end,b);strip(-1.51,1.51,n,f,"#101f29");strip(-1.51,1.51,n,n+.34,"#9d694b");
      for(let i=0;i<9;i++){const l=-1.5+i/3;polygon([pt(l,f),pt(l+.17,f-.9),pt(l+.31,f)],"#52646a")}
      if(restored){strip(stone-.48,stone+.48,n,f,"#507d75");strip(stone-.47,stone-.42,n,f,"#9af7df");strip(stone+.42,stone+.47,n,f,"#9af7df");
        for(let a=n;a<f;a+=1.8)strip(stone-.39,stone+.39,a,Math.min(f,a+.13),"#bcead7")}
    }
    crack(riftAt,riftAt+7,g.joined);for(const [at,kind] of obstacles[g.stage])if(kind==="crack")crack(at,at+2,false);
    const renderables=[];
    function insert(at,paint){if(at>=start&&at<=end)renderables.push({at,paint})}
    for(let a=Math.floor(start/14)*14;a<end;a+=14){insert(a,()=>{
      for(const side of [-1,1]){const [x,y,k]=pt(side*1.66,a),u=Math.min(span*.11,h*.037)*k;
        // A small brass diya on the path edge; its flame flickers as the runner passes.
        light(x,y-u*.9,u*2.2,"#ffb95a66");
        c.beginPath();c.ellipse(x,y-u*.25,u*.75,u*.32,0,0,Math.PI);c.fillStyle="#b8863b";c.fill();
        ellipse(x,y-u*.27,u*.75,u*.14,"#6b4a1c");
        ellipse(x+u*.35,y-u*(.75+.06*Math.sin(a+clock*9)),u*.16,u*(.42+.08*Math.sin(a*3+clock*11)),"#ffd17c");
        ellipse(x+u*.35,y-u*.6,u*.07,u*.16,"#fff3c4")}})}
    for(const [at,kind] of obstacles[g.stage])if(kind==="rubble")insert(at,()=>{
      const [lx,y,k]=pt(-1.45,at),[rx]=pt(1.45,at),bw=rx-lx;
      if(rubbleArt.naturalWidth){const bh=bw*rubbleArt.naturalHeight/rubbleArt.naturalWidth;
        ellipse((lx+rx)/2,y-bh*.04,bw*.5,bh*.12,"#06101599");c.drawImage(rubbleArt,lx,y-bh*.92,bw,bh)}
      else for(let i=0;i<9;i++){const [x,y2,k2]=pt(-1.3+i*.33,at),u=span*.34*k2;
        polygon([[x-u*.52,y2],[x+u*.58,y2],[x+u*.5,y2-u*.49],[x-u*.2,y2-u*.65],[x-u*.55,y2-u*.32]],"#6d635a")}})
    if(!g.charged&&!g.joined&&!g.missed)insert(pickupAt,()=>{
      const [x,y,k]=pt(pickup,pickupAt),r=span*.25*k;
      ellipse(x,y,r*1.3,r*.26,"#8de9d88c");rune(x,y-r*(2.1+Math.sin(clock*3)*.13),r,s.a,false,clock,false)});
    for(const mark of inscriptions(g.stage))insert(sealAt,()=>{
      if(g.joined && mark.lane!==stone)return;
      const [x,y,k]=pt(mark.lane,sealAt),r=span*.37*k;
      polygon([[x-r*.9,y],[x-r*.64,y-r*.35],[x+r*.64,y-r*.35],[x+r*.93,y]],g.joined?"#649c86":"#a28553");
      c.fillStyle="#425354";c.fillRect(x-r*.22,y-r*1.6,r*.44,r*1.45);
      rune(x,y-r*1.95,r,g.joined?s.out:mark.glyph,!g.joined,clock,true)});
    for(const bolt of g.bolts)insert(bolt.at,()=>{
      const [x,y,k]=pt(bolt.lane,bolt.at),[tx,ty,tk]=pt(bolt.lane,bolt.at-7),z=y-span*.58*k;
      c.strokeStyle="#a4fff0";c.lineWidth=Math.max(2,span*.035*k);c.beginPath();c.moveTo(tx,ty-span*.58*tk);c.lineTo(x,z);c.stroke();light(x,z,Math.max(5,span*.2*k),"#60ffe9dc");
      ellipse(x,z,Math.max(2,span*.045*k),Math.max(2,span*.045*k),"#eefffa")});
    for(const fx of g.effects)insert(fx.at,()=>{
      const [x,y,k]=pt(fx.lane,fx.at),r=span*k*.55;
      for(let i=0;i<18;i++){const a=i*2.4+fx.age,travel=r*fx.age*1.8;ellipse(x+Math.cos(a)*travel,y-r+Math.sin(a)*travel,Math.max(.3,3*(1-fx.age)),Math.max(.3,3*(1-fx.age)),fx.kind==="join"?"#ffe3a1":"#9cffee")}});
    insert(g.d,()=>{
      const [x,y]=pt(g.x,g.d),size=Math.min(h*.246,span*1.1,195),bounce=Math.abs(Math.sin(clock*10))*size*.018,jump=g.jump*size*.64;
      ellipse(x,y+3,size*(.20-g.jump*.055),size*.052,"#08171e99");
      const im=runner[Math.floor(clock*5.5)%2];const sprite=im.naturalWidth?im:runner[0];
      if(sprite.naturalWidth){c.save();c.translate(x,y-bounce-jump);c.rotate((g.lane-g.x)*.10);const sw2=size*sprite.naturalWidth/sprite.naturalHeight;c.drawImage(sprite,-sw2/2,-size,sw2,size);c.restore()}
      if(g.charged){const ox=x+size*.22,oy=y-size*.46-jump;light(ox,oy,size*.19,"#61ffe9bf");ellipse(ox,oy,size*.046,size*.046,"#c1fff4")}
    });
    renderables.sort((a,b)=>b.at-a.at);for(const ob of renderables)ob.paint();
    if(g.flash>.02&&g.joined){c.fillStyle="rgba(163,251,218,"+g.flash*.15+")";c.fillRect(0,0,w,h)}
  }
  return draw;
}
