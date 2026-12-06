// 맞춤 출국 동선 — 항공사(터미널)와 도착지를 고르면 실제 시설정보에서 찾은 장소로 순서를 만듭니다.
//
// 항공사 → 터미널: 인천공항 공식 「취항정보」(airport.kr/ap_ko/881)에서 터미널이 표시된 항공사만 넣었습니다(2026-11 확인).
// 시설 이름·위치·운영시간: 여객터미널 시설정보(공공데이터) 실시간 목록.
// 무료/유료 구분: 체크인·보안검색·스마트패스는 무료, 외투 보관은 T1 크린업에어(유료)·T2 무료 코트룸(조건) 안내 그대로.
import { useEffect, useMemo, useState } from 'react'
import { CITY_EN, useI18n } from '../i18n'
import { WEATHER_CITIES } from '../services/airportData'
import type { Facility } from '../services/airportData'
import { facilityLoc, facilityName, findFacility } from '../services/facilityIndex'
import { useApp } from '../state/appData'
import { ArrowUpRightIcon, ChevronRightIcon } from './Icons'

// counters·security 는 인천공항 출발편 안내에서 확인한 값이 있는 항공사만 채웁니다(당일 운항편 기준).
type Airline = { code: string; ko: string; en: string; terminal: 'T1' | 'T2'; counters?: string; security?: string }

// 인천공항 취항정보의 '터미널' 열 기준(2026-11-30 확인). 공동운항편은 실제 운항 항공사 터미널을 씁니다.
const AIRLINES: Airline[] = [
  { code: 'KE', ko: '대한항공', en: 'Korean Air', terminal: 'T2' },
  { code: 'OZ', ko: '아시아나항공', en: 'Asiana Airlines', terminal: 'T2' },
  { code: 'LJ', ko: '진에어', en: 'Jin Air', terminal: 'T2' },
  { code: 'BX', ko: '에어부산', en: 'Air Busan', terminal: 'T2' },
  { code: 'RS', ko: '에어서울', en: 'Air Seoul', terminal: 'T2' },
  { code: 'DL', ko: '델타항공', en: 'Delta Air Lines', terminal: 'T2' },
  { code: 'AF', ko: '에어프랑스', en: 'Air France', terminal: 'T2' },
  { code: 'KL', ko: 'KLM네덜란드항공', en: 'KLM', terminal: 'T2' },
  { code: 'CI', ko: '중화항공', en: 'China Airlines', terminal: 'T2' },
  { code: 'MF', ko: '샤먼항공', en: 'XiamenAir', terminal: 'T2' },
  { code: 'GA', ko: '가루다인도네시아', en: 'Garuda Indonesia', terminal: 'T2' },
  { code: 'AM', ko: '아에로멕시코', en: 'Aeroméxico', terminal: 'T2' },
  { code: 'SK', ko: '스칸디나비아항공', en: 'SAS', terminal: 'T2' },
  { code: 'VS', ko: '버진애틀랜틱항공', en: 'Virgin Atlantic', terminal: 'T2' },
  { code: '7C', ko: '제주항공', en: 'Jeju Air', terminal: 'T1' },
  { code: 'ZE', ko: '이스타항공', en: 'Eastar Jet', terminal: 'T1' },
  { code: 'YP', ko: '에어프레미아', en: 'Air Premia', terminal: 'T1' },
  { code: 'TW', ko: '트리니티항공', en: 'Trinity Airways', terminal: 'T1' },
  { code: 'WE', ko: '파라타항공', en: 'PARATA AIR', terminal: 'T1' },
  { code: 'RF', ko: '에어로케이', en: 'Aero K', terminal: 'T1' },
  { code: 'LH', ko: '루프트한자', en: 'Lufthansa', terminal: 'T1' },
  { code: 'UA', ko: '유나이티드항공', en: 'United Airlines', terminal: 'T1' },
  { code: 'AC', ko: '에어캐나다', en: 'Air Canada', terminal: 'T1' },
  { code: 'SQ', ko: '싱가포르항공', en: 'Singapore Airlines', terminal: 'T1' },
  { code: 'CX', ko: '캐세이퍼시픽', en: 'Cathay Pacific', terminal: 'T1' },
  // 홍콩항공 HX629(2026-12-06 인천공항 출발편 안내): T1 · 체크인 K01~K05 · 출국장 5 · 탑승구 47.
  { code: 'HX', ko: '홍콩항공', en: 'Hong Kong Airlines', terminal: 'T1', counters: 'K01~K05', security: '5' },
  { code: 'VN', ko: '베트남항공', en: 'Vietnam Airlines', terminal: 'T1' },
  { code: 'VJ', ko: '비엣젯항공', en: 'VietJet Air', terminal: 'T1' },
  { code: 'EK', ko: '에미레이트항공', en: 'Emirates', terminal: 'T1' },
  { code: 'QR', ko: '카타르항공', en: 'Qatar Airways', terminal: 'T1' },
  { code: 'TK', ko: '터키항공', en: 'Turkish Airlines', terminal: 'T1' },
  { code: 'TG', ko: '타이항공', en: 'Thai Airways', terminal: 'T1' },
  { code: 'BR', ko: '에바항공', en: 'EVA Air', terminal: 'T1' },
  { code: 'CA', ko: '중국국제항공', en: 'Air China', terminal: 'T1' },
  { code: 'MU', ko: '중국동방항공', en: 'China Eastern', terminal: 'T1' },
  { code: 'CZ', ko: '중국남방항공', en: 'China Southern', terminal: 'T1' },
  { code: 'PR', ko: '필리핀항공', en: 'Philippine Airlines', terminal: 'T1' },
  { code: 'MH', ko: '말레이시아항공', en: 'Malaysia Airlines', terminal: 'T1' },
  { code: 'AY', ko: '핀에어', en: 'Finnair', terminal: 'T1' },
  { code: 'LX', ko: '스위스국제항공', en: 'SWISS', terminal: 'T1' },
]

