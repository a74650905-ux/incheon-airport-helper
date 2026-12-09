# 배포 기록 — ✈️ 인천공항 출국 도우미

## v21 (2026-12-09 저녁) — 푸터에 Korea Travel Hub 링크 추가 · **배포 완료(9134bef)**

`https://korea-travel-hub.pages.dev/`(외국인용 영문 한국 여행 가이드 — eSIM·입국·서울)가 Cloudflare Pages에 라이브되면서, 이 앱과 `kdrama-korean-audio` 두 곳에서 상호 연결했습니다.

### 바꾼 것

| 파일 | 내용 |
|---|---|
| `source/src/components/SiteFooter.tsx` | 모든 탭 하단 푸터 맨 위에 `footer-travel` 링크 추가(`target="_blank"`·`rel="noopener noreferrer"`) — 제목 'Korea Travel Hub' + 한 줄 설명 + 외부 링크 아이콘 |
| `source/src/i18n.tsx` | `footer.travelDesc` 한/영 문구 추가(ko: 외국인 친구에게 보내는 영문 가이드 · eSIM·인천공항·서울 / en: First-Korea-trip guide · eSIM, airport, Seoul) |
| `source/src/index.css` | `.footer-travel` 스타일 — 11.5px 2줄, 1px 연한 테두리, 흰 배경(카드 박스 없이 한 줄 행) |
| `index.html` · `assets/index-DoGsjagc.js` · `assets/index-3F1lRroZ.css` | vite 빌드 산출물 |

- 빌드 전 소스와 배포본이 같은지 먼저 확인했습니다: 수정 없이 빌드한 산출물이 v20 배포본과 **같은 해시**(`index-x5rD0oaN.js`·`index-BNhllSpi.css`)로 재현됨.
- 로컬 커밋(`Pickle`) → 딸기 390px 사전 검수 PASS → 푸시(9134bef) 순서로 진행했습니다.

### 검증 (라이브 `https://a74650905-ux.github.io/incheon-airport-helper/` · Chromium 390×844 DPR2)

| 항목 | 결과 |
|---|---|
| Pages 빌드 | 9134bef · status `built`(11:35:55Z) · `last-modified` 일치 · CDN `age: 0` |
| 링크 렌더 | ko·en 모두 `https://korea-travel-hub.pages.dev/` · 폭 354px · 높이 55px · 우측 372px |
| 가로 넘침 | `scrollWidth 390 = clientWidth 390`, 뷰포트를 넘는 요소 0건(ko/en, `출국 준비` 탭 포함) |
| 콘솔·예외 | **0건**(라이브) |
| 실제 클릭 | 새 탭으로 `https://korea-travel-hub.pages.dev/#/hub` 열림(제목 'Korea Travel Hub — eSIM, Incheon Airport guide, tours & stays') |

- 스크린샷: `work/shots/live-air-ko-footer.png` · `live-air-en-footer.png` · `live-air-checktab.png` · 수정 전 `before-airport-full.png`
- 같은 작업으로 `kdrama-korean-audio` 1·2·3권·errata에도 배너/푸터 링크를 넣었습니다(커밋 `55355e3`).

## v20 (2026-12-08 저녁) — 제휴 타일에 아고다·트립닷컴 추가 · **배포 완료(e727a29)**

승희 님 확정안(`1️⃣ 아고다·트립닷컴 둘 다 세시간전 링크로 먼저 붙여서 검은망고 보내고, 승인 후 트립닷컴만 직접 링크로 갈아끼우기`)에 따라, 세시간전 스튜디오(`https://3hoursahead.com/ko/studio`, AID `159357`)에서 **상시 링크 2종을 새로 발급**해 홈과 `출국 준비` 탭에 붙였습니다. 기존 발급분에는 아고다 11/17 오사카 난바 특정 호텔 링크만 있어 범용 링크가 없었습니다.

### 새 제휴 링크 (2026-12-08 발급)

| 상품 | 단축 링크 | 리다이렉트 최종 | 트래킹 | 수익률(Rookie) |
|---|---|---|---|---|
| 아고다 (한국어 메인) | `https://3ha.in/r/1036583` | `https://www.agoda.com/ko-kr/?cid=1917980&tag=159357_1036583&pcs=1&pslc=1` | 1일 (PC·모바일웹·앱) | 호텔 3.5% → **12/31까지 4.2%** 상향 |
| 트립닷컴 (한국어 메인) | `https://3ha.in/r/1036591` | `https://kr.trip.com/?Allianceid=4869586&SID=79540042&trip_sub1=159357_1036591` | PC·모바일웹 30일 / 앱 7일 | 호텔 3.5% · 항공 1.05% · 투어 2.8% |

- 아고다: 숙소 외 상품(항공·패키지·액티비티·렌터카)은 판매수익 미인정, 쿠폰 적용 건은 1.75%. 링크 자체 만료일은 없고(상시), 커미션 상향 프로모션만 2026-12-31 23:59 종료.
- 트립닷컴: 트립코인·쿠폰 사용액 제외 금액 기준, 중국 내 항공권·크루즈·프라이빗 투어 제외. 현재 커미션 상향 프로모션 없음(항공/렌터카/일본 입장권 할인 쿠폰 프로모션만 ~12/31).
- 기존 3종(`974302` eSIM · `974294` 라운지 · `974313` 직통열차)은 그대로.

### 바꾼 것

| 파일 | 내용 |
|---|---|
| `source/src/components/PartnersSection.tsx` | `PARTNER_URLS`·`PARTNER_KEYS`·`PARTNER_ICONS`·`ORDER` 에 `agoda`·`trip` 추가(5종, 목록 순서 숙소→항공→라운지→직통열차→eSIM). `HomePartners` 는 eSIM 전폭 → 라운지·직통열차 2단 → 아고다·트립닷컴 2단 |
| `source/src/components/Icons.tsx` | 숙소용 `BedIcon` 추가(트립닷컴은 기존 `PlaneIcon`) |
| `source/src/i18n.tsx` | `partner.agoda`·`agodaDesc`·`trip`·`tripDesc`·`agodaHomeDesc`·`tripHomeDesc` 추가, `partner.title`·`dash.partners` 문구 갱신. EN 아고다 제목은 카드 폭에서 단어가 쪼개져(`Ago/da`) `Agoda` 로 줄임 |
| `source/src/index.css` | 제휴 전용 뮤트 파스텔 `hub-teal`(아고다)·`hub-sky`(트립닷컴) 추가 |
| `index.html` · `assets/index-x5rD0oaN.js` · `assets/index-BNhllSpi.css` | 위 변경이 반영된 새 빌드(중간 빌드 산출물은 커밋에서 제외) |

### 검증 (로컬 `python3 -m http.server` + Chromium 390×844 DPR2 · ko-KR 모바일)

| 항목 | 결과 |
|---|---|
| 홈 카드 5장 | eSIM 354×54 전폭 · 라운지/직통열차/아고다/트립닷컴 173×54 2단, 섹션 높이 190→**252px** |
| 가로 넘침 | `scrollWidth 390 = clientWidth 390`, 뷰포트를 넘는 요소 0건 (ko/en, 출국 준비 탭 포함) |
| 페이지 예외 | 0건 (콘솔 오류는 로컬 오리진 CORS 거부만) |
| 출국 준비 `#partners` | 5장(62px 행) · 제목 '숙소 · 항공 · 라운지 · 직통열차 · eSIM' · 고지문·안내문 유지 |
| 실제 클릭 | 5장 모두 새 탭으로 열리고 추적 파라미터 유지 — eSIM `product_info.html?…trid=159357_974302` · 라운지 `…644` · 직통열차 `klook.com/ko/activity/1163-…aff_pid=159357_974313` · 아고다 `agoda.com/ko-kr/?cid=1917980&tag=159357_1036583` · 트립닷컴 `kr.trip.com/?Allianceid=4869586&SID=79540042&trip_sub1=159357_1036591` |
| 720px 이상 | 3열(276~322px) · 넘침 0 |
| 타입 검사 | `tsc --noEmit` 통과 · 번들에 인증키 없음 |

- 스크린샷: `downloads/airport-ga4/home-affiliate-5items-390.png` · `home-affiliate-5items-full-390.png` · `home-affiliate-5items-390-en.png` · `check-tab-partners-5items-390.png`
- `policies/pre-deploy-qa-policy.md` 에 따라 **딸기(@gang51) 390px 사전 검수 PASS** 판정 후 배포했습니다.

### 라이브 배포 · 검증 (2026-12-08 17:5x~18:0x KST)

| 항목 | 결과 |
|---|---|
| 푸시 | `main` `9a9a0c5..e727a29` (5434c77 기능 커밋 + e727a29 배포 기록) → `origin/main` 반영 |
| GitHub Pages 빌드 | 커밋 `e727a293a105c04cd37d552118e80defcca4746c` · `status: built` (2026-12-08T08:57:05Z) · `error: null` |
| 라이브 번들 | `https://a74650905-ux.github.io/incheon-airport-helper/` 가 `./assets/index-x5rD0oaN.js` · `./assets/index-BNhllSpi.css` 서빙 |
| 홈 5종 카드 | `미리 예약해 두면 편해요` + `제휴` 태그 · 카드 5장(eSIM 354×54 전폭, 나머지 173×54 2단) · 아이콘 5/5 · 텍스트 넘침 0 |
| 카드 링크 | eSIM `974302` · 라운지 `974294` · 직통열차 `974313` · 아고다 `1036583` · 트립닷컴 `1036591` — 모두 `https://3ha.in/r/…`, `target=_blank`, `rel="noopener noreferrer sponsored"` |
| 콘솔·예외 | 콘솔 메시지 0건 · 페이지 예외 0건 · 요청 실패 0건 · 4xx·5xx 0건(응답 24건) |
| 가로 넘침 | `scrollWidth 390 = clientWidth 390`, 뷰포트를 넘는 요소 0건 |
| GA4 | `gtag/js?id=G-14RZ1D515N` HTTP **200** · `/g/collect` HTTP **204** 2건(page_view + user_engagement) |

- 검증 환경: Chromium headless 390×844 · DPR2 · ko-KR 모바일 UA(SM-F731N).
- 스크린샷: `downloads/airport-ga4/live-home-5items-390.png`(뷰포트) · `live-home-5items-390-full.png`(전체) · `live-home-5items-390-section.png`(섹션)

## v19 (2026-12-08 오후) — 홈 상단 6개 타일 아래 '미리 예약해 두면 편해요' 제휴 타일 · **배포 완료(94725f1)**

승희 님 지시("체크리스트 바로 밑에 제휴 링크")가 이어서 **"체크리스트 위쪽, 상단 6개 메뉴 타일 바로 아래"**로 확정되고 "링크 살아 있는지도 확인"이 추가된 건입니다. 제휴 클릭이 목적이라 체크리스트보다 먼저 보이게 올렸습니다.

### 바꾼 것

| 파일 | 내용 |
|---|---|
| `source/src/components/PartnersSection.tsx` | `HomePartners` 추가 — 기존 `PARTNER_URLS`·`PARTNER_KEYS`·`PARTNER_ICONS` 를 그대로 쓰고 카드만 2단(대표 eSIM 1줄 + 라운지·직통열차 반씩)으로 축소 |
| `source/src/components/HomeHub.tsx` | 6개 타일 그리드와 `hub-check`(공항 출발 전 준비) 사이에 `<HomePartners />` 배치 |
| `source/src/i18n.tsx` | `partner.homeTitle`(미리 예약해 두면 편해요) · `partner.homeTag`(제휴) · `partner.esimHomeDesc` · `partner.loungeHomeDesc` · `partner.trainHomeDesc` 추가. 링크·`rel`·대가성 고지문(`partner.disclosure`)은 기존 문구 그대로 |
| `source/src/index.css` | `.hub-partners*` 스타일 — 타일과 같은 뮤트 파스텔(`hub-blue`·`hub-amber`·`hub-indigo`) 재사용, 390px 2단 / 720px 이상 3열 |
| `index.html` · `assets/index-BkAfv416.js` · `assets/index-BUTLeaN4.css` | 위 변경이 반영된 새 빌드. 참조하지 않는 중간 빌드 산출물은 커밋에서 제외 |

- 홈 카드에는 **가격·상품명 대신 짧은 설명만** 넣었습니다(가격이 바뀌면 홈에 틀린 값이 남으므로). 정확한 상품·가격·환불 규정은 카드를 눌러 이동한 제휴사 페이지에서 확인됩니다.
- `출국 준비` 탭 하단의 기존 `PartnersSection`(3종 목록 + `partner.note`)은 그대로 둡니다.

### 제휴 링크 3종 실제 접속 확인 (2026-12-08 16:5x KST)

| 링크 | 리다이렉트 · 최종 | 상태 | 판매 |
|---|---|---|---|
| `https://3ha.in/r/974302` (eSIM) | `3hoursahead.theloungemembers.com/...product_info.html?sale_channel_product_uid=646&trid=159357_974302` | 200 | **더라운지 eSIM (3GB)** 9,900원(정가 13,300원) · 구매하기 노출 |
| `https://3ha.in/r/974294` (라운지) | `...product_info.html?sale_channel_product_uid=644&trid=159357_974294` | 200 | **국내 공항 라운지 이용권** 35,000원(정가 60,000원) · 구매하기 노출 · T2 마티나 골드 불가 문구 유지 |
| `https://3ha.in/r/974313` (직통열차) | `klook.com/ko/activity/1163-...arex-train-incheon/?aid=15500&aff_pid=159357_974313...` | 200(브라우저) / 403(curl, 클룩 봇 차단) | **AREX 인천국제공항 공항철도 바우처** ₩11,500(정가 ₩13,000) · '옵션 선택' 노출 |

- 브라우저에서 홈 eSIM 카드를 실제 클릭 → 새 탭이 `product_info.html?sale_channel_product_uid=646&trid=159357_974302` 로 열림(추적 파라미터 유지).

### 검증 (로컬 `python3 -m http.server` + Chromium 390×844 DPR2 · ko-KR 모바일)

| 항목 | 결과 |
|---|---|
| 가로 넘침 | `scrollWidth 390 = clientWidth 390` · 뷰포트를 넘는 요소 0건 (ko/en) |
| 페이지 예외 | 0건 |
| 콘솔 오류 8건 | 전부 로컬 오리진(127.0.0.1)에서 공공데이터 프록시 CORS 거부 — 프록시는 `Origin: https://a74650905-ux.github.io` 만 `access-control-allow-origin` 을 주고 로컬 오리진에는 주지 않음(curl로 확인). 라이브 도메인에서는 발생하지 않는 로컬 전용 오류 |
| 섹션 위치 | 타일 그리드 bottom 743 → 제휴 top 761(18px) → bottom 950 → 체크리스트 top 972(22px), 섹션 높이 **190px** |
| 카드 | eSIM 354×54(전체 폭) · 라운지 173×54 · 직통열차 173×54 / EN 은 70px 로 라운지 제목 2줄에서도 좌우 높이 동일 |
| 720px | 3열(216px×3) · 넘침 0 · '바로가기' 글자는 화살표만 남김 |
| 출국 준비 탭 회귀 | `#partners` 제휴 3종·고지문·안내문 그대로, 넘침 0 |

