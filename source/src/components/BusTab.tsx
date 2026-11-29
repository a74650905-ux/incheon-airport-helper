// 공항버스 — 지역 칩 필터 + 한 줄 리스트.
// 177개 노선을 똑같은 카드 상자에 가두지 않고, 구분선으로 나뉜 행으로 촘촘하게 보여 줍니다.
import { useMemo, useState } from 'react'
import { useI18n } from '../i18n'
import { BusRoute } from '../services/airportData'
import { useApp } from '../state/appData'
import type { DataState } from '../state/appData'
import { BookingLinks } from './BookingLinks'
import { ArrowUpRightIcon, BusIcon, SearchIcon } from './Icons'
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

export function BusTab() {
  const { bus, terminal } = useApp()
  const { t, number, lang } = useI18n()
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
      {t(STATUS[bus.state])}
      {bus.state !== 'loading' && ` · ${t('bus.routes', { n: number(bus.data.length) })}`}
      {bus.fetchedAt && ` · ${t('bus.atTime', { time: bus.fetchedAt.slice(0, 16) })}`}
    </>
  )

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
          {rows.map((route, index) => (
            <article className="bus-row" key={`${route.number}-${route.region}-${index}`}>
              <div className="bus-no">{route.number}</div>
              <div className="bus-body">
                <h3>{route.region}</h3>
                <p>
                  {t('bus.toAirport', { first: route.airportFirst, last: route.airportLast })}
                  {route.busClass && ` · ${route.busClass}`}
                  {route.fare && ` · ${lang === 'en' ? '₩' : ''}${route.fare}${lang === 'ko' ? '원' : ''}`}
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
