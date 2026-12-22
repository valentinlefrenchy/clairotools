const C='clairotools-v3';
const BASE=new URL('./',self.registration.scope);
const FILES=['','assets/style.css','assets/app.js','manifest.json','outils/cout-trajet.html','outils/consommation.html','outils/electrique.html','outils/budget-mensuel.html','vehicule.html'].map(p=>new URL(p,BASE).toString());
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==C).map(k=>caches.delete(k))))));
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));});