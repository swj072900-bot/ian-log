/* 아기 기록(가족용) — 시작 화면을 보관하고, 푸시 알림을 띄워요. 알림 내용은 각 가족의 기록 서버에서 받아요. */
const C = 'fam-shell-v1';
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(['./', 'manifest.webmanifest', '../apple-touch-icon.png', '../icon-192.png']))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C && k !== 'fam-cfg' && k.indexOf('fam-') === 0).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(C).then(c => c.put('./', cp)); return res; }).catch(() => caches.match('./')));
    return;
  }
  e.respondWith(caches.match(r).then(h => h || fetch(r)));
});
const api = () => caches.open('fam-cfg').then(c => Promise.all([c.match('api'), c.match('fam')])).then(([a, f]) => Promise.all([a ? a.text() : '', f ? f.text() : '']));
self.addEventListener('push', e => {
  e.waitUntil(Promise.all([api(), self.registration.pushManager.getSubscription()])
    .then(([[A, F], s]) => A ? fetch(A + '?pm=1&f=' + encodeURIComponent(F) + '&e=' + encodeURIComponent(s ? s.endpoint : '') + '&t=' + Date.now()) : null)
    .then(r => r ? r.json() : null).catch(() => null)
    .then(m => self.registration.showNotification((m && m.t) || '아기 기록', {
      body: (m && m.b) || '새 알림이 있어요', tag: (m && m.tag) || 'baby', renotify: true,
      icon: '../icon-192.png', badge: '../icon-192.png', data: {url: './'}
    })));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({type: 'window', includeUncontrolled: true}).then(cs => {
    for (const c of cs) { if ('focus' in c) return c.focus(); }
    return clients.openWindow('./');
  }));
});
