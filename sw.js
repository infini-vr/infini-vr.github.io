/* InfiniVR PWA 서비스 워커 — 사이트 루트(/)의 껍데기만 캐시한다.
   장부(v4/state.json, web/data.json)는 절대 캐시하지 않는다(항상 네트워크에서 최신). */
const CACHE = 'infinivr-shell-v61'; /* 화면 구성이 바뀌면 올린다(v61: VR 장부 상세 [요약·분석] 맨 아래 '운용 · 목표 설정' 카드 — [적립식][거치식][인출식]·적립금/인출금·G값·밴드 폭·Pool 사용 한도·목표액·기간·누적 투자원금·목표 시작일을 장부 화면에서 바로 보고 고치며, [저장]은 v60 확인창(빨간 변경 강조 → 생체 인증)을 거쳐 저장 · [되돌리기]는 저장된 값으로 되돌림 · ⚙ 아이콘·⋮ 메뉴 '목표 · 모드 · 위험도 설정'·[목표 · 설정 수정]은 별도 창 대신 이 카드로 부드럽게 이동 · v60: VR 운용·목표 설정 저장 전 신중 확인창 + 생체 인증 — [적립식][거치식][인출식]은 입력값만 바꾸는 미리보기 선택, [저장]을 누르면 확인창에 바뀐 값(빨간 강조·투자 방식 변경 강조)과 신중 확인 안내를 보여 주고, [확인하고 변경]을 눌러야 저장 · 생체 인증 잠금이 켜져 있으면 bioGuard()로 지문·얼굴 확인 후 저장, 취소·실패 시 저장하지 않고 입력값 유지 · v59: 저장 실패 알림 함수 이름 정정(vrWriteErr) · v58: VR 상세에 [요약·분석] / [주문표·거래내역] 탭 — Pool 정리(표+도넛), 누적 정리(표+계좌총액·투자원금 추이), 밴드 추이(평가금 vs 최소·최대 밴드 그래프+주차 표), 계좌 상황·다음 V 계산(실효평단 포함), 계획과 현재(목표 대비 빠름/느림 주수) · [목표 · 설정 수정]과 설정 › 운용 · 목표 설정에서 투자 방식·적립금·G값·밴드 폭·Pool 한도·목표액·기간·누적 투자원금 수정 · 사이클 갱신 때 주차별 이력 누적·누적 투자원금 += 적립금 · v57: VR 선택화면 갱신 배지 기준을 7일로 변경 — 모든 VR 중 가장 최신 1개는 7일이 지나도 진한 초록(.latest, ✨ 최신 표시)으로 강조, 그 외 최근 7일 이내는 연한 초록(.recent), 7일 초과는 회색(.old) · v56: VR 선택화면 카드에 마지막 사이클 갱신 배지 — 48시간 이내는 초록 강조(12/19 14:21 갱신), 지나면 회색(12/12 갱신), 좁은 화면에서 줄바꿈 허용 · v55: 한 박스에 여러 설명이 붙어 있던 안내를 항목별로 다른 불릿(▪ ▸ ◦ ‣)으로 줄을 나눔 — 그래프 하단(주가·평단 / 원화 자산), 무매 주문·운영 안내·원금 회복 안내, VR 탭 안내문·계산식·패널 도움말, 리포트 결산 기준, 설정 카드 안내, 주문 확인 API 안내, '!' 도움말 팝업 · [원화 자산] 탭에 시작 원금(전체 시드×시작일 환율) vs 체결 기준 원화 순투입 차이 설명 추가 · v54: 그래프 카드에 [주가 · 평단] / [원화 자산] 전환 탭 — 원화환산 자산평가액 = (보유×종가+장 마감 후 잔금 R)×그날 환율, R은 장부에서 거꾸로 역산 · 체결 기준 원화 순투입 원금·시작 원금(9/22 시드×그날 환율) 기준선·시작점 라벨·요약 타일·툴팁 추가 · v53: 무매 거래 내역의 '원금회복 목표평단'을 11/07 첫 리버스 매도부터 전 구간 백필 체결까지 표시(장부 평단보다 낮은 가격에 판 첫 매도=리버스 시작) · 그래프 '내 평단 변화 · SOXL 종가'에 보라색 원금회복 목표평단 선·범례·요약 타일 추가 · v52: 리버스 뒤에 일반 모드 체결이 이어져도 거래 내역의 원금회복 목표평단 계산·표시가 유지되게 · v51: 무매 거래 내역 — 리버스 매수·매도 체결에 '원금회복 목표평단' 줄 추가(체결 직전 → 직후, 지금 장부의 시드·잔여 시드·보유 수량에서 역산, 수수료 포함, 색은 평단 줄과 같은 규칙) · v50: 자동주문 1차·2차 시각은 미국 주식 주문 가능 시간(뉴욕 시간대 기준 — 겨울 18:00~05:59·써머타임 17:00~04:59 KST) 밖으로 고르거나 저장할 수 없게 막고 안내 · 리버스 모드 정보에 '리버스 매매 손익' 카드(첫 리버스 매도 직전 그대로 들고 있었을 때 대비 실제 매매 효과 — 이득 초록·손해 빨강) 추가 · v49: 사이드바 하단 안내문에서도 내부 구조 설명(저장소 이름·장부) 삭제 · v48: 중복 주문 점검이 '지금 뉴욕 날짜' 대신 주문표가 들어갈 장(거래일)을 기준으로 바뀜 — 한국 아침에 전날 주문을 오늘 것으로 잘못 경고하던 문제 수정 · 설정 탭에서 내부 구조 설명(저장소·JSON 파일명·장부 등) 삭제 · v47: 리버스 모드일 때의 정보 — 제목·접힌 '리버스 모드 설명'·2카드·원금 회복 안내를 하나의 외곽 카드(.revcard)로 통합 · 주문·운영 안내(#v4WarnFold)는 항상 기본 접힘 · 중복 주문 방지 경고는 별도 #v4DupAlert 박스로 분리해 dup.warn일 때만 접힘 없이 노출 · v46: 리버스 모드일 때의 정보 섹션(평단가 인하·보유수량 카드 + 원금 회복 안내를 .revbox 바로 아래로, 리버스일 때만) · 원화 원금 회복가(체결일 환율) · 리포트 환율 손익 분석(달러 손익 + 환차손익 = 원화 최종 손익) · '아래 주문은 이 장부로 나갑니다' 문구 삭제 · 주문·운영 안내 접기 · v45: 장부가 1개뿐이면 무한매수·VR 탭이 목록을 건너뛰고 그 장부 상세로 바로 진입 — 0개·2개 이상은 목록, 화면 안 ←로 목록·새 장부 추가 · v44: 무매 장부 상세 상단에 '평단가 인하(실질 평단) · 보유수량 증가' 2열 카드 — 첫 매도 직전 대비, 매도 0건이면 숨김, 실질 평단은 (시드−잔여 시드)÷보유 수량 · v43: 앱 껍데기(index.html 등) 요청 시 1.5초 안에 서버 응답이 없으면 기기 캐시로 즉시 열고, 백그라운드에서 최신 버전을 받아 캐시 갱신 · v34: '기본 키 사용' 배지 삭제, 계좌별 '등록됨 / 미등록'만 표시 · v35~v36: 계좌 표기 중복 제거, 키움 패널 안내 문구 정정 · v37: 연결 팝업을 클래식 토큰(No expiration·repo) 안내로 개편 · v38: 21·22·23시·'기본 몇 시' 문구 삭제, 알림·주문 시각을 외화RP 1차·2차 설정 +1시간으로 연동 · v39: 증권사 API 키 관리 — 기본 '선택 안 함', 등록 계좌는 (변경)·미등록은 (등록), 계좌를 고르기 전에는 입력 칸 숨김 · v40: 알림 푸시 — '잔고가 충분해도 항상 보냄' 체크박스 삭제, 잔고 점검 '모자랄 때만 보냄 (RP 매도 필요 시)' · v41: 설정 › '알림 · 주문 시간'을 '자동주문 · 정산 시간'으로 — 외화RP 알림 1차·2차를 '자동주문 1차·2차'로 바꾸고 1시간 뒤 계산 삭제 · v42: 잔고 부족 재시도 안내 정리 — 1차는 5분 뒤 1회, 2차는 5분 간격 최대 2회(2회 중 N회 시도) 재시도·최종 실패 안내) */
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
