/* shared helpers for the क्रीडालोकः games */
const K=(()=>{const $=id=>document.getElementById(id);
 const store=(p)=>({get(k,d){try{const v=localStorage.getItem(p+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(p+k,JSON.stringify(v))}catch(e){}}});
 let tt;function toast(m,ms){const t=$('toast');t.innerHTML=m;t.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('show'),ms||1900)}
 function bind(){document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('.modal').classList.remove('show'))}
 function open(id,html){const m=$(id);if(html!=null)m.querySelector('.card').innerHTML=html;m.classList.add('show');bind()}
 function close(id){$(id).classList.remove('show')}
 const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
 const day=()=>{const d=new Date();return Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(2026,10,18))/864e5)};
 const fmt=ms=>{const s=Math.floor(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
 // akṣara segmentation (final halanta consonants stay with the akṣara before)
 const C='[\\u0915-\\u0939\\u0958-\\u095F]',N='\\u093C?',M='[\\u093E-\\u094C\\u0962\\u0963]',B='[\\u0901\\u0902\\u0903]',V='[\\u0905-\\u0914\\u0960\\u0961]';
 const AK=new RegExp(`(?:${C}${N}\\u094D)*${C}${N}${M}?${B}?(?:(?:${C}${N}\\u094D)+(?=$|\\s))?|${V}${B}?(?:(?:${C}${N}\\u094D)+(?=$|\\s))?|\\S`,'g');
 const seg=s=>s.match(AK)||[];
 return {$,store,toast,open,close,bind,shuf,mulberry,day,fmt,seg};})();
