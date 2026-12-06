/* VyuhX service worker: the guide and all eight games work offline once installed. */
const V='vyuhx-v1';
const CORE=['/vyuhx/','/vyuhx/chakravyuha','/vyuhx/makaravyuha','/vyuhx/kraunchavyuha','/vyuhx/sarvatobhadra','/vyuhx/garudavyuha','/vyuhx/sarpavyuha','/vyuhx/padmavyuha','/vyuhx/shakata-suci','/vyuhx/app.js','/vyuhx/manifest.webmanifest','/vyuhx/icon-192.png','/vyuhx/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(CORE.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('vyuhx-')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(u.origin!==location.origin){if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))e.respondWith(caches.open(V).then(c=>c.match(r).then(h=>h||fetch(r).then(x=>{c.put(r,x.clone());return x}))));return}
  if(u.pathname.startsWith('/api/'))return;
  // network first so updates arrive at once; cached copy when offline
  e.respondWith(fetch(r).then(x=>{if(x.ok){const c=x.clone();caches.open(V).then(k=>k.put(r.mode==='navigate'?u.pathname.replace(/\.html$/,''):r,c))}return x})
    .catch(()=>caches.match(r.mode==='navigate'?u.pathname.replace(/\.html$/,''):r,{ignoreSearch:true}).then(h=>h||caches.match('/vyuhx/'))));
});
