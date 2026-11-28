import { useEffect, useMemo, useState } from 'react'
import { BusRoute, busExamples, fetchBusRoutes } from '../services/airportData'
import { useLiveStatus } from './LiveStatus'
import { EmptyState, ErrorNotice, PanelHead, Skeleton, SourceNote, TerminalSwitch } from './ui'
import { SearchIcon } from './Icons'

type Props = { terminal: 'T1' | 'T2'; setTerminal: (value: 'T1' | 'T2') => void }

export function BusTab({ terminal, setTerminal }: Props) {
  const [query, setQuery] = useState('')
  const [data, setData] = useState<BusRoute[]>(busExamples)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [example, setExample] = useState(true)
  const [fetchedAt, setFetchedAt] = useState('')

  const load = async () => {
    setLoading(true)
    setError(false)
    try {
      const result = await fetchBusRoutes()
      setData(result.data)
      setExample(result.example)
      setFetchedAt(result.meta.fetchedAt ?? '')
    } catch {
      setError(true)
      setData(busExamples)
      setExample(true)
      setFetchedAt('')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  useLiveStatus(loading ? 'loading' : error ? 'error' : example ? 'sample' : 'live')

  const rows = useMemo(
    () => data.filter((item) => `${item.number} ${item.region}`.toLowerCase().includes(query.toLowerCase())),
    [data, query],
  )

  // 터미널별 종점 첫차 — 선택한 터미널을 강조합니다.
  const terminalTimes = (route: BusRoute) => [
    { code: 'T1' as const, label: 'T1 종점행 첫차', value: route.t1First },
    { code: 'T2' as const, label: 'T2 종점행 첫차', value: route.t2First },
  ]

  return (
    <section className="panel" aria-label="공항버스 정보">
      <PanelHead eyebrow="출국 교통 안내" title="공항버스" onRefresh={load} busy={loading} />

      <div className="controls">
        <TerminalSwitch value={terminal} onChange={setTerminal} label="버스 도착 터미널 선택" />
        <div className="search-field">
          <SearchIcon size={18} />
          <input
            id="bus-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="버스번호 또는 운항지역을 입력하세요"
            aria-label="지역·노선 검색"
          />
        </div>
      </div>

      {error && <ErrorNotice onRetry={load} />}

      <div className="meta-block">
        <SourceNote>출처: 인천국제공항공사_버스정보_인천국제공항 버스 정보 · 기준일: 화면 열람 시점</SourceNote>
        {example ? (
          <p className="data-note" data-tone="sample">
            ※ 예시 데이터 — 실시간 연동에 실패해 예시 값으로 표시합니다.
          </p>
        ) : (
          <p className="data-note" data-tone="live">
            <span className="dot" aria-hidden="true" />
            실시간 공공데이터 연동 (인천국제공항공사)
            {fetchedAt && ` · ${fetchedAt} 기준`} · 노선 {data.length}개
          </p>
        )}
      </div>

      {query.trim() && !loading && (
        <p className="result-count" aria-live="polite">
          ‘{query.trim()}’ 검색 결과 <strong>{rows.length}</strong>개
        </p>
      )}

      {loading ? (
        <Skeleton rows={3} />
      ) : rows.length ? (
        <div className="bus-grid">
          {rows.map((route, index) => (
            <article className="card bus-card" key={`${route.number}-${index}`}>
              <div className="bus-card-head">
                <span className="route-badge">{route.number}</span>
                <div className="bus-card-text">
                  <h3>{route.region}</h3>
                  {(route.busClass || route.fare) && (
                    <p className="bus-meta">{[route.busClass, route.fare && `${route.fare}원`].filter(Boolean).join(' · ')}</p>
                  )}
                </div>
              </div>

              <div className="bus-times">
                <div className="time-cell">
                  <span className="time-label">공항행 첫차</span>
                  <span className="time-value">{route.airportFirst}</span>
                </div>
                <div className="time-cell">
                  <span className="time-label">공항행 막차</span>
                  <span className="time-value">{route.airportLast}</span>
                </div>
              </div>

              <div className="terminal-times">
                {terminalTimes(route).map((time) => (
                  <div
                    key={time.code}
                    className="terminal-time"
                    data-active={time.code === terminal}
                    data-empty={time.value === '-'}
                  >
                    <span className="tt-label">
                      {time.label}
                      {time.code === terminal && <em className="tt-tag">선택</em>}
                    </span>
                    <span className="tt-value">{time.value}</span>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState>연결된 데이터가 없습니다</EmptyState>
      )}
    </section>
  )
}
