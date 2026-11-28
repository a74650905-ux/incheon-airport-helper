# 배포 기록 — ✈️ 인천공항 출국 도우미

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
