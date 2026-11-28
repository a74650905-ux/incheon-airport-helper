// 시설 안내 — 여객터미널 시설정보(공공데이터) 실시간 검색.
// 원본은 월 1회 갱신되는 목록이라 프록시가 12시간 캐시한 1,003곳을 한 번에 받아
// 터미널(제1·제2·탑승동) · 구역(일반/면세) · 검색어로 좁혀 구분선 행으로 보여 줍니다.
import { useEffect, useMemo, useState } from 'react'
import {
  FACILITY_TERMINALS,
  floorLabel,
  hoursLabel,
  terminalName,
  terminalShort,
} from '../services/airportData'
import type { Facility } from '../services/airportData'
import { useApp } from '../state/appData'
import type { DataState } from '../state/appData'
import { ClockIcon, MapPinIcon, PhoneIcon, SearchIcon } from './Icons'
import { EmptyState, ErrorNotice, PanelHead, Skeleton, SourceNote } from './ui'

type TerminalFilter = 'all' | 'P01' | 'P03' | 'P02'
type ZoneFilter = 'all' | 'N' | 'Y'

const ZONES: { id: ZoneFilter; label: string }[] = [
  { id: 'all', label: '전체' },
  { id: 'N', label: '일반지역' },
  { id: 'Y', label: '면세지역' },
]

// 자주 찾는 시설 — 칩을 누르면 검색어가 그 말로 바뀝니다.
const QUICK = ['약국', '환전', '라운지', '카페', '편의점', '수유실', '택배']

const BASE_COUNT = 20
const STEP = 100

const STATUS_TEXT: Record<DataState, string> = {
  loading: '불러오는 중',
  // 원본 갱신 주기가 월 1회라 '실시간'이라고 쓰지 않습니다.
  live: '공공데이터 연동',
  sample: '예시 데이터',
  error: '연동 실패',
}

// 띄어쓰기·가운데점 차이를 무시하고 찾습니다('스낵/카페/디저트 ' 끝 공백, '안내・편의시설' 등).
const normalize = (value: string) => value.toLowerCase().replace(/[\s\u00a0\u30fb·]/g, '')

const haystack = (item: Facility) =>
  normalize([item.name, item.item, item.lcat, item.mcat, item.scat, item.loc].join(' '))

// 전화번호가 둘 이상이거나 범위로 적힌 경우(예: '080-805-9628, 1300', '032-741-0015~6') 첫 번호로 겁니다.
const telHref = (tel: string) => tel.split(',')[0].split('~')[0].replace(/[^0-9+]/g, '')

