// 서비스워커: 앱 화면 파일은 "인터넷에서 최신 것을 먼저" 받고, 인터넷이 안 될 때만 저장해 둔 것을 보여줘요.
// (옛날 화면에 갇히지 않게 하려고 항상 인터넷이 먼저예요. 문제 데이터(서버 주소)는 건드리지 않아요.)
const CACHE = 'wawa-shell-v1';
self.addEventListener('install', (e) => { self.skipWaiting(); });
self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
));
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return; // 우리 사이트 파일만
  e.respondWith(
    fetch(req).then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); return res; })
      .catch(() => caches.match(req).then((hit) => hit || caches.match('./')))
  );
});
