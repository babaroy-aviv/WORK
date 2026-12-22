const V='work-1',F=['./','index.html','manifest.json','pdf.js','pdf.worker.js','icon.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(F)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x!=='shared').map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);
 if(u.origin!==location.origin)return;
 if(e.request.method==='POST'&&u.pathname.endsWith('/share')){e.respondWith((async()=>{
  const f=(await e.request.formData()).get('file');
  if(f){const c=await caches.open('shared');await c.put('shared-file',new Response(f,{headers:{'content-type':f.type||'application/pdf','x-name':encodeURIComponent(f.name||'')}}))}
  return Response.redirect('./?shared=1',303)})());return}
 if(e.request.method!=='GET')return;
 if(/pdf(\.worker)?\.js$|icon\.png$/.test(u.pathname)){e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)));return}
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(V).then(x=>x.put(e.request,c))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))))});