const AIRLINE_INFO_URL = 'https://www.airport.kr/ap_ko/881/subview.do'
const DEPARTURES_URL = 'https://www.airport.kr/ap_ko/869/subview.do'

type Step = {
  key: string
  title: string
  detail: string
  place?: string
  cost: 'free' | 'paid' | 'optional'
}

export function DepartureFlow() {
  const { facility, terminal, setTerminal, setTab, setFacilityQuery } = useApp()
  const { t, lang } = useI18n()

  const [airlineCode, setAirlineCode] = useState('')
  const [city, setCity] = useState('')
  const [gate, setGate] = useState('')
  // 상단 T1/T2 로 터미널만 바꿔서 선택한 항공사가 사라진 경우를 한 줄로 알려 줍니다.
  // 어느 터미널에서 풀었는지 함께 담아, 다른 터미널로 또 바뀌면 앞 안내가 남지 않게 합니다.
  const [clearedNotice, setClearedNotice] = useState<{ airline: Airline; terminal: string } | null>(null)

  const pickedAirline = AIRLINES.find((item) => item.code === airlineCode) ?? null
  // 항공사는 터미널이 정해져 있으므로, 고른 항공사가 지금 터미널에 없으면 선택을 없는 것으로 봅니다.
  // (요약은 고른 항공사의 터미널, 01·02·04·05는 상단 터미널을 쓰므로 둘이 어긋나지 않게 한 값을 씁니다.)
  const airline = pickedAirline && pickedAirline.terminal === terminal ? pickedAirline : null
  const cityInfo = WEATHER_CITIES.find((item) => item.code === city) ?? null
  const cityName = cityInfo ? (lang === 'en' ? cityNameEn(cityInfo.code, cityInfo.name) : cityInfo.name) : ''

  const terminalId = terminal === 'T1' ? 'P01' : 'P03'

  useEffect(() => {
    if (pickedAirline && pickedAirline.terminal !== terminal) {
      setClearedNotice({ airline: pickedAirline, terminal })
      setAirlineCode('')
      return
    }
    setClearedNotice((prev) => (prev && prev.terminal !== terminal ? null : prev))
  }, [pickedAirline, terminal])

  // 탑승구 목록은 터미널마다 다르므로, 터미널이 바뀌면 앞서 고른 탑승구를 비웁니다.
  useEffect(() => {
    setGate('')
  }, [terminalId])

  const pharmacy = useMemo(
    () => findFacility(facility.data, terminalId, ['약국', 'pharmacy'], 'F3'),
    [facility.data, terminalId],
  )
  const exchange = useMemo(
    () => findFacility(facility.data, terminalId, ['환전', 'currency exchange', '외환'], 'F3', 'Y'),
    [facility.data, terminalId],
  )

  const placeOf = (item: Facility | null) => {
    if (!item) return ''
    return `${facilityName(item, lang)} · ${facilityLoc(item, lang)}`
  }

  const allSteps: Step[] = [
    {
      key: 'checkin',
      title: t('flow.step1'),
      detail: airline
        ? t('flow.step1Detail', { terminal: t(terminal === 'T1' ? 'common.terminal1' : 'common.terminal2'), airline: lang === 'en' ? airline.en : airline.ko })
        : t('flow.step1NoAirline', { terminal: t(terminal === 'T1' ? 'common.terminal1' : 'common.terminal2') }),
      place: airline?.counters ? t('flow.checkinPlace', { counters: airline.counters }) : '',
      cost: 'free',
    },
    {
      key: 'pharmacy',
      title: t('flow.step2'),
      detail: t('flow.step2Detail'),
      place: placeOf(pharmacy),
      cost: 'optional',
    },
    {
      key: 'smartpass',
      title: t('flow.step3'),
      detail: t('flow.step3Detail'),
      cost: 'free',
    },
    {
      key: 'coat',
      title: t('flow.step4'),
      detail: t('flow.step4Detail'),
      cost: terminal === 'T1' ? 'paid' : 'free',
    },
    {
      key: 'security',
      title: t('flow.step5'),
      detail: airline?.security ? t('flow.step5DetailGate', { n: airline.security }) : t('flow.step5Detail'),
      cost: 'free',
    },
    {
      key: 'gate',
      title: t('flow.step6'),
      detail: gate ? t('flow.step6Gate', { n: gate }) : t('flow.step6Detail'),
      cost: 'free',
    },
    {
      key: 'destination',
      title: t('flow.step7'),
      detail: cityInfo
        ? t('flow.step7Detail', { city: cityName })
        : t('flow.step7Detail', { city: lang === 'en' ? 'your destination' : '도착지' }),
      place: exchange ? placeOf(exchange) : '',
      cost: 'optional',
    },
  ]
  const steps = allSteps.filter((step) => step.detail || step.place)

  const pickAirline = (code: string) => {
    setAirlineCode(code)
    setClearedNotice(null)
    const next = AIRLINES.find((item) => item.code === code)
    if (next) setTerminal(next.terminal)
  }

  return (
    <section className="flow" aria-labelledby="flow-title">
      <div className="panel-head">
        <div className="panel-head-main">
          <h2 id="flow-title">{t('flow.title')}</h2>
          <p className="panel-meta">{t('flow.meta')}</p>
        </div>
      </div>

      <div className="flow-form">
        <label className="fl-field">
          <span>{t('flow.airline')}</span>
          <select value={airlineCode} onChange={(event) => pickAirline(event.target.value)}>
            <option value="">{t('flow.airlineSkip')}</option>
            {AIRLINES.map((item) => (
              <option key={item.code} value={item.code}>
                {lang === 'en' ? `${item.en} (${item.code}) · ${item.terminal}` : `${item.ko} (${item.code}) · ${item.terminal}`}
              </option>
            ))}
          </select>
        </label>

        <label className="fl-field">
          <span>{t('flow.destination')}</span>
          <select value={city} onChange={(event) => setCity(event.target.value)}>
            <option value="">{t('flow.airlineSkip')}</option>
            {WEATHER_CITIES.map((item) => (
              <option key={item.code} value={item.code}>
                {lang === 'en' ? cityNameEn(item.code, item.name) : item.name}
              </option>
            ))}
          </select>
        </label>

        <label className="fl-field">
          <span>{t('flow.gate')}</span>
          <select value={gate} onChange={(event) => setGate(event.target.value)}>
            <option value="">{t('flow.gateSkip')}</option>
            {gateOptions(facility.data, terminalId).map((value) => (
              <option key={value} value={value}>
                {t('map.gateOption', { n: value })}
              </option>
            ))}
          </select>
        </label>
      </div>

      {clearedNotice && clearedNotice.terminal === terminal && (
        <p className="flow-notice" role="status">
          {t('flow.clearedAirline', {
            airline: lang === 'en' ? clearedNotice.airline.en : clearedNotice.airline.ko,
            terminal: t(terminal === 'T1' ? 'common.terminal1' : 'common.terminal2'),
          })}
        </p>
      )}

      {airline && (
        <p className="flow-summary" aria-live="polite">
          {t('flow.summary', {
            airline: lang === 'en' ? airline.en : airline.ko,
            terminal: t(terminal === 'T1' ? 'common.terminal1' : 'common.terminal2'),
            destination: cityName || t('flow.airlineSkip'),
          })}
        </p>
      )}

      <ol className="flow-steps">
        {steps.map((step, index) => (
          <li key={step.key} data-cost={step.cost}>
            <span className="fl-no" aria-hidden="true">
              {String(index + 1).padStart(2, '0')}
            </span>
            <div className="fl-body">
              <div className="fl-title">
                <strong>{step.title}</strong>
                <span className="fl-cost">{step.cost === 'free' ? t('flow.costFree') : step.cost === 'paid' ? t('flow.costPaid') : t('flow.costOptional')}</span>
              </div>
              {step.detail && <p>{step.detail}</p>}
              {step.place && <p className="fl-place">{step.place}</p>}
              {step.key === 'pharmacy' && pharmacy && (
                <button
                  type="button"
                  className="fl-more tap"
                  onClick={() => {
                    setFacilityQuery('약국')
                    setTab('facility')
                  }}
                >
                  {t('map.nearMore')}
                  <ChevronRightIcon size={12} />
                </button>
              )}
            </div>
          </li>
        ))}
      </ol>

      <div className="flow-total">
        <div>
          <span>{t('flow.totalTitle')}</span>
          <b>{terminal === 'T1' ? t('flow.totalValueT1') : t('flow.totalValue')}</b>
        </div>
        <p>{t('flow.totalNote')}</p>
      </div>

      <div className="flow-links">
        <a href={AIRLINE_INFO_URL} target="_blank" rel="noopener noreferrer" className="flow-link tap">
          {t('flow.airlineLink')}
          <ArrowUpRightIcon size={12} />
        </a>
        <a href={DEPARTURES_URL} target="_blank" rel="noopener noreferrer" className="flow-link tap">
          {t('flow.flightLink')}
          <ArrowUpRightIcon size={12} />
        </a>
        <span className="flow-note">{t('flow.airlineNote')}</span>
      </div>
    </section>
  )
}

function cityNameEn(code: string, fallback: string) {
  return CITY_EN[code] ?? fallback
}

function gateOptions(items: Facility[], terminalId: string): number[] {
  const gates = new Set<number>()
  for (const item of items) {
    if (item.terminal !== terminalId) continue
    for (const match of item.loc.matchAll(/(\d{1,3})\s*번\s*게이트/g)) {
      const value = Number(match[1])
      if (value > 0) gates.add(value)
    }
  }
  return Array.from(gates).sort((a, b) => a - b)
}
