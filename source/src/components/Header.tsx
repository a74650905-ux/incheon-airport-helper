// 상단 마스트헤드 — 공항 안내 사인/보딩패스 감성.
// 왼쪽: 공항 코드 + 서비스 이름, 오른쪽(보딩패스 스텁): 오늘 날짜 + 실시간 연동 상태.
import { useMemo } from 'react'
import { LiveBadge } from './LiveStatus'

export function Header() {
  const now = new Date()
  const today = useMemo(
    () =>
      new Intl.DateTimeFormat('ko-KR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        weekday: 'short',
      }).format(now),
    [],
  )
  // 표시 날짜와 같은 기준(사용자 기기 현지 시각)으로 dateTime 속성을 만듭니다.
  const isoDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`

  return (
    <header className="masthead">
      <div className="wrap masthead-inner">
        <div className="masthead-lead">
          <p className="masthead-eyebrow">
            <span className="airport-code">ICN</span>
            <span className="eyebrow-rule" aria-hidden="true" />
            <span>INCHEON AIRPORT</span>
          </p>
          <h1>인천공항 출국 도우미</h1>
          <p className="masthead-sub">공항버스 · 공항철도 · 주차 현황 · 출국 준비</p>
        </div>
        <div className="masthead-stub">
          <div className="stub-date">
            <span className="stub-label">TODAY · KST</span>
            <time dateTime={isoDate}>{today}</time>
          </div>
          <LiveBadge />
        </div>
      </div>
    </header>
  )
}
