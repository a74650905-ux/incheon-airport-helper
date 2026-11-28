// 주차장 — 선택 터미널(전역 T1/T2)의 잔여면 요약 + 주차장별 리스트.
import { useMemo } from 'react'
import { useApp } from '../state/appData'
import type { DataState } from '../state/appData'
import { EmptyState, ErrorNotice, Meter, PanelHead, Skeleton, StatusBadge } from './ui'

const STATUS_TEXT: Record<DataState, string> = {
  loading: '불러오는 중',
  live: '실시간 공공데이터',
  sample: '예시 데이터',
  error: '실시간 연동 실패',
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

      {parking.state === 'loading' ? (
        <Skeleton rows={5} />
      ) : parking.data.length ? (
        <div className="rowlist lot-list">
          {parking.data.map((item) => {
            const off = item.status === '미운영'
            const rate = item.total ? Math.round((item.available / item.total) * 100) : 0
            return (
              <article className="lot-row" key={item.name}>
                <div className="lot-main">
                  <h3>{item.name}</h3>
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
        {(parking.state === 'sample' || parking.state === 'error') && (
          <p className="data-note" data-tone="sample">
            ※ 예시 데이터 — 실시간 연동에 실패해 예시 값으로 표시합니다.
          </p>
        )}
      </div>
    </section>
  )
}
