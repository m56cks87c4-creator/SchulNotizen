// Schul-Notizen: hält die App-Dateien auf dem Gerät bereit, damit die App auch ohne Internet startet.
// Deine Daten (Notizen, Bilder, Noten) liegen nicht hier, sondern im Speicher der App selbst; ein Update ändert sie nicht.
// Neue Version: Diese Datei ändert sich bei jedem Build (VER), der Browser lädt dann die neuen App-Dateien im Hintergrund.
const VER='sn-v48-19338e06a8';
const SHELL=["./", "index.html", "manifest.json", "icon-32.png", "icon-180.png", "icon-192.png", "icon-512.png", "icon-maskable-512.png"];
const EXT='sn-ext'; // Texterkennung (Tesseract.js von cdn.jsdelivr.net): beim ersten Gebrauch geladen, dann offline
self.addEventListener('install',e=>{e.waitUntil(caches.open(VER).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
 const old=(await caches.keys()).filter(k=>k.startsWith('sn-v')&&k!==VER);
 await Promise.all(old.map(k=>caches.delete(k)));
 await self.clients.claim();
 if(old.length)(await self.clients.matchAll({type:'window'})).forEach(c=>c.postMessage('update'));
})())});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(u.hostname==='cdn.jsdelivr.net'){e.respondWith(caches.open(EXT).then(async c=>{const m=await c.match(r);if(m)return m;
  const res=await fetch(r);if(res.ok&&res.type!=='opaque')c.put(r,res.clone()).catch(()=>0);return res}));return}
 if(u.origin!==location.origin)return;
 if(r.mode==='navigate'){e.respondWith(caches.open(VER).then(async c=>(await c.match('index.html'))||fetch(r)).catch(()=>fetch(r)));return}
 e.respondWith(caches.match(r,{ignoreSearch:true}).then(m=>m||fetch(r)));
});
