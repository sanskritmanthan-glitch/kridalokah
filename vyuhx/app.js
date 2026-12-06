/* VyuhX app helper: offline support, and inside the installed app keep VyuhX links in the same window. */
(function(){
  try{if('serviceWorker' in navigator)navigator.serviceWorker.register('/vyuhx/sw.js',{scope:'/vyuhx/'}).catch(function(){});}catch(e){}
  var app=false;try{app=matchMedia('(display-mode: standalone)').matches||document.referrer.indexOf('android-app://')===0||/[?&]source=app/.test(location.search)||sessionStorage.getItem('vxApp')==='1';if(app)sessionStorage.setItem('vxApp','1');}catch(e){}
  if(!app)return;
  document.documentElement.classList.add('vx-app');
  function fix(){var a=document.querySelectorAll('a[target="_blank"]');for(var i=0;i<a.length;i++){var h=a[i].getAttribute('href')||'';if(h.charAt(0)==='#'||h.indexOf('/vyuhx/')===0||(h.indexOf('://')<0&&h.charAt(0)!=='/')||h.indexOf('https://sanskritmanthan.in/vyuhx/')===0)a[i].removeAttribute('target');}}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fix);else fix();
})();
