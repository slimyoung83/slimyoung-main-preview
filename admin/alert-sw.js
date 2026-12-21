// Local preview only. No caching, push subscription, page control, or request interception.
'use strict';
self.addEventListener('notificationclick', event => {
  event.notification.close();
  const topic = event.notification.data?.topic;
  const inquiry = ['booking','procedure','visit','online'].includes(topic);
  if (!inquiry && !['chat','model','signup'].includes(topic)) return;
  const admin = new URL('./', self.location.href);
  const target = new URL(inquiry ? 'index.html#inquiries' : {
    model:'model-applications.html', chat:'chat.html?latest=1', signup:'index.html#members'
  }[topic], admin);
  event.waitUntil((async () => {
    try {
      const windows = await self.clients.matchAll({type:'window', includeUncontrolled:true});
      const existing = windows.find(client => {
        const url = new URL(client.url);
        return client.frameType === 'top-level' && url.origin === admin.origin &&
          (url.pathname === target.pathname || ((inquiry || topic === 'signup') && url.pathname === admin.pathname));
      });
      if (existing) {
        await existing.focus();
        existing.postMessage({type:'sy.preview.desktop.open', topic});
        return;
      }
    } catch { /* The selected admin tab may have closed. */ }
    await self.clients.openWindow(target.href);
  })());
});
