// 터미널 모식도 — 층별 구조와 주차장 위치를 SVG로 그리고, 게이트·카운터로 가까운 시설을 찾아 줍니다.
//
// 사실 근거
// · 층별 용도: 여객터미널 시설정보(공공데이터)의 floorinfo 분포와 위치 문구(‘3층(출국층)’, ‘1층 입국장’),
//   인천공항 공식 터미널 위치안내(T1 1층 입국장 A~F, T2 1층 버스·B1 교통센터)를 대조해 적었습니다.
// · 주차장: 공식 주차장 안내도(단기주차장은 터미널 바로 앞 · 지하 1~3층, 장기주차장·주차타워는 셔틀).
// · 공식 지도: 인천공항 실내지도(geomap) — T1 tmnlId=P01, T2 tmnlId=P03.
import { useMemo, useState } from 'react'
import { useI18n } from '../i18n'
import { floorLabel, terminalName } from '../services/airportData'
import type { Facility } from '../services/airportData'
import { buildFacilityIndex, categoryText, facilitiesNear, facilityLoc, facilityName } from '../services/facilityIndex'
import { useApp } from '../state/appData'
import { ArrowUpRightIcon, ChevronRightIcon, MapPinIcon } from './Icons'

type FloorId = 'F4' | 'F3' | 'F2' | 'F1' | 'B1'

const FLOORS: { id: FloorId; labelKey: string; shortKey: string; descKey: string }[] = [
  { id: 'F4', labelKey: 'map.floorF4', shortKey: 'map.f4Short', descKey: 'map.f4Desc' },
  { id: 'F3', labelKey: 'map.floorF3', shortKey: 'map.f3Short', descKey: 'map.f3Desc' },
  { id: 'F2', labelKey: 'map.floorF2', shortKey: 'map.f2Short', descKey: 'map.f2Desc' },
  { id: 'F1', labelKey: 'map.floorF1', shortKey: 'map.f1Short', descKey: 'map.f1Desc' },
  { id: 'B1', labelKey: 'map.floorB1', shortKey: 'map.b1Short', descKey: 'map.b1Desc' },
]

const GEOMAP: Record<string, string> = {
  T1: 'https://www.airport.kr/geomap/ap_ko/view.do?type=2&alertType=0&tmnlId=P01',
  T2: 'https://www.airport.kr/geomap/ap_ko/view.do?type=2&alertType=0&tmnlId=P03',
}
const TERMINAL_ID: Record<string, string> = { T1: 'P01', T2: 'P03' }

