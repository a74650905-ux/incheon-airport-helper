// 앱 입구(홈 런처) — 첫 화면에서 글자 벽 없이 큼직한 컬러 버튼으로 바로 진입합니다.
import { useMemo } from 'react'
import { useI18n } from '../i18n'
import { kstNowKey } from '../services/airportData'
import { useApp, useNow } from '../state/appData'
import {
  BusIcon,
  ChecklistIcon,
  ChevronRightIcon,
  FacilityIcon,
  ParkingIcon,
  SunIcon,
  TrainIcon,
} from './Icons'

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
      ? (lang === 'ko' ? '미운영' : 'Closed')
      : remainRate >= 25
        ? (lang === 'ko' ? '여유' : 'Plenty')
        : remainRate >= 10
          ? (lang === 'ko' ? '보통' : 'Moderate')
          : (lang === 'ko' ? '혼잡' : 'Crowded')
  const parkingBadge =
    parking.state === 'loading'
      ? '—'
      : `${number(totalAvailable)}${lang === 'ko' ? '면' : ' spaces'} · ${parkingStatus}`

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
                <Icon size={24} />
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

      <p className="hub-hint">{t('home.footerHint')}</p>
    </section>
  )
}
