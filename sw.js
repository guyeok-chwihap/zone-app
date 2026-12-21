// 설치에 필요한 서비스 워커. 화면은 늘 인터넷에서 새로 받는다 (저장해 두지 않음).
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => e.respondWith(fetch(e.request, { cache: 'no-cache' })));
