/* InfiniVR PWA 서비스 워커 — 사이트 루트(/)의 껍데기만 캐시한다.
   장부(v4/state.json, web/data.json)는 절대 캐시하지 않는다(항상 네트워크에서 최신). */
const CACHE = 'infinivr-shell-v42'; /* 화면 구성이 바뀌면 올린다(v34: '기본 키 사용' 배지 삭제, 계좌별 '등록됨 / 미등록'만 표시 · v35~v36: 계좌 표기 중복 제거, 키움 패널 안내 문구 정정 · v37: 연결 팝업을 클래식 토큰(No expiration·repo) 안내로 개편 · v38: 21·22·23시·'기본 몇 시' 문구 삭제, 알림·주문 시각을 외화RP 1차·2차 설정 +1시간으로 연동 · v39: 증권사 API 키 관리 — 기본 '선택 안 함', 등록 계좌는 (변경)·미등록은 (등록), 계좌를 고르기 전에는 입력 칸 숨김 · v40: 알림 푸시 — '잔고가 충분해도 항상 보냄' 체크박스 삭제, 잔고 점검 '모자랄 때만 보냄 (RP 매도 필요 시)' · v41: 설정 › '알림 · 주문 시간'을 '자동주문 · 정산 시간'으로 — 외화RP 알림 1차·2차를 '자동주문 1차·2차'로 바꾸고 1시간 뒤 계산 삭제 · v42: 잔고 부족 재시도 안내 정리 — 1차는 5분 뒤 1회, 2차는 5분 간격 최대 2회(2회 중 N회 시도) 재시도·최종 실패 안내) */
const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
  './celebrate.png',
  './favicon.svg',
  './favicon-32.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(SHELL).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // 다른 출처(GitHub API 등)는 손대지 않는다.
  if (url.origin !== self.location.origin) return;
  // 사이트 루트 밖의 파일도 손대지 않는다.
  if (!url.pathname.startsWith(new URL('./', self.location.href).pathname)) return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        // 성공한 껍데기는 조용히 새로 저장한다.
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(async () => {
        const hit = await caches.match(req);
        if (hit) return hit;
        if (req.mode === 'navigate') {
          const shell = await caches.match('./index.html');
          if (shell) return shell;
        }
        return new Response('오프라인입니다.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
      })
  );
});
