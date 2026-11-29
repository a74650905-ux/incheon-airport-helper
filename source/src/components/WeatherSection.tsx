// 출국 준비 탭 맨 위 — 인천공항과 주요 출국지의 현재 날씨 + 5일 예보.
// 데이터: Cloudflare Worker(/api/weather) → MET Norway Locationforecast 2.0 (CC BY 4.0 / NLOD 2.0).
// 받지 못하면 예시 값으로 채우지 않고 안내와 다시 시도만 보여 줍니다.
import { useCallback, useEffect, useRef, useState } from 'react'
import { CITY_EN, useI18n } from '../i18n'
import { WEATHER_CITIES, fetchWeather } from '../services/airportData'
import type { Weather } from '../services/airportData'
import { useNow } from '../state/appData'
import { AlertIcon, RefreshIcon } from './Icons'

// 같은 도시를 다시 눌렀을 때 10분 안이면 Worker 응답을 다시 받지 않습니다(Worker 쪽 캐시 30분과 별개로 화면 왕복만 줄임).
const CLIENT_TTL = 10 * 60 * 1000

type Load = { data: Weather | null; state: 'loading' | 'live' | 'error'; error?: string }

/** Worker 가 한국어로 주는 날씨 이름을 영문 화면에서 같은 뜻으로 보여 줍니다. */
function conditionText(group: string, fallback: string, lang: 'ko' | 'en', t: (key: string) => string) {
  if (lang === 'ko' || !group) return fallback
  const key =
    group === 'clear'
      ? 'wx.condClear'
      : group === 'partly'
        ? 'wx.condPartly'
        : group === 'cloud'
          ? 'wx.condCloud'
          : group === 'fog'
            ? 'wx.condFog'
            : group === 'rain'
              ? 'wx.condRain'
              : group === 'sleet'
                ? 'wx.condSleet'
                : group === 'snow'
                  ? 'wx.condSnow'
                  : group === 'thunder'
                    ? 'wx.condThunder'
                    : ''
  return key ? t(key) : fallback
}

