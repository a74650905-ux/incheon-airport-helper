// 시설 안내 — 여객터미널 시설정보(공공데이터) 실시간 검색 + 터미널 모식도.
// 원본은 월 1회 갱신되는 목록이라 프록시가 12시간 캐시한 1,003곳을 한 번에 받아
// 터미널(제1·제2·탑승동) · 구역(일반/면세) · 검색어로 좁혀 구분선 행으로 보여 줍니다.
// 영문 화면은 같은 API 의 lang=E 응답(Worker 가 sn 으로 짝지어 전달)을 씁니다.
import { useEffect, useMemo, useState } from 'react'
import { useI18n } from '../i18n'
import { FACILITY_TERMINALS, hoursLabel, terminalName, terminalShort } from '../services/airportData'
import type { Facility } from '../services/airportData'
import { categoryText, facilityCategory, facilityLoc, facilityName } from '../services/facilityIndex'
import { useApp } from '../state/appData'
import type { DataState } from '../state/appData'
import { ClockIcon, MapPinIcon, PhoneIcon, SearchIcon } from './Icons'
import { TerminalMap } from './TerminalMap'
import { EmptyState, ErrorNotice, PanelHead, Skeleton, SourceNote } from './ui'

type TerminalFilter = 'all' | 'P01' | 'P03' | 'P02'
type ZoneFilter = 'all' | 'N' | 'Y'

// 자주 찾는 시설 — 화면 언어에 맞는 검색어로 바꿉니다(시설정보 영문 필드와 대조).
const QUICK: { ko: string; en: string }[] = [
  { ko: '약국', en: 'Pharmacy' },
  { ko: '환전', en: 'Currency Exchange' },
  { ko: '라운지', en: 'Lounge' },
  { ko: '카페', en: 'Cafe' },
  { ko: '편의점', en: 'Convenience' },
  { ko: '수유실', en: 'Nursing' },
  { ko: '택배', en: 'Delivery' },
]

const BASE_COUNT = 20
const STEP = 100

const STATUS: Record<DataState, string> = {
  loading: 'common.loading',
  // 원본 갱신 주기가 월 1회라 '실시간'이라고 쓰지 않습니다.
  live: 'fac.liveLabel',
  sample: 'common.sample',
  error: 'common.error',
}

// 띄어쓰기·가운데점 차이를 무시하고 찾습니다('스낵/카페/디저트 ' 끝 공백, '안내・편의시설' 등).
const normalize = (value: string) => value.toLowerCase().replace(/[\s\u00a0\u30fb·]/g, '')

const haystack = (item: Facility) =>
  normalize(
    [
      item.name,
      item.item,
      item.lcat,
      item.mcat,
      item.scat,
      item.loc,
      item.nameEn ?? '',
      item.itemEn ?? '',
      item.lcatEn ?? '',
      item.mcatEn ?? '',
      item.scatEn ?? '',
      item.locEn ?? '',
    ].join(' '),
  )

// 전화번호가 둘 이상이거나 범위로 적힌 경우(예: '080-805-9628, 1300', '032-741-0015~6') 첫 번호로 겁니다.
const telHref = (tel: string) => tel.split(',')[0].split('~')[0].replace(/[^0-9+]/g, '')

// floorinfo 는 F3 · B1 형태입니다. 영문 화면은 3F · B1 로 적습니다.
const floorText = (raw: string | undefined, lang: 'ko' | 'en') => {
  if (!raw) return ''
  if (lang === 'ko') return raw.replace(/^F(\d+)$/, '$1층').replace(/^B(\d+)$/, '지하 $1층')
  return raw.toUpperCase()
}

