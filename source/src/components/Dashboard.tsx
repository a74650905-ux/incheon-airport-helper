// 첫 화면 '오늘의 인천공항' — 벤토 요약 3분할.
// 카드 A(다음 공항철도) · 카드 B(선택 터미널 주차) · 카드 C(출국 준비율).
// 카드를 누르면 해당 탭으로 이동합니다.
import { useMemo } from 'react'
import { kstNowKey } from '../services/airportData'
import { useApp, useNow } from '../state/appData'
import { ChevronRightIcon, ChecklistIcon, ParkingIcon, TrainIcon } from './Icons'
import { Meter, StatusBadge } from './ui'

// '252분'처럼 큰 숫자는 읽기 어려우므로 60분 이상은 시간으로 바꿔 씁니다.
const untilText = (minutes: number) => {
  if (minutes < 1) return '지금 출발'
  if (minutes < 60) return `${minutes}분 후 출발`
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return rest ? `${hours}시간 ${rest}분 후 출발` : `${hours}시간 후 출발`
}

export function Dashboard({ compact }: { compact?: boolean }) {
  const { setTab, terminal, train, parking, checklist } = useApp()
  const now = useNow(30000)

  const nowKey = useMemo(() => kstNowKey(), [now])
  const upcoming = useMemo(() => train.data.filter((t) => t.departAt >= nowKey), [train.data, nowKey])
  const next = upcoming[0]
  const first = train.data[0]
  const shown = next ?? first
  const ended = !next && train.state !== 'loading'
  const minutes = next ? Math.max(0, Math.round((next.departAt - nowKey) / 60000)) : 0

  const totalAvailable = parking.data.reduce((sum, x) => sum + x.available, 0)
  const totalCapacity = parking.data.reduce((sum, x) => sum + x.total, 0)
  const remainRate = totalCapacity ? Math.round((totalAvailable / totalCapacity) * 100) : 0
  const parkingStatus = !totalCapacity ? '미운영' : remainRate >= 25 ? '여유' : remainRate >= 10 ? '보통' : '혼잡'

  const today = new Date(now)
  const dateLabel = new Intl.DateTimeFormat('ko-KR', { month: 'long', day: 'numeric', weekday: 'short' }).format(today)

  const trainLabel = train.state === 'loading' ? '--:--' : (shown?.depart ?? '--:--')
  const parkingLabel = parking.state === 'loading' ? '—' : totalAvailable.toLocaleString()

  // 다른 탭에서는 큰 카드 대신 한 줄 요약만 남깁니다(같은 숫자를 두 번 크게 보이지 않도록).
  if (compact) {
    return (
      <section className="today today-compact" aria-label="오늘의 인천공항 요약">
        <div className="strip">
          <button type="button" className="strip-cell tap" onClick={() => setTab('train')}>
            <span>다음 철도</span>
            <b>{trainLabel}</b>
          </button>
          <button type="button" className="strip-cell tap" onClick={() => setTab('parking')}>
            <span>{terminal} 주차</span>
            <b>
              {parkingLabel}
              <em>면</em>
            </b>
          </button>
          <button type="button" className="strip-cell tap" onClick={() => setTab('check')}>
            <span>출국 준비</span>
            <b>
              {checklist.completed}/{checklist.items.length}
            </b>
          </button>
        </div>
      </section>
    )
  }

  return (
    <section className="today" aria-labelledby="today-title">
      <div className="today-head">
        <h2 id="today-title">오늘의 인천공항</h2>
        <p className="today-meta">
          {dateLabel}
          {terminal === 'T1' ? ' · 제1터미널' : ' · 제2터미널'}
        </p>
      </div>

      <div className="bento">
        {/* 카드 A — 다음 공항철도 */}
        <button
          type="button"
          className="bento bento-a tap"
          onClick={() => setTab('train')}
          aria-label={shown ? `공항철도 다음 출발 ${shown.depart}, ${shown.type}. 공항철도 탭 열기` : '공항철도 탭 열기'}
        >
          <span className="bento-head">
            <span className="tile" data-on-dark="true" aria-hidden="true">
              <TrainIcon size={17} />
            </span>
            <span className="bento-label">다음 공항철도</span>
            {shown && <span className="kind" data-type={shown.type}>{shown.type}</span>}
          </span>

          <span className="bento-value">
            {train.state === 'loading' && !shown ? '--:--' : shown?.depart ?? '--:--'}
            <em className="unit">서울역 출발</em>
          </span>

          <span className="bento-sub">
            {train.state === 'loading'
              ? '운행 정보를 불러오는 중'
              : ended
                ? `오늘 운행 종료 · 첫차 ${first?.depart ?? '05:20'}`
                : minutes <= 0
                  ? `지금 출발 · ${shown?.number ?? ''}`
                  : `${untilText(minutes)} · 도착 ${shown?.arrive ?? '-'}`}
          </span>
        </button>

        {/* 카드 B — 선택 터미널 주차 */}
        <button
          type="button"
          className="bento bento-b tap"
          onClick={() => setTab('parking')}
          aria-label={`${terminal} 주차 잔여 ${totalAvailable}면. 주차장 탭 열기`}
        >
          <span className="bento-head">
            <span className="tile" aria-hidden="true">
              <ParkingIcon size={17} />
            </span>
            <span className="bento-label">{terminal} 주차</span>
            {parking.state !== 'loading' && <StatusBadge status={parkingStatus} />}
          </span>

          <span className="bento-value">
            {parking.state === 'loading' ? '—' : totalAvailable.toLocaleString()}
            <em className="unit">면</em>
          </span>

          <Meter value={parking.state === 'loading' ? 0 : remainRate} />
          <span className="bento-sub">
            {parking.state === 'loading'
              ? '잔여 주차면 확인 중'
              : `잔여율 ${remainRate}% · ${parking.data.length}곳`}
          </span>
        </button>

        {/* 카드 C — 출국 준비율 */}
        <div className="bento bento-c">
          <button
            type="button"
            className="bento-main tap"
            onClick={() => setTab('check')}
            aria-label={`출국 준비 ${checklist.completed}/${checklist.items.length} 완료. 출국 준비 탭 열기`}
          >
            <span className="bento-head">
              <span className="tile" aria-hidden="true">
                <ChecklistIcon size={17} />
              </span>
              <span className="bento-label">출국 준비</span>
              <span className="bento-count">{checklist.rate}%</span>
            </span>

            <span className="bento-value">
              {checklist.completed}
              <em className="unit">/ {checklist.items.length} 완료</em>
            </span>

            <Meter value={checklist.rate} />
            <span className="bento-sub">
              {checklist.items.length - checklist.completed > 0
                ? `남은 항목 ${checklist.items.length - checklist.completed}개`
                : '모든 항목을 확인했어요'}
            </span>
          </button>

          <button type="button" className="bento-link tap" onClick={() => setTab('check', 'partners')}>
            라운지 · eSIM 준비
            <ChevronRightIcon size={13} />
          </button>
        </div>
      </div>
    </section>
  )
}
