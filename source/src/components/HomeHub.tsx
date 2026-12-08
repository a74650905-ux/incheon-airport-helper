// 앱 입구(홈 런처) — 첫 화면에서 글자 벽 없이 큼직한 컬러 버튼으로 바로 진입하고,
// 그 아래에서 '공항 출발 전 준비' 체크리스트를 타일 안으로 들어가지 않고 바로 체크합니다(출국 준비 탭과 같은 저장값).
import { useMemo } from 'react'
import { useI18n } from '../i18n'
import { kstNowKey } from '../services/airportData'
import { DEFAULT_TITLE_KEYS, useApp, useNow } from '../state/appData'
import {
  BusIcon,
  CheckIcon,
  ChecklistIcon,
  ChevronRightIcon,
  FacilityIcon,
  ParkingIcon,
  SunIcon,
  TrainIcon,
} from './Icons'
import { HomePartners } from './PartnersSection'

export function HomeHub() {
  const { setTab, terminal, bus, train, parking, facility, checklist } = useApp()
  const { t, lang, number } = useI18n()
  const now = useNow(30000)

  const nowKey = useMemo(() => kstNowKey(), [now])
  const upcoming = useMemo(() => train.data.filter((x) => x.departAt >= nowKey), [train.data, nowKey])
  const nextTrain = upcoming[0] ?? null
  const trainBadge =
    train.state === 'loading'
      ? '--:--'
      : nextTrain
        ? `${nextTrain.depart} ${nextTrain.type === '직행' ? t('train.express') : t('train.commuter')}`
        : train.data.length > 0
          ? t('train.metaEnded')
          : '--:--'

  const totalAvailable = parking.data.reduce((sum, x) => sum + x.available, 0)
  const totalCapacity = parking.data.reduce((sum, x) => sum + x.total, 0)
  const remainRate = totalCapacity ? Math.round((totalAvailable / totalCapacity) * 100) : 0
  const parkingStatus =
    !totalCapacity
      ? t('parking.rateOff')
      : remainRate >= 25
        ? t('parking.rateSafe')
        : remainRate >= 10
          ? t('parking.rateWarn')
          : t('parking.rateDanger')
  // 배지는 390px 카드 폭 안에서 잘리지 않도록 영문에서는 'spaces'를 빼고 숫자·상태만 적습니다(타일 설명에 잔여면이 있음).
  const parkingBadge =
    parking.state === 'loading'
      ? '—'
      : lang === 'ko'
        ? `${number(totalAvailable)}면 · ${parkingStatus}`
        : `${number(totalAvailable)} · ${parkingStatus}`

  const today = new Date(now)
  const dateLabel = new Intl.DateTimeFormat(lang === 'ko' ? 'ko-KR' : 'en-US', {
    month: 'long',
    day: 'numeric',
    weekday: 'short',
  }).format(today)
  const termLabel = t(terminal === 'T1' ? 'common.terminal1' : 'common.terminal2')

  const busCount = bus.data.length
  const facilityCount = facility.data.length

  const tiles = [
    {
      id: 'bus' as const,
      theme: 'blue',
      Icon: BusIcon,
      title: t('tab.bus'),
      desc: t('home.busDesc'),
      badge: busCount > 0 ? t('home.busBadge', { n: number(busCount) }) : '—',
      onClick: () => setTab('bus'),
    },
    {
      id: 'train' as const,
      theme: 'indigo',
      Icon: TrainIcon,
      title: t('tab.train'),
      desc: t('home.trainDesc'),
      badge: trainBadge,
      onClick: () => setTab('train'),
    },
    {
      id: 'parking' as const,
      theme: 'violet',
      Icon: ParkingIcon,
      title: t('tab.parking'),
      desc: t('home.parkingDesc'),
      badge: parkingBadge,
      onClick: () => setTab('parking'),
    },
    {
      id: 'facility' as const,
      theme: 'amber',
      Icon: FacilityIcon,
      title: t('tab.facility'),
      desc: t('home.facilityDesc'),
      badge: facilityCount > 0 ? t('home.facilityBadge', { n: number(facilityCount) }) : '—',
      onClick: () => setTab('facility'),
    },
    {
      id: 'check' as const,
      theme: 'emerald',
      Icon: ChecklistIcon,
      title: t('tab.check'),
      desc: t('home.checkDesc'),
      badge: `${checklist.completed}/${checklist.items.length}`,
      onClick: () => setTab('check'),
    },
    {
      id: 'weather' as const,
      theme: 'rose',
      Icon: SunIcon,
      title: t('home.weatherTitle'),
      desc: t('home.weatherDesc'),
      badge: t('home.weatherBadge'),
      onClick: () => setTab('check', 'weather-title'),
    },
  ]

  return (
    <section className="hub" aria-labelledby="hub-title">
      <div className="hub-hero">
        <div className="hub-hero-top">
          <h1 id="hub-title" className="hub-title">
            {t('dash.title')}
          </h1>
          <span className="hub-term-pill">{termLabel}</span>
        </div>
        <p className="hub-sub">
          {dateLabel} · {t('home.lead')}
        </p>
      </div>

      <div className="hub-grid">
        {tiles.map(({ id, theme, Icon, title, desc, badge, onClick }) => (
          <button key={id} type="button" className={`hub-card hub-${theme} tap`} onClick={onClick}>
            <span className="hub-card-top">
              <span className="hub-icon" aria-hidden="true">
                <Icon size={24} strokeWidth={2} />
              </span>
              <span className="hub-badge">{badge}</span>
            </span>

            <span className="hub-card-body">
              <strong className="hub-card-title">{title}</strong>
              <span className="hub-card-desc">{desc}</span>
            </span>

            <span className="hub-card-arrow" aria-hidden="true">
              <ChevronRightIcon size={18} />
            </span>
          </button>
        ))}
      </div>

      {/* 출국 전 미리 준비 — 6개 타일 바로 아래에 제휴 3종(eSIM·라운지·직통열차)을 컴팩트하게 놓습니다. */}
      <HomePartners />

      {/* 공항 출발 전 준비 — 출국 준비 탭 안으로 들어가지 않고 홈에서 바로 체크/해제합니다. */}
      <section className="hub-check" aria-labelledby="hub-check-title">
        <div className="hub-check-head">
          <div className="hub-check-summary">
            <h2 id="hub-check-title" className="hub-check-title">
              {t('home.checkTitle')}
            </h2>
            <p className="hub-check-meta">
              {t('home.checkMeta', {
                done: checklist.completed,
                total: checklist.items.length,
                rate: checklist.rate,
              })}
            </p>
          </div>
          <button type="button" className="hub-check-more tap" onClick={() => setTab('check')}>
            {t('home.checkOpen')}
            <ChevronRightIcon size={14} />
          </button>
        </div>

        <div
          className="hub-check-bar"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={checklist.rate}
          aria-label={t('check.progressBar')}
        >
          <span style={{ width: `${checklist.rate}%` }} />
        </div>

        {checklist.loading ? (
          <div className="skeleton-list" aria-hidden="true">
            {[1, 2, 3].map((i) => (
              <div className="skeleton" key={i} />
            ))}
          </div>
        ) : checklist.items.length ? (
          <ul className="check-list hub-check-list">
            {checklist.items.map((item) => {
              const known = DEFAULT_TITLE_KEYS[item.title]
              return (
                <li className="check-item" data-done={item.completed} key={item.id}>
                  <label>
                    <span className="check-box">
                      <input
                        type="checkbox"
                        checked={item.completed}
                        onChange={() => checklist.toggle(item)}
                      />
                      <span className="check-visual" aria-hidden="true">
                        <CheckIcon size={13} strokeWidth={2.6} />
                      </span>
                    </span>
                    <span className="check-text">
                      <strong>{known ? t(known.title) : item.title}</strong>
                    </span>
                  </label>
                </li>
              )
            })}
          </ul>
        ) : (
          <div className="empty-card">{t('check.empty')}</div>
        )}
      </section>

      <p className="hub-hint">{t('home.footerHint')}</p>
    </section>
  )
}