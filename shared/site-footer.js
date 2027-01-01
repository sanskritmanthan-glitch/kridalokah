/* Common footer of sanskritmanthan.in, jnanamanthan.in and kridalokah.in (owner, 31 Dec 2026).
   The SAME file is kept in all three repos; change it in one, copy it to the other two.
   Usage: an element with data-site-footer="<address of the editor photo>"; the script fills it.
   Sites stand like the flag: saffron above, blue in the middle, green below (owner, 31 Dec 2026).
   The Follow row (YouTube, Facebook, X) shows on kridalokah only (owner, 31 Dec 2026).
   Colours follow the page: light or dark is read from the text colour around it. */
(function(){
  var CSS='.msf{box-sizing:border-box;width:100%;max-width:1180px;margin:0 auto;font-size:13px;line-height:1.5;text-align:left;color:var(--msf-mute)}.msf *{box-sizing:border-box}'+
  '.msf-g{display:grid;grid-template-columns:minmax(270px,1.35fr) auto auto auto;justify-content:space-between;gap:16px 30px;padding:18px 0 14px;border-top:1px solid var(--msf-line)}'+
  '.msf-w{display:flex;gap:12px;align-items:center}.msf-w>span{flex:0 0 58px;width:58px;height:58px;border-radius:50%;border:2px solid #e8a33d;overflow:hidden;display:block}.msf-w img{width:100%;height:100%;object-fit:cover;display:block;margin:0;border-radius:0}'+
  '.msf-w>div{text-align:center}.msf-w b{display:block;font-size:15px;font-weight:700;color:var(--msf-ink)}.msf-w i{display:block;font-style:normal}'+
  '.msf-c{display:flex;flex-direction:column;gap:3px}.msf em{display:block;font-style:normal;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--msf-head)}'+
  '.msf-t{align-items:center;text-align:center}.msf .msf-p{text-align:center}.msf-ids{--g:24px;display:grid;grid-template-columns:auto auto;gap:3px var(--g);justify-content:center;text-align:center}'+
  /* the word Profiles stands over the middle of the gap between the two columns */
  '.msf-ids em{grid-column:1;justify-self:end;transform:translateX(calc(50% + var(--g)/2))}.msf-ids em+a{grid-column:1}'+
  '.msf.msf a{color:var(--msf-ink)!important;text-decoration:none!important;font-weight:400;white-space:nowrap}.msf.msf a:hover{text-decoration:underline!important}'+
  '.msf.msf a.s{color:var(--msf-s)!important;font-weight:700}.msf.msf a.j{color:var(--msf-j)!important;font-weight:700}.msf.msf a.k{color:var(--msf-k)!important;font-weight:700}'+
  '.msf-f{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;align-items:center;padding:16px 0;border-top:1px solid var(--msf-line)}.msf-f span{font-size:15px;color:var(--msf-ink);margin-right:6px}'+
  '.msf.msf .msf-f a{display:inline-flex;align-items:center;justify-content:center;min-height:44px;min-width:64px;padding:0 20px;border:1px solid #c9a24a;border-radius:22px;font-size:14px}.msf.msf .msf-f a:hover,.msf.msf .msf-f a:focus-visible{background:#c9a24a;color:#0b0d26!important;text-decoration:none!important}'+
  '.msf-v{text-align:center;font-size:15px;padding:14px 0;color:var(--msf-ink);min-height:51px}.msf-v b{color:#e0a93f;font-size:19px;font-variant-numeric:tabular-nums;margin-left:5px}.msf-v span{display:inline-block;margin:0 14px}'+
  '@media(max-width:480px){.msf-f span{flex:0 0 100%;text-align:center;margin:0}}'+
  '.msf-y{text-align:center;font-size:12px;border-top:1px solid var(--msf-line);padding:10px 0 12px}'+
  '@media(max-width:1080px){.msf-g{grid-template-columns:auto auto auto}.msf-w{grid-column:1/-1}}'+
  '@media(max-width:700px){.msf-g{grid-template-columns:auto auto}.msf-p{grid-column:1/-1;order:3}}'+
  '@media(max-width:400px){.msf-ids{--g:12px;font-size:12px}}';
  var LIGHT='--msf-ink:#2b2118;--msf-mute:#6b6459;--msf-head:#857a69;--msf-line:#e2d8c4;--msf-s:#138808;--msf-j:#c96a05;--msf-k:#1a3a8f',
      DARK='--msf-ink:#fff;--msf-mute:#c9c2b8;--msf-head:#8f97cc;--msf-line:rgba(255,255,255,.2);--msf-s:#3ecf5a;--msf-j:#ff9f45;--msf-k:#8fb0ff';
  function a(u,t,c){return '<a href="'+u+'"'+(c?' class="'+c+'"':'')+(/^http/.test(u)?' target="_blank" rel="noopener"':'')+'>'+t+'</a>';}
  var FOLLOW=/(^|\.)kridalokah\./.test(location.hostname)?'<nav class="msf-f" aria-label="Follow Kridalokah"><span>अनुसरन्तु · Follow us</span>'+
      a('https://www.youtube.com/@SanskritManthanCreations','YouTube')+a('https://www.facebook.com/profile.php?id=100080280797734','Facebook')+a('https://x.com/sanskritmanthan','X')+'</nav>':'';
  /* kridalokah only: visitors of the whole site and views of the films, above the footer (owner, 1 Jan 2027). One browser counts once a day. */
  function visits(el){
    var K='kl-visit',t=new Date(Date.now()+198e5).toISOString().slice(0,10),old='';try{old=localStorage.getItem(K)||'';}catch(e){}
    fetch('/api/visits',old===t?{}:{method:'POST'}).then(function(r){return r.ok?r.json():{};}).then(function(d){
      if(typeof d.n!=='number')return;try{localStorage.setItem(K,t);}catch(e){}
      var f=new Intl.NumberFormat('en-IN');el.innerHTML='<span>दर्शकाः · Visitors <b>'+f.format(d.n)+'</b></span>'+(d.views?'<span>चलच्चित्रदर्शनानि · Film views <b>'+f.format(d.views)+'</b></span>':'');
    }).catch(function(){});
  }
  function fill(el){
    if(el.firstChild)return;
    var m=(getComputedStyle(el).color.match(/[\d.]+/g)||[0,0,0]).map(Number),dark=(m[0]*.3+m[1]*.59+m[2]*.11)>140;
    el.classList.add('msf');el.style.cssText+=';'+(dark?DARK:LIGHT);
    el.innerHTML=(FOLLOW?'<div class="msf-v" aria-live="polite"></div>':'')+FOLLOW+'<div class="msf-g"><div class="msf-w"><span><img src="'+el.getAttribute('data-site-footer')+'" alt="Dr. Mantha Srinivasu" loading="lazy"></span><div><b>Dr. Mantha Srinivasu</b><i>M.A., M.Phil. (Sanskrit), Ph.D. (Education)</i><i>Project Officer, Central Sanskrit University, New&nbsp;Delhi</i></div></div>'+
      '<div class="msf-c msf-t"><em>Mail</em>'+a('mailto:sanskritmanthan@gmail.com','sanskritmanthan@gmail.com')+a('mailto:jnanmanthan@gmail.com','jnanmanthan@gmail.com')+'</div>'+
      '<div class="msf-c msf-p"><div class="msf-ids"><em>Profiles</em>'+a('https://scholar.google.com/citations?user=ObbnuCcAAAAJ','Google Scholar')+a('https://orcid.org/0000-0002-8834-3782','ORCID 0000-0002-8834-3782')+a('https://vidwan.inflibnet.ac.in/profile/753432','Vidwan 753432')+a('https://www.webofscience.com/wos/author/record/RPY-7412-2026','ResearcherID RPY-7412-2026')+'</div></div>'+
      '<div class="msf-c msf-t"><em>Sites</em>'+a('https://jnanamanthan.in/','jnanamanthan.in','j')+a('https://kridalokah.in/','kridalokah.in','k')+a('https://sanskritmanthan.in/','sanskritmanthan.in','s')+'</div></div>'+
      '<div class="msf-y">© '+new Date().getFullYear()+' Dr. Mantha Srinivasu · All rights reserved</div>';
    var v=el.querySelector('.msf-v');if(v)visits(v);
  }
  function run(){
    if(!document.getElementById('msf-css')){var s=document.createElement('style');s.id='msf-css';s.textContent=CSS;document.head.appendChild(s);}
    [].forEach.call(document.querySelectorAll('[data-site-footer]'),fill);
  }
  run();if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);
})();
