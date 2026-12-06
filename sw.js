const C="life365-v3";
const F=["./","./index.html","./manifest.json","./icon-192.png","./icon-512.png","./icon-maskable-512.png"];

self.addEventListener("install",e=>{
  e.waitUntil(caches.open(C).then(c=>c.addAll(F)));
  self.skipWaiting();
});

self.addEventListener("activate",e=>{
  e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));
  self.clients.claim();
});

self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET"||!e.request.url.startsWith(self.location.origin))return;
  e.respondWith(
    fetch(e.request).then(r=>{
      const c=r.clone();
      caches.open(C).then(x=>x.put(e.request,c));
      return r;
    }).catch(()=>caches.match(e.request).then(r=>r||caches.match("./index.html")))
  );
});

// Background push notification (Chrome band hone par bhi)
self.addEventListener("push",e=>{
  let d={};
  try{d=e.data?e.data.json():{}}catch(_){d={title:"Life365",body:e.data?e.data.text():""}}
  const n=d.data||d.notification||d;
  e.waitUntil(self.registration.showNotification(n.title||"Life365",{
    body:n.body||"",
    icon:"./icon-192.png",
    badge:"./icon-192.png",
    data:n
  }));
});

// Notification par tap karne par app khule
self.addEventListener("notificationclick",e=>{
  e.notification.close();
  e.waitUntil(clients.matchAll({type:"window"}).then(l=>l.length?l[0].focus():clients.openWindow("./")));
});
