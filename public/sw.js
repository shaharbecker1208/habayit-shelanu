/* Notifications only. The app itself is never cached here, so updates always arrive */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let m = {}; try { m = e.data.json(); } catch {}
  e.waitUntil(self.registration.showNotification(m.title || 'הבית שלנו', {body: m.body || '', tag: m.tag || undefined, icon: '/icon-512.png', badge: '/icon-180.png', lang: 'he', dir: 'rtl'}));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type: 'window', includeUncontrolled: true}).then(l => l[0] ? l[0].focus() : self.clients.openWindow('/')));
});