export function WeatherSection() {
  const { t, lang } = useI18n()
  const [code, setCode] = useState('icn')
  const [load, setLoad] = useState<Load>({ data: null, state: 'loading' })
  const cache = useRef(new Map<string, { at: number; data: Weather }>())
  const requestSeq = useRef(0)
  // Worker 응답은 30분 캐시되므로, 현지 시각은 화면에서 지금 시각으로 다시 계산합니다.
  const nowMs = useNow(30000)

  const run = useCallback(async (cityCode: string, force = false) => {
    const hit = cache.current.get(cityCode)
    if (!force && hit && Date.now() - hit.at < CLIENT_TTL) {
      setLoad({ data: hit.data, state: 'live' })
      return
    }
    const seq = ++requestSeq.current
    setLoad((prev) => ({ data: prev.data && prev.data.city.code === cityCode ? prev.data : null, state: 'loading' }))
    try {
      const data = await fetchWeather(cityCode)
      cache.current.set(cityCode, { at: Date.now(), data })
      if (requestSeq.current === seq) setLoad({ data, state: 'live' })
    } catch (error) {
      if (requestSeq.current === seq) {
        setLoad({ data: null, state: 'error', error: error instanceof Error ? error.message : undefined })
      }
    }
  }, [])

  useEffect(() => {
    run(code)
  }, [code, run])

  const weather = load.data
  const busy = load.state === 'loading'

  const cityLabel = (cityCode: string, fallback: string) => (lang === 'en' ? CITY_EN[cityCode] ?? fallback : fallback)
  const dayLabel = (label: string, date: string) => {
    if (label === '오늘') return t('wx.today')
    if (label === '내일') return t('wx.tomorrow')
    if (lang === 'ko') return label
    const weekday = new Date(`${date}T12:00:00Z`)
    return Number.isNaN(weekday.getTime())
      ? label
      : new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'UTC' }).format(weekday)
  }

  return (
    <section className="weather" aria-labelledby="weather-title">
      <div className="panel-head">
        <div className="panel-head-main">
          <h2 id="weather-title">{t('wx.title')}</h2>
          <p className="panel-meta">{busy && !weather ? t('wx.metaLoading') : t('wx.metaHint')}</p>
        </div>
        <button
          type="button"
          className="btn-icon tap"
          onClick={() => run(code, true)}
          disabled={busy}
          aria-busy={busy}
          aria-label={t('wx.refresh')}
          title={t('common.refresh')}
        >
          <RefreshIcon size={17} className={busy ? 'spin' : undefined} />
        </button>
      </div>

      <div className="chip-row" role="group" aria-label={t('wx.cityAria')}>
        {WEATHER_CITIES.map((city) => (
          <button
            key={city.code}
            type="button"
            className="chip tap"
            aria-pressed={city.code === code}
            onClick={() => setCode(city.code)}
          >
            {cityLabel(city.code, city.name)}
          </button>
        ))}
      </div>

      {load.state === 'error' ? (
        <div className="alert" role="alert">
          <AlertIcon size={17} />
          <p>
            {t('wx.fail')}{' '}
            <button type="button" onClick={() => run(code, true)}>
              {t('common.retry')}
            </button>
          </p>
        </div>
      ) : !weather ? (
        <div className="skeleton-list" aria-hidden="true">
          <div className="skeleton" />
          <div className="skeleton" />
        </div>
      ) : (
        <>
          <div className="wx-grid">
            <div className="wx-now" aria-live="polite">
              <div className="wx-now-main">
                <p className="wx-place">
                  {cityLabel(weather.city.code, weather.city.name)}
                  <span>{lang === 'en' ? countryEn(weather.city.country) : weather.city.country}</span>
                </p>
                <p className="wx-temp">
                  {weather.now.temperature === null ? '—' : Math.round(weather.now.temperature)}
                  <span>°C</span>
                </p>
                <p className="wx-cond">
                  {conditionText(weather.now.group, weather.now.condition, lang, t)}
                  {weather.now.symbol && <code className="wx-code">{weather.now.symbol}</code>}
                </p>
              </div>
              <WeatherGlyph group={weather.now.group} night={weather.now.night} size={52} />
              <p className="wx-meta">
                <span>{t('wx.localTime', { time: localClock(weather.city.timeZone, nowMs, weather.localTime) })}</span>
                {weather.now.windSpeed !== null && (
                  <span>
                    {t('wx.wind', {
                      dir: weather.now.windFrom ? windText(weather.now.windFrom, lang) + ' ' : '',
                      speed: weather.now.windSpeed,
                    })}
                  </span>
                )}
                {weather.now.humidity !== null && <span>{t('wx.humidity', { n: weather.now.humidity })}</span>}
              </p>
            </div>

            <ol className="wx-days">
              {weather.daily.map((day) => (
                <li className="wxd" key={day.date} data-today={day.label === '오늘'}>
                  <span className="wxd-label">{dayLabel(day.label, day.date)}</span>
                  <span className="wxd-glyph" aria-label={conditionText(day.group, day.condition, lang, t)}>
                    <WeatherGlyph group={day.group} night={day.night} size={20} />
                  </span>
                  <span className="wxd-cond">{conditionText(day.group, day.condition, lang, t)}</span>
                  <span
                    className="wxd-range"
                    aria-label={t('wx.range', { min: Math.round(day.min), max: Math.round(day.max) })}
                  >
                    <span>{Math.round(day.min)}°</span>
                    <i aria-hidden="true">/</i>
                    <b>{Math.round(day.max)}°</b>
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <p className="wx-src">
            Data from{' '}
            <a href="https://www.met.no/en" target="_blank" rel="noopener noreferrer">
              MET Norway
            </a>{' '}
            (CC BY 4.0 ·{' '}
            <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">
              {t('footer.licence')}
            </a>
            ) · {t('wx.source', { time: updatedLabel(weather.updatedAt, lang) })}
          </p>
        </>
      )}
    </section>
  )
}

// Worker 는 바람 방향을 한국어 16방위로 줍니다. 영문 화면은 같은 방위를 영문 약어로 적습니다.
const WIND_EN: Record<string, string> = {
  북: 'N',
  북북동: 'NNE',
  북동: 'NE',
  동북동: 'ENE',
  동: 'E',
  동남동: 'ESE',
  남동: 'SE',
  남남동: 'SSE',
  남: 'S',
  남남서: 'SSW',
  남서: 'SW',
  서남서: 'WSW',
  서: 'W',
  서북서: 'WNW',
  북서: 'NW',
  북북서: 'NNW',
}

function windText(direction: string, lang: 'ko' | 'en') {
  if (lang === 'ko') return direction
  return WIND_EN[direction] ?? direction
}

function countryEn(country: string) {
  const map: Record<string, string> = {
    대한민국: 'Korea',
    홍콩: 'Hong Kong',
    일본: 'Japan',
    대만: 'Taiwan',
    태국: 'Thailand',
    베트남: 'Vietnam',
    싱가포르: 'Singapore',
    인도네시아: 'Indonesia',
    프랑스: 'France',
    영국: 'UK',
    미국: 'USA',
  }
  return map[country] ?? country
}

// 예보 갱신 시각(UTC ISO)을 한국 시각으로 읽기 좋게 바꿉니다.
function updatedLabel(iso: string, lang: 'ko' | 'en') {
  const time = Date.parse(iso)
  if (!Number.isFinite(time)) return lang === 'ko' ? '확인 중' : 'checking'
  return new Intl.DateTimeFormat(lang === 'ko' ? 'ko-KR' : 'en-GB', {
    timeZone: 'Asia/Seoul',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(time))
}

// 도시 현지 시각 — 받은 응답의 시각 대신 지금 시각을 그 도시 시간대로 표기합니다(응답은 30분 캐시됨).
// en-GB 는 24시간제라 자정이 24:00 이 아니라 00:00 으로 나옵니다.
function localClock(timeZone: string, at: number, fallback: string) {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date(at))
  } catch {
    return fallback
  }
}

/**
 * 날씨 그림 — 선 아이콘 한 벌로 맞춥니다(색은 글자색을 따름).
 * group: clear · partly · cloud · fog · rain · sleet · snow · thunder
 */
export function WeatherGlyph({ group, night, size = 24 }: { group: string; night?: boolean; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.6,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  }
  const cloud = 'M8.2 17.4h8.4a3.2 3.2 0 0 0 .35-6.38A4.7 4.7 0 0 0 7.9 11.6a2.9 2.9 0 0 0 .3 5.8Z'

  if (group === 'clear') {
    return night ? (
      <svg {...common}>
        <path d="M20 14.4A8.3 8.3 0 0 1 9.6 4 8.4 8.4 0 1 0 20 14.4Z" />
      </svg>
    ) : (
      <svg {...common}>
        <circle cx="12" cy="12" r="4.1" />
        <path d="M12 2.8v2.1M12 19.1v2.1M2.8 12h2.1M19.1 12h2.1M5.5 5.5l1.5 1.5M17 17l1.5 1.5M18.5 5.5 17 7M7 17l-1.5 1.5" />
      </svg>
    )
  }

  if (group === 'partly') {
    return night ? (
      <svg {...common}>
        <path d="M17.6 10.4A5.3 5.3 0 0 1 11 3.5a5.6 5.6 0 1 0 6.6 6.9Z" />
        <path d="M9.6 20h7.2a2.8 2.8 0 0 0 .3-5.58A4.1 4.1 0 0 0 9.4 15.4 2.5 2.5 0 0 0 9.6 20Z" />
      </svg>
    ) : (
      <svg {...common}>
        <circle cx="8.6" cy="8.2" r="2.9" />
        <path d="M8.6 3.4v1.2M3.9 8.2H2.7M5.3 4.9l-.9-.9M11.9 4.9l.9-.9" />
        <path d="M9.9 20h7a2.8 2.8 0 0 0 .3-5.55A4.1 4.1 0 0 0 9.7 15.5 2.5 2.5 0 0 0 9.9 20Z" />
      </svg>
    )
  }

  if (group === 'rain') {
    return (
      <svg {...common}>
        <path d="M8.2 15.6h8.4a3.2 3.2 0 0 0 .35-6.38A4.7 4.7 0 0 0 7.9 9.8a2.9 2.9 0 0 0 .3 5.8Z" />
        <path d="M9.2 18.1 8.4 20.6M12.6 18.1l-.8 2.5M16 18.1l-.8 2.5" />
      </svg>
    )
  }

  if (group === 'snow') {
    return (
      <svg {...common}>
        <path d="M8.2 15.2h8.4a3.2 3.2 0 0 0 .35-6.38A4.7 4.7 0 0 0 7.9 9.4a2.9 2.9 0 0 0 .3 5.8Z" />
        <path d="M9.4 17.9v2.4M8.4 18.5l2 1.2M10.4 18.5l-2 1.2M15 17.9v2.4M14 18.5l2 1.2M16 18.5l-2 1.2" />
      </svg>
    )
  }

  if (group === 'sleet') {
    return (
      <svg {...common}>
        <path d="M8.2 15.2h8.4a3.2 3.2 0 0 0 .35-6.38A4.7 4.7 0 0 0 7.9 9.4a2.9 2.9 0 0 0 .3 5.8Z" />
        <path d="M9.6 18.1l-.7 2.3M14.6 18.1v2.4M13.6 18.7l2 1.2M15.6 18.7l-2 1.2" />
      </svg>
    )
  }

  if (group === 'thunder') {
    return (
      <svg {...common}>
        <path d="M8.2 14.8h8.4a3.2 3.2 0 0 0 .35-6.38A4.7 4.7 0 0 0 7.9 9a2.9 2.9 0 0 0 .3 5.8Z" />
        <path d="M12.9 16.2 10.6 19.6h2.3l-1.2 2.3" />
      </svg>
    )
  }

  if (group === 'fog') {
    return (
      <svg {...common}>
        <path d="M7.4 9.6h9.2M5.8 13.2h12.4M8.4 16.8h7.2" />
      </svg>
    )
  }

  return (
    <svg {...common}>
      <path d={cloud} />
    </svg>
  )
}