export function TerminalMap() {
  const { facility, terminal, setTab, setFacilityQuery } = useApp()
  const { t, lang, number } = useI18n()

  const [floor, setFloor] = useState<FloorId>('F3')
  const [gate, setGate] = useState<number | null>(null)
  const [counter, setCounter] = useState<string>('')

  const terminalId = TERMINAL_ID[terminal]
  const index = useMemo(() => buildFacilityIndex(facility.data), [facility.data])
  const entry = index[terminalId]

  const floorItems = useMemo(
    () => facility.data.filter((item) => item.terminal === terminalId && item.floor === floor),
    [facility.data, terminalId, floor],
  )
  const floorCategories = useMemo(() => {
    const counts = new Map<string, number>()
    for (const item of floorItems) {
      const key = categoryText(item.lcat, item.lcatEn, lang)
      if (!key) continue
      counts.set(key, (counts.get(key) ?? 0) + 1)
    }
    const sorted = Array.from(counts.entries()).sort((a, b) => b[1] - a[1])
    const top3 = sorted.slice(0, 3)
    const top3Sum = top3.reduce((sum, [, count]) => sum + count, 0)
    const rest = floorItems.length - top3Sum
    if (rest > 0) top3.push([t('map.otherCat'), rest])
    return top3
  }, [floorItems, lang, t])

  const near = useMemo(
    () => facilitiesNear(index, terminalId, { gate, counter: counter || null, limit: 5 }),
    [index, terminalId, gate, counter],
  )

  const hasPick = Boolean(gate || counter)
  const label = gate
    ? t('map.gateOption', { n: gate })
    : counter
      ? t('map.counterOption', { c: counter })
      : ''

  const openInFacilities = () => {
    const query = gate ? `${gate}번 게이트` : counter ? `${counter} 카운터` : ''
    if (!query) return
    setFacilityQuery(query)
    setTab('facility')
  }

  const floorNote = (id: FloorId) => {
    if (id === 'F1' && terminal === 'T1') return t('map.f1Desc')
    return t(FLOORS.find((f) => f.id === id)?.descKey ?? 'map.f3Desc')
  }

  return (
    <section className="tmap" aria-labelledby="tmap-title">
      <div className="panel-head">
        <div className="panel-head-main">
          <h2 id="tmap-title">{t('map.title')}</h2>
          <p className="panel-meta">
            <span className="dot" data-tone="live" aria-hidden="true" />
            {t(terminal === 'T1' ? 'common.terminal1' : 'common.terminal2')} · {t('map.meta')}
          </p>
        </div>
        <a className="btn-icon tap" href={GEOMAP[terminal]} target="_blank" rel="noopener noreferrer" title={t('map.official')} aria-label={t('map.official')}>
          <ArrowUpRightIcon size={16} />
        </a>
      </div>

      <div className="tmap-top">
        <div className="tmap-frame">
        <svg
          className="tmap-svg"
          viewBox="0 0 344 266"
          role="group"
          aria-label={t('map.title')}
        >
          {/* 터미널 건물 */}
          <rect className="tm-shell" x="6" y="6" width="206" height="252" rx="14" />
          <text className="tm-cap" x="18" y="24">
            {terminal} · {lang === 'ko' ? terminalName(terminalId) : `Terminal ${terminal === 'T1' ? '1' : '2'}`}
          </text>

          {/* 층 기둥 — 층이 쌓인 건물임을 한 줄로 보여 줍니다. */}
          <line className="tm-spine" x1="11" y1="40" x2="11" y2="246" />
          {FLOORS.map((item, i) => (
            <line className="tm-tick" key={`tick-${item.id}`} x1="8" y1={53 + i * 44} x2="14" y2={53 + i * 44} />
          ))}

          {FLOORS.map((item, i) => {
            const y = 34 + i * 44
            const active = floor === item.id
            return (
              <g
                key={item.id}
                className="tm-floor"
                data-active={active ? 'true' : undefined}
                role="button"
                tabIndex={0}
                aria-pressed={active}
                aria-label={`${t(item.labelKey)} ${t(item.shortKey)}`}
                onClick={() => setFloor(item.id)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    setFloor(item.id)
                  }
                }}
              >
                <rect className="tm-row" x="16" y={y} width="186" height="38" rx="9" />
                <text className="tm-label" x="28" y={y + 16}>
                  {t(item.labelKey)}
                </text>
                <text className="tm-sub" x="28" y={y + 31}>
                  {t(item.shortKey)}
                </text>
                {item.id === 'F3' &&
                  Array.from({ length: 7 }, (_, g) => (
                    <rect className="tm-gate" key={g} x={150 + g * 6} y={y + 15} width="3" height="9" rx="1.2" />
                  ))}
              </g>
            )
          })}

          {/* 주차장 — 단기(터미널 바로 앞) · 장기/예약(셔틀) */}
          <text className="tm-cap" x="224" y="24">
            {t('dash.parking')}
          </text>

          <g className="tm-park">
            <rect className="tm-park-box" x="224" y="200" width="106" height="48" rx="10" />
            <text className="tm-park-label" x="234" y="220">
              {t('map.shortParking')}
            </text>
            <text className="tm-park-sub" x="234" y="236">
              {t('map.shortParkingNote')}
            </text>
          </g>

          <g className="tm-park">
            <rect className="tm-park-box" x="224" y="104" width="106" height="58" rx="10" />
            <text className="tm-park-label" x="234" y="124">
              {t('map.longParking')}
            </text>
            <text className="tm-park-sub" x="234" y="138">
              {terminal === 'T1' ? t('map.longParkingNote') : t('map.longParkingNoteT2')}
            </text>
            <text className="tm-park-sub tm-shuttle" x="234" y="152">
              {t('map.shuttle')} 01 · 02
            </text>
          </g>

          <g className="tm-park">
            <rect className="tm-park-box" x="224" y="32" width="106" height="60" rx="10" />
            <text className="tm-park-label" x="234" y="52">
              {t('map.reservedParking')}
            </text>
            <text className="tm-park-sub" x="234" y="66">
              P5 · T1 / T2
            </text>
            <text className="tm-park-sub tm-shuttle" x="234" y="80">
              {t('map.shuttle')} 03 · 04
            </text>
          </g>

          {/* 단기주차장 ↔ 터미널 지하 연결 */}
          <path className="tm-link tm-walk" d="M212 224 H224" />
          <path className="tm-link" d="M212 133 H224" />
          <path className="tm-link" d="M212 62 H224" />
        </svg>

        <p className="tmap-legend">{t('map.legend')}</p>
        </div>

        <div className="tmap-side">
        <div className="tmap-detail">
        <div className="tmap-detail-head">
          <span className="tmap-floor">{t(FLOORS.find((f) => f.id === floor)?.labelKey ?? 'map.floorF3')}</span>
          <span className="tmap-count">
            {facility.state === 'loading' ? '—' : t('map.facCount', { n: number(floorItems.length) })}
          </span>
        </div>
        <p className="tmap-desc">{floorNote(floor)}</p>
        {floorCategories.length > 0 && (
          <ul className="tmap-chips">
            {floorCategories.map(([name, count]) => (
              <li key={name}>
                {name}
                <b>{count}</b>
              </li>
            ))}
          </ul>
        )}
        <p className="tmap-src">
          {t('map.parkingLegend')} ·{' '}
          <a href={GEOMAP[terminal]} target="_blank" rel="noopener noreferrer">
            {t('map.official')}
            <ArrowUpRightIcon size={11} />
          </a>
        </p>
        </div>

        <div className="tmap-near">
        <h3>{t('map.nearTitle')}</h3>
        <p className="tmap-hint">{hasPick ? t('map.nearHint') : t('map.nearPick')}</p>

        <div className="tmap-picks">
          <label className="tm-field">
            <span>{t('map.gate')}</span>
            <select
              value={gate ?? ''}
              onChange={(event) => {
                const value = event.target.value
                setGate(value ? Number(value) : null)
              }}
            >
              <option value="">{t('map.gateAll')}</option>
              {(entry?.gates ?? []).map((value) => (
                <option key={value} value={value}>
                  {t('map.gateOption', { n: value })}
                </option>
              ))}
            </select>
          </label>

          <label className="tm-field">
            <span>{t('map.counter')}</span>
            <select
              value={counter}
              onChange={(event) => setCounter(event.target.value)}
            >
              <option value="">{t('map.gateAll')}</option>
              {(entry?.counters ?? []).map((value) => (
                <option key={value} value={value}>
                  {t('map.counterOption', { c: value })}
                </option>
              ))}
            </select>
          </label>
        </div>

        {hasPick && (
          <>
            <p className="tmap-near-count" aria-live="polite">
              {near.items.length
                ? t('map.nearResult', { label, n: number(near.items.length) })
                : t('map.nearEmpty')}
            </p>
            {near.items.length > 0 && (
              <ul className="tmap-list">
                {near.items.map((item) => (
                  <li key={item.sn}>
                    <span className="tmap-rail" aria-hidden="true">
                      <b>{item.floor ? floorText(item.floor, lang) : terminal}</b>
                    </span>
                    <span className="tmap-body">
                      <strong>{facilityName(item, lang)}</strong>
                      <small>
                        <MapPinIcon size={11} />
                        {facilityLoc(item, lang) || terminalName(item.terminal)}
                      </small>
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <button type="button" className="tmap-more tap" onClick={openInFacilities}>
              {t('map.nearMore')}
              <ChevronRightIcon size={13} />
            </button>
          </>
        )}
        </div>
      </div>
      </div>
    </section>
  )
}

/** floorinfo(F3·B1)를 화면 언어에 맞게 적습니다. */
function floorText(raw: string, lang: 'ko' | 'en') {
  if (lang === 'ko') return floorLabel(raw)
  return raw.toUpperCase()
}

/** 시설 목록에서 이 터미널·층의 개수를 세는 도우미(다른 화면에서도 사용). */
export function countFacilities(items: Facility[], terminalId: string, floor?: string) {
  return items.filter((item) => item.terminal === terminalId && (!floor || item.floor === floor)).length
}