export function FacilityTab() {
  const { facility, terminal } = useApp()

  const [term, setTerm] = useState<TerminalFilter>(terminal === 'T2' ? 'P03' : 'P01')
  const [zone, setZone] = useState<ZoneFilter>('all')
  const [query, setQuery] = useState('')
  const [limit, setLimit] = useState(BASE_COUNT)

  // 상단 전역 T1/T2 를 바꾸면 이 탭의 기본 터미널도 따라갑니다.
  useEffect(() => {
    setTerm(terminal === 'T2' ? 'P03' : 'P01')
  }, [terminal])

  // 조건이 바뀌면 목록을 처음 20곳부터 다시 보여 줍니다.
  useEffect(() => {
    setLimit(BASE_COUNT)
  }, [term, zone, query])

  const byTerminal = useMemo(
    () => (term === 'all' ? facility.data : facility.data.filter((item) => item.terminal === term)),
    [facility.data, term],
  )
  const byZone = useMemo(
    () => (zone === 'all' ? facility.data : facility.data.filter((item) => item.duty === zone)),
    [facility.data, zone],
  )

  // 칩 옆 건수는 '다른 조건만 적용한' 목록 기준이라, 칩을 누르면 몇 곳이 남는지 미리 보입니다.
  const terminalCounts = useMemo(() => {
    const counts: Record<TerminalFilter, number> = { all: byZone.length, P01: 0, P03: 0, P02: 0 }
    for (const item of byZone) {
      if (item.terminal === 'P01' || item.terminal === 'P03' || item.terminal === 'P02') counts[item.terminal] += 1
    }
    return counts
  }, [byZone])

  const zoneCounts = useMemo(() => {
    const counts: Record<ZoneFilter, number> = { all: byTerminal.length, N: 0, Y: 0 }
    for (const item of byTerminal) {
      if (item.duty === 'N' || item.duty === 'Y') counts[item.duty] += 1
    }
    return counts
  }, [byTerminal])

  const rows = useMemo(() => {
    const keyword = normalize(query.trim())
    return byTerminal.filter((item) => {
      if (zone !== 'all' && item.duty !== zone) return false
      if (!keyword) return true
      return haystack(item).includes(keyword)
    })
  }, [byTerminal, zone, query])

  const visible = rows.slice(0, limit)
  const remaining = rows.length - visible.length
  const termLabel = term === 'all' ? '전체' : terminalName(term)
  const zoneLabel = ZONES.find((item) => item.id === zone)?.label ?? '전체'
  const loaded = facility.state !== 'loading'
  const checkedAt = facility.fetchedAt ? facility.fetchedAt.slice(0, 16) : ''

  const meta = (
    <>
      <span className="dot" data-tone={facility.state} aria-hidden="true" />
      {STATUS_TEXT[facility.state]}
      {loaded && facility.data.length > 0 && ` · ${facility.data.length.toLocaleString()}곳`}
    </>
  )

  return (
    <section className="panel" id="panel-top" aria-label="공항 시설 안내">
      <PanelHead title="공항 시설" meta={meta} onRefresh={facility.reload} busy={facility.state === 'loading'} />

      <p className="hint">
        여객터미널 안의 약국·환전·라운지·매장 위치를 찾아보세요. 탑승동은 제1터미널에서 셔틀트레인으로
        이동합니다.
      </p>

      <div className="fac-search">
        <div className="search-field">
          <SearchIcon size={17} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="시설명·취급품목·분류 검색 (예: 약국, 환전)"
            aria-label="시설 검색"
          />
        </div>
      </div>

      <div className="chip-row" role="group" aria-label="추천 검색">
        {QUICK.map((keyword) => {
          const active = normalize(query.trim()) === normalize(keyword)
          return (
            <button
              key={keyword}
              type="button"
              className="chip tap"
              aria-pressed={active}
              onClick={() => setQuery(active ? '' : keyword)}
            >
              {keyword}
            </button>
          )
        })}
      </div>

      <div className="chip-row" role="group" aria-label="터미널 선택">
        <button
          type="button"
          className="chip tap"
          aria-pressed={term === 'all'}
          onClick={() => setTerm('all')}
        >
          전체
          <span className="chip-count">{terminalCounts.all.toLocaleString()}</span>
        </button>
        {FACILITY_TERMINALS.map((item) => (
          <button
            key={item.id}
            type="button"
            className="chip tap"
            aria-pressed={term === item.id}
            onClick={() => setTerm(item.id as TerminalFilter)}
            title={item.label}
          >
            {item.label}
            <span className="chip-count">{terminalCounts[item.id as TerminalFilter].toLocaleString()}</span>
          </button>
        ))}
      </div>

      <div className="chip-row" role="group" aria-label="구역 선택">
        {ZONES.map((item) => (
          <button
            key={item.id}
            type="button"
            className="chip tap"
            aria-pressed={zone === item.id}
            onClick={() => setZone(item.id)}
          >
            {item.label}
            <span className="chip-count">{zoneCounts[item.id].toLocaleString()}</span>
          </button>
        ))}
      </div>

      {facility.state === 'error' && <ErrorNotice onRetry={facility.reload} />}

      <p className="result-line" aria-live="polite">
        {query.trim() ? `‘${query.trim()}’ 검색 결과 ` : `${termLabel} 시설 `}
        <strong>{rows.length.toLocaleString()}</strong>곳
        {zoneLabel !== '전체' && ` · ${zoneLabel}`}
        {remaining > 0 && ` · ${visible.length.toLocaleString()}곳 표시 중`}
      </p>

      {facility.state === 'loading' && facility.data.length === 0 ? (
        <Skeleton rows={6} />
      ) : rows.length ? (
        <>
          <div className="rowlist fac-list">
            {visible.map((item) => {
              const floor = floorLabel(item.floor)
              const sub = item.scat || item.mcat
              return (
                <article className="fac-row" key={item.sn}>
                  <div className="fac-rail" aria-hidden="true">
                    <b>{terminalShort(item.terminal)}</b>
                    {floor && <span>{floor}</span>}
                  </div>
                  <div className="fac-body">
                    <h3>{item.name}</h3>
                    <p className="fac-badges">
                      {item.lcat && <span className="fac-badge">{item.lcat}</span>}
                      {sub && <span className="fac-badge">{sub}</span>}
                      {item.duty && (
                        <span className="fac-badge" data-tone="duty">
                          {item.duty === 'Y' ? '면세지역' : '일반지역'}
                        </span>
                      )}
                      {item.arrordep === 'A' && (
                        <span className="fac-badge" data-tone="arr">
                          입국장
                        </span>
                      )}
                    </p>
                    <p className="fac-loc">
                      <MapPinIcon size={12} />
                      <span>{item.loc || `${terminalName(item.terminal)} ${floor}`}</span>
                    </p>
                    <p className="fac-meta">
                      <span className="fac-hours">
                        <ClockIcon size={12} />
                        {hoursLabel(item.hours)}
                      </span>
                      {item.tel && (
                        <a className="fac-tel" href={`tel:${telHref(item.tel)}`}>
                          <PhoneIcon size={12} />
                          {item.tel}
                        </a>
                      )}
                    </p>
                  </div>
                </article>
              )
            })}
          </div>

          {remaining > 0 && (
            <button
              type="button"
              className="more-btn tap"
              onClick={() => setLimit((value) => value + STEP)}
            >
              더 보기 (남은 {remaining.toLocaleString()}곳)
            </button>
          )}
        </>
      ) : facility.data.length > 0 ? (
        <EmptyState>조건에 맞는 시설이 없습니다</EmptyState>
      ) : null}

      <div className="panel-foot">
        <SourceNote>
          출처: 인천국제공항공사_여객터미널 시설정보 현황 · 원본 갱신 월 1회 · 기준일{' '}
          {checkedAt || '화면 열람 시점'}
        </SourceNote>
        {facility.count > 0 && (
          <p className="guide-note">
            {facility.totalCount > 0 && `원본은 ${facility.totalCount.toLocaleString()}건으로 표기하지만 실제로는 `}
            {facility.received.toLocaleString()}행이 전달되고, 그중 겹친{' '}
            {(facility.received - facility.count).toLocaleString()}건을 빼고{' '}
            {facility.count.toLocaleString()}곳을 보여 줍니다. 나머지는 API가 제공하지 않습니다.
          </p>
        )}
        {facility.state === 'error' && (
          <p className="data-note" data-tone="sample">
            ※ 시설 정보를 불러오지 못했습니다. 새로고침으로 다시 시도해 주세요.
          </p>
        )}
      </div>
    </section>
  )
}
