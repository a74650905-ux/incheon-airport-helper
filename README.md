# ✈️ 인천공항 출국 도우미

인천공항에서 출국할 때 필요한 정보를 한 화면에서 보는 모바일 우선 웹앱입니다.

- **라이브 주소**: https://a74650905-ux.github.io/incheon-airport-helper/
- Mojibake 없이 한국어 UI · 최대 480px 가운데 정렬 · 하단 고정 탭 4개
- 개인정보를 넣지 않았습니다(실명·연락처·주소 없음).

## 탭 구성

| 탭 | 내용 |
| --- | --- |
| 🚌 공항버스 | T1/T2 터미널 선택, 지역·노선 검색, 노선별 공항행 첫차·막차와 T1/T2 종점행 첫차 |
| 🚄 공항철도 | 일반/직행 필터, 운행번호·구간·출발·도착·소요 시간 표 |
| 🅿️ 주차장 | T1/T2 주차장별 총면·주차중·잔여면과 여유/보통/혼잡 배지, 전체 잔여면 요약 |
| ✅ 출국 준비 | 기본 8개 체크리스트, 추가·체크·삭제, 완료율 진행률 바, 브라우저 저장 |

## 데이터에 대해 (정확히)

- 이 배포본은 **예시 데이터**로 동작합니다. 화면에 `※ 예시 데이터` 안내가 항상 표시됩니다.
- 배경: 원본 앱은 모두의 AI 실험실(aitestbed.kr) 빌더에서 공공데이터포털 API 3종(인천국제공항공사 버스정보·공항철도 운행 정보·주차 정보)을 연결했지만, 실제 값은 **디지털 융합 플랫폼 인증키**를 넣어야 들어옵니다. 그 인증키는 아직 없습니다.
- GitHub Pages는 정적 호스팅이라 인증키를 브라우저에 둘 수 없고(키 노출·CORS), 원본의 SQLite 백엔드도 없습니다. 그래서
  - 공항버스·공항철도·주차장 데이터는 `src/services/airportData.ts`의 예시 데이터를 그대로 사용합니다.
  - 출국 준비 체크리스트는 서버 대신 **localStorage**에 저장합니다(데이터는 그 브라우저에만 남습니다).
- 실제 API를 붙이려면: 인증키를 보관할 백엔드(프록시)를 하나 두고 `src/services/airportData.ts`의 `API_BASE`와 `USE_LIVE_API = true`를 바꾸면 됩니다. 각 fetch 함수의 live 분기는 원본 그대로 남겨 두었습니다.

## 제휴 안내 영역

`✅ 출국 준비` 탭 하단 **'공항 출발 전 준비 (제휴 안내)'** 카드 3개(공항 라운지 · 직통열차 · 해외 eSIM)가 있습니다.

- **확정된 제휴 URL이 아직 없어 링크를 넣지 않았습니다.** 임의의 링크는 넣지 않았고, 카드는 '준비 중' 상태로 표시됩니다.
- 링크가 확정되면 `src/components/PartnersSection.tsx`의 `PARTNER_LINKS` 항목 `url`만 채우고 다시 빌드하면 카드가 바로 링크 버튼이 됩니다.
- 카드 상단에 제휴(경제적 이해관계) 안내 문구 자리를 두었습니다.

## 출처 표기

앱 하단 푸터:

> 자료 출처: 인천국제공항공사 (공공데이터포털 data.go.kr · 이용허락범위 제한 없음)

## 빌드

```bash
cd source
npm ci
npm i --no-save @rollup/rollup-linux-x64-gnu   # 리눅스에서 rollup 네이티브 바이너리 누락 시
npm run build                                  # base: './' 상대 경로로 dist/ 생성
```

빌드 결과 `dist/index.html`·`dist/assets/*`를 저장소 루트로 복사하면 그대로 배포됩니다.
(`.nojekyll` 포함 — Jekyll 처리 없이 `assets` 폴더를 그대로 서빙)

## 검색·AI 노출 (SEO · AEO · GEO)

이 앱은 화면을 React로 그리는 SPA라, JS를 실행하지 않는 크롤러에는 빈 화면이 보입니다. 그래서 정적 HTML 자체에 노출 정보를 넣어 둡니다.

| 위치 | 내용 |
|---|---|
| `source/index.html` head | title·description·canonical·`robots`·Open Graph·Twitter 카드·JSON-LD(`WebSite`·`WebApplication`·`FAQPage`) |
| `source/index.html` `<noscript>` | JS 없는 크롤러·AI가 읽는 요약 본문과 FAQ 7문항 — JSON-LD 문구와 같은 문장으로 유지 |
| `source/public/` | `robots.txt` · `sitemap.xml` · `og-image.png` (빌드하면 dist 루트로 복사되어 배포됨) |

- FAQ 문구를 고칠 때는 **`<noscript>` 본문과 JSON-LD 두 곳을 함께** 고쳐야 합니다(둘의 문자열이 같아야 검색·AI가 화면에 없는 답을 인용하지 않습니다).
- 문서 제목은 `source/src/i18n.tsx` 의 `document.title` 이 런타임에 다시 씁니다. `index.html` 의 `<title>` 과 같은 문장을 유지하세요.

## 저장소 구조

```
index.html      배포본 (빌드 결과)
assets/         배포본 JS·CSS·폰트
robots.txt      배포본 (source/public 에서 복사)
sitemap.xml     배포본
og-image.png    공유 카드 1200×630
source/         빌드 원본 (React + Vite + TypeScript)
```
