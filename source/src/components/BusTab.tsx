// 공항버스 — 지역 칩 필터 + 한 줄 리스트.
// 177개 노선을 똑같은 카드 상자에 가두지 않고, 구분선으로 나뉜 행으로 촘촘하게 보여 줍니다.
import { useMemo, useState } from 'react'
import { BusRoute } from '../services/airportData'
import { useApp } from '../state/appData'
import type { DataState } from '../state/appData'
import { SearchIcon } from './Icons'
import { EmptyState, ErrorNotice, PanelHead, Skeleton, SourceNote } from './ui'

type BucketId = '전체' | '서울' | '경기' | '인천' | '지방' | '심야'

const BUCKETS: { id: BucketId; label: string }[] = [
  { id: '전체', label: '전체' },
  { id: '서울', label: '서울' },
  { id: '경기', label: '경기' },
  { id: '인천', label: '인천' },
  { id: '지방', label: '지방' },
  { id: '심야', label: '심야' },
]

// area 필드는 지역 코드(1~7)를 이름으로 바꿔 areaName 에 담아 옵니다.
// 예시 데이터에는 areaName 이 없으므로 region 앞머리로 대신 판별합니다.
const areaOf = (route: BusRoute) => (route as BusRoute & { areaName?: string }).areaName ?? route.region.split(' · ')[0]

const bucketOf = (route: BusRoute): BucketId => {
  if (/^N/i.test(route.number)) return '심야'
  const area = areaOf(route)
  if (area.startsWith('서울')) return '서울'
  if (area.startsWith('경기')) return '경기'
  if (area.startsWith('인천')) return '인천'
  return '지방'
}

const STATUS_TEXT: Record<DataState, string> = {
  loading: '불러오는 중',
  live: '실시간 공공데이터',
  sample: '예시 데이터',
  error: '실시간 연동 실패',
}

export function BusTab() {
  const { bus, terminal } = useApp()
  const [query, setQuery] = useState('')
  const [bucket, setBucket] = useState<BucketId>('전체')

  const counts = useMemo(() => {
    const base: Record<BucketId, number> = { 전체: bus.data.length, 서울: 0, 경기: 0, 인천: 0, 지방: 0, 심야: 0 }
    for (const route of bus.data) base[bucketOf(route)] += 1
    return base
  }, [bus.data])

  const rows = useMemo(() => {
    const keyword = query.trim().toLowerCase()
    return bus.data.filter((item) => {
      if (bucket !== '전체' && bucketOf(item) !== bucket) return false
      if (!keyword) return true
      return `${item.number} ${item.region}`.toLowerCase().includes(keyword)
    })
  }, [bus.data, bucket, query])

  const meta = (
    <>
      <span className="dot" data-tone={bus.state} aria-hidden="true" />
      {STATUS_TEXT[bus.state]}
      {bus.state !== 'loading' &&
        ` · ${bus.data.length}개 노선${bus.fetchedAt ? ` · ${bus.fetchedAt.slice(0, 16)} 기준` : ''}`}
    </>
  )

  return (
    <section className="panel" id="panel-top" aria-label="공항버스 정보">
      <PanelHead title="공항버스" meta={meta} onRefresh={bus.reload} busy={bus.state === 'loading'} />

      <div className="search-field">
        <SearchIcon size={17} />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="버스번호 또는 운항지역 검색"
          aria-label="지역·노선 검색"
        />
      </div>

      <div className="chip-row" role="group" aria-label="지역 필터">
        {BUCKETS.map((item) => (
          <button
            key={item.id}
            type="button"
            className="chip tap"
            aria-pressed={bucket === item.id}
            onClick={() => setBucket(item.id)}
          >
            {item.label}
            <span className="chip-count">{counts[item.id]}</span>
          </button>
        ))}
      </div>

      {bus.state === 'error' && <ErrorNotice onRetry={bus.reload} />}

      <p className="result-line" aria-live="polite">
        {query.trim() ? `‘${query.trim()}’ 검색 결과 ` : bucket === '전체' ? '전체 노선 ' : `${bucket} 노선 `}
        <strong>{rows.length}</strong>
        {terminal === 'T1' ? ' · 제1터미널 종점 첫차' : ' · 제2터미널 종점 첫차'}
      </p>

      {bus.state === 'loading' ? (
        <Skeleton rows={6} />
      ) : rows.length ? (
        <div className="rowlist">
          <div className="list-head" aria-hidden="true">
            <span>노선 · 방면</span>
            <span>T1 / T2 종점행 첫차</span>
          </div>
          {rows.map((route, index) => (
            <article className="bus-row" key={`${route.number}-${route.region}-${index}`}>
              <div className="bus-no">{route.number}</div>
              <div className="bus-body">
                <h3>{route.region}</h3>
                <p>
                  공항행 {route.airportFirst}–{route.airportLast}
                  {route.busClass && ` · ${route.busClass}`}
                  {route.fare && ` · ${route.fare}원`}
                </p>
              </div>
              <div className="bus-terminals">
                <span data-on={terminal === 'T1'}>
                  <em>T1</em>
                  {route.t1First}
                </span>
                <span data-on={terminal === 'T2'}>
                  <em>T2</em>
                  {route.t2First}
                </span>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState>조건에 맞는 노선이 없습니다</EmptyState>
      )}

      <div className="panel-foot">
        <SourceNote>
          출처: 인천국제공항공사_버스정보_인천국제공항 버스 정보 · 기준일: 화면 열람 시점
        </SourceNote>
        {(bus.state === 'sample' || bus.state === 'error') && (
          <p className="data-note" data-tone="sample">
            ※ 예시 데이터 — 실시간 연동에 실패해 예시 값으로 표시합니다.
          </p>
        )}
      </div>
    </section>
  )
}
