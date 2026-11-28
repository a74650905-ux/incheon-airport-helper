// '공항 출발 전 준비 (제휴 안내)' 카드 섹션
//
// ⚠️ 확정된 제휴 URL이 아직 없습니다. 절대 임의의 링크를 넣지 마세요.
// 링크가 확정되면 아래 PARTNER_LINKS 의 url 값만 채우면 카드가 바로 링크 버튼으로 바뀝니다.
// (url 이 빈 카드는 '준비 중' 상태로 표시되고, 누를 수 없는 안내 카드로 남습니다.)
type Partner = { id: string; icon: string; title: string; desc: string; url: string }

const PARTNER_LINKS: Partner[] = [
  { id: 'lounge', icon: '🛋️', title: '공항 라운지', desc: '출국 심사 전 라운지 이용권', url: '' },
  { id: 'train', icon: '🚄', title: '직통열차', desc: '서울역 ↔ 인천공항 직통열차', url: '' },
  { id: 'esim', icon: '📶', title: '해외 eSIM', desc: '도착 즉시 쓰는 데이터 eSIM', url: '' },
]

export function PartnersSection() {
  return <section className="partner-section" aria-labelledby="partner-title">
    <div className="partner-head">
      <p className="eyebrow">제휴 안내</p>
      <h2 id="partner-title">공항 출발 전 준비</h2>
    </div>
    <p className="partner-disclosure">
      이 영역은 제휴 링크 안내입니다. 링크를 통해 예약·구매하시면 일정액의 수수료를 받을 수 있으며, 이용 가격은 같습니다.
    </p>
    <ul className="partner-list">
      {PARTNER_LINKS.map((item) => <li key={item.id}>
        {item.url ? <a className="partner-card" href={item.url} target="_blank" rel="noopener noreferrer sponsored">
          <span className="partner-icon" aria-hidden="true">{item.icon}</span>
          <span className="partner-text"><strong>{item.title}</strong><small>{item.desc}</small></span>
          <span className="partner-go" aria-hidden="true">바로가기 ›</span>
        </a> : <div className="partner-card pending" aria-disabled="true">
          <span className="partner-icon" aria-hidden="true">{item.icon}</span>
          <span className="partner-text"><strong>{item.title}</strong><small>{item.desc}</small></span>
          <span className="partner-state">준비 중</span>
        </div>}
      </li>)}
    </ul>
    <p className="partner-note">제휴 링크는 준비 중입니다. 확정되는 대로 이 자리에서 안내드립니다.</p>
  </section>
}
