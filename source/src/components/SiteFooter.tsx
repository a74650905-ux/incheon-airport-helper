// 하단 공통 푸터 — 공공데이터 출처 표기
export function SiteFooter() {
  return (
    <footer className="site-footer">
      <p className="footer-source">자료 출처: 인천국제공항공사 (공공데이터포털 data.go.kr · 이용허락범위 제한 없음)</p>
      <p>
        버스·철도·주차 정보는 인천국제공항공사 공공데이터를 실시간으로 받아 표시합니다. 통신 장애나 일시적 제공 중단
        때는 예시 값으로 대체되며, 실제 이용 전 인천공항 공식 안내를 확인해 주세요.
      </p>
      <p>개인정보를 수집하지 않습니다 · 출국 준비 체크리스트는 이 브라우저에만 저장됩니다.</p>
    </footer>
  )
}