- 스크린샷: `downloads/airport-ga4/home-affiliate-390.png` (타일 마지막 줄~제휴~체크리스트) · `home-affiliate-full-390.png` (전체 스크롤) · `home-affiliate-390-context.png` · `home-affiliate-390-en.png` · `home-affiliate-720.png` · `check-tab-partners-390.png`
- `policies/pre-deploy-qa-policy.md` 에 따라 딸기(@gang51) 390px 사전 검수를 먼저 받아 **PASS** 판정을 받은 뒤 배포했습니다(아래).

### 라이브 배포 · 실서비스 검증 (2026-12-08 17:1x KST)

- 푸시: `003f944..94725f1 main -> main` → GitHub Pages 빌드 `built`(커밋 `94725f1`, 2026-12-08 08:10:38 UTC)
- 라이브 HTML 이 새 빌드 자산(`assets/index-BkAfv416.js` 200·284,467바이트 / `assets/index-BUTLeaN4.css` 200·62,946바이트)을 참조, index.html 200(19,060바이트)

| 항목 | 결과 (라이브 https://a74650905-ux.github.io/incheon-airport-helper/ · Chromium 390×844 DPR2 ko-KR 모바일) |
|---|---|
| 콘솔 오류·경고 / 페이지 예외 / 실패 요청 | **0 / 0 / 0** (콘솔 메시지 총 0건) |
| 4xx·5xx 응답 | **0건** (응답 22건 전부 2xx·3xx) |
| GA4 `gtag/js?id=G-14RZ1D515N` | **HTTP 200** |
| GA4 `/g/collect` | **HTTP 204** (`en=page_view`) |
| 제휴 섹션 렌더 | 제목 '미리 예약해 두면 편해요' · 태그 '제휴' · 카드 3장(eSIM 전체 폭 354×54 · 라운지 173×54 · 직통열차 173×54) · 대가성 고지문 표시 |
| 링크 | eSIM `3ha.in/r/974302` · 라운지 `3ha.in/r/974294` · 직통열차 `3ha.in/r/974313`, `rel="noopener noreferrer sponsored"`·`target="_blank"` 유지 |
| 가로 넘침 | `scrollWidth 390 = clientWidth 390`, 뷰포트를 넘는 요소 **0건** |
| 위치 | 타일 그리드 bottom 743 → 제휴 top 761(18px) → bottom 950 → 체크리스트 top 972(22px), 섹션 높이 190px (로컬 검증값과 동일) |

- 라이브 스크린샷: `downloads/airport-ga4/live-home-affiliate-390.png`(첫 화면) · `live-home-affiliate-390-inview.png`(제휴 섹션 전체 보임) · `live-home-affiliate-390-full.png`(전체) · `live-home-affiliate-section-390.png`(섹션 크롭)

## v18 (2026-12-08 오후) — 방문 통계 GA4 도입 · 개인정보 안내 문구 정정 · **배포 완료**

승희 님 지시로 방문 통계(GA4)를 붙이고, 그에 맞춰 "개인정보를 수집하지 않습니다"라는 푸터 문구를 사실에 맞게 고쳤습니다. 화면 구조·데이터 호출·제휴 링크·SEO 메타는 그대로입니다.

### 바꾼 것

| 파일 | 내용 |
|---|---|
| `source/index.html` · `index.html` | `<head>`에 GA4 측정 태그 `G-14RZ1D515N` 추가 (`gtag.js` async + `dataLayer`/`gtag('config')` 인라인) |
| `source/src/i18n.tsx` | `footer.privacy` — `개인정보를 수집하지 않습니다 · 출국 준비 체크리스트는 이 브라우저에만 저장됩니다.` → `로그인·개인정보 입력 없음 · 방문 통계 GA4 사용 · 체크리스트 기기 저장` (EN 동일 취지) |
| `index.html` | FAQ 구조화 데이터(JSON-LD)와 화면 FAQ 답변의 개인정보 문구를 GA4 사실에 맞춰 수정 |
| `assets/index-BVos8OqQ.js` | 위 문구가 반영된 새 번들 |

### 검증 (2026-12-08 14:1x KST · 라이브 https://a74650905-ux.github.io/incheon-airport-helper/ · Chromium 390×844 DPR2 · ko-KR 모바일 UA)

| 항목 | 결과 |
|---|---|
| 콘솔 메시지 · 페이지 예외 · 실패 요청 | 0 / 0 / 0 |
| 라이브 응답 4xx·5xx | 0건 |
| `gtag/js?id=G-14RZ1D515N` | **200** · `dataLayer` 5개 · `typeof gtag === "function"` |
| `/g/collect` | **204** ×2 (page_view · engagement, `sr=390x844`) |
| 하단 푸터 | 문구 그대로 1줄 렌더(rect 1개 · 높이 17.84px = line-height 1줄 · 폭 354px, 넘침 없음) |
| 가로 넘침 | `scrollWidth 390 = clientWidth 390` · 넘치는 요소 0건 |
| 번들 참조 | `./assets/index-BVos8OqQ.js` · `index-D7GqQ-22.css` |

- 스크린샷: `downloads/airport-ga4/live-ga4-390.png` (홈) · `live-ga4-390-bottom.png` (푸터 보이는 하단) · `live-ga4-390-footer.png` (푸터 문구) · `live-ga4-390-full.png` (전체)
- 딸기(`@gang51`) 390px 사전 검수 **PASS** 후 배포했습니다.

### 배포 (2026-12-08 14:1x KST)

| 항목 | 결과 |
|---|---|
| push | `f1ad93a..f9fe824  main -> main` (커밋 3건 `bc7b402`·`2f30b2c`·`f9fe824`) |
| GitHub Pages 빌드 | `status: built` · commit `f9fe824` · 2026-12-08T05:16:06Z 시작 18.2초 |
| 라이브 `index.html` | 200 · 19,060 B · `G-14RZ1D515N` 2회 · `assets/index-BVos8OqQ.js` 참조 |
| `assets/index-BVos8OqQ.js` | 200 · 282,726 B (로컬과 동일) |
| `assets/index-D7GqQ-22.css` | 200 · 60,751 B (로컬과 동일) |

## v17 (2026-12-08 새벽) — 홈 6타일·탭 색감 뮤트 톤다운 · **배포 완료**

승희 님 지시("알록달록은 나쁜지 않은데, 톤이 너무 원색이야")에 따라 **메뉴별 6색 구분은 유지하면서 채도만 낮췄습니다.** 화면 구조·문구·데이터 호출·제휴 링크·SEO(`index.html`·`i18n.tsx`)는 그대로입니다.

### 바꾼 것 (`source/src/index.css` · `source/src/components/HomeHub.tsx`)

| 위치 | 이전 (원색) | 지금 (뮤트) |
|---|---|---|
| 공항버스 | `#2563eb` 진파랑 + 흰 아이콘 | 더스티 스카이 — 아이콘 `#35617e` / 틴트 `#dcebf4` |
| 공항철도 | `#4338ca` 진남 | 소프트 라벤더 — `#565084` / `#e5e1ef` |
| 주차장 | `#7c3aed` 진보라 | 차분한 슬레이트 — `#4c5a68` / `#e1e8ee` |
| 시설 안내 | `#d97706` 황토 | 웜 샌드 — `#7c6542` / `#f1e7d5` |
| 출국 준비 | `#059669` 쨍초록 | 세이지 민트 — `#4d6f5b` / `#dfebdf` |
| 날씨·라운지 | `#e11d48` 핫핑크 | 로즈 뮤트 — `#8d5f5a` / `#f2e2df` |

- **카드**: 1.5px 원색 테두리 → 1px 틴트 테두리, 배경은 `#fff → 아주 연한 톤` 그라데이션(예: `#f2f8fc`), 그림자는 카드별 유색 광채를 뺀 중성 그림자로.
- **아이콘 박스**: 원색면 + 흰 아이콘 → **연한 파스텔 틴트 박스 + 차분한 딥톤 아이콘**(1px 틴트 테두리·안쪽 하이라이트). 스트로크는 `1.75 → 2`로 또렷하게.
- **상세 탭 상단 필**(`subhead-pill`): 진한 원색 면 + 흰 글자 → 탭별 뮤트 틴트 + 딥톤 글자(예: 공항버스 `#e8f0f6`/`#33576f`). 6색 구분은 그대로.
- **포인트 컬러**: `#0052cc`(로열블루) → `#2f5d8a`(더스티 스틸블루). 메터·포커스 링·`다음` 태그·주차장 예약 버튼이 같은 톤으로 따라갑니다(`rgba(0,82,204,…)` → `rgba(47,93,138,…)`, hover `#274d72`).
- **상태 색은 유지** — 주차 `여유/보통/혼잡` 점(`--ok`·`--warn`·`--danger`), 상단 `실시간` 점, 경고 안내는 그대로입니다.

### 검증 (2026-12-08 02:5x KST · 로컬 127.0.0.1 + Chromium 390×844 DPR2 · ko-KR/Asia-Seoul)

| 항목 | 결과 |
|---|---|
| `tsc --noEmit` · `vite build` | 통과 · `index-3PUYf9AE.js` 268.73 kB · `index-D7GqQ-22.css` 60.74 kB |
| 콘솔 에러 · 페이지 예외 · 실패 요청 | 0 / 0 / 0 |
| 가로 넘침 | 홈·버스·철도·주차·시설·준비·EN 홈 모두 `scrollWidth 390 = clientWidth 390` |
| 홈 배지 6개 | 잘림 0건(가장 긴 `4,202면 · 여유` 88px) |
| 아이콘 대비(딥톤/틴트) | 4.27~5.72:1 — 그래팩 기준 3:1 이상 |
| 768px | 카드 3열·아이콘&배지 한 줄 배치, 배지 잘림 0, 넘침 0 |
| SEO 헤드 | title 27자 · description 79자 · canonical 1 · og 10 · twitter 5 · JSON-LD `WebSite`/`WebApplication`/`FAQPage` 그대로 |
| JS 끈 화면 | 본문 2,205자 · h1 `인천공항 출국 도우미` 그대로 |
| 번들 | 인증키·토큰 0건 |

- 스크린샷: `downloads/seo-qc/airport-muted-home.png` · `-home-top.png` · `-home-en.png` · `-home-768.png` · `-bus/-train/-parking/-facility/-check.png` · `-check-card.png` · `-nojs.png`
- 이전 빌드 자산(`index-c4KpEXi6.js`·`index-CVbBpuK1.css` 등)은 HTML 10분 캐시 대응으로 그대로 두었습니다.
- 딸기(`@gang51`) 390px 사전 검수 **PASS** 후 배포했습니다.

### 배포 (2026-12-08 03:0x KST)

| 항목 | 결과 |
|---|---|
| push | `9e27e7b..430b4fb  main -> main` (원격 HEAD `430b4fb`) |
| GitHub Pages 빌드 | `status: built` · commit `430b4fb` · 2026-12-07T18:01:49Z(03:01:49 KST) 시작 23.8초 |
| 라이브 `index.html` | 200 · 18,756 B (로컬과 동일) · `assets/index-3PUYf9AE.js`·`index-D7GqQ-22.css` 참조 |
| `assets/index-D7GqQ-22.css` | 200 · 60,751 B (로컬과 동일) |
| `assets/index-3PUYf9AE.js` | 200 · 282,748 B (로컬과 동일) |
| `robots.txt`·`sitemap.xml`·`og-image.png`·`favicon.svg` | 200 · 508 / 295 / 45,907 / 491 B |
| 라이브 390px 콘솔·예외·실패요청 | **0 / 0 / 0** (홈·버스·철도·주차·시설·준비 6탭 이동 전체) |
| 라이브 390px 가로 넘침 | 0 (`scrollWidth` = `clientWidth`) |
| 라이브 실데이터 | 버스 178노선 · 철도 210편(운행일 2026-12-08) · 주차 T1 4,370면·10곳 · 시설 1,002곳 · 날씨 14도시 |
| 체크리스트 토글 | 2/10(20%) → 3/10(30%) → 되돌림 정상 |

- 라이브 스크린샷: `browser/v17-live-390-home-2026-12-08-030432.png` · `browser/v17-live-390-check-2026-12-08-030525.png`

## v16 (2026-12-08 새벽) — 검색·AI 노출(SEO·AEO·GEO) 보강 + 딸기 검수 P1·P2·P3 반영 · **배포 완료**

React SPA 라서 JS를 실행하지 않는 크롤러(네이버 예티, GPTBot·ClaudeBot·PerplexityBot 등)가 빈 `<div id="root"></div>`만 읽던 문제를 고쳤습니다. 이어 딸기(`@gang51`) 사전 검수 보고서(`0-qa-seo-aeo-geo-airport-dolbom.md`, 2026-12-08 01:3x)의 P1·P2·P3를 반영해 배포했습니다. 화면 UI·데이터 호출·제휴 링크는 그대로입니다.

### 바꾼 것

| 파일 | 내용 |
|---|---|
| `source/index.html` | title **27자**(`인천공항 출국 도우미 — 공항버스·주차·출국 준비`)·description **79자**(핵심 앞배치), `robots` 메타, canonical, Open Graph 10종(og:image 포함)·Twitter 카드 5종(`twitter:image:alt` 추가), JSON-LD 1블록(`WebSite`·`WebApplication`·`FAQPage`), `<noscript>` 정적 요약 + FAQ 7문항(2,205자) |
| `source/index.html` — 검수 P1 | JSON-LD `featureList`·`<noscript>` 본문에 남아 있던 **`0원 맞춤` 2곳 삭제** → `맞춤 출국 동선`(12/6 삭제 요청분. 라이브 번들 문구와 일치) |
| `source/index.html` — 검수 P3 | 보조배터리 FAQ를 **ICAO 확정(2026-03-27)·국내 시행(2026-04-20) 구분**으로 정밀화 — JSON-LD와 noscript 같은 문장 |
| `source/src/i18n.tsx` | 런타임 `document.title` 이 짧은 제목으로 `<title>` 을 덮어쓰던 것을 index.html 과 같은 문장으로 통일 (ko/en) |
| `source/public/robots.txt` | 전체 허용 + Yeti·Googlebot·GPTBot·OAI-SearchBot·ChatGPT-User·ClaudeBot·PerplexityBot·Google-Extended 명시 허용 + Sitemap 줄 |
| `source/public/sitemap.xml` | 라이브 URL 1건, lastmod 2026-12-08 |
| `source/public/og-image.png` | 1200×630 공유 카드(곤색 바탕 · 순백 큰 볼드) |
| 루트 `index.html`·`robots.txt`·`sitemap.xml`·`og-image.png` | 위 빌드 결과 반영 |

### 빌드

- `tsc --noEmit` 통과, `vite build` → `index.html` 18,756 B(전 1,085 B) · `assets/index-c4KpEXi6.js` 282,734 B · `assets/index-CVbBpuK1.css` 60,433 B(그대로).
- 새 JS 해시는 `index-D8j8LSdI` → (1차) `index-DUyaHafb` → (검수 반영) **`index-c4KpEXi6`**. 이전 빌드 파일은 10분 HTML 캐시 대응으로 그대로 남겼습니다.
- `robots.txt`·`sitemap.xml`·`og-image.png` 는 `source/public/` 에서 vite 가 dist 루트로 복사합니다.

### 검증 (2026-12-08 01:4x KST · 로컬 127.0.0.1 서버 + 라이브 GitHub Pages · Chromium 390×844 DPR2 · ko-KR/Asia-Seoul)

| 항목 | 결과 |
|---|---|
| 콘솔 에러 · 페이지 예외 · 실패 요청 | 0 / 0 / 0 |
| 가로 넘침 | 0 (`scrollWidth` 390 = `clientWidth` 390) |
| 홈 타일 → 공항버스·공항철도·주차장·시설 안내·출국 준비 | 5개 모두 클릭·렌더 정상, 화면 깨짐 없음 |
| JS 끈 크롤러 화면 | 본문 2,205자, h1 `인천공항 출국 도우미`, FAQ 7문항 그대로 읽힘, **`0원 맞춤` 0건** |
| 헤드 | title 27자 · description 79자 · canonical 1 · og 10 · twitter 5(`twitter:image:alt` 포함) · JSON-LD `WebSite`/`WebApplication`/`FAQPage` |
| 구조화 데이터 ↔ 본문 | FAQ 7문항 Q/A 14건 전부 noscript 본문과 문자열 일치(JSON 파싱 정상) |
| `robots.txt`·`sitemap.xml`·`og-image.png` | 로컬·라이브 모두 200 · 508 B / 295 B / 45,907 B |
| 라이브 자산 | `assets/index-c4KpEXi6.js` 200(282,734 B) · `assets/index-CVbBpuK1.css` 200(60,433 B) — 흰 화면 위험 없음 |
| 인증키·개인정보 | `DATA_GO_KR_KEY`·`serviceKey`·`Bearer`·`api_key`·이메일·전화번호 0건 |

- 로컬 검증에서는 운영 Worker 가 **배포 오리진만 CORS 허용**해서, 미리 받아 둔 실시간 응답(fixtures: 버스·철도·주차·시설·날씨)을 라우트에서 대신 응답시켰습니다. 앱 코드와 파싱 경로는 그대로이고, 배포 후 라이브에서 한 번 더 확인해야 합니다.
- 스크린샷: `downloads/seo-qc/airport/01-home.png` ~ `06-check.png`, JS 끈 화면 `99-nojs.png`

### 배포 상태

- **배포 완료** — `5bb0066..1e7f743` push (2026-12-08 01:4x KST), GitHub Pages 빌드 `built`.
- 라이브 실측: `https://a74650905-ux.github.io/incheon-airport-helper/` 200(18,756 B), 홈·공항버스·공항철도·주차장·출국 준비 탭 모두 렌더 정상(실시간 데이터 177개 노선 수신), 콘솔 에러·실패 요청 0, 가로 넘침 0.
- 스크린샷: `downloads/seo-qc/live/airport-01-home.png` ~ `airport-05-check.png`, JS 끈 화면 `airport-99-nojs.png`.
- 남은 일(사람 손 필요): Google Search Console·네이버 서치어드바이저·Bing 웹마스터도구에 `sitemap.xml` 직접 제출. 프로젝트 페이지라 호스트 루트 `robots.txt`가 없어 `Sitemap:` 지시가 읽히지 않습니다(딸기 P2-2).

## v15 (2026-12-07 새벽) — 딸기 교차 검수 P1·P2·P3 반영 (항공사-터미널 불일치 · 홈 배지 잘림 · 출국장 문구)

승희 님이 고르신 v2 교차 검수 추가 수정 3건입니다. 기능·데이터 호출·제휴 링크는 그대로이고, 손댄 곳은 `DepartureFlow.tsx`·`HomeHub.tsx`·`i18n.tsx`·`index.css` 네 파일입니다.

### P1 — 항공사와 터미널이 어긋나던 문제 (`components/DepartureFlow.tsx`)

- 원인: 요약은 **고른 항공사의 터미널**(`airline.terminal`), 01·02·04·05단계는 **상단 전역 터미널**(`terminal`)을 읽어서, 홍콩항공(T1)을 고른 뒤 상단 `T2`를 누르면 요약만 `홍콩항공 · 제1터미널`로 남고 본문은 제2터미널 동선이 됐습니다(대한항공 T2 → T1도 같은 구조).
- 수정: 터미널을 **한 값으로 고정**했습니다. `pickedAirline`(고른 항공사)과 `terminal`이 다르면 `airline`은 `null`로 계산해 요약·01·04·05가 모두 상단 터미널 기준으로 그려집니다. 동시에 `useEffect`가 항공사 선택을 풀고(`setAirlineCode('')`), **한 줄 안내**를 띄웁니다 — `제2터미널로 바꿔서 홍콩항공 선택을 풀었습니다. 이 터미널 항공사를 다시 골라 주세요.`(EN `Switched to Terminal 2, so the Hong Kong Airlines selection was cleared — it does not depart from this terminal. Pick an airline again.`) 색은 기존 경고 톤(`#fdf3e7` / `#8a4b00`), 클래스는 새 `.flow-notice` 하나뿐입니다.
- 안내는 **풀린 터미널에 묶어** 보관합니다(`{airline, terminal}`). 항공사를 다시 고르면 바로 사라지고, 다른 터미널로 또 바뀌면 지워져서 예전 터미널 안내가 남지 않습니다.
  - 첫 구현은 `else { setClearedAirline(null) }` 로 두는 바람에 안내가 뜨자마자 다음 렌더에서 지워졌습니다(라이브 확인에서 발견 → `a432fcd`에서 수정). 지금은 안내를 지우는 조건이 "터미널이 또 바뀐 경우"뿐입니다.
- **탑승구 선택도 터미널이 바뀌면 비웁니다**(`useEffect(..., [terminalId])`). 탑승구 목록은 터미널별 시설정보에서 만들기 때문에, T1에서 고른 탑승구가 T2 동선 06단계에 남는 것을 막았습니다.
- 항공사 선택 시 터미널이 따라가는 기존 동작(`pickAirline → setTerminal`)은 그대로입니다.

### P2 — 390px 홈 배지 잘림 (`components/HomeHub.tsx` · `index.css`)

- 원인: `.hub-badge { max-width: 58%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis }` — 390px 2열 카드의 안쪽 폭(≈136px)에서 배지가 쓸 수 있는 글자 폭이 60px 남짓이라 `2,869면 · 보통`(69px)과 영문 `2,900 spaces · Moderate`(128px)·`2,883 All-stop`(73px)이 잘렸습니다.
- 수정 ①(CSS): `.hub-badge` `max-width: 58% → 100%`, `min-width: 0`. **720px 미만에서는 `.hub-card-top`을 세로 배치**로 바꿔 배지를 아이콘 아래 줄에 오른쪽 정렬로 내리고 카드 폭 전체(≈128px)를 쓰게 했습니다(폰트 11px·패딩 4/8px). 720px 이상은 지금처럼 아이콘 옆 한 줄입니다(1920 실측 `flex-direction: row`, 배지 위치 그대로).
- 수정 ②(문구): 영문 주차 배지만 `3,599 spaces · Plenty` → **`3,599 · Plenty`**(타일 설명이 이미 `Live spaces · booking · valet`). 상태 말은 앱 공통 표기(`parking.rateSafe/rateWarn/rateDanger/rateOff` = 여유/보통/혼잡/미운영 · Plenty/Filling/Full/Closed)를 쓰도록 바꿔, 예전 홈 전용 `Moderate`/`Crowded` 중복 표기도 없앴습니다. 국문 `3,599면 · 여유`는 그대로입니다.
- 실측(iframe 390 / 360, 스크롤바 때문에 실제 레이아웃 폭 375 / 345px): KO·EN **배지 6개 모두 `scrollWidth == clientWidth`(잘림 0건)**, 문서 가로 넘침 0(`scrollWidth = clientWidth`). 가장 긴 배지는 KO `3,599면 · 여유` 85px, EN `05:20 All-stop` 89px.

### P3 — 출국장 문구 (`i18n.tsx`)

- 체크인과 출국장이 같은 3층이라 "올라가"가 어색하던 문장을 고쳤습니다.
  - `flow.step5Detail` `3층 출국장으로 올라가 …` → **`3층 출국장으로 이동해 …`**
  - `flow.step5DetailGate` `3층 출국장 {n}번으로 올라가 …` → **`3층 출국장 {n}번으로 이동해 …`**
  - EN `Go up to the 3F departure hall…` → **`Head to the 3F departure hall…`**, `Go up to security gate {n} on 3F…` → **`Head to security gate {n} on 3F…`**
- 저장소 전체에서 `올라가/내려가/Go up` 표현은 이 두 문장이 전부였습니다.

### 배포·검수 (2026-12-07 02:1x~02:2x KST, 라이브 https://a74650905-ux.github.io/incheon-airport-helper/?v=3)

- `tsc --noEmit` 통과, 빌드 `assets/index-D8j8LSdI.js` · `index-CVbBpuK1.css`. 번들에 `DATA_GO_KR_KEY`·`serviceKey`·`Bearer` 0건, 프록시 주소(`incheon-airport-proxy.incheon-airport-helper.workers.dev`)와 제휴 링크 3종(`3ha.in/r/974294`·`974313`·`974302`) 그대로.
- 커밋 `f4ef8bb`(P1·P2·P3) → `a432fcd`(안내가 바로 지워지던 문제) → `99ff1a9`(검증용 미리보기 삭제).

| 검증 | 결과 |
|---|---|
| 홍콩항공(HX) 선택 → 상단 T2 (KO·EN·390·1920) | 요약 사라지고 안내 한 줄, 01 `제2터미널 3층 항공사 카운터`(카운터 K01~K05 표기 없음), 02 `스카이팜 약국 · 제2여객터미널 출국장 3층 중앙`, 04 `무료`, 05 `3층 출국장으로 이동해…`(출국장 5번 사라짐), 07 제2여객터미널 환전, 비용 `무료` — 터미널 표기 불일치 0건 |
| 대한항공(KE) 선택 → 상단 T1 | 안내 `제1터미널로 바꿔서 대한항공 선택을 풀었습니다…`, 01 T1·02 더블유스토어 스타약국·04 `유료`·07 T1 환전, 비용 `무료 (+ 외투 보관 유료)` |
| 안내 수명 | 항공사를 다시 고르면 즉시 사라짐, T1↔T2로 또 바꾸면 예전 터미널 안내 남지 않음(실측) |
| 탑승구 초기화 | T1 목록(4·6·8·9·10·11·12번…) → T2 목록(1·3·6·7·10·12·208번…)으로 바뀌고 선택값은 `탑승권에서 확인` |
| 홈 배지 390 / 360 (KO·EN) | 12개 배지 전부 잘림 0건, 문서 가로 넘침 0 |
| 1920 데스크톱 | `.hub-card-top` 한 줄 유지(배지 아이콘 옆), 홈·출국 준비·버스 탭 정상(버스 177개 노선 실시간) |
| 문구 | KO `3층 출국장으로 이동해`, `3층 출국장 5번으로 이동해` / EN `Head to the 3F departure hall`, `Head to security gate 5 on 3F` |

- 스크린샷: `downloads/인천공항-도우미-v3/홈-KO-390.png` · `홈-EN-390.png` · `홈-EN-360.png` · `동선-KO-홍콩항공-T2전환-390.png` · `동선-EN-홍콩항공-T2전환-390.png` · `동선-데스크톱-1920.png`
- 검증용 `preview-390.html`(390·360·출국 준비 iframe)은 캡처 후 저장소에서 삭제했습니다(`99ff1a9`).

### 남은 한계

- 390px 기준으로 맞췄습니다. **320px**(아이폰 SE 1세대급)에서는 카드 안쪽이 약 101px라 영문 `2,900 · Plenty`(약 103px)가 아슬아슬합니다. 필요하면 영문 배지를 `2,900` 숫자만 남기는 쪽이 안전합니다.
- 720px 미만은 배지가 아이콘 아래 줄로 내려가 카드 높이가 20px 남짓 높아집니다(잘림 대신 얻은 여백).
- 홍콩항공의 카운터·출국장은 **당일 운항편 기준**이라 다른 날에는 값이 달라질 수 있고, 화면 각주로 그 사실을 밝히고 있습니다(변경 없음).

## v14 (2026-12-06 밤) — 홈에 '공항 출발 전 준비' 체크리스트 · 홍콩항공(HX) 추가 · '0원 맞춤' 문구 정리

승희 님 요청 3건입니다. ① 항공사 목록에 홍콩항공이 없던 것 ② '공항 출발 전 준비'를 홈으로 ③ `0원 맞춤 출국 동선`의 '0원 맞춤' 삭제.

### 1. 홍콩항공 (HX) — `components/DepartureFlow.tsx`

- `Airline` 타입에 `counters?`·`security?`(선택) 를 더하고, T1 목록 캐세이퍼시픽 뒤에 `{ code: 'HX', ko: '홍콩항공', en: 'Hong Kong Airlines', terminal: 'T1', counters: 'K01~K05', security: '5' }` 를 추가.
- 선택하면 01단계 아래 `체크인 카운터 K01~K05`, 05단계 문장이 `3층 출국장 5번으로 올라가…` 로 바뀝니다(다른 항공사는 기존 문장 그대로).
- 값 출처(2026-12-06 22:12 KST 직접 확인): 인천공항 공식 **여객 출발 시간표** `airport.kr/ap_ko/869` 에서 항공사 '홍콩항공' 조회 → **HX629 / 홍콩(HKG) / 제1여객터미널 / 체크인 카운터 K01-K05 / 탑승구 47 / 14:30(변경 14:27)**. 같은 편의 공식 **최단이동경로**(경로보기)는 `체크인카운터 K → 출국장 5 동편 → 출국장 5 → 보안검색대(3F) → 출국심사 5 → 탑승구 47`. 화면 각주는 "카운터·출국장은 당일 운항편 기준"으로 밝혔습니다.
- **확인하지 못한 값은 넣지 않았습니다** — 요청서에 있던 '출국장 4·5번' 중 4번은 공식 경로에 나오지 않아 표기하지 않고 5번만 적었습니다.

### 2. 홈의 '공항 출발 전 준비' (`components/HomeHub.tsx`·`index.css`)

- 6타일 아래에 `.hub-check` 섹션: 제목 `공항 출발 전 준비` + `10개 중 2개 완료 · 20%` + 진행 바 + `전체 보기`(출국 준비 탭) + 항목별 체크박스(홈에서는 제목만, 삭제 버튼 없음).
- 상태는 `useApp().checklist` 하나를 그대로 쓰므로 홈에서 체크/해제하면 타일 배지(`2/10`)·출국 준비 탭 완료율·`localStorage`(`incheon-airport-helper.checklist.v1`)가 같은 값으로 움직입니다.
- 720px 이상은 2열(`461px 461px` @1920), 390px에서는 1열. 홈 문서 `scrollWidth 375 = clientWidth 375`(가로 넘침 0).
- 원래 `공항 출발 전 준비`는 출국 준비 탭 맨 아래 **제휴 카드 섹션 제목**이었습니다. 같은 이름이 두 곳에 겹치지 않도록 제휴 섹션 제목만 `라운지 · 직통열차 · eSIM`(EN `Lounge · express train · eSIM`)으로 바꿨고, 링크 3종·`sponsored` rel·대가성 고지문은 그대로입니다.

### 3. '0원 맞춤' 문구 정리

- `flow.title` `0원 맞춤 출국 동선` → **`맞춤 출국 동선`**(EN `Departure route`), 홈 시설 타일 설명 `게이트별 시설 · 0원 맞춤 동선` → `게이트별 시설 · 맞춤 출국 동선`.
- 화면에 남아 있던 `0원` 표기도 함께 걷어냈습니다: 단계 배지 `0원` → `무료`(EN `Free`), 비용 줄 `이 동선에서 드는 돈 / 0원` → `이 동선 비용 / 무료 (+ 외투 보관 유료)`. 무료·유료 구분 정보 자체는 유지.
- 주석(`DepartureFlow.tsx`·`ChecklistTab.tsx`·`index.css`·`i18n.tsx`)의 '0원 동선' 표기도 '맞춤 출국 동선'으로 정리했습니다.

### 4. 배포·검수 (2026-12-06 22:12~22:22 KST)

- 소스 커밋 `6d1a900`, 배포 커밋 `5e653d1`. 빌드 `assets/index-C66eQWXo.js` · `index-CZlg80tH.css`. `tsc --noEmit` 통과, 번들에 `DATA_GO_KR_KEY`·`serviceKey`·`Bearer` 0건.
- 라이브 390×844(iframe): 홈에 `공항 출발 전 준비 / 10개 중 2개 완료 · 20%` 와 10개 항목, 홈에서 `항공권·탑승권 확인` 체크 → `2/10`·`20%` 즉시 갱신, 새로고침 후에도 출국 준비 탭이 `2 / 10 완료`로 동일(같은 저장값).
- 홍콩항공 선택 → `홍콩항공 (HX) · T1` / 요약 `홍콩항공 · 제1터미널 · 홍콩` / 01 `체크인 카운터 K01~K05` / 05 `3층 출국장 5번…` / 비용 `무료 (+ 외투 보관 유료)`.
- EN 전환: `Departure route` · `Check-in counters K01~K05` · `Go up to security gate 5 on 3F…` · `Cost of this route / Free (+ paid coat room)` · `Lounge · express train · eSIM`. 확인 후 한국어로 되돌림.
- 390px 두 화면 모두 `scrollWidth 375 = clientWidth 375`, 1920px 홈에서 체크리스트 2열·문서 넘침 0. 실시간 데이터(버스 177개 노선·시설 1,003곳·주차 2,409면) 정상.
- 스크린샷: `downloads/인천공항-도우미-홍콩항공/홈-공항출발전준비-390.png` · `홍콩항공-HX-동선-390.png` · `홍콩항공-HX-출국장5-비용-390.png`
- 검증용 `preview-390.html`은 캡처 후 저장소에서 삭제했습니다.

### 5. 남은 한계

- 체크인 카운터·출국장은 **항공편·날짜별로 바뀝니다**(같은 홍콩항공도 과거 J·M 카운터 사용 사례 있음). 앱은 대표값만 보여 주고 각주로 당일 확인을 안내하므로, 다른 항공사로 확장할 때도 "당일 값"임을 계속 밝혀야 합니다.
- 홈 체크리스트는 항목 제목만 보여 줍니다(도움말 문구·삭제·항목 추가는 출국 준비 탭에서).

## v13 (2026-12-02 새벽) — 주차장 탭에 공식 주차대행(발렛파킹) · 제휴카드 무료 발렛 안내

주차장 탭의 「요금 · 예약」 카드 아래에 **공식 주차대행(발렛파킹)** 카드를 붙였습니다. 전역 `T1`/`T2` 선택에 따라 운영사·예약 링크·접수/인도 위치가 바뀌고, 한/영 문구를 모두 넣었습니다. 새 데이터 호출은 없습니다(정적 안내).

### 1. 화면 (`components/ParkingTab.tsx`)

- `VALET_INFO: Record<Terminal, …>` — 터미널별 운영사·예약 URL·공항공사 안내 URL·전화·접수·인도 위치.
- 카드 구성: 제목 + `주차대행 예약`(검정 알약 버튼, 기존 `.fee-link`) → 운영사 한 줄(`.valet-sub`) → `.fee-rows` 4행(대행료·주차요금·접수·인도) → `.fee-note`(프리미엄 실내 보관) → `.fee-rules` 4줄(사전 예약·T1↔T2 교차 불가·3층 전면도로 금지/사설 주의·대행료 먼저 결제) → `.valet-free`(제휴카드 무료 발렛, `h4` + 본문 + 브랜드/카드 안내) → `.valet-links`(`tel:` 문의 버튼 + 공항공사 안내 버튼, 모두 기존 `.fee-guide`).
- 새 CSS는 `.valet-sub`·`.valet-free`·`.valet-brands`·`.valet-links` 네 클래스뿐 — 기존 팔레트·라운드·그림자 토큰을 그대로 씁니다(카드 박스·이모지 추가 없음).
- 390px에서 `document.scrollWidth 375 = clientWidth 375`(가로 넘침 0), 720px 이상에서 `.fee-rows` 2열(`464px 464px`).

### 2. 넣은 값의 출처 (2026-12-02 01:50 확인)

- 인천국제공항공사 「주차대행」 안내: T1 `airport.kr/ap_ko/959/subview.do` · T2 `airport.kr/ap_ko/961/subview.do`.
- **T1 — 맥서브(Maxerve)**: 예약 `maxerve-mparking.com/valet/` · 접수 단기주차장 B1 A구역 15번 · 인도 B3 A32 정산소 · 문의 032-743-0124 · 프리미엄(실내 B1 보관) 대행료도 20,000원.
- **T2 — 아마노코리아**: 예약 `valet.amanopark.co.kr/#/main` · 접수 단기주차장 B1 서편 110~112번 · 인도 B1 동편 210번 앞 정산실 · 문의 032-743-0750~1.
- 공통: 대행료 일반 20,000원 / 경차·장애인·국가유공자 10,000원, 주차요금 별도 후불(장기 1일 최대 9,000원, 실내 보관 시 단기 1일 최대 24,000원), 24시간 연중무휴, 공항공사 안내 기준 사전 예약 필수(현장 접수 불가)·T1은 장애인 차량만 현장 접수, 3층 전면도로 주차대행 금지, T1↔T2 교차 이용 불가(운영사 안내).
- **제휴카드 무료 발렛**: 대행료만 면제·주차요금은 본인 부담. T2는 아마노코리아가 공개한 카드 등급 목록(Mastercard 플래티넘·티타늄·다이아몬드·월드/월드엘리트(출시예정), Visa 플래티넘·시그니처·인피니트, JCB 플래티넘·프레스티지, UnionPay 플래티넘·다이아몬드, Amex 플래티늄 이상)과 국내 카드사 상품을 적었습니다. **T1은 공항공사·맥서브 안내에 카드 목록이 없어** 목록을 지어내지 않고 "카드사 앱에서 대상 카드인지 확인하고 정산소에서 제시"로 적었습니다.

### 3. 배포·검수 (2026-12-02 01:58 KST)

- 빌드 `assets/index-NzFRswMO.js` · `index-B_j3HEnX.css` · 배포 커밋 `e298aec`. 소스 커밋 `0a660ae`(390px 미리보기 검증 후 루트 반영).
- 라이브 390×844(iframe 390px): T1 → `운영사 맥서브(Maxerve) · 24시간 연중무휴` · 대행료 20,000원/10,000원 · 접수 `단기주차장 지하 1층 A구역 15번` · 인도 `지하 3층 A32 정산소`, T2 → `아마노코리아` · 접수 `서편 110~112번` · 인도 `동편 210번 앞 정산실`. 제휴카드 문구는 T1이 "카드 목록 없음" 안내, T2가 아마노코리아 공개 등급 목록으로 바뀜.
- EN 전환: `Official valet parking` · `Operated by Maxerve · 24 h, year-round` · `Call 032-743-0124` / T2 `Call 032-743-0750 or 0751`.
- 1024·1920 데스크톱: `.fee-rows` 2열, 카드 폭 984px, 문서 가로 넘침 0(`scrollWidth = clientWidth`). 다른 탭·T1/T2 토글·새로고침 정상.

### 4. 남은 한계

- 제휴카드 목록은 **T2(아마노코리아)만** 공개되어 있습니다. T1은 카드사 앱 안내가 카드사마다 달라 앱에서 확인하도록 안내했습니다.
- 공항공사 안내는 "현장 접수 불가"인데 T2 운영사 사이트에는 현장 접수증 메뉴가 있어, 화면에는 "공항공사 안내 기준"이라고 출처를 밝혀 적었습니다. 운영 정책이 바뀌면 이 문장부터 손봐야 합니다.
- 카드 발급사 문서 일부는 아직 T1 운영사를 하이파킹(`valet.hiparking.co.kr`)으로 적고 있습니다. 공항공사·맥서브 기준으로 맥서브만 적었습니다.

## v12 (2026-11-30 새벽) — 공항버스 노선 상세에 승차 위치 · 경유 정류장 · 운수사

버스 탭에서 노선을 펼치면 **시간표 위에 `승차 위치`(선택한 터미널 기준) · `경유 정류장` · `운수사`** 가 함께 나옵니다.
새 공공데이터 호출은 없습니다 — `/api/bus` 가 원래 내려주던 `t1ridelo`·`t2ridelo`·`routeinfo`·`cpname` 을 모델에 담아 화면에 붙였습니다.

### 1. 데이터 (`services/airportData.ts`)

- `BusRoute` 에 `t1Ride`·`t2Ride`·`routeInfo`·`operator` 를 더하고 `fetchBusRoutes()` 에서 채웁니다(이전에는 응답에서 버리고 있었습니다).
- `busRideBoards()` — 원본은 `1F : 7A`, `B1F : 22, 21` 꼴이고, **111·202·203·204·205·303·303-1·306·307·308·310·330(17건)** 처럼 여러 층에 정차하는 노선은 `3F : 7G, 7, 2| 1F : 2B, 13B` 처럼 `|` 로 층을 잇습니다 → 층별 `{floor, gates[]}` 로 나눕니다.
  - `203` 은 `1F : 6, 6, 2, 2, 1` 처럼 같은 승차구가 두 번 오는 값이 있어 순서를 두고 중복만 지웁니다.
- `busStops()` — `routeinfo` 를 쉼표로 나눕니다(`신사동,더리버사이드호텔` 처럼 띄어쓰기 없는 쉼표도 있어 쉼표만 기준).
- `busOperators()` — `한국도심공항(02-551-0077~8)` 을 이름·전화로 나누고, **여러 운수사가 `, ` 로 이어진 값**(최대 4곳: 천안·울산 등)도 나눕니다. 이름 안에 쉼표가 있는 `경기,대원고속(02-3436-6366)` 은 쉼표+공백만 구분자로 씁니다. `tel:` 링크는 첫 번호(`02-551-0077~8` → `02-551-0077`), 같은 운수사 중복 표기는 한 번만.
- 184건 전수 확인: 승차 위치 비어 있음 T1 9 / T2 13, 정류장 비어 있음 10, 운수사 비어 있음 7 — 모두 화면에 `미제공` 으로 적고 지어내지 않습니다.

### 2. 화면 (`components/BusTab.tsx`)

- 펼친 상세 맨 위에 세 줄(라벨 62px 고정 + 값): **승차 위치** — 선택한 터미널의 값만 포인트 컬러 틴트 칩(`1F` + `7A`, 여러 층이면 칩 두 개)으로 강조, 라벨 옆에 `T1`/`T2` 표기 · **경유 정류장** — `→` 로 이어 보이고 **8곳까지** 후 `N곳 더 보기`(펼치면 `정류장 접기`, 상태는 연 노선에만 기억) · **운수사** — 이름 + 전화번호(☎ 아이콘, `tel:` 링크). 아래에 1px 구분선으로 시간표와 나누고, 데스크톱에서는 시간표와 같은 왼쪽 들여쓰기(80px)를 맞춥니다.
- 시간표가 없는 터미널을 골라 생기는 `이 터미널 운행 정보가 없습니다` 안내도 **세 줄 아래**에 오도록 바꿔, 승차 위치·운수사는 그대로 보이게 했습니다.
- 한/영 문구 7개 추가(`bus.boarding`·`bus.routeStops`·`bus.operator`·`bus.notProvided`·`bus.stopsMore`·`bus.stopsCollapse`·`bus.callOperator`)하고, 펼친 영역의 스크린리더 라벨도 `{노선} 노선 승차 위치·경유 정류장·운수사·출발 시간표` 로 고쳤습니다.
- 시간표·배차간격·지역 칩·검색·T1/T2 토글·다른 탭(철도·주차·시설·출국 준비)은 그대로입니다.

### 3. 배포·검수 (2026-11-30 04:06 KST)

- 빌드 `assets/index-BSKhG5qd.js` · `index-D0h9CtLO.css` · 커밋 `0fa36c8` (※ 미리보기 페이지 커밋 `7c43015` → 삭제 `7988c1e`)
- 실측: 라이브 주소에서 `6100` 펼침 → **승차 위치 T1 `1F 7A` · 경유 `인천공항2터미널 → 인천공항1터미널 → 수락산역(직통) → 노일초교 → 마들역 → 노원역 → 중계역 → 하계역` + `5곳 더 보기` · 운수사 `한국도심공항 ☎ 02-551-0077~8`**, 아래에 `제1터미널 출발 시간표 · 평일 44회`.
- T2 토글 → `B1F 22, 21` 로 즉시 교체. `111` T1 → 칩 두 개(`3F 7G, 7, 2, 13, 2G, 13G` / `1F 2B, 13B`). `111`+T2 → 승차 위치 `미제공` + `이 터미널 운행 정보가 없습니다…`.
- `42곳 더 보기` → 50곳 전부 펼치고 `정류장 접기` 노출, 다시 접힘 확인.
- `EN` 전환 → `Boarding T1` · `Route stops` · `Operator` · `Show 42 more` · `Call 미래교통 at 032-575-1738`.
- 390×844: 문서 `scrollWidth 375 = clientWidth 375` (가로 넘침 0), 두 층 칩이 한 줄(90~312px)에 들어감. 1024 / 1780 데스크톱에서 노선 정보 4열 그리드 정상.
- 다른 탭: 철도(운행일 2026.11.30 · 지금 이후 210편 · 일반 약 13분 / 직행 약 45분) · 주차(T1 10곳 잔여 4,344면 30% · 예약·요금 안내) 정상.
- 스크린샷: `downloads/인천공항-도우미-버스-승차위치/인천공항-도우미-버스승차위치-desktop.png` · `-390-mobile.png`
- 번들에 인증키·토큰 없음(`DATA_GO_KR_KEY`·`serviceKey`·`Bearer` 검색 0건), 390px 검증용 미리보기 페이지는 확인 후 저장소에서 삭제했습니다.

### 4. 남은 한계

- **`routeinfo` 는 원본이 잘려서 옵니다** — 가장 긴 값도 465자에서 끝나고(`308A` …검암경서 / `330` …합 / `111` …국립인천공항검 / `303` …송) 마지막 정류장 이름이 중간에 끝나는 노선이 있습니다(약 6건). 원본 한계라 고치지 않고 그대로 보여 줍니다.
- 정류장 순서는 원본 그대로 '공항 → 시내' 방향이고, 앞의 `인천공항2터미널, 인천공항1터미널` 도 원본에 있는 항목이라 지우지 않았습니다.
- 시외 노선은 운수사가 4곳까지 이어져 세 줄을 넘을 수 있습니다(전화번호마다 링크).

## v11 (2026-11-30 새벽) — 공항버스 노선별 출발 시간표 · 공항철도 배차 간격

버스 탭의 각 노선을 누르면 **선택한 터미널의 출발 시간표(평일 / 주말·공휴일)** 가 펼쳐지고,
철도 탭에는 **일반·직행 배차 간격 요약**이 붙었습니다. 새 공공데이터 호출은 없습니다 — 원래 내려오던
`t1wdayt`·`t1wt`·`t2wdayt`·`t2wt` 필드와 철도 `planDptrDttm` 만으로 계산합니다.

### 1. 데이터 처리 규칙 (`services/airportData.ts`)

- `parseTimetable()` — `/api/bus` **184개 항목 전체**를 점검한 결과값으로 규칙을 정했습니다.
  - 실제 형식은 **쉼표 구분 4자리 시각뿐**(`/`·`~` 같은 다른 구분자 0건, 4자리가 아닌 값 0건).
  - `2400`·`2420` 처럼 **자정을 넘긴 시각 14곳** → `24시간+분`으로 저장해 정렬이 어긋나지 않게 하고, 화면에는 `00:20*`처럼 표기 + 각주.
  - `0000, 0000`(302 등)·`0440, 0440`(203A) 처럼 **값이 하나뿐인 행은 시간표로 쓰지 않음**(빈 배열).
  - 중복 제거·시간순 정렬 후 **2개 이상일 때만** 시간표로 인정.
- `busHeadway()` — 4회 이상이고 90분 이내 간격이 3개 이상일 때만 **중앙값**을 냅니다(최대 60분까지만 '약 N분 간격').
  하루 몇 번 다니는 시외 노선에 '약 3시간 간격' 같은 숫자를 만들지 않기 위한 장치입니다.
  - 실측 대조: 6001 `약 13분`(원본 79회·중앙값 13), 6015 `약 11분`(87회), 6008 `약 60분`(16회), 6005 `하루 10회`(10회·중앙값 80분) — 원본과 일치.
- `trainHeadway()` — 같은 종류 열차의 출발 시각만으로 계산. 지금 이후 2편 이상이면 **앞쪽 5편**의 간격 중앙값('지금 이후 출발 편 기준'),
  운행이 끝났으면 마지막 5편 기준으로 바꾸고 화면에 그 사실을 적습니다. 2시간 초과 간격은 제외.
- 부수 수정: 공공데이터의 첫차 `0000` 은 값이 없다는 표시(203·302 등 실측)여서 행에 `00:00` 대신 `-` 로 표시합니다.

### 2. 화면

- **버스 행**: 노선번호 · 방면 · 공항행 첫차/막차·등급·요금 · `약 N분 간격`(또는 `하루 N회`·`일부 시각만`·`시간표 미제공`·`T2 시간표만 제공`) · T1/T2 첫차 · 펼침 화살표.
  한 번에 한 노선만 펼치고, 시간표가 아예 없는 노선은 누를 수 없게 두고 그 사실을 행에 적었습니다.
- **펼친 시간표**: `제1터미널 출발 시간표 · 평일 77회` → 평일 시각 칩 목록 → 주말·공휴일(평일과 같으면 `평일과 동일`) → 각주(일부 시각만·자정 이후·공공데이터 기준).
  - 원본에서 평일과 주말이 **329/330 필드 동일**해 대부분 `평일과 동일` 로 표시됩니다(광주 유·스퀘어 1건만 다름).
- **철도 탭**: 칩 아래 `배차 간격  일반 약 13분  직행 약 45분` + `지금 이후 출발 편 기준 · 시간표와 실제 운행은 다를 수 있습니다`.
- 한/영 문구 추가(`bus.*` 16개·`train.headway*` 5개). 좁은 화면에서는 노선 정보를 두 줄까지 보여 주어 요금이 잘리지 않게 했습니다.

### 3. 배포·검수 (2026-11-30 03:52 KST)

- 빌드 `assets/index-CaVArrMZ.js` · `index-D23j9dyD.css` (앞선 `index-BGpqb0bt`·`index-CeD4dxdA`·`index-VYMicEsP` 는 중간 빌드로 저장소에 남아 있음).
- 실측: 177개 노선 렌더링 정상, 6002 펼침(평일 77회) T1 05:34~23:29 / T2 05:14~23:09, EN 전환 시 `Terminal 1 departures · 77 weekday runs`·`Same as weekday`, 390×844에서 5열 칩 배치·가로 넘침 없음, 철도 탭 간격 표시 정상.
- 스크린샷: `downloads/인천공항-도우미-버스시간표/` 4장.
- 검증용 390px 미리보기 페이지는 확인 후 저장소에서 삭제했습니다.

### 4. 남은 한계

- 원본 시간표가 **첫차·막차 2개만** 있는 노선(66개 터미널/필드)과 아예 없는 노선(18~20개)은 시각을 지어내지 않고 `일부 시각만`·`시간표 미제공`으로 표시합니다.
- 시외 노선 일부는 등록된 시각이 실제 운행보다 적습니다(예: 천안김포공항경유 2개). 원본 한계이며 화면에 그대로 밝힙니다.
- `t1endfirst`(공항행 도착)와 `t1wdayt`(터미널 출발)는 다른 값이라 행의 첫차와 시간표 첫 시각이 다를 수 있습니다.

## v9 (2026-11-29 새벽) — 출국 준비 탭에 `인천공항 · 도착지 날씨` (MET Norway 5일 예보)

인천공항과 주요 출국지 14곳의 현재 날씨·5일 예보를 `출국 준비` 탭 맨 위에 붙였습니다.
날씨는 상업적 이용이 허용되는 **노르웨이 기상청(MET Norway) Locationforecast 2.0**을 Cloudflare Worker 프록시로 받습니다.

### 1. 백엔드 — Worker `/api/weather?city={code}` (`work/airport-build/proxy-cf-worker/worker.mjs`, 재배포 완료)

- 외부 API: `https://api.met.no/weatherapi/locationforecast/2.0/compact` (응답 약 89개 시점 = 9일치).
- **MET 약관 준수** (api.met.no/doc/TermsOfService, 2026-11-05 개정판 확인)
  - `User-Agent: incheon-airport-helper/1.0 (https://github.com/a74650905-ux/incheon-airport-helper)` — 앱 이름+연락처.
  - 좌표는 소수 4자리(`lat.toFixed(4)`), 브라우저가 아니라 Worker 가 호출(직접 호출 금지 권고).
  - `Expires` 전 재요청 금지 → 저장본의 `x-met-expires` 를 읽어 그 전에는 재요청하지 않고, 만료 뒤에는 `If-Modified-Since` 로 재검증(304면 저장본 재사용). 최소 대기 `1800`초.
  - 203(형식 폐기 예고)은 받아들이되 응답에 `deprecated: true` 로 표시.
- **허용 도시 14곳을 서버에 고정**(임의 좌표 프록시 악용 방지): icn(인천공항)·hongkong·tokyo·osaka·fukuoka·taipei·bangkok·danang·singapore·bali·paris·london·newyork·la. 없는 코드는 400 + 목록 안내. `nyc`·`new-york`·`incheon` 같은 표기도 같은 도시로 받습니다.
- 응답 가공: 현재 기온·날씨(한국어 라벨 + MET 심볼 코드)·바람(16방위 한국어)·습도·기압, 도시 현지 시각, **5일 일별 최저/최고·대표 날씨**. 일별 대표 날씨는 **낮 시간(06~18시) 6시간 값을 먼저** 보고(밤 심볼이 대표가 되지 않게), 날짜는 도시 IANA 시간대(`Asia/Hong_Kong` 등)의 현지 날짜로 묶습니다.
- 라이선스: 데이터 CC BY 4.0 / NLOD 2.0, 저작자 표시 `Data from MET Norway`.
- 캐시: Cache API 에 `x-sw-cached-at`·`x-met-expires`·`x-met-last-modified` 를 함께 저장, `s-maxage=1800·stale-while-revalidate=7200`.
- 테스트 `test/weather-test.mjs`: MISS→HIT→Expires 경과 후 REVALIDATED(304), UA·좌표 자릿수·400·CORS 통과.
- **실호출**(2026-11-29 03:00 KST, workers.dev): icn 1차 `MISS` 861ms → 2차 `HIT` 87ms(1,394 bytes), `access-control-allow-origin: https://a74650905-ux.github.io`, 값은 인천공항 0.8° 맑음(clearsky_night)·5일 0.3/6.7 ~ 7.3/13.2.

### 2. 프론트 — `출국 준비` 탭 상단 `인천공항 · 도착지 날씨` (`components/WeatherSection.tsx` 신규)

- 탭 구성·순서는 그대로(공항버스·공항철도·주차장·시설 안내·출국 준비). 날씨는 **출국 준비 탭의 체크리스트 위**에 들어갑니다.
- 도시 칩 14개(인천공항 기본) — 누르면 현재 날씨와 5일 예보가 즉시 바뀝니다. 칩은 기존 `.chip`/`.chip-row` 규칙 재사용(가로 스크롤, `aria-pressed`).
- 현재 날씨: 큰 기온(°C) · 한국어 날씨 · 심볼 코드(작은 모노 표기) · 선 아이콘(맑음/구름 조금/흐림/안개/비/진눈깨비/눈/천둥 8종, 밤은 달). 아래 줄에 현지 시각·바람·습도.
- 5일 예보: 요일(오늘·내일·요일) · 아이콘 · 날씨 · `최저 / 최고` 한 줄. 720px 이상은 카드+목록 2단, 모바일은 세로 배치.
- 같은 도시를 다시 누르면 10분간은 다시 요청하지 않고 보관한 값을 씁니다. 실패하면 **예시 값으로 채우지 않고** 안내 + `다시 시도`만 표시합니다.
- 출처: 날씨 영역과 푸터에 `Data from MET Norway (CC BY 4.0)` + 라이선스 링크. 예보 갱신 시각(KST)과 “오늘 최저·최고는 지금 이후 예보 기준”을 함께 적었습니다.
- meta description 에 도착지 날씨를 추가.

### 3. 실서비스 검증 (2026-11-29 03:05~03:10 KST, 라이브 https://a74650905-ux.github.io/incheon-airport-helper/#check)

| 항목 | 결과 |
|---|---|
| 날씨 섹션 위치 | 출국 준비 탭 상단(체크리스트 위), 탭 5개·순서 그대로 |
| 인천공항(기본) | 1°C · 맑음 · `clearsky_night` · 현지 03:11(화면에서 지금 시각으로 계산) · 바람 북서 11.3 m/s · 습도 59% |
| 5일 예보 | 오늘 0/7° · 내일 8/15° · 화 5/11° · 수 2/12° · 목 7/13° (최저/최고 구분 표기) |
| 도시 칩 전환 | `도쿄` 선택 → 10°C · 맑음 · 현지 03:08 · 습도 71%, 5일 6/12° · 4/13° · 5/17° · 8/16° · 11/17°로 즉시 교체 |
| 출처 표기 | 날씨 영역·푸터에 `Data from MET Norway (CC BY 4.0)` + 라이선스 링크, 예보 갱신 11월 29일 02:18 KST |
| 반응형 | 390×844 · 360×780 모바일에서 칩 가로 스크롤·카드+5일 목록 세로 배치, 하단 탭 5개 균등. 1024px 이상은 카드+목록 2단 |
| 콘솔 | 오류 없음(워커 CORS 허용 오리진에서 직접 호출) |

- 스크린샷: `downloads/airport-ui-v5-weather.png`(390 모바일 · 인천공항) · `downloads/airport-ui-v5-weather-tokyo.png`(도시 칩 전환)
- 임시 미리보기 `preview-weather.html`(390×844 · 360×780 iframe)은 캡처 후 저장소에서 삭제했습니다.

### 4. 커밋

- `56a68c2` feat: 출국 준비 탭에 인천공항·도착지 날씨 추가 (MET Norway 5일 예보)
- `965afe9` polish: 5일 예보 최저/최고 구분 표기, v9 배포 기록
- `41ba996` fix: 현지 시각을 응답 시각 대신 지금 시각으로 계산

## v8 (2026-11-29 새벽) — 5번째 탭 `시설 안내` (여객터미널 시설정보 1,003곳 검색)

승희 님 승인으로 공공데이터포털 `인천국제공항공사_여객터미널 시설정보 현황`(data.go.kr 15095064)을 붙였습니다.
원본은 정적 목록(월 1회 갱신)이라 사이트가 직접 호출하지 않고, **Cloudflare Worker 프록시가 12시간 캐시한 경량 JSON**을 받아 검색합니다.

### 1. 백엔드 — Worker `/api/facilities` (`work/airport-build/proxy-cf-worker/worker.mjs`, 재배포 완료)

- 엔드포인트는 오타 포함 원문 그대로 `https://apis.data.go.kr/B551177/FacilitiesInformation/getFacilitesInfo`.
- `terminalid`·`floorinfo`·`facilitynm` 파라미터는 서버에서 무시되므로 **전체 수집 후 클라이언트가 거릅니다**. `numOfRows=1000` 2페이지(사이 0.9초 대기 → 503 방어), `sn` 기준 중복 제거.
- `totalCount`(1,167)를 페이지 계산에 쓰지 않고 빈 페이지/덜 찬 페이지에서 멈춥니다. 실측: **원본 표기 1,167건 · 실제 전달 1,020행 · 중복 17건 제거 후 1,003곳**(나머지 147행은 API가 반환하지 않음 — 화면 하단에 그대로 적었습니다).
- 값 정리: 가운데점 `・`→`·`, 겹친 공백 제거, `-`는 빈 값, `goods`(facilityitem과 중복) 제외.
- 캐시: `TTL.facilities = 43200`(12시간) · `Cache-Control: s-maxage=43200, stale-while-revalidate=172800`. 하루 쿼터 1,000건에 대해 최대 6회 호출.
- 실호출 검증(2026-11-29 02:12 KST, workers.dev): 1차 `MISS` 3,574ms → 2차 `HIT` 90ms, 361,848 bytes, `access-control-allow-origin: https://a74650905-ux.github.io`, `count: 1003 · received: 1020 · totalCount: 1167 · pages: 2`.

### 2. 프론트 — 5번째 탭 `시설 안내` (`components/FacilityTab.tsx` 신규, `Icons.tsx` `FacilityIcon`·`PhoneIcon` 추가)

- 탭 순서: 공항버스 · 공항철도 · 주차장 · **시설 안내** · 출국 준비. 하단 탭바 `repeat(5, minmax(0,1fr))` + `white-space: nowrap`, 390px에서 5개 균등 표시 확인. 딥링크 `#facility` 추가.
- 검색: 시설명·취급품목·대/중/소분류 + 상세 위치. 띄어쓰기·가운데점을 무시하고 비교(`스낵/카페/디저트 ` 끝 공백 대응). 추천 칩 `약국 · 환전 · 라운지 · 카페 · 편의점 · 수유실 · 택배`(다시 누르면 해제).
- 필터: 터미널 `전체 · 제1터미널(P01) · 제2터미널(P03) · 탑승동(P02)`, 구역 `전체 · 일반지역 · 면세지역`. 칩 옆 건수는 다른 조건만 적용한 목록 기준. 전역 T1/T2를 바꾸면 이 탭의 기본 터미널도 따라갑니다.
- 행 표시: 왼쪽 기둥에 터미널·층(`F3`→`3층`, `B1`→`지하 1층`), 시설명, 배지(대분류 / 소분류 또는 중분류 / 면세·일반 / 입국장이면 `입국장`), 위치(`lcnm`), 운영시간, 전화번호(`tel:` 링크).
  - `00:00 ~ 24:00` → `24시간`, `00:00 ~ 00:00`·빈 값 → `운영시간 별도 확인`, `-` 전화번호는 미표시.
  - 전화번호가 `080-805-9628, 1300`·`032-741-0015~6`처럼 여러 개·범위면 **첫 번호로만** 겁니다.
- 1,003곳을 한 번에 그리지 않고 20곳 + `더 보기`(100곳씩). 하단에 출처·기준일과 “원본 표기 1,167건 중 1,020행 전달, 중복 17건 제외 1,003곳 표시” 안내.
- 실패 시 예시 데이터로 채우지 않고 오류 안내 + 새로고침만 보여 줍니다(시설 위치를 지어내지 않기 위해). 푸터 문구도 이 동작에 맞게 고쳤습니다.
- 표기: 원본 갱신이 월 1회라 이 탭의 상태 문구는 `실시간 공공데이터`가 아니라 **`공공데이터 연동`**, 상단 헤더의 `실시간` 배지는 운행·주차·버스만 반영하도록 되돌렸습니다.

### 3. 처음 올린 뒤 고친 것 (라이브 확인에서 발견)

- 탭 5개가 되며 **900~1079px 구간 상단 메뉴 글자가 두 줄로 접힘**(1024px 실측: 필요 폭 831px vs 컨테이너 664px) → `.wrap` 최대 폭 브레이크포인트 1080→900, `.topnav-item` `white-space: nowrap`, 900~1079px는 간격·폰트만 축소. 900px 실측 상단 메뉴 오른쪽에 101px 여유.
- 터미널 칩 건수가 `1003`으로 나오던 것을 `1,003`으로(천단위).
- `[경복궁면세점] …`, `% 아라비카`처럼 이름 앞 기호 때문에 정렬이 튀던 것을 기호 제외 이름순으로.

### 실서비스 검증 (2026-11-29 02:16~02:25 KST, 라이브 https://a74650905-ux.github.io/incheon-airport-helper/)

| 항목 | 결과 |
|---|---|
| 시설 탭 첫 화면 | `공공데이터 연동 · 1,003곳`, 제1터미널 472 / 제2터미널 459 / 탑승동 72, 일반지역 250 / 면세지역 222 |
| 추천 칩 `약국` | ‘약국’ 검색 결과 4곳(더블유스토어 스타약국 · 스카이웰 약국 · 신세계약국 · 안녕약국), 각 위치·운영시간·전화번호 표시 |
| `탑승동` + `약국` | 1곳(성약국 · 탑승동 3층 중앙부 · 06:00~22:00 · 032-743-6380), 탑승동 구역 건수 일반 0 / 면세 72로 갱신 |
| 전역 T2 전환 | 시설 탭도 제2터미널 459곳으로 따라감(일반 195 / 면세 264), 주차 요약 3,894면 |
| 운영시간 변환 | `24시간`(00:00~24:00) · `운영시간 별도 확인`(00:00~00:00·빈값) · `06:30 ~ 21:30` 그대로 |
| 반응형 | 390×844 하단 탭 5개 균등, 900px·1024px·1280px 상단 메뉴 한 줄 |

- 스크린샷: `downloads/airport-ui-v4-facilities.png`(390 모바일) · `downloads/airport-ui-v4-facilities-search.png`(약국 검색) · `downloads/airport-ui-v4-facilities-desktop.png`(1024 데스크톱)
- 임시 미리보기 `preview.html`은 캡처 후 저장소에서 삭제했습니다(390×844 · 1024×768 iframe).

### 커밋

- `9ed61e1` feat: 공항 시설 안내 탭 추가 (여객터미널 시설정보 1,003곳 검색)
- `0d80b33` polish: 시설 정렬 기준·푸터 안내 보완, 화면 검증용 임시 미리보기
- `47a403c` fix: 5탭 상단 메뉴 줄바꿈 해소(900~1079px) · 칩 건수 천단위 표기
- `6427471` fix: 시설 전화번호 범위 링크·상태 표기 정리, v8 배포 기록, 임시 미리보기 삭제
- `1c7dbc7` chore: 최종 화면 캡처용 임시 미리보기 → `5b0dfda` chore: 캡처 후 임시 미리보기 삭제

## v7 (2026-11-29 새벽) — 주차장 공식 사전예약·위치 안내 / 출국 준비 보조배터리·외투 보관

승희 님 요청 3건(주차장 공식 사전예약 바로가기 · "단기1, 단기2 같은 주차장 위치" · 보조배터리 2개 제한 · 외투 보관 체크리스트/위치)을 반영했습니다.
모든 위치·요금·운영시간은 **공식 사이트에서 직접 확인한 값**만 넣었고, 추정으로 채운 문구는 없습니다.

### 1. 주차장 탭 — 공식 사전예약 + 주차장별 위치·이동 (`components/ParkingTab.tsx`)

- **사전예약 컴팩트 액션 행** (터미널 요약 카드 바로 아래, 주차장 목록 위)
  - 제목 `공식 주차장 사전예약`, 설명 `예약주차장 하루 최대 9,000원 · 보증금 10,000원 (인천공항 공식 홈페이지)`
  - 주 버튼 `예약하기 ↗` → `https://parking.airport.kr/reserve` (`target=_blank` · `rel="noopener noreferrer"`)
  - 보조 링크 `주차장 위치 안내` → 선택 터미널의 공식 주차장 안내 페이지(T1 `ap_ko/957` · T2 `ap_ko/958`, 안내도 이미지 포함)
- **주차장 행마다 위치·이동 한 줄** (이름 아래, 핀 아이콘 + 11px 회색). 실시간 주차장 이름 표기가 조회마다 달라서 이름에 담긴 말로 판별합니다.
  | 구분 | 표시 문구 |
  |---|---|
  | 단기주차장 (T1 지하1~3층·지상층 / T2 지하M·지상1~4층) | `여객터미널 바로 앞 · 도보 연결` |
  | T1 장기 P1 / P2 / P3 | `터미널 남쪽 장기주차장 동편 / 서편 / 동편 남단 · 공항01번 무료 셔틀` |
  | T1 주차타워(동·서편) | `장기주차장 구역 · 터미널 남쪽 · 공항01번 무료 셔틀` |
  | T1 P5 예약주차장 | `터미널 남서쪽 · 그랜드하얏트 앞(P5) · 공항03·04번 셔틀` |
  | T2 장기주차장 | `터미널 동쪽 장기주차장 · 공항02번 무료 셔틀` |
  | T2 P1·P2 장기주차타워 | `장기주차장 남·북측 주차타워 · 공항02번 무료 셔틀` |
  | T2 예약주차장 | `터미널 북동쪽 별도 구역 · 공항02번 셔틀` |
- 목록 아래 한 줄 안내: T1 `공항01번 8~16분 간격 04:30~24:00 · P5는 공항03·04번, 00:00~05:00은 셔틀 없이 도보 약 30분`, T2 `공항02번 24시간 · 터미널까지 약 15분`.

### 근거 (2026-11-29 01:50~01:55 KST 직접 확인)

- 인천공항 공식 주차장 안내도(제1·2여객터미널 `parking-map01/02`, `parking-info-t1/t2.jpg`) — 단기주차장은 터미널에 붙어 있고, P1·P2·P3·주차타워·P5·T2 장기/예약은 떨어진 부지(장기탑승장 1~7 셔틀 정류장).
- 공항 셔틀버스 전체노선도(`airport.kr/ap_ko/6600`) — 공항01 T1↔장기(8~16분·04:30~24:00·왕복 16분), 공항02 T2↔장기·예약(6~30분·24시간·왕복 30분), 공항03·04 P5 경유.
- 주차장 안내(`ap_ko/957`·`958`) — T2 장기주차장 순환버스 5~16분 간격·약 15분.
- 예약주차장 안내(`parking.airport.kr/reserve`, FAQ) — T1·T2 시간당 1,000원/1일 9,000원, 보증금 10,000원, T1 P5 위치(그랜드하얏트 앞), 00:00~05:00 셔틀 미운행·도보 약 30분.

### 2. 출국 준비 — 보조배터리 2개 기준 (`state/appData.tsx` · `ChecklistTab.tsx`)

- 기본 항목 `보조배터리 기내 반입`을 **`보조배터리 기내 휴대 (최대 2개)`**로 바꾸고 설명을 **`1인당 2개(160Wh 이하)만 반입 가능하며, 위탁수하물·기내 충전 및 사용은 금지됩니다.`**로 교체.
- 근거: 국토교통부·ICAO 국제기준 2026-04-20 시행(정책브리핑 2026-04-08, 인천공항 제한물품 안내) — 1인당 최대 2개·160Wh 이하, 위탁 불가, 기내 충전·사용 전면 금지. 푸터 출처에도 `국토교통부·ICAO 국제기준(2026-04-20 시행)` 표기.

### 3. 출국 준비 — 외투 보관

- 기본 항목 추가 `외투 보관 여부 확인` — `겨울 출국 시 터미널별 코트룸·세탁소 위치와 운영시간을 미리 확인합니다.` (위탁수하물 항목 다음)
- 체크리스트 아래 **`외투 보관 위치`** 섹션(새 파일 없이 `ChecklistTab.tsx`의 `CoatroomSection`): 선택 터미널 그룹만 블루 틴트 + `선택` 칩, 720px 이상은 2열.
  - T1 — `크린업에어 (T1 세탁소)` · 지하 1층 서편 · 06:00~22:00 · 유료 · ☎ 032-743-1521
  - T2 — `한진택배 (대한항공·아시아나 무료 코트룸)` · 맡기는 곳 3층 1번 게이트 옆 / 찾는 곳 1층 1번 게이트 옆 · 24시간 · **대한항공 12.1~2.28 / 아시아나 접수 12.1~12.16** · 조건 충족 시 최장 5일 무료
  - T2 — `크린업에어 (T2 세탁소)` · 교통센터 동측(버스 매표구 근처) · 유료 · ☎ 032-743-1532
  - 안내 `항공사 무료 코트룸은 편명·운영 기간 조건이 있으므로 이용 전 항공사·매장 안내를 확인해 주세요.`
- 근거: 인천공항 편의시설 안내(크린업에어 T1 지하1층 서편 06:00~22:00·032-743-1521, T2 교통센터 동측·032-743-1532), 대한항공 뉴스룸 2026-11-23(12.1~2.28·KE 편명·T2 3층/1층 1번 게이트·24시간·최장 5일 무료·초과 1일 2,500원), 아시아나항공 코트룸 안내(접수 2026-12-01~12-16·왕복 국제선·아시아나클럽/스타얼라이언스 및 비즈니스 조건·수령은 T2 1층 1번 게이트).
  ※ T2 크린업에어 매장 운영시간은 공식 편의시설 목록에 값이 없어 화면에 적지 않았습니다.

### 4. 기존 사용자 localStorage 마이그레이션 (`readStored`)

- 예전 제목 `보조배터리 기내 반입`은 읽을 때 새 제목·새 설명으로 **같은 자리에서** 교체(완료 표시 유지, 제목 중복 시 하나만 유지).
- 새 기본 항목은 기본 목록의 순서 자리에 한 번만 끼워 넣고 `checklist.defaults.v2` 표시를 남겨, 사용자가 나중에 직접 지운 항목을 다시 살리지 않습니다. 합치는 대상도 v7에서 새로 생긴 2개(보조배터리 새 제목·외투 보관)로 한정해, 예전에 사용자가 지운 다른 기본 항목은 그대로 둡니다.
- 검증(Node 로 `readStored` 그대로 실행): 예전 7개 목록(eSIM 항목을 사용자가 지운 상태·보조배터리 완료 표시 있음) → **8개**, 보조배터리는 3번째 자리에서 새 제목·완료 표시 유지, 외투 항목은 8번째에 추가, **eSIM 항목은 되살아나지 않음**. 다시 읽어도 개수 그대로, 사용자가 외투 항목을 지운 뒤에는 다시 생기지 않음. 저장값이 없는 신규 방문은 9개.

### 배포·검증 (2026-11-29 01:56~02:00 KST, 라이브 https://a74650905-ux.github.io/incheon-airport-helper/)

| 항목 | 결과 |
|---|---|
| 주차장 사전예약 배너 | 제목·설명·`예약하기`·`주차장 위치 안내` 표시, 링크 `parking.airport.kr/reserve`·`ap_ko/957` 새 탭 |
| 주차장 위치 한 줄 | T1 10곳 전부 표시(단기 4곳 도보 연결, 장기 P1·P2·P3·타워 공항01번, P5 공항03·04번), 390px에서 2줄까지 허용 |
| 보조배터리 항목 | `보조배터리 기내 휴대 (최대 2개)` + 160Wh·위탁·충전 금지 설명 표시 |
| 외투 보관 위치 | T1 선택 틴트 + `선택` 칩, T2 한진택배 코트룸·크린업에어, 전화번호 `tel:` 링크 |
| 기존 사용자 병합 | 8개/1완료 → 9개/1완료, 중복 없음 |
| 반응형 | 390×844 모바일에서 배너·위치 줄·외투 보관 2섹션 레이아웃 깨짐 없음 |

- 스크린샷: `downloads/airport-ui-v3-parking-updated.png` · `downloads/airport-ui-v3-check-updated.png` (390px 모바일, 긴 화면은 2회 캡처를 이어 붙임)
- 커밋: `1920695` (기능) · `538f9f5` (위치 줄 2줄 허용 + 임시 미리보기) · `3581a7f` (v7 배포 기록) · `a437a61` (기본 항목 병합 범위 한정) · `faaa75e` (병합 검증 기록) · `3926986` (코트룸 기간 항공사별 구분) · `e2b3431` (임시 미리보기 삭제)
- 임시 미리보기 페이지(`preview-mobile.html`, `preview-mobile-check.html`)는 캡처 후 저장소에서 삭제했습니다.

## v6 (2026-11-29 새벽) — 대시보드형 전면 리뉴얼 (틀 자체를 새로)

승희 님 피드백 "색이랑 아이콘만 바뀌고 틀이 그대로" → **`📱 대시보드형 홈 (지역칩·다음열차·한눈에 요약)`** 선택에 따라
초기 프로토타입 틀(네이비 상단 박스 + 탭별 세로 나열)을 **해체하고 새로 쌓았습니다.** 기능·데이터·제휴 링크는 그대로입니다.

### 새 구조

1. **미니멀 화이트 탑바 + 전역 T1/T2** (`components/TopBar.tsx`)
   흰 바탕 + 1px 하단 보더 + 스크롤 시 블러. 왼쪽 브랜드(작은 비행기 타일 + `ICN 출국 도우미`), 가운데 데스크톱 탭(액티브 = 잉크 알약),
   오른쪽 **실시간 상태 도트 배지 + `T1`/`T2` 필 토글**. 터미널 상태는 앱 전역 하나로, **버스·주차 탭이 같은 값을 공유**합니다.
2. **첫 화면 '오늘의 인천공항' 벤토** (`components/Dashboard.tsx`)
   - 카드 A(어두운 히어로): 다음 공항철도 `05:20` + `일반` 배지 + `4시간 2분 후 출발 · 도착 06:27`. 누르면 철도 탭.
   - 카드 B: 선택 터미널 잔여 주차면 `2,740면` + 상태 배지 + 잔여율 미터. 누르면 주차 탭.
   - 카드 C: 출국 준비 `1/8 완료` + 13% 미터 + `라운지 · eSIM 준비` 링크(제휴 안내 섹션으로 이동).
   - 모바일은 히어로 1장 + 2열, 데스크톱(≥900px)은 3열 가로 벤토.
   - **다른 탭에서는 같은 숫자를 또 크게 보이지 않도록 한 줄 요약 스트립**으로 접힙니다(다음 철도 · 주차 · 준비).
3. **공항버스 — 지역 칩 + 행 리스트** (`components/BusTab.tsx`)
   검색창 아래 `전체 177 / 서울 33 / 경기 47 / 인천 24 / 지방 59 / 심야 14` 칩(각 칩에 건수). 177개 노선을 카드 상자에 가두지 않고
   **1px 구분선 행**으로: 노선번호 · 방면 · `공항행 05:39–22:49 · 우등 · 17,000원` · 오른쪽에 `T1 / T2 종점행 첫차`(선택 터미널 강조).
4. **공항철도 — 15편 + 전체 보기** (`components/TrainTab.tsx`)
   기본 15편, `전체 186편 보기 ↔ 접기`. `전체/일반/직행` 칩에 편수 표시(186·158·28), 첫 행은 `다음` 태그 + 블루 틴트.
5. **주차장 — 요약 + 행 리스트** (`components/ParkingTab.tsx`) 카드 10장 → 요약(큰 숫자·미터·상태) + 주차장별 행.
6. **출국 준비 · 제휴** (`ChecklistTab.tsx` · `PartnersSection.tsx`)
   완료율 **도넛 링(13%)** + 큰 숫자, 체크리스트는 구분선 행, 제휴 3종은 틴트 아이콘 타일 카드.

### 디자인 원칙 (추가 지시 반영)

- **카드 남발 금지**: 표면(그림자·틴트·보더)은 벤토 3장·주차 요약·완료율 카드·제휴 타일까지만. 목록(버스 177·주차 10·체크 8)은 **행 + 1px 구분선 + 여유 패딩**.
- **제목 위 작은 영문 라벨(eyebrow) 전면 제거** — 제목의 크기·굵기·자간(-0.035em)만으로 위계. 탭 머리는 `제목 + 실제 연동 상태 한 줄`뿐.
- **뉴트럴 1계열(쿨 슬레이트) + 포인트 컬러 1개(시그널 블루 #0052CC)**. 상태(여유/보통/혼잡)는 **배지 글자를 뉴트럴로 두고 점 색으로만** 구분.
- **큰 숫자 ↔ 작은 라벨 대비**: 36~40px/700/-0.045em의 값과 10.5~11.5px 라벨을 분리, 숫자는 전부 `tabular-nums`.
- **표면 레이어링**: 캔버스 상단 radial 워시 + 카드는 흰색→#FBFCFE 그라데이션 + 이중 그림자(1px 접지 + 넓은 확산).
- **촉각 피드백**: 모든 버튼·칩·카드에 `:active{transform:scale(.98)}`(+카드는 hover에서 2px 부상), 150~220ms `cubic-bezier(.22,1,.36,1)`, `prefers-reduced-motion` 존중.
- 히어로 카드는 딥 네이비 그라데이션 1장만 — 화면에 리듬을 주는 유일한 어두운 면.

### 건드리지 않은 것 (검증 완료)

- `src/services/airportData.ts` **변경 0바이트**(`git diff` 없음) — Cloudflare Workers 주소·파싱·폴백·예시 데이터 그대로.
  (바뀐 것은 '받은 결과를 어디에 보관하느냐'뿐: `src/state/appData.tsx` 가 `fetchBusRoutes`·`fetchTrainSchedule`·`fetchParkingLots` 를
  앱 위에서 한 번씩 호출해 대시보드와 탭이 함께 봅니다 → 같은 데이터를 두 번 받지 않습니다.)
- 제휴 링크 3종 그대로: `https://3ha.in/r/974294`(라운지) · `https://3ha.in/r/974313`(직통열차) · `https://3ha.in/r/974302`(eSIM),
  `rel="noopener noreferrer sponsored"`·`target="_blank"`, 공정위 대가성 고지문, "예약·결제 조건 및 환불 규정은…" 문구 유지.
- 체크리스트 `localStorage` 키(`incheon-airport-helper.checklist.v1`)·중복 제거·추가·삭제·토글·완료율 로직 그대로(위치만 `appData.tsx` 로 이동).
- 푸터 공공데이터 출처 문구, 각 탭의 출처·기준일·`※ 예시 데이터` 안내 문구 유지.
- 인증키·토큰 없음.

### 추가된 것(작은 기능)

- `#check` · `#train` · `#parking` 주소로 해당 탭을 바로 열 수 있습니다(공유·북마크용).
- 데스크톱 탭을 탑바 안으로 합쳐 바 두 줄 → 한 줄.

### 실서비스 검증 (2026-11-29 01:07~01:18 KST, 라이브 https://a74650905-ux.github.io/incheon-airport-helper/)

| 항목 | 결과 |
|---|---|
| 공항버스 | 실시간 177개 노선 · 칩 건수 합 177(33+47+24+59+14) · 행 리스트 렌더 |
| 공항철도 | 운행일 2026.11.29 · 지금 이후 186편 · 기본 15편 + `전체 186편 보기` · 다음 A2001 05:20 → 06:27 |
| 주차장 T1 | 잔여 2,740면 · 19% · 10곳(01:16 기준), T2 전환 시 3,871면 · 22% · 9곳으로 즉시 교체 |
| 대시보드 | 벤토 카드 → 해당 탭 이동 확인(주차 칸 클릭 → 주차장 탭), 다른 탭에서는 한 줄 요약 |
| 출국 준비 | `1/8 · 13%` 표시, 토글 시 즉시 갱신·localStorage 유지(이전 버전에서 확인한 동작 그대로) |
| 제휴 카드 | href 3종·sponsored rel 그대로, 새 탭 열기 |
| 반응형 | 390×844 / 1280×800 모두 깨짐 없음 |

- 스크린샷(요청 경로): `downloads/airport-ui-v3-mobile-home.png`(390×844, 벤토+지역 칩) ·
  `downloads/airport-ui-v3-mobile-check.png`(390×844, 체크리스트+제휴 3종) · `downloads/airport-ui-v3-desktop.png`(1280×800, 3열 벤토).
- 참고 캡처: `downloads/airport-ui-v3-extra-mobile-check-top.png`(완료율 링), `downloads/airport-ui-v3-extra-desktop-train.png`, `downloads/airport-ui-v3-extra-desktop-parking.png`.

### 커밋

- `5a16608` v6 대시보드형 전면 리뉴얼(탑바·벤토·칩·행 리스트·15편)
- `2856b1b` 다음 열차 남은 시간을 시간/분으로 · `3b666ef` 버스 목록 열 안내 줄
- `add5086` 다른 탭은 한 줄 요약으로 · `e6e971d` `#check`/`#train`/`#parking` 딥링크
- `37709e4` 지역 칩 폭·`1/8` 표기·기준 시각 정리 · (이후) 미리보기 페이지 삭제

### 참고

- 이전 빌드의 `assets/index-*.js` 는 HTML 10분 캐시 대응으로 남겨 두었습니다.

## v1 (2026-11-28 밤) — GitHub Pages 첫 배포

- 영구 주소: https://a74650905-ux.github.io/incheon-airport-helper/
- 저장소: https://github.com/a74650905-ux/incheon-airport-helper (public, main 브랜치 루트 배포)
- 원본: 모두의 AI 실험실(aitestbed.kr) `✈️ 인천공항 출국 도우미` 프로젝트 `fe9c38ab-e013-4160-a781-da0e68d3ef85`
  (세션 복원 후 `코드 보기` → `⬇ 코드 다운로드` ZIP, `downloads/인천공항 출국도우미.zip`)
- 빌드 원본 보관: `work/airport-build/` (vite + react, base `./`)

### 원본에서 바꾼 것 (기능은 그대로)

1. **푸터 추가** — 모든 탭 하단에 공공데이터 출처 표기
   `자료 출처: 인천국제공항공사 (공공데이터포털 data.go.kr · 이용허락범위 제한 없음)`
2. **제휴 안내 카드 섹션 추가** — `✅ 출국 준비` 탭 하단, 카드 3개(공항 라운지·직통열차·해외 eSIM).
   확정 제휴 URL이 없어 전부 `url: ''` → '준비 중' 카드. `src/components/PartnersSection.tsx`의
   `PARTNER_LINKS[].url`만 채우면 링크 버튼으로 바뀜. 가짜 링크 없음.
3. **체크리스트 저장소 교체** — 원본은 SQLite 백엔드(`/api/checklist`). 정적 호스팅에는 서버가 없어
   `localStorage`(`incheon-airport-helper.checklist.v1`)로 교체. 기본 8개, 같은 제목 중복 저장 방지,
   추가·체크·삭제·완료율 진행률 바 유지. 서버 저장이라 다른 기기와 동기화되던 동작은 사라짐.
4. **데이터 로딩 정적 모드** — `src/services/airportData.ts`의 `USE_LIVE_API = false`로 예시 데이터 반환.
   원본의 live fetch 분기(공공데이터포털 스키마 매핑)는 그대로 남겨 둠. 백엔드 프록시가 생기면
   `API_BASE`·`USE_LIVE_API`만 바꾸면 됨.
5. **자산 경로** — `vite.config.ts`에 `base: './'`, `.nojekyll` 추가(하위 경로 배포 대응).
6. 파비콘(인라인 SVG ✈️), meta description, theme-color 추가. 원본 파비콘은 404였음.

### 배포 절차 (재현용)

GitHub App 토큰으로는 저장소 생성이 안 됩니다(`gh repo create` → `Resource not accessible by integration`).
저장소 생성은 브라우저의 승희 님 GitHub 세션(a74650905-ux)으로 github.com/new 에서 했고,
이후 파일 푸시는 App 설치 권한(admin/push)으로 `git push` 처리했습니다.
Pages 켜기는 웹 Settings → Pages 에서 브랜치 지정(API는 App 권한에 Pages가 없어 403).

### 알려진 제약

- 실제 공공데이터 값이 아니라 예시 데이터 (인증키 없음). 화면에 `※ 예시 데이터` 표시 유지.
- 예시 데이터는 원본 앱의 플랫폼 예시 행(`data/app.db`의 dfp_* 테이블)을 그대로 옮겼습니다 — 버스 6개 노선,
  철도 5편, 주차 T1 8곳(잔여 2,669면)·T2 8곳(잔여 2,543면). 원본 화면과 같은 숫자입니다.
- 인증키 입력 UI는 원본 앱 안에 없었고 빌더 채팅창 상단에 있던 기능입니다. 정적 배포본에는 없습니다.
- 체크리스트는 기기(브라우저)별 저장 — 시크릿 모드·캐시 삭제 시 초기화, 다른 기기와 공유되지 않음.
- **HTML 캐시 10분**: GitHub Pages가 `index.html`을 `cache-control: max-age=600`으로 내려줍니다.
  새로 배포한 직후 이전 화면이 보일 수 있고, 이때 이전 `assets/index-*.js`를 지웠다면 잠깐 깨져 보입니다.
  업데이트할 때는 이전 JS 파일을 한 번 더 남겨 두거나 10분 뒤 확인하세요.

### 커밋

- `6265ef9` 첫 배포 (출처 푸터·제휴 카드·localStorage 전환)
- `b719915` 예시 데이터 전체 반영 (버스 6·철도 5·주차 T1/T2 각 8건)

## v2 (2026-11-28 밤) — 공공데이터 실시간 연동 (Vercel 프록시)

- 공공데이터포털 3종(버스 15095045 / 공항철도 15098226 / 주차 15095047) 활용신청 승인 후,
  인증키를 숨길 **무료 프록시**를 만들어 실제 데이터를 붙였습니다.
- 프록시: **https://incheon-airport-proxy.vercel.app** (Vercel Hobby, 카드 없음, 계정 `a74650905-3228`)
  라우트 `/api/bus` · `/api/train` · `/api/parking` · `/api/health`
  소스·운영 문서: `work/airport-build/proxy-vercel/` (README.md 참고). 키는 Vercel 환경변수 `DATA_GO_KR_KEY`(Secret)에만 있음.
- 캐시(쿼터 방어): 버스 30분 / 철도 15분 / 주차 2분 — Vercel CDN 이 응답을 재사용합니다(`x-vercel-cache: HIT`).
  철도는 요청당 2역×2페이지=4회 호출이라 15분이 한도(500회/일) 안에서 가장 짧은 주기입니다(약 384회/일).
- 프론트 변경(`source/src/services/airportData.ts`):
  1. `USE_LIVE_API = true`, `API_BASE = https://incheon-airport-proxy.vercel.app`
  2. 버스: `area` 코드(1~7)→지역명 매핑, `busnumber` 괄호 앞 노선번호/괄호 안 설명 분리, null 행 제외,
     `adultfare` 가 `17000, 17000` 처럼 콤마로 올 때 중복 제거. 요금·등급 표시 추가.
  3. 철도: 역코드는 **3자리**(`010` 서울역 ~ `110` 인천공항2터미널) — 2자리로 부르면 결과 0건.
     `trnClsfNm` Dirc→직행 / Comm→일반, `YYYYMMDDHHMMSS` 14자리 파싱, `stopDvsnCd=1`(서울역 시발)만 사용,
     `trnNo` 로 2터미널 종착 시각을 연결해 도착·소요 계산, 시간 오름차순 정렬. 지금 이후 출발 열차만 표시.
  4. 주차: `parkingarea = 0`(미운영) 가드, `datetm` → `YYYY-MM-DD HH:MM` 표기.
  5. 화면의 `※ 예시 데이터` 안내 → `● 실시간 공공데이터 연동 (인천국제공항공사) · 기준시각` 으로 교체.
     프록시가 실패할 때만 예시 값으로 폴백하고 `※ 예시 데이터` 를 표시합니다.
- 검증(2026-11-28 23:2x KST, 라이브): 버스 177개 노선(원본 184행 중 노선번호 없는 7행 제외), 철도 당일 5편(23시 기준 잔여),
  주차 T1 10곳 잔여 2,300면 — 모두 실데이터 표시 확인.
- 남은 제약: 철도 데이터에는 공항 두 역(1·2터미널)과 서울역·홍대입구 등 전 역 행이 오지만,
  도착 시각은 2터미널 종착 행이 있는 열차만 표시됩니다(없으면 `-`). 1터미널 도착 시각은 별도 역 조회가 필요해 넣지 않았습니다.

## v3 (2026-11-28 밤) — 제휴 카드 3종 실제 링크 연결

`✅ 출국 준비` 탭 하단 제휴 카드 3장의 `url` 을 세시간전(3hoursahead.com)에서 발급한 단축 링크로 채웠습니다.
상품 페이지에서 판매·예약 가능 상태를 확인한 뒤 발급했고, 각 링크는 302 → 상품 페이지 200 으로 확인했습니다.
(스튜디오 주소가 바뀌었습니다: `studio.3hoursahead.com` 폐쇄 → `https://3hoursahead.com/ko/studio`, 구글 로그인 AID 159357)

| 카드 | 상품(제휴처) | 단축 링크 | 랜딩 상품 페이지 | 수익률·쿠키 |
|---|---|---|---|---|
| 🛋️ 공항 라운지 | 1인 라운지 이용권 · 국내 공항(인천/김포/김해) 35,000원(정가 60,000원) — 더라운지 | `https://3ha.in/r/974294` | `3hoursahead.theloungemembers.com/sale/product_info.html?sale_channel_product_uid=644` | 최대 6% · 24시간 |
| 🚄 직통열차 | AREX 인천국제공항 공항철도 바우처(편도, 서울역↔T1/T2) ₩11,500 — 클룩 | `https://3ha.in/r/974313` | `klook.com/ko/activity/1163-airport-to-seoul-city-center-arex-train-incheon/` | 최대 5%(~12/31 상향) · 30일 |
| 📶 해외 eSIM | eSIM 3GB · 전세계 130여 개국 9,900원(정가 13,300원) — 더라운지 | `https://3ha.in/r/974302` | `3hoursahead.theloungemembers.com/sale/product_info.html?sale_channel_product_uid=646` | 최대 6% · 24시간 |

- 카드 설명도 실제 상품에 맞게 수정: `인천·김포·김해 공항 라운지 1인 이용권` / `서울역 ↔ 인천공항 AREX 직통열차 편도` / `전세계 130여 개국 데이터 eSIM`
- 하단 안내문구: `제휴 링크는 준비 중입니다…` → `예약·결제 조건 및 환불 규정은 이동한 제휴사 페이지에서 확인해 주세요.`
- 링크는 `target="_blank" rel="noopener noreferrer sponsored"` 유지(제휴 고지 문구는 카드 상단에 그대로 노출).

### 상품 조건 메모 (제휴사 페이지 기준)

- **라운지권**: 인천·김포·김해 국제선 제휴 라운지만 사용 가능, **인천공항 제2터미널 마티나 골드 라운지는 사용 불가**, 1인 1회·최대 3시간, 만석 시 입장 제한, 구매 후 14일 이내만 취소·환불.
- **eSIM**: 3GB 소진 후 재설치 없이 충전해서 계속 사용, **이용권 번호를 더라운지 앱에 등록해야 사용 가능**(eSIM 지원 단말·방문 국가 지원 여부 사전 확인), LMS 수신일로부터 365일 유효, 이용권 등록 후 취소·환불 불가.
- **AREX(클룩)**: 편도 바우처, 서울역↔인천공항 1·2터미널 선택, 43분, 예약 즉시 확정·당일 이용 가능.

### 남은 과제 — 프록시를 Vercel Hobby → Cloudflare Workers 로

Vercel Hobby 는 **비상업 용도 전용**인데 이 사이트에는 제휴 수익 링크가 들어갔습니다. 상업적 이용이 허용되는
Cloudflare Workers 무료 플랜으로 옮기는 작업을 준비했습니다.

- Worker 코드 이식·검증 완료: `work/airport-build/proxy-cf-worker/` (라우트 4종·CORS·Cache API 캐시, 실제 API 호출 및 캐시 HIT/MISS 테스트 통과)
- **배포는 보류**: dash.cloudflare.com 은 Google SSO 를 제공하지 않고, 이메일·비밀번호 가입 + 약관 동의 + 이메일 인증이 필요합니다.
- 배포가 끝나면 `src/services/airportData.ts` 의 `API_BASE` 를 Worker 주소로 바꿔 재빌드·재배포하고 이 문서에 v4 로 기록합니다.

## v4 (2026-11-28 밤) — 프록시를 Cloudflare Workers 로 이전 (완료)

Vercel Hobby 의 **비상업 용도 제한**을 없애기 위해 프록시를 Cloudflare Workers 무료 플랜으로 옮겼습니다.
무료 플랜은 하루 10만 요청·상업적 이용 허용입니다.

### 새 프록시

| 항목 | 값 |
|---|---|
| Worker 이름 | `incheon-airport-proxy` |
| 주소 | **https://incheon-airport-proxy.incheon-airport-helper.workers.dev** |
| Cloudflare 계정 | `a74650905@gmail.com` (Account ID `f237531a78162622da65769de1c99cdb`, 무료 플랜) |
| workers.dev 서브도메인 | `incheon-airport-helper` |
| 라우트 | `/api/bus` · `/api/train` · `/api/parking` · `/api/health` |
| 인증키 | Worker Secret `DATA_GO_KR_KEY` 에만 존재 (저장소·번들·응답에 없음) |
| 캐시 | Cache API — 버스 30분 / 철도 15분 / 주차 2분 (`x-proxy-cache: HIT|MISS`) |
| 코드·문서 | `work/airport-build/proxy-cf-worker/` (wrangler.toml, README.md) |

- 배포: `wrangler deploy` (API 토큰 `incheon-airport-proxy deploy`, 만료 2027-11-28, 권한 All accounts + Workers Scripts/Pages/KV/R2 Edit 등).
  토큰·계정 비밀번호 파일은 `work/airport-build/proxy-cf-worker/.cf_api_token`·`.cf_password`(chmod 600, `.gitignore` 처리)에 보관.
- 새 workers.dev 서브도메인은 등록 직후 1~2분간 TLS 인증서가 준비되지 않아 `ERR_SSL_VERSION_OR_CIPHER_MISMATCH` 가 납니다. 잠시 뒤 정상.

### 배포 후 실호출 검증 (2026-11-28 23:50 KST)

| 경로 | 상태 | 데이터 | 캐시 |
|---|---|---|---|
| `/api/health` | 200 | `hasKey: true` | — |
| `/api/bus` | 200 | 184행 | 1차 MISS(1.2s) → 2차 HIT(69ms) |
| `/api/train` | 200 | 373행(2터미널 340행) | 1차 MISS(1.7s) → 2차 HIT(59ms) |
| `/api/parking` | 200 | 19곳 | 1차 MISS(0.55s) → 2차 HIT(51ms) |
| `/api/bus?area=9` | 400 | `area 는 1~7…` | — |
| `/api/train?stn=99` | 400 | `stn 은 3자리…` | — |
| `/api/nope` | 404 | `알 수 없는 경로입니다.` | — |
| OPTIONS | 204 | 프리플라이트 | — |
| POST | 405 | `GET 만 지원합니다.` | — |

- CORS: `Origin: https://a74650905-ux.github.io` → `Access-Control-Allow-Origin` 부여, `Origin: https://example.com`·오리진 없음 → 미부여(확인).
- 검증 스크립트: `work/airport-build/proxy-cf-worker/test/edge-check.py`
  (이 작업 환경의 `curl` 은 샌드박스 포워드 프록시가 workers.dev 로의 TLS 를 막아 실패해서, 파이썬 표준 라이브러리 HTTPS 로 호출합니다.)

### 프론트 변경

- `source/src/services/airportData.ts`: `API_BASE` → `https://incheon-airport-proxy.incheon-airport-helper.workers.dev` (Vercel 주소 제거, 주석도 Worker 기준으로 수정)
- 재빌드 → 루트 `index.html`·`assets/` 반영 → 커밋·푸시 (`231e154`). 인증키·토큰이 번들에 없는 것 확인.
- 롤백용으로 Vercel 프로젝트(`incheon-airport-proxy.vercel.app`)는 그대로 두었습니다. 삭제는 승희 님 결정.

### 남은 정리 고안

- `assets/` 에 이전 빌드 JS 가 여러 개 쌓여 있습니다(HTML 10분 캐시 대응으로 남겨 둔 것). 정리는 다음에 한 번에.
- 승희 님이 원하시면 Cloudflare 계정 비밀번호를 vault 로그인 카드에 넣어 두면 이후 자동 로그인이 됩니다(현재는 아이디만 등록).

## v5 (2026-11-29 새벽) — UI 디자인 리뉴얼 (Anti-Slop · Wayfinding)

기능·데이터는 그대로 두고 화면 레이어만 다시 만들었습니다. 참고로 주신 안티 슬롭·임펙커블·테이스트·에밀·홀마크·필 베터 디자인 기준을 적용했습니다.

### 바꾼 것 (디자인)

1. **이모지 → 모노라인 SVG 아이콘** (`src/components/Icons.tsx`, 24px 그리드 · 1.75px 스트로크)
   헤더·하단 4개 탭·제휴 카드 3종·새로고침·검색·삭제·경고 등 화면의 모든 이모지를 교체. 문서 title·파비콘의 ✈️ 도 제거하고
   `source/public/favicon.svg`(네이비 타일 + 흰 라인 비행기)로 바꿨습니다.
2. **색·팔레트** (`src/index.css` 상단 토큰)
   캔버스 `#F4F6F8` / 카드 `#FFFFFF` / 헤어라인 `#E4E8EE`, 헤더·주조색 딥 인천 네이비 `#0B192C`, 액티브·포커스 시그널 블루 `#0052CC`.
   상태 배지는 여유 `#059669`·보통 `#D97706`·혼잡 `#DC2626` 계열의 연한 틴트. 그라데이션·무거운 그림자 없이 1px 보더와 명도 차로 계층을 만들었습니다.
   *배지 글자색만 같은 색상 계열의 한 단계 진한 값(`#047857`·`#B45309`·`#B91C1C`)을 씁니다 — 연한 틴트 위 10.5px 글자의 명도 대비(WCAG AA) 확보를 위한 의도적 편차입니다.*
3. **타이포그래피** Pretendard(jsDelivr variable subset CDN + 저장소 내장 400/700 폴백), 시각·요금·잔여면수·완료율 전부 `tabular-nums`,
   한글 줄바꿈은 `word-break: keep-all`(어절 단위)로 정리. 보조 텍스트 색(`--muted`)을 `#5e6c7e` 로 올려 대비를 맞췄습니다.
4. **헤더 = 보딩패스/안내사인** — `ICN — INCHEON AIRPORT` 소제목 + 타이틀 + 오늘 날짜(TODAY · KST) + 실시간 연동 상태 도트 배지를
   점선 스텁으로 분리. **상태 도트는 실제 fetch 결과에 연동**합니다(`LiveStatus.tsx`): 실시간/예시 데이터/연결 실패/이 브라우저 저장/불러오는 중.
5. **내비게이션** — 클릭 안 되던 정적 `1 교통 → 2 주차 → 3 준비` 스텝을 없앴습니다.
   모바일은 하단 고정 탭바(`backdrop-filter: blur(12px)`, 아이콘 알약 하이라이트), 데스크톱(≥900px)은 헤더 아래 가로 탭(액티브 2px 언더라인)으로 실제 전환됩니다.
6. **부품 정교화**
   - 터미널 T1/T2: 알약형 세그먼트 컨트롤(`aria-pressed`).
   - 공항버스: 노선번호 배지 + 공항행 첫차/막차 + T1/T2 종점 첫차 2열(선택 터미널은 블루 틴트·`선택` 태그), 데스크톱 2열 카드 그리드.
   - 공항철도: 네이비 `다음 출발` 스트립 + 5열 정렬 시간표(직행/일반 뱃지, tabular-nums), 전체/일반/직행 칩.
   - 주차장: 대형 잔여면수 + 잔여율 게이지 + 카드별 진행 바 + 총면수·주차중·잔여율 3열 스펙, 상태 배지 색상 연동.
   - 출국 준비: 완료 수/완료율 + 프로그레스 바 + 커스텀 체크박스(체크 시 채움·취소선) + 아이콘 삭제 버튼.
   - 제휴 카드: 아이콘 타일 + `바로가기`(데스크톱은 3열 타일형).
   - 모션: `cubic-bezier(0.22, 1, 0.36, 1)` 180ms (게이지 폭만 320ms), `prefers-reduced-motion` 존중.
7. **반응형** 390px / 720px / 900px / 1080px 구간. 모바일 1열 → 데스크톱 1040px 컨테이너·2열 카드·상단 탭. 키보드 포커스 링, 스킵 링크, `role=progressbar` 유지.

### 건드리지 않은 것 (검증 완료)

- `src/services/airportData.ts` — Cloudflare Workers 주소(`https://incheon-airport-proxy.incheon-airport-helper.workers.dev`)와
  공공데이터 파싱·폴백 로직 **한 줄도 수정하지 않음**.
- 제휴 링크 3종 그대로: `https://3ha.in/r/974294`(라운지) · `https://3ha.in/r/974313`(직통열차) · `https://3ha.in/r/974302`(eSIM),
  `rel="noopener noreferrer sponsored"`·`target="_blank"`, 공정위 대가성 고지문, "예약·결제 조건 및 환불 규정은…" 안내 문구 유지.
- 체크리스트 `localStorage`(`incheon-airport-helper.checklist.v1`) 읽기·중복 제거·추가·토글·삭제·완료율 로직 그대로.
- 푸터 공공데이터 출처 문구, 각 탭의 출처/기준일/`※ 예시 데이터` 안내 문구 그대로.
- 인증키·토큰 없음: `git grep -nE "DATA_GO_KR_KEY|api_key|serviceKey|Bearer"` 결과는 문서·주석의 설명뿐이며 번들에도 없습니다.

### 작업 중 고친 것

- `SourceNote` 를 BusTab·TrainTab 에서 import 하지 않아 첫 배포본이 **빈 화면**이 됐습니다(`6a3dc15`). 즉시 수정(`d3b7ce5`) 후 재배포.
  → 이후 화면 검증은 `debug.html`(임시)로 렌더 길이를, `preview.html`(임시)로 390×844 / 1280×800 iframe 을 띄워 확인했고, **두 파일은 검증 후 저장소에서 삭제**했습니다.
- 검색·필터 입력의 `필수` 표시 삭제(검색은 필수가 아님), 헤더 상태 배지는 실제 연동 상태만 표시.

### 실서비스 검증 (2026-11-29 00:37~00:47 KST, 라이브 https://a74650905-ux.github.io/incheon-airport-helper/)

| 항목 | 결과 |
|---|---|
| 공항버스 | 실시간 177개 노선, T1/T2 선택 강조 정상, 검색 동작 |
| 공항철도 | 운행일 2026.11.29 · 지금 이후 186편, 다음 출발 05:20 A2001(일반) → 도착 06:27 68분 |
| 주차장 T1 | 전체 잔여 2,703면(잔여율 19%), 10곳 카드·게이지·상태 배지 정상, 기준일 2026-11-29 00:41 |
| 출국 준비 | 항목 토글 시 1/8 → 2/8, 13% → 25%, 남은 항목 7 → 6 즉시 반영(새로고침 후에도 유지 = localStorage 정상) |
| 제휴 카드 | href 3종·sponsored rel 그대로, 새 탭 열기 |
| 반응형 | 390×844 모바일 / 1280×800 데스크톱 모두 레이아웃 깨짐 없음 |

- 스크린샷: `downloads/airport-ui-v2-mobile-bus.png` · `downloads/airport-ui-v2-mobile-check.png` · `downloads/airport-ui-v2-desktop.png`
  (참고: `airport-ui-v2-mobile-check-top.png`, `airport-ui-v2-mobile-train.png`, `airport-ui-v2-desktop-train.png`)

### 커밋

- `6a3dc15` UI 전면 리뉴얼 (아이콘·팔레트·헤더·탭·카드·반응형)
- `d3b7ce5` SourceNote 미import 로 빈 화면이던 문제 수정
- `9141ea7` 한글 줄바꿈 keep-all, 보조 텍스트 대비, 데스크톱 밀도, 제휴 카드 3열, 버스 툴바 가로 배치
- `85d02c0` 다음 출발 메타 줄바꿈 접근성 보완
- (임시 진단 페이지 `58f8b47`·`948393a`·`5c29083` 는 이후 삭제)

### 참고

- 새 빌드 자산은 `assets/index-BJ3e1VnH.js`·`index-BVhaGR_0.css`(이후 해시 변경분 포함), 이전 빌드 파일은 HTML 10분 캐시 대응으로 그대로 남겨 두었습니다.
- 폰트: `source/src/assets/fonts/` 의 400/700 woff2 는 항상 로드되고, 500/600 굵기는 jsDelivr variable subset 이 있으면 그쪽을 씁니다. CDN 이 막히면 400/700 으로 폴백합니다.
- `src/vibe-design/`(플랫폼 템플릿 CSS)은 더 이상 import 하지 않습니다. 폴더는 지우지 않고 남겨 두었습니다.
