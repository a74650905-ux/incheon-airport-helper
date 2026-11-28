// 주차장 — 선택 터미널(전역 T1/T2)의 잔여면 요약 + 주차장별 리스트.
import { useMemo } from 'react'
import { useApp } from '../state/appData'
import type { DataState } from '../state/appData'
import type { Terminal } from '../state/appData'
import { ArrowUpRightIcon, MapPinIcon, ShieldCheckIcon } from './Icons'
import { EmptyState, ErrorNotice, Meter, PanelHead, Skeleton, StatusBadge } from './ui'

const STATUS_TEXT: Record<DataState, string> = {
  loading: '불러오는 중',
  live: '실시간 공공데이터',
  sample: '예시 데이터',
  error: '실시간 연동 실패',
}

// 인천국제공항 공식 안내 기준 링크 — 사전예약(예약주차장)과 터미널별 주차장 안내도.
const RESERVE_URL = 'https://parking.airport.kr/reserve'
const PARKING_GUIDE_URL: Record<Terminal, string> = {
  T1: 'https://www.airport.kr/ap_ko/957/subview.do',
  T2: 'https://www.airport.kr/ap_ko/958/subview.do',
}

/**
 * 주차장별 위치·터미널 이동 안내.
 * 출처: 인천공항 공식 주차장 안내도(단기주차장은 여객터미널에 붙어 있고, 장기주차장·주차타워·
 * 예약주차장은 떨어져 있어 셔틀버스로 이동) + 공항 셔틀버스 노선 안내(공항 01·02·03·04).
 * 실시간 데이터의 주차장 이름은 표기가 조금씩 달라서(예: 'T1 단기주차장지하1층',
 * 'T1 장기 P1 주차타워') 이름에 담긴 말로 구분합니다.
 */
function guideFor(name: string, terminal: Terminal): { place: string; access: string } {
  if (name.includes('예약')) {
    return terminal === 'T1'
      ? { place: '터미널 남서쪽 · 그랜드하얏트 앞(P5)', access: '공항03·04번 셔틀' }
      : { place: '터미널 북동쪽 별도 구역', access: '공항02번 셔틀' }
  }
  if (name.includes('단기')) {
    return { place: '여객터미널 바로 앞', access: '도보 연결' }
  }
  if (name.includes('타워')) {
    return terminal === 'T1'
      ? { place: '장기주차장 구역 · 터미널 남쪽', access: '공항01번 무료 셔틀' }
      : { place: '장기주차장 남·북측 주차타워', access: '공항02번 무료 셔틀' }
  }
  if (terminal === 'T1') {
    const side = name.includes('P2') ? '서편' : name.includes('P3') ? '동편 남단' : '동편'
    return { place: `터미널 남쪽 장기주차장 ${side}`, access: '공항01번 무료 셔틀' }
  }
  return { place: '터미널 동쪽 장기주차장', access: '공항02번 무료 셔틀' }
}

const GUIDE_NOTE: Record<Terminal, string> = {
  T1: '위치·이동은 인천공항 공식 주차장 안내도 기준입니다. 장기주차장·주차타워는 공항01번 무료 셔틀(8~16분 간격, 04:30~24:00), P5 예약주차장은 공항03·04번 셔틀을 이용하며 00:00~05:00에는 셔틀 없이 도보 약 30분입니다.',
  T2: '위치·이동은 인천공항 공식 주차장 안내도 기준입니다. 장기주차장·주차타워·예약주차장은 공항02번 무료 셔틀(24시간, 터미널까지 약 15분)로 이동합니다.',
}

