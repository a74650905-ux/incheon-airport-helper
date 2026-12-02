// 공항철도 — 가까운 15편부터 보여 주고 '전체 보기'로 펼칩니다.
import { useEffect, useMemo, useState } from 'react'
import { useI18n } from '../i18n'
import { kstNowKey, trainHeadway } from '../services/airportData'
import { useApp, useNow } from '../state/appData'
import type { DataState } from '../state/appData'
import { BookingLinks } from './BookingLinks'
import { TrainIcon } from './Icons'
import { EmptyState, ErrorNotice, PanelHead, Skeleton, SourceNote } from './ui'

const KINDS = [
  { id: '전체', labelKey: 'train.all' },
  { id: '일반', labelKey: 'train.commuter' },
  { id: '직행', labelKey: 'train.express' },
] as const
const BASE_COUNT = 15

const STATUS: Record<DataState, string> = {
  loading: 'common.loading',
  live: 'common.liveData',
  sample: 'common.sample',
  error: 'common.error',
}

export function TrainTab() {
  const { train } = useApp()
  const { t, number, lang } = useI18n()
  const [kind, setKind] = useState<'전체' | '일반' | '직행'>('전체')
  const [expanded, setExpanded] = useState(false)
  const now = useNow(30000)

  // 필터를 바꾸면 다시 15편부터 보여 줍니다.
  useEffect(() => {
    setExpanded(false)
  }, [kind])

  const upcoming = useMemo(() => {
    const nowKey = kstNowKey()
    const future = train.data.filter((t) => t.departAt >= nowKey)
    return future.length ? future : train.data.slice(-10)
  }, [train.data, now])

  const ended = useMemo(() => train.data.filter((t) => t.departAt >= kstNowKey()).length === 0, [train.data, now])
  const rows = useMemo(() => (kind === '전체' ? upcoming : upcoming.filter((x) => x.type === kind)), [upcoming, kind])
  const visible = expanded ? rows : rows.slice(0, BASE_COUNT)

  const dateLabel = /^\d{8}$/.test(train.drvDt)
    ? `${train.drvDt.slice(0, 4)}.${train.drvDt.slice(4, 6)}.${train.drvDt.slice(6, 8)}`
    : t('train.today')

  // 배차 간격 — 일반·직행을 따로 계산합니다. 지금 이후 출발 편이 없으면 오늘 마지막 편 기준으로 안내합니다.
  const headway = useMemo(() => {
    if (train.state === 'loading') return null
    const nowKey = kstNowKey()
    return {
      commuter: trainHeadway(train.data, '일반', nowKey),
      express: trainHeadway(train.data, '직행', nowKey),
    }
  }, [train.data, train.state, now])

  const headwayLive = Boolean(headway?.commuter?.live || headway?.express?.live)

  const typeLabel = (type: string) => (type === '직행' ? t('train.express') : t('train.commuter'))

  const meta = (
    <>
      <span className="dot" data-tone={train.state} aria-hidden="true" />
      {t(STATUS[train.state])}
      {train.state !== 'loading' &&
        ` · ${t('train.metaDay', { date: dateLabel })}${ended ? ` · ${t('train.metaEnded')}` : ` · ${t('train.metaUpcoming', { n: number(upcoming.length) })}`}`}
    </>
  )

  return (
    <section className="panel" id="panel-top" aria-label={t('train.aria')}>
      <PanelHead title={t('train.title')} meta={meta} onRefresh={train.reload} busy={train.state === 'loading'} />

      <BookingLinks
        links={[
          {
            id: 'arex',
            title: t('book.trainOfficial'),
            note: t('book.trainOfficialNote'),
            href: 'https://www.airportrailroad.com/ticket/rsv',
            Icon: TrainIcon,
          },
          {
            id: 'klook-arex',
            title: t('book.trainKlook'),
            note: t('book.trainKlookNote'),
            href: 'https://3ha.in/r/974313',
            Icon: TrainIcon,
            partner: true,
          },
        ]}
      />

      <p className="hint">{t('train.hint')}</p>

      <div className="chip-row" role="group" aria-label={t('train.kindAria')}>
        {KINDS.map((item) => (
          <button
            key={item.id}
            type="button"
            className="chip tap"
            aria-pressed={kind === item.id}
            onClick={() => setKind(item.id)}
          >
            {t(item.labelKey)}
            <span className="chip-count">
              {item.id === '전체' ? upcoming.length : upcoming.filter((x) => x.type === item.id).length}
            </span>
          </button>
        ))}
      </div>

      {train.state === 'error' && <ErrorNotice onRetry={train.reload} />}

      {(headway?.commuter || headway?.express) && (
        <div className="headway" role="group" aria-label={t('train.headwayAria')}>
          <span className="headway-label">{t('train.headway')}</span>
          {headway.commuter && (
            <span className="headway-item">
              <em>{t('train.commuter')}</em>
              <strong>{t('train.headwayOne', { n: headway.commuter.minutes })}</strong>
            </span>
          )}
          {headway.express && (
            <span className="headway-item">
              <em>{t('train.express')}</em>
              <strong>{t('train.headwayOne', { n: headway.express.minutes })}</strong>
            </span>
          )}
          <span className="headway-note">
            {headwayLive ? t('train.headwayLive') : t('train.headwayAll')} · {t('train.headwayNote')}
          </span>
        </div>
      )}

      {train.state === 'loading' ? (
        <Skeleton rows={5} />
      ) : rows.length ? (
        <>
          <div className="timetable">
            <table>
              <colgroup>
                <col style={{ width: '28%' }} />
                <col style={{ width: '18%' }} />
                <col style={{ width: '20%' }} />
                <col style={{ width: '19%' }} />
                <col style={{ width: '15%' }} />
              </colgroup>
              <thead>
                <tr>
                  <th scope="col">{t('train.colNo')}</th>
                  <th scope="col">{t('train.colKind')}</th>
                  <th scope="col" className="num">
                    {t('train.colDepart')}
                  </th>
                  <th scope="col" className="num">
                    {t('train.colArrive')}
                  </th>
                  <th scope="col" className="num">
                    {t('train.colDuration')}
                  </th>
                </tr>
              </thead>
              <tbody>
                {visible.map((row, index) => (
                  <tr key={`${row.number}-${row.depart}`} data-next={index === 0 && kind === '전체' ? 'true' : undefined}>
                    <td className="train-cell">
                      <span className="train-no">{row.number}</span>
                      {index === 0 && kind === '전체' && <span className="next-tag">{t('train.next')}</span>}
                    </td>
                    <td>
                      <span className="type-badge" data-type={row.type}>
                        {typeLabel(row.type)}
                      </span>
                    </td>
                    <td className="num time">
                      {row.depart}
                      {row.depart.startsWith('00:') && <sup>*</sup>}
                    </td>
                    <td className="num time arrive">
                      {row.arrive}
                      {row.arrive.startsWith('00:') && <sup>*</sup>}
                    </td>
                    <td className="num duration">{lang === 'ko' ? row.duration : row.duration.replace('분', ' min')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {rows.length > BASE_COUNT && (
            <button type="button" className="more-btn tap" onClick={() => setExpanded((v) => !v)} aria-expanded={expanded}>
              {expanded ? t('common.close') : t('train.showAll', { n: number(rows.length) })}
            </button>
          )}
        </>
      ) : (
        <EmptyState>{t('train.empty')}</EmptyState>
      )}

      <div className="panel-foot">
        <SourceNote>{t('train.source')}</SourceNote>
        {(train.state === 'sample' || train.state === 'error') && (
          <p className="data-note" data-tone="sample">
            {t('common.sampleNote')}
          </p>
        )}
      </div>
    </section>
  )
}
