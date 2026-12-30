/* Owner-only registration. Never cache any HTML, API, credentials or private data. */
self.addEventListener("install",event=>event.waitUntil(self.skipWaiting()));
self.addEventListener("activate",event=>event.waitUntil(self.clients.claim()));
self.addEventListener("push",event=>{
 event.waitUntil(Promise.all([self.registration.showNotification("Beng Espoir Workspace",{body:"You have a portfolio update. Open your workspace to review.",icon:"/owner/app-icon/192",badge:"/owner/app-icon/192",tag:"be-owner-update",data:{path:"/owner/inbox"}}),self.clients.matchAll({type:"window",includeUncontrolled:true}).then(clients=>{for(const client of clients){if(client.url.startsWith(self.location.origin+"/owner"))client.postMessage({type:"owner-notification"});}})]));
});
self.addEventListener("notificationclick",event=>{
 event.notification.close();
 event.waitUntil((async()=>{const url=new URL("/owner/inbox",self.location.origin).href;const clients=await self.clients.matchAll({type:"window",includeUncontrolled:true});for(const client of clients){if(client.url.startsWith(self.location.origin+"/owner")&&"focus" in client){await client.navigate(url);return client.focus();}}return self.clients.openWindow(url);})());
});