export function ParkingTab() {
  const { parking, terminal } = useApp()

  const total = useMemo(() => parking.data.reduce((sum, x) => sum + x.available, 0), [parking.data])
  const capacity = useMemo(() => parking.data.reduce((sum, x) => sum + x.total, 0), [parking.data])
  const parked = useMemo(() => parking.data.reduce((sum, x) => sum + x.parked, 0), [parking.data])
  const remainRate = capacity ? Math.round((total / capacity) * 100) : 0
  const overall = !capacity ? '미운영' : remainRate >= 25 ? '여유' : remainRate >= 10 ? '보통' : '혼잡'
  const updatedAt = parking.data.find((item) => item.updatedAt)?.updatedAt

  const meta = (
    <>
      <span className="dot" data-tone={parking.state} aria-hidden="true" />
      {STATUS_TEXT[parking.state]}
      {parking.state !== 'loading' && ` · ${terminal === 'T1' ? '제1터미널' : '제2터미널'} ${parking.data.length}곳`}
    </>
  )

  return (
    <section className="panel" id="panel-top" aria-label="주차장 현황">
      <PanelHead title="주차장" meta={meta} onRefresh={parking.reload} busy={parking.state === 'loading'} />

      {parking.state === 'error' && <ErrorNotice onRetry={parking.reload} />}

      <div className="summary">
        <div className="summary-top">
          <span className="summary-label">{terminal === 'T1' ? '제1터미널' : '제2터미널'} 전체 잔여</span>
          <StatusBadge status={overall} />
        </div>
        <p className="summary-value">
          {parking.state === 'loading' ? '—' : total.toLocaleString()}
          <small>면</small>
          <span className="summary-rate">잔여율 {remainRate}%</span>
        </p>
        <Meter value={remainRate} />
        <p className="summary-meta">
          총 {capacity.toLocaleString()}면 중 {parked.toLocaleString()}면 주차 중 · 기준일{' '}
          {updatedAt || '화면 열람 시점'}
        </p>
      </div>

      <div className="reserve-cta">
        <div className="reserve-copy">
          <span className="reserve-icon" aria-hidden="true">
            <ShieldCheckIcon size={18} />
          </span>
          <div className="reserve-text">
            <strong>공식 주차장 사전예약</strong>
            <p>
              예약주차장 하루 최대 9,000원 · 보증금 10,000원
              <span className="reserve-src"> (인천공항 공식 홈페이지)</span>
            </p>
          </div>
        </div>
        <div className="reserve-actions">
          <a className="reserve-btn tap" href={RESERVE_URL} target="_blank" rel="noopener noreferrer">
            예약하기
            <ArrowUpRightIcon size={13} />
          </a>
          <a
            className="reserve-guide tap"
            href={PARKING_GUIDE_URL[terminal]}
            target="_blank"
            rel="noopener noreferrer"
          >
            주차장 위치 안내
          </a>
        </div>
      </div>

      {parking.state === 'loading' ? (
        <Skeleton rows={5} />
      ) : parking.data.length ? (
        <div className="rowlist lot-list">
          {parking.data.map((item) => {
            const off = item.status === '미운영'
            const rate = item.total ? Math.round((item.available / item.total) * 100) : 0
            const guide = guideFor(item.name, terminal)
            return (
              <article className="lot-row" key={item.name}>
                <div className="lot-main">
                  <div className="lot-name">
                    <h3>{item.name}</h3>
                    <p className="lot-place">
                      <MapPinIcon size={12} />
                      <span>
                        {guide.place} · {guide.access}
                      </span>
                    </p>
                  </div>
                  <StatusBadge status={item.status} />
                </div>
                <p className="lot-value">
                  <strong>{off ? '—' : item.available.toLocaleString()}</strong>
                  <span>{off ? '운영하지 않음' : '면 남음'}</span>
                </p>
                <div className="lot-meter">
                  <Meter value={off ? 0 : rate} tone={off ? 'muted' : 'accent'} />
                </div>
                <dl className="lot-specs">
                  <div>
                    <dt>총 주차면</dt>
                    <dd>{off ? '—' : item.total.toLocaleString()}</dd>
                  </div>
                  <div>
                    <dt>주차중</dt>
                    <dd>{item.parked.toLocaleString()}</dd>
                  </div>
                  <div>
                    <dt>잔여율</dt>
                    <dd>{off ? '—' : `${rate}%`}</dd>
                  </div>
                </dl>
              </article>
            )
          })}
        </div>
      ) : (
        <EmptyState>주차장 정보가 없습니다</EmptyState>
      )}

      <div className="panel-foot">
        <p className="source-note">
          출처: 인천국제공항공사_주차 정보_인천공항 여객주차장 현황 · 기준일: {updatedAt || '화면 열람 시점'}
        </p>
        <p className="guide-note">{GUIDE_NOTE[terminal]}</p>
        {(parking.state === 'sample' || parking.state === 'error') && (
          <p className="data-note" data-tone="sample">
            ※ 예시 데이터 — 실시간 연동에 실패해 예시 값으로 표시합니다.
          </p>
        )}
      </div>
    </section>
  )
}
