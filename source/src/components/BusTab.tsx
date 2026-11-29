// 공항버스 — 지역 칩 필터 + 한 줄 리스트.
// 177개 노선을 똑같은 카드 상자에 가두지 않고, 구분선으로 나뉜 행으로 촘촘하게 보여 줍니다.
// 행을 누르면 그 노선의 터미널별 출발 시간표(평일·주말/공휴일)가 아래로 펼쳐집니다.
import { useMemo, useState } from 'react'
import { useI18n } from '../i18n'
import {
  BusRoute,
  busHeadway,
  busOperators,
  busRideBoards,
  busStops,
  busTimeLabel,
  hasAfterMidnight,
  hasTimetable,
  sameTimetable,
} from '../services/airportData'
import { useApp } from '../state/appData'
import type { DataState } from '../state/appData'
import { BookingLinks } from './BookingLinks'
import { ArrowUpRightIcon, BusIcon, ChevronRightIcon, PhoneIcon, SearchIcon } from './Icons'
import { EmptyState, ErrorNotice, PanelHead, Skeleton, SourceNote } from './ui'

type BucketId = '전체' | '서울' | '경기' | '인천' | '지방' | '심야'

const BUCKETS: { id: BucketId; labelKey: string }[] = [
  { id: '전체', labelKey: 'bus.all' },
  { id: '서울', labelKey: 'bus.seoul' },
  { id: '경기', labelKey: 'bus.gyeonggi' },
  { id: '인천', labelKey: 'bus.incheon' },
  { id: '지방', labelKey: 'bus.region' },
  { id: '심야', labelKey: 'bus.night' },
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

const STATUS: Record<DataState, string> = {
  loading: 'common.loading',
  live: 'common.liveData',
  sample: 'common.sample',
  error: 'common.error',
}

const rowKey = (route: BusRoute) => `${route.number}|${route.region}`

// 경유 정류장은 가장 긴 노선이 50곳이라 전부 펼치면 시간표보다 길어집니다.
// 처음 8곳만 보이고 나머지는 'N곳 더 보기'로 펼칩니다.
const STOP_PREVIEW = 8

export function BusTab() {
  const { bus, terminal } = useApp()
  const { t, number, lang } = useI18n()
  const [query, setQuery] = useState('')
  const [bucket, setBucket] = useState<BucketId>('전체')
  // 한 번에 한 노선만 펼칩니다 — 177개 목록에서 여러 개가 동시에 열리면 위치를 잃기 쉽습니다.
  const [openKey, setOpenKey] = useState<string | null>(null)
  // 경유 정류장을 전부 펼친 노선 — 노선을 바꾸면 다시 접힌 상태로 시작합니다.
  const [stopsOpenKey, setStopsOpenKey] = useState<string | null>(null)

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
      {t(STATUS[bus.state])}
      {bus.state !== 'loading' && ` · ${t('bus.routes', { n: number(bus.data.length) })}`}
      {bus.fetchedAt && ` · ${t('bus.atTime', { time: bus.fetchedAt.slice(0, 16) })}`}
    </>
  )

  // 선택한 터미널의 시간표 — 평일 시간표가 없으면 주말 것을 대신 씁니다.
  const timetableOf = (route: BusRoute) => {
    const table = terminal === 'T1' ? route.t1 : route.t2
    return { table, other: terminal === 'T1' ? route.t2 : route.t1 }
  }

  const hintOf = (route: BusRoute) => {
    const { table, other } = timetableOf(route)
    const times = table.weekday.length ? table.weekday : table.weekend
    if (!times.length) {
      // 이 터미널 시간표만 비어 있는 노선은 어느 터미널에 있는지 알려 줍니다.
      if (hasTimetable(other)) return t('bus.otherHint', { terminal: terminal === 'T1' ? 'T2' : 'T1' })
      return t('bus.noTimesShort')
    }
    const headway = busHeadway(times)
    if (headway) return t('bus.every', { n: headway })
    // 시각이 2개뿐이면 '하루 2회'가 아니라 '일부 시각만'이라고 밝힙니다.
    return times.length <= 2 ? t('bus.partialShort') : t('bus.runCount', { n: times.length })
  }

  const timeList = (times: number[], route: string, kind: string) => (
    <span className="bus-time-list" role="list" aria-label={`${route} ${kind}`}>
      {times.map((minutes) => (
        <span className="bus-time" role="listitem" key={minutes}>
          {busTimeLabel(minutes)}
          {minutes >= 1440 && <sup>*</sup>}
        </span>
      ))}
    </span>
  )

  // 펼친 상세 영역 맨 위 — 선택한 터미널 기준 승차 위치 · 경유 정류장 · 운수사.
  // 값이 비어 있는 항목은 지어내지 않고 '미제공'으로 적습니다.
  const facts = (route: BusRoute) => {
    const boards = busRideBoards(terminal === 'T1' ? route.t1Ride : route.t2Ride)
    const stops = busStops(route.routeInfo)
    const operators = busOperators(route.operator)
    const showAllStops = stopsOpenKey === openKey
    const visibleStops = showAllStops ? stops : stops.slice(0, STOP_PREVIEW)
    const hiddenStops = stops.length - visibleStops.length
    return (
      <div className="bus-facts">
        <div className="bus-fact">
          <span className="bus-fact-label">
            {t('bus.boarding')}
            <em>{terminal}</em>
          </span>
          <span className="bus-fact-value">
            {boards.length ? (
              boards.map((board) => (
                <span className="bus-ride" key={`${board.floor}-${board.gates.join('')}`}>
                  {board.floor && <span className="bus-ride-floor">{board.floor}</span>}
                  <span className="bus-ride-gates">{board.gates.join(', ')}</span>
                </span>
              ))
            ) : (
              <span className="bus-fact-none">{t('bus.notProvided')}</span>
            )}
          </span>
        </div>

        <div className="bus-fact">
          <span className="bus-fact-label">{t('bus.routeStops')}</span>
          <span className="bus-fact-value">
            {stops.length ? (
              <span className="bus-stops">
                {visibleStops.map((stop, i) => (
                  <span className="bus-stop" key={`${i}-${stop}`}>
                    {i > 0 && (
                      <span className="bus-stop-arrow" aria-hidden="true">
                        →
                      </span>
                    )}
                    {stop}{' '}
                  </span>
                ))}
                {hiddenStops > 0 && (
                  <button
                    type="button"
                    className="bus-stops-more tap"
                    aria-expanded={showAllStops}
                    onClick={() => setStopsOpenKey(showAllStops ? null : openKey)}
                  >
                    {t('bus.stopsMore', { n: hiddenStops })}
                  </button>
                )}
                {showAllStops && (
                  <button
                    type="button"
                    className="bus-stops-more tap"
                    onClick={() => setStopsOpenKey(null)}
                  >
                    {t('bus.stopsCollapse')}
                  </button>
                )}
              </span>
            ) : (
              <span className="bus-fact-none">{t('bus.notProvided')}</span>
            )}
          </span>
        </div>

        <div className="bus-fact">
          <span className="bus-fact-label">{t('bus.operator')}</span>
          <span className="bus-fact-value">
            {operators.length ? (
              operators.map((operator) => (
                <span className="bus-operator" key={`${operator.name}-${operator.tel}`}>
                  {operator.name}
                  {operator.tel && operator.dial && (
                    <a
                      className="bus-operator-tel"
                      href={`tel:${operator.dial}`}
                      aria-label={t('bus.callOperator', { name: operator.name, tel: operator.tel })}
                    >
                      <PhoneIcon size={11} />
                      {operator.tel}
                    </a>
                  )}
                  {operator.tel && !operator.dial && <span className="bus-operator-tel">{operator.tel}</span>}
                </span>
              ))
            ) : (
              <span className="bus-fact-none">{t('bus.notProvided')}</span>
            )}
          </span>
        </div>
      </div>
    )
  }

  const detail = (route: BusRoute) => {
    const { table, other } = timetableOf(route)
    const terminalLabel = terminal === 'T1' ? t('common.terminal1') : t('common.terminal2')
    if (!hasTimetable(table)) {
      // 이 터미널에 운행 정보가 아예 없는 노선(예: 1터미널만 다니는 노선)은 다른 터미널로 안내합니다.
      return (
        <>
          {facts(route)}
          <p className="bus-times-empty">
            {hasTimetable(other)
              ? t('bus.otherTerminal', { terminal: terminal === 'T1' ? t('common.terminal2') : t('common.terminal1') })
              : t('bus.noTimes')}
          </p>
        </>
      )
    }
    const weekday = table.weekday.length ? table.weekday : table.weekend
    const weekend = table.weekend.length ? table.weekend : table.weekday
    const same = sameTimetable(table)
    const partial = Math.min(weekday.length, weekend.length) <= 2
    const midnight = hasAfterMidnight(weekday) || hasAfterMidnight(weekend)
    return (
      <div className="bus-times">
        {facts(route)}
        <p className="bus-times-lead">{t('bus.timesLead', { terminal: terminalLabel, n: number(weekday.length) })}</p>
        <div className="bus-times-row">
          <span className="bus-times-label">{t('bus.weekday')}</span>
          {timeList(weekday, route.number, t('bus.weekday'))}
        </div>
        <div className="bus-times-row">
          <span className="bus-times-label">{t('bus.weekend')}</span>
          {same ? (
            <span className="bus-times-same">{t('bus.sameTimes')}</span>
          ) : (
            timeList(weekend, route.number, t('bus.weekend'))
          )}
        </div>
        {partial && <p className="bus-times-note">{t('bus.partialTimes')}</p>}
        {midnight && <p className="bus-times-note">{t('bus.afterMidnight')}</p>}
        <p className="bus-times-note">{t('bus.timesNote')}</p>
      </div>
    )
  }

  return (
    <section className="panel" id="panel-top" aria-label={t('bus.aria')}>
      <PanelHead title={t('bus.title')} meta={meta} onRefresh={bus.reload} busy={bus.state === 'loading'} />

      <BookingLinks
        links={[
          {
            id: 'txbus',
            title: t('book.busTmoney'),
            note: t('book.busTmoneyNote'),
            href: 'https://txbus.t-money.co.kr/main.do',
            Icon: BusIcon,
          },
          {
            id: 'airport-bus',
            title: t('book.busAirport'),
            note: t('book.busAirportNote'),
            href: 'https://www.airport.kr/ap_ko/976/subview.do',
            Icon: ArrowUpRightIcon,
          },
        ]}
      />

      <div className="search-field">
        <SearchIcon size={17} />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('bus.search')}
          aria-label={t('bus.searchAria')}
        />
      </div>

      <div className="chip-row" role="group" aria-label={t('bus.filterAria')}>
        {BUCKETS.map((item) => (
          <button
            key={item.id}
            type="button"
            className="chip tap"
            aria-pressed={bucket === item.id}
            onClick={() => setBucket(item.id)}
          >
            {t(item.labelKey)}
            <span className="chip-count">{counts[item.id]}</span>
          </button>
        ))}
      </div>

      {bus.state === 'error' && <ErrorNotice onRetry={bus.reload} />}

      <p className="result-line" aria-live="polite">
        {query.trim()
          ? t('bus.resultQuery', { q: query.trim() })
          : bucket === '전체'
            ? t('bus.resultAll')
            : t('bus.resultBucket', { bucket: t(BUCKETS.find((x) => x.id === bucket)?.labelKey ?? 'bus.all') })}
        <strong>{number(rows.length)}</strong>
        {terminal === 'T1' ? t('bus.t1First') : t('bus.t2First')}
      </p>

      {bus.state === 'loading' ? (
        <Skeleton rows={6} />
      ) : rows.length ? (
        <div className="rowlist">
          <div className="list-head" aria-hidden="true">
            <span>{t('bus.listHeadRoute')}</span>
            <span>{t('bus.listHeadFirst')}</span>
          </div>
          {rows.map((route) => {
            const key = rowKey(route)
            const open = openKey === key
            const available = hasTimetable(route.t1) || hasTimetable(route.t2)
            const detailId = `bus-times-${key.replace(/[^0-9A-Za-z가-힣]/g, '')}`
            const head = (
              <>
                <span className="bus-no">{route.number}</span>
                <span className="bus-body">
                  <span className="bus-name">{route.region}</span>
                  <span className="bus-meta">
                    {t('bus.toAirport', { first: route.airportFirst, last: route.airportLast })}
                    {route.busClass && ` · ${route.busClass}`}
                    {route.fare && ` · ${lang === 'en' ? '₩' : ''}${route.fare}${lang === 'ko' ? '원' : ''}`}
                  </span>
                  <span className="bus-hint">{hintOf(route)}</span>
                </span>
                <span className="bus-terminals">
                  <span data-on={terminal === 'T1'}>
                    <em>T1</em>
                    {route.t1First}
                  </span>
                  <span data-on={terminal === 'T2'}>
                    <em>T2</em>
                    {route.t2First}
                  </span>
                </span>
              </>
            )
            return (
              <article className="bus-row" key={key} data-open={open ? 'true' : undefined}>
                {available ? (
                  <button
                    type="button"
                    className="bus-row-head tap"
                    aria-expanded={open}
                    aria-controls={detailId}
                    aria-label={`${route.number} ${route.region} ${open ? t('bus.collapse') : t('bus.expand')}`}
                    onClick={() => setOpenKey(open ? null : key)}
                  >
                    {head}
                    <ChevronRightIcon size={14} className="bus-row-chevron" />
                  </button>
                ) : (
                  // 시간표가 없는 노선은 누를 수 있게 하지 않고, 그 사실을 행에 적어 둡니다.
                  <div className="bus-row-head" data-static="true">
                    {head}
                  </div>
                )}
                {open && available && (
                  <div className="bus-detail" id={detailId} role="region" aria-label={t('bus.timesAria', { route: route.number })}>
                    {detail(route)}
                  </div>
                )}
              </article>
            )
          })}
        </div>
      ) : (
        <EmptyState>{t('bus.empty')}</EmptyState>
      )}

      <div className="panel-foot">
        <SourceNote>{t('bus.source')}</SourceNote>
        {(bus.state === 'sample' || bus.state === 'error') && (
          <p className="data-note" data-tone="sample">
            {t('common.sampleNote')}
          </p>
        )}
      </div>
    </section>
  )
}
