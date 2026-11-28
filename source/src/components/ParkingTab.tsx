import { useEffect, useMemo, useState } from 'react'
import { fetchParkingLots, Parking, parkingExamples } from '../services/airportData'
import { useLiveStatus } from './LiveStatus'
import { ErrorNotice, PanelHead, Skeleton, StatusBadge, TerminalSwitch } from './ui'

export function ParkingTab({
  terminal,
  setTerminal,
}: {
  terminal: 'T1' | 'T2'
  setTerminal: (x: 'T1' | 'T2') => void
}) {
  const [data, setData] = useState<Parking[]>(parkingExamples)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [example, setExample] = useState(true)
  const [fetchedAt, setFetchedAt] = useState('')

  const load = async () => {
    setLoading(true)
    setError(false)
    try {
      const result = await fetchParkingLots(terminal)
      setData(result.data)
      setExample(result.example)
      setFetchedAt(result.meta.fetchedAt ?? '')
    } catch {
      setError(true)
      setData(parkingExamples)
      setExample(true)
      setFetchedAt('')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [terminal])

  useLiveStatus(loading ? 'loading' : error ? 'error' : example ? 'sample' : 'live')

  const total = useMemo(() => data.reduce((sum, x) => sum + x.available, 0), [data])
  const capacity = useMemo(() => data.reduce((sum, x) => sum + x.total, 0), [data])
  const parked = useMemo(() => data.reduce((sum, x) => sum + x.parked, 0), [data])
  const remainRate = capacity ? Math.round((total / capacity) * 100) : 0
  const updatedAt = data.find((item) => item.updatedAt)?.updatedAt

  return (
    <section className="panel" aria-label="주차장 현황">
      <PanelHead eyebrow="터미널 주차 현황" title="주차장" onRefresh={load} busy={loading} />

      <TerminalSwitch value={terminal} onChange={setTerminal} label="주차장 터미널 선택" />

      {error && <ErrorNotice onRetry={load} />}

      <div className="summary">
        <div className="summary-top">
          <span className="summary-label">전체 잔여 주차면</span>
          <span className="summary-rate">잔여율 {remainRate}%</span>
        </div>
        <p className="summary-value">
          {total.toLocaleString()}
          <small>면</small>
        </p>
        <div className="meter" aria-hidden="true">
          <span style={{ width: `${remainRate}%` }} />
        </div>
        <p className="summary-meta">
          {terminal === 'T1' ? '제1터미널' : '제2터미널'} 주차장 {data.length}곳 · 총 {capacity.toLocaleString()}면 중{' '}
          {parked.toLocaleString()}면 주차 중
        </p>
      </div>

      <div className="meta-block">
        <p className="source-note">
          출처: 인천국제공항공사_주차 정보_인천공항 여객주차장 현황 · 기준일: {updatedAt || '화면 열람 시점'}
        </p>
        {example ? (
          <p className="data-note" data-tone="sample">
            ※ 예시 데이터 — 실시간 연동에 실패해 예시 값으로 표시합니다.
          </p>
        ) : (
          <p className="data-note" data-tone="live">
            <span className="dot" aria-hidden="true" />
            실시간 공공데이터 연동 (인천국제공항공사)
            {fetchedAt && ` · ${fetchedAt} 기준`}
          </p>
        )}
      </div>

      {loading ? (
        <Skeleton rows={3} />
      ) : (
        <div className="lot-grid">
          {data.map((item) => {
            const off = item.status === '미운영'
            const rate = item.total ? Math.round((item.available / item.total) * 100) : 0
            return (
              <article className="card lot-card" key={item.name}>
                <div className="lot-head">
                  <h3>{item.name}</h3>
                  <StatusBadge status={item.status} />
                </div>
                <p className="lot-available" data-off={off}>
                  <strong>{off ? '—' : item.available.toLocaleString()}</strong>
                  <span>{off ? '운영하지 않음' : '면 남음'}</span>
                </p>
                <div className="gauge" data-tone={item.status} aria-hidden="true">
                  <span style={{ width: `${off ? 0 : rate}%` }} />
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
      )}
    </section>
  )
}
