// 첫 화면 '오늘의 인천공항' — 벤토 요약 3분할.
// 카드 A(다음 공항철도) · 카드 B(선택 터미널 주차) · 카드 C(출국 준비율).
// 카드를 누르면 해당 탭으로 이동합니다.
import { useMemo } from 'react'
import { useI18n } from '../i18n'
import { kstNowKey } from '../services/airportData'
import { useApp, useNow } from '../state/appData'
import { ChevronRightIcon, ChecklistIcon, ParkingIcon, TrainIcon } from './Icons'
import { Meter, StatusBadge } from './ui'

export function Dashboard({ compact }: { compact?: boolean }) {
  const { setTab, terminal, train, parking, checklist } = useApp()
  const { t, lang, number } = useI18n()
  const now = useNow(30000)

  const nowKey = useMemo(() => kstNowKey(), [now])
  const upcoming = useMemo(() => train.data.filter((t) => t.departAt >= nowKey), [train.data, nowKey])
  const next = upcoming[0]
  const first = train.data[0]
  const shown = next ?? first
  const ended = !next && train.state !== 'loading'
  const minutes = next ? Math.max(0, Math.round((next.departAt - nowKey) / 60000)) : 0

  const totalAvailable = parking.data.reduce((sum, x) => sum + x.available, 0)
  const totalCapacity = parking.data.reduce((sum, x) => sum + x.total, 0)
  const remainRate = totalCapacity ? Math.round((totalAvailable / totalCapacity) * 100) : 0
  const parkingStatus = !totalCapacity ? '미운영' : remainRate >= 25 ? '여유' : remainRate >= 10 ? '보통' : '혼잡'

  const today = new Date(now)
  const dateLabel = new Intl.DateTimeFormat(lang === 'ko' ? 'ko-KR' : 'en-US', {
    month: 'long',
    day: 'numeric',
    weekday: 'short',
  }).format(today)
  const termLabel = t(terminal === 'T1' ? 'common.terminal1' : 'common.terminal2')

  const trainLabel = train.state === 'loading' ? '--:--' : (shown?.depart ?? '--:--')
  const parkingLabel = parking.state === 'loading' ? '—' : number(totalAvailable)

  // '252분'처럼 큰 숫자는 읽기 어려우므로 60분 이상은 시간으로 바꿔 씁니다.
  const untilText = (mins: number) => {
    if (mins < 1) return t('dash.soon')
    if (mins < 60) return lang === 'ko' ? `${mins}분 후 출발` : `in ${mins} min`
    const hours = Math.floor(mins / 60)
    const rest = mins % 60
    return lang === 'ko'
      ? rest
        ? t('dash.departsInHm', { h: hours, m: rest })
        : t('dash.departsInH', { h: hours })
      : rest
        ? `in ${hours}h ${rest}m`
        : `in ${hours}h`
  }

  // 다른 탭에서는 큰 카드 대신 한 줄 요약만 남깁니다(같은 숫자를 두 번 크게 보이지 않도록).
  if (compact) {
    return (
      <section className="today today-compact" aria-label={t('dash.today')}>
        <div className="strip">
          <button type="button" className="strip-cell tap" onClick={() => setTab('train')}>
            <span>{t('tab.train')}</span>
            <b>{trainLabel}</b>
          </button>
          <button type="button" className="strip-cell tap" onClick={() => setTab('parking')}>
            <span>
              {terminal} {t('dash.parking')}
            </span>
            <b>
              {parkingLabel}
              <em>{lang === 'en' ? ' ' : ''}{t('dash.spaces')}</em>
            </b>
          </button>
          <button type="button" className="strip-cell tap" onClick={() => setTab('check')}>
            <span>{t('dash.check')}</span>
            <b>
              {checklist.completed}/{checklist.items.length}
            </b>
          </button>
        </div>
      </section>
    )
  }

  return (
    <section className="today" aria-labelledby="today-title">
      <div className="today-head">
        <h2 id="today-title">{t('dash.title')}</h2>
        <p className="today-meta">
          {dateLabel} · {termLabel}
        </p>
      </div>

      <div className="bento">
        {/* 카드 A — 다음 공항철도 */}
        <button
          type="button"
          className="bento bento-a tap"
          onClick={() => setTab('train')}
          aria-label={
            shown
              ? t('dash.openTrainAt', {
                  time: shown.depart,
                  type: shown.type === '직행' ? t('train.express') : t('train.commuter'),
                })
              : t('dash.openTrain')
          }
        >
          <span className="bento-head">
            <span className="tile" data-on-dark="true" aria-hidden="true">
              <TrainIcon size={17} />
            </span>
            <span className="bento-label">{t('dash.nextTrain')}</span>
            {shown && (
              <span className="kind" data-type={shown.type}>
                {shown.type === '직행' ? t('train.express') : t('train.commuter')}
              </span>
            )}
          </span>

          <span className="bento-value">
            {train.state === 'loading' && !shown ? '--:--' : (shown?.depart ?? '--:--')}
            <em className="unit">{t('dash.fromSeoul')}</em>
          </span>

          <span className="bento-sub">
            {train.state === 'loading'
              ? t('dash.loadingTrain')
              : ended
                ? t('dash.trainsEnded', { time: first?.depart ?? '05:20' })
                : minutes <= 0
                  ? t('dash.departsNow', { no: shown?.number ?? '' })
                  : `${untilText(minutes)} · ${shown?.arrive ?? '-'}`}
          </span>
        </button>

        {/* 카드 B — 선택 터미널 주차 */}
        <button
          type="button"
          className="bento bento-b tap"
          onClick={() => setTab('parking')}
          aria-label={t('dash.openParking', { terminal, n: number(totalAvailable) })}
        >
          <span className="bento-head">
            <span className="tile" aria-hidden="true">
              <ParkingIcon size={17} />
            </span>
            <span className="bento-label">
              {terminal} {t('dash.parking')}
            </span>
            {parking.state !== 'loading' && <StatusBadge status={parkingStatus} />}
          </span>

          <span className="bento-value">
            {parking.state === 'loading' ? '—' : number(totalAvailable)}
            <em className="unit">{t('dash.spaces')}</em>
          </span>

          <Meter value={parking.state === 'loading' ? 0 : remainRate} />
          <span className="bento-sub">
            {parking.state === 'loading'
              ? t('dash.checkingParking')
              : t('dash.remainRate', { rate: remainRate, n: parking.data.length })}
          </span>
        </button>

        {/* 카드 C — 출국 준비율 */}
        <div className="bento bento-c">
          <button
            type="button"
            className="bento-main tap"
            onClick={() => setTab('check')}
            aria-label={t('dash.openCheck', { done: checklist.completed, total: checklist.items.length })}
          >
            <span className="bento-head">
              <span className="tile" aria-hidden="true">
                <ChecklistIcon size={17} />
              </span>
              <span className="bento-label">{t('dash.check')}</span>
              <span className="bento-count">{checklist.rate}%</span>
            </span>

            <span className="bento-value">
              {checklist.completed}
              <em className="unit">
                /{checklist.items.length} {t('dash.done')}
              </em>
            </span>

            <Meter value={checklist.rate} />
            <span className="bento-sub">
              {checklist.items.length - checklist.completed > 0
                ? t('dash.remaining', { n: checklist.items.length - checklist.completed })
                : t('dash.allDone')}
            </span>
          </button>

          <button type="button" className="bento-link tap" onClick={() => setTab('check', 'partners')}>
            {t('dash.partners')}
            <ChevronRightIcon size={13} />
          </button>
        </div>
      </div>
    </section>
  )
}
