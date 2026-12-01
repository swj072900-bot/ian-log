/* 이안 기록 — 시작 화면 파일을 보관해 인터넷이 안 될 때도 열리게 하고, 푸시 알림을 띄워요.
   데이터 요청(구글 서버)은 건드리지 않아요. */
const C = 'ian-shell-v3';
const API = 'https://script.google.com/macros/s/AKfycbwkGbZuXNNqfJdzg5DKQBIVunYEQGBohOybHY06jfv7W7SbTDAow6TpVI46kV511Km8/exec';
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(['./', 'manifest.webmanifest', 'apple-touch-icon.png', 'icon-192.png']))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(C).then(c => c.put('./', cp)); return res; }).catch(() => caches.match('./')));
    return;
  }
  e.respondWith(caches.match(r).then(h => h || fetch(r)));
});
/* 푸시가 오면 서버에서 알림 내용을 받아 와 띄워요 */
self.addEventListener('push', e => {
  e.waitUntil(self.registration.pushManager.getSubscription()
    .then(s => fetch(API + '?pm=1&e=' + encodeURIComponent(s ? s.endpoint : '') + '&t=' + Date.now()))
    .then(r => r.json()).catch(() => null)
    .then(m => self.registration.showNotification((m && m.t) || '이안 기록', {
      body: (m && m.b) || '새 알림이 있어요', tag: (m && m.tag) || 'ian', renotify: true,
      icon: 'icon-192.png', badge: 'icon-192.png', data: {url: './'}
    })));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({type: 'window', includeUncontrolled: true}).then(cs => {
    for (const c of cs) { if ('focus' in c) return c.focus(); }
    return clients.openWindow('./');
  }));
});
