// 전승자: 잔등 — 설치용 서비스 워커. 늘 새 판을 먼저 받고(network-first · 브라우저 캐시도 건너뜀), 끊겼을 때만 저장본을 씀.
// 0.63.203(리뷰): 정상 응답(200 · 같은 출처)만 저장본에 넣음. 서버 오류(5xx)면 마지막 정상 저장본을 보여 줌(게임 화면은 index.html 저장본).
const C = 'jsj-v4';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(['./', './index.html', './manifest.webmanifest', './icon-192-v2.png']).catch(() => {}))); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const fallback = (req) => caches.match(req).then(m => m || (req.mode === 'navigate' || req.destination === 'document' ? caches.match('./index.html') : undefined));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }).then(r => {
    if (r && r.ok && r.status === 200 && r.type === 'basic') { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); return r; }
    if (r && r.status >= 500) return fallback(e.request).then(m => m || r);
    return r;
  }).catch(() => fallback(e.request).then(m => m || Response.error())));
});
