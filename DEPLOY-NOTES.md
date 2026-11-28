# 배포 기록 — ✈️ 인천공항 출국 도우미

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