export function FacilityTab() {
  const { facility, terminal, facilityQuery, setFacilityQuery } = useApp()
  const { t, lang, number } = useI18n()

  const [term, setTerm] = useState<TerminalFilter>(terminal === 'T2' ? 'P03' : 'P01')
  const [zone, setZone] = useState<ZoneFilter>('all')
  const query = facilityQuery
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
  const termLabel =
    term === 'all'
      ? t('fac.all')
      : term === 'P02'
        ? t('fac.concourse')
        : t(term === 'P03' ? 'common.terminal2' : 'common.terminal1')
  const zoneLabel = zone === 'all' ? t('fac.zoneAll') : zone === 'Y' ? t('fac.zoneDuty') : t('fac.zoneGeneral')
  const loaded = facility.state !== 'loading'
  const checkedAt = facility.fetchedAt ? facility.fetchedAt.slice(0, 16) : ''

  const meta = (
    <>
      <span className="dot" data-tone={facility.state} aria-hidden="true" />
      {t(STATUS[facility.state])}
      {loaded && facility.data.length > 0 && ` · ${number(facility.data.length)}${lang === 'en' ? ' ' : ''}${t('fac.resultUnit')}`}
    </>
  )

  return (
    <section className="panel" id="panel-top" aria-label={t('fac.aria')}>
      <PanelHead title={t('fac.title')} meta={meta} onRefresh={facility.reload} busy={facility.state === 'loading'} />

      <TerminalMap />

      <p className="hint">{t('fac.hint')}</p>

      <div className="fac-search">
        <div className="search-field">
          <SearchIcon size={17} />
          <input
            type="search"
            value={query}
            onChange={(e) => setFacilityQuery(e.target.value)}
            placeholder={t('fac.search')}
            aria-label={t('fac.searchAria')}
          />
        </div>
      </div>

      <div className="chip-row" role="group" aria-label={t('fac.quickAria')}>
        {QUICK.map((item) => {
          const keyword = lang === 'en' ? item.en : item.ko
          const active = normalize(query.trim()) === normalize(keyword)
          return (
            <button
              key={item.ko}
              type="button"
              className="chip tap"
              aria-pressed={active}
              onClick={() => setFacilityQuery(active ? '' : keyword)}
            >
              {keyword}
            </button>
          )
        })}
      </div>

      <div className="chip-row" role="group" aria-label={t('fac.termAria')}>
        <button type="button" className="chip tap" aria-pressed={term === 'all'} onClick={() => setTerm('all')}>
          {t('fac.all')}
          <span className="chip-count">{number(terminalCounts.all)}</span>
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
            {item.id === 'P02'
              ? t('fac.concourse')
              : t(item.id === 'P01' ? 'common.terminal1' : 'common.terminal2')}
            <span className="chip-count">{number(terminalCounts[item.id as TerminalFilter])}</span>
          </button>
        ))}
      </div>

      <div className="chip-row" role="group" aria-label={t('fac.zoneAria')}>
        {(['all', 'N', 'Y'] as ZoneFilter[]).map((id) => (
          <button key={id} type="button" className="chip tap" aria-pressed={zone === id} onClick={() => setZone(id)}>
            {id === 'all' ? t('fac.zoneAll') : id === 'Y' ? t('fac.zoneDuty') : t('fac.zoneGeneral')}
            <span className="chip-count">{number(zoneCounts[id])}</span>
          </button>
        ))}
      </div>

      {facility.state === 'error' && <ErrorNotice onRetry={facility.reload} />}

      <p className="result-line" aria-live="polite">
        {query.trim() ? t('fac.resultQuery', { q: query.trim() }) : t('fac.resultPrefix', { term: termLabel })}
        <strong>{number(rows.length)}</strong>
        {lang === 'en' ? ' ' : ''}
        {t('fac.resultUnit')}
        {zone !== 'all' && ` · ${zoneLabel}`}
        {remaining > 0 && t('fac.showing', { shown: number(visible.length) })}
      </p>

      {facility.state === 'loading' && facility.data.length === 0 ? (
        <Skeleton rows={6} />
      ) : rows.length ? (
        <>
          <div className="rowlist fac-list">
            {visible.map((item) => {
              const floor = floorText(item.floor, lang)
              const sub = facilityCategory(item, lang)
              return (
                <article className="fac-row" key={item.sn}>
                  <div className="fac-rail" aria-hidden="true">
                    <b>{item.terminal === 'P02' && lang === 'en' ? 'CON' : terminalShort(item.terminal)}</b>
                    {floor && <span>{floor}</span>}
                  </div>
                  <div className="fac-body">
                    <h3>{facilityName(item, lang)}</h3>
                    <p className="fac-badges">
                      {item.lcat && <span className="fac-badge">{categoryText(item.lcat, item.lcatEn, lang)}</span>}
                      {sub && <span className="fac-badge">{sub}</span>}
                      {item.duty && (
                        <span className="fac-badge" data-tone="duty">
                          {item.duty === 'Y' ? t('fac.duty') : t('fac.general')}
                        </span>
                      )}
                      {item.arrordep === 'A' && (
                        <span className="fac-badge" data-tone="arr">
                          {t('fac.arrival')}
                        </span>
                      )}
                    </p>
                    <p className="fac-loc">
                      <MapPinIcon size={12} />
                      <span>{facilityLoc(item, lang) || `${terminalName(item.terminal)} ${floor}`}</span>
                    </p>
                    <p className="fac-meta">
                      <span className="fac-hours">
                        <ClockIcon size={12} />
                        {hoursLabel(item.hours) === '24시간'
                          ? t('fac.hours24')
                          : hoursLabel(item.hours) === '운영시간 별도 확인'
                            ? t('fac.hoursSeparate')
                            : hoursLabel(item.hours)}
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
            <button type="button" className="more-btn tap" onClick={() => setLimit((value) => value + STEP)}>
              {t('fac.more', { n: number(remaining) })}
            </button>
          )}
        </>
      ) : facility.data.length > 0 ? (
        <EmptyState>{t('fac.empty')}</EmptyState>
      ) : null}

      <div className="panel-foot">
        <SourceNote>{t('fac.source', { date: checkedAt || t('common.atView') })}</SourceNote>
        {facility.count > 0 && (
          <p className="guide-note">
            {t(facility.totalCount > facility.received ? 'fac.countNote' : 'fac.countNoteExact', {
              total: number(facility.totalCount),
              received: number(facility.received),
              dup: number(facility.received - facility.count),
              count: number(facility.count),
            })}
          </p>
        )}
        {facility.state === 'error' && (
          <p className="data-note" data-tone="sample">
            {t('fac.errorNote')}
          </p>
        )}
      </div>
    </section>
  )
}
