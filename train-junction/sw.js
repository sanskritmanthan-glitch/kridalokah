/* Pāṇini Junction service worker: the game works offline once installed; verb data is cached as it is used. */
const V='tj-v1';
const CORE=['/train-junction/','/train-junction/eng/krida.js','/train-junction/eng/sangama.js','/train-junction/data/index.js','/train-junction/data/krida-sup.js','/train-junction/krida.webmanifest','/train-junction/krida-192.png','/train-junction/krida-512.png','/train-junction/data/patha/index.js','/train-junction/data/patha/u01.js','/train-junction/data/patha/u02.js','/train-junction/data/patha/u03.js','/train-junction/data/patha/u04.js','/train-junction/data/patha/u05.js','/train-junction/data/patha/u06.js','/train-junction/data/patha/u07.js','/train-junction/data/patha/u08.js','/train-junction/data/patha/u09.js','/train-junction/data/patha/u10.js','/train-junction/data/patha/u11.js','/train-junction/data/patha/u12.js','/train-junction/data/patha/u13.js','/train-junction/data/patha/u14.js','/train-junction/data/patha/u15.js','/train-junction/data/patha/u16.js','/train-junction/data/patha/u17.js','/train-junction/data/patha/u18.js','/train-junction/data/patha/u19.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(CORE.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('pj-')&&k!==V&&k!=='pj-data').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(u.origin!==location.origin){if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))e.respondWith(caches.open('pj-data').then(c=>c.match(r).then(h=>h||fetch(r).then(x=>{c.put(r,x.clone());return x}))));return}
  const key=r.mode==='navigate'?u.pathname.replace(/\.html$/,''):r;
  if(/^\/paninilokah\/data\/(?!patha\/|index\.js|krida-sup\.js)/.test(u.pathname)){ // big verb data: cache first
    e.respondWith(caches.open('pj-data').then(c=>c.match(r,{ignoreSearch:true}).then(h=>h||fetch(r).then(x=>{if(x.ok)c.put(r,x.clone());return x}))));return}
  e.respondWith(fetch(r).then(x=>{if(x.ok){const c=x.clone();caches.open(V).then(k=>k.put(key,c))}return x}).catch(()=>caches.match(key,{ignoreSearch:true})));
});
