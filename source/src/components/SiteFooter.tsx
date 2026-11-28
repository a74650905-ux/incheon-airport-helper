// 하단 공통 푸터 — 공공데이터 · 날씨 출처 표기
export function SiteFooter() {
  return (
    <footer className="site-footer">
      <p className="footer-source">자료 출처: 인천국제공항공사 (공공데이터포털 data.go.kr · 이용허락범위 제한 없음)</p>
      <p>
        버스·철도·주차 정보와 여객터미널 시설정보를 인천국제공항공사 공공데이터로 받아 표시합니다. 버스·철도·주차는
        통신 장애나 일시적 제공 중단 때 예시 값으로 대체되고, 시설정보는 불러오지 못하면 안내와 새로고침만
        표시합니다. 실제 이용 전 인천공항 공식 안내를 확인해 주세요.
      </p>
      <p>
        세계 날씨는 노르웨이 기상청(MET Norway)의 예보를 받아 표시합니다. Data from{' '}
        <a href="https://www.met.no/en" target="_blank" rel="noopener noreferrer">
          MET Norway
        </a>{' '}
        (CC BY 4.0 ·{' '}
        <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">
          라이선스
        </a>
        ) — 예보는 도시 현지 시각 기준이며, 실제 날씨와 다를 수 있습니다.
      </p>
      <p>개인정보를 수집하지 않습니다 · 출국 준비 체크리스트는 이 브라우저에만 저장됩니다.</p>
    </footer>
  )
}
