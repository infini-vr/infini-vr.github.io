/* InfiniVR PWA 서비스 워커 — 사이트 루트(/)의 껍데기만 캐시한다.
   장부(v4/state.json, web/data.json)는 절대 캐시하지 않는다(항상 네트워크에서 최신). */
const CACHE = 'infinivr-shell-v63'; /* 화면 구성이 바뀌면 올린다(v63: VR 설정 기수별 카드 분리·주문 모드 설명 정리, VR 장부 기본 탭을 주문표·거래내역으로·바로가기 버튼·설정 정보 카드 제거, 계좌 상황/직전 정산/다음 사이클 예상 V 구분, 밴드 추이에 기간별 적용 밴드+다음 사이클 밴드 한 칸, 계획과 현재 범례 색상 통일) */
/* 껍데기 응답 대기 한도 — 이 시간 안에 서버 응답이 없으면 캐시로 먼저 연다(스플래시 멈춤 방지). */
const SHELL_TIMEOUT_MS = 1500;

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

  // 캐시 열기·조회와 네트워크 요청을 동시에 시작한다(동기적으로 시작해 둔다).
  const cacheP = caches.open(CACHE);
  const cachedP = cacheP.then((c) => c.match(req).then((hit) => {
    if (hit) return hit;
    return req.mode === 'navigate' ? c.match('./index.html') : undefined;
  })).catch(() => undefined);
  const network = fetch(req).then((res) => {
    // 성공한 껍데기는 항상 조용히 새로 저장한다.
    if (res && res.status === 200 && res.type === 'basic') {
      cacheP.then((c) => c.put(req, res.clone())).catch(() => {});
    }
    return res;
  });
  // 캐시로 먼저 열어도 네트워크 요청은 백그라운드에서 끝까지 가서 캐시를 갱신한다.
  try { event.waitUntil(network.catch(() => {})); } catch (e) {}

  event.respondWith((async () => {
    const cached = await cachedP;

    if (cached) {
      // 캐시가 있으면 1.5초만 기다린다. 늦거나 실패하면 캐시를 즉시 반환한다.
      let timer = null;
      const timedOut = new Promise((resolve) => { timer = setTimeout(() => resolve(null), SHELL_TIMEOUT_MS); });
      const first = await Promise.race([network.catch(() => null), timedOut]);
      if (timer) clearTimeout(timer);
      // 서버가 정상 응답(2xx)하면 그걸 쓰고, 늦거나 오류면 캐시를 그대로 연다.
      if (first && first.ok) return first;
      return cached;
    }

    // 캐시가 없는 경우(최초 방문 등)는 네트워크 응답을 기다린다.
    try {
      return await network;
    } catch (e) {
      return new Response('오프라인입니다.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    }
  })());
});
