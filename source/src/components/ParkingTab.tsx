// 주차장 — 선택 터미널(전역 T1/T2)의 잔여면 요약 + 요금·예약 안내 + 주차장별 리스트.
import { useMemo } from 'react'
import { useI18n } from '../i18n'
import { useApp } from '../state/appData'
import type { DataState } from '../state/appData'
import type { Terminal } from '../state/appData'
import { ArrowUpRightIcon, MapPinIcon } from './Icons'
import { EmptyState, ErrorNotice, Meter, PanelHead, Skeleton, StatusBadge } from './ui'

const STATUS: Record<DataState, string> = {
  loading: 'common.loading',
  live: 'common.liveData',
  sample: 'common.sample',
  error: 'common.error',
}

// 인천국제공항 공식 안내 기준 링크 — 사전예약(예약주차장)과 터미널별 주차장 안내도.
const RESERVE_URL = 'https://parking.airport.kr/reserve'
const PARKING_GUIDE_URL: Record<Terminal, string> = {
  T1: 'https://www.airport.kr/ap_ko/957/subview.do',
  T2: 'https://www.airport.kr/ap_ko/958/subview.do',
}

/**
 * 공식 주차대행(발렛파킹) — 인천국제공항공사 「주차대행」 안내(959·961)와
 * 운영사(맥서브·아마노코리아) 공개 정보에서 확인한 값만 담습니다.
 */
const VALET_INFO: Record<
  Terminal,
  { operator: string; reserve: string; guide: string; tel: string; phone: string; drop: string; pickup: string }
> = {
  T1: {
    operator: 'parking.valetOperatorT1',
    reserve: 'https://maxerve-mparking.com/valet/',
    guide: 'https://www.airport.kr/ap_ko/959/subview.do',
    tel: 'tel:0327430124',
    phone: 'parking.valetPhoneT1',
    drop: 'parking.valetDropT1',
    pickup: 'parking.valetPickupT1',
  },
  T2: {
    operator: 'parking.valetOperatorT2',
    reserve: 'https://valet.amanopark.co.kr/#/main',
    guide: 'https://www.airport.kr/ap_ko/961/subview.do',
    tel: 'tel:0327430750',
    phone: 'parking.valetPhoneT2',
    drop: 'parking.valetDropT2',
    pickup: 'parking.valetPickupT2',
  },
}

/**
 * 주차장별 위치·터미널 이동 안내.
 * 출처: 인천공항 공식 주차장 안내도(단기주차장은 여객터미널에 붙어 있고, 장기주차장·주차타워·
 * 예약주차장은 떨어져 있어 셔틀버스로 이동) + 공항 셔틀버스 노선 안내(공항 01·02·03·04).
 */
/**
 * 주차장 이름은 공공데이터에 국문만 있습니다(단기주차장지상1층 등).
 * 영문 화면에서는 같은 뜻의 영문 표기로 바꿔 적고, 모르는 이름은 그대로 둡니다.
 */
function lotName(name: string, lang: 'ko' | 'en'): string {
  if (lang === 'ko') return name
  const short = name.match(/^단기주차장(지하|지상)(.+?)층$/)
  if (short) {
    const floor = short[2].toUpperCase()
    if (floor === 'M') {
      return short[1] === '지하' ? 'Short-term B-M (mezzanine)' : 'Short-term M (mezzanine)'
    }
    return `Short-term ${short[1] === '지하' ? 'B-' : ''}${short[2]}F`
  }
  const tower = name.match(/^(P\d)\s*장기주차타워$/)
  if (tower) return `${tower[1]} parking tower`
  if (name.includes('장기주차타워')) return 'Parking tower'
  if (name.includes('예약')) return 'Reserved lot'
  if (name.includes('단기')) return 'Short-term lot'
  if (name.includes('장기')) return 'Long-term lot'
  return name
}

function guideFor(name: string, terminal: Terminal): { place: string; access: string } {
  if (name.includes('예약')) {
    return terminal === 'T1'
      ? { place: 'parking.guideReservedT1', access: 'parking.access032' }
      : { place: 'parking.guideReservedT2', access: 'parking.access02' }
  }
  if (name.includes('단기')) {
    return { place: 'parking.guideShort', access: 'parking.accessWalk' }
  }
  if (name.includes('타워')) {
    return terminal === 'T1'
      ? { place: 'parking.guideTowerT1', access: 'parking.access01' }
      : { place: 'parking.guideTowerT2', access: 'parking.access02' }
  }
  if (terminal === 'T1') {
    const place = name.includes('P2')
      ? 'parking.guideLongT1West'
      : name.includes('P3')
        ? 'parking.guideLongT1EastEnd'
        : 'parking.guideLongT1East'
    return { place, access: 'parking.access01' }
  }
  return { place: 'parking.guideLongT2', access: 'parking.access02' }
}

export function ParkingTab() {
  const { parking, terminal } = useApp()
  const { t, number, lang } = useI18n()

  const total = useMemo(() => parking.data.reduce((sum, x) => sum + x.available, 0), [parking.data])
  const capacity = useMemo(() => parking.data.reduce((sum, x) => sum + x.total, 0), [parking.data])
  const parked = useMemo(() => parking.data.reduce((sum, x) => sum + x.parked, 0), [parking.data])
  const remainRate = capacity ? Math.round((total / capacity) * 100) : 0
  const overall = !capacity ? '미운영' : remainRate >= 25 ? '여유' : remainRate >= 10 ? '보통' : '혼잡'
  const updatedAt = parking.data.find((item) => item.updatedAt)?.updatedAt
  const termLabel = t(terminal === 'T1' ? 'common.terminal1' : 'common.terminal2')
  const valet = VALET_INFO[terminal]

  const meta = (
    <>
      <span className="dot" data-tone={parking.state} aria-hidden="true" />
      {t(STATUS[parking.state])}
      {parking.state !== 'loading' && ` · ${termLabel} ${t('parking.lots', { n: number(parking.data.length) })}`}
    </>
  )

  return (
    <section className="panel" id="panel-top" aria-label={t('parking.aria')}>
      <PanelHead title={t('parking.title')} meta={meta} onRefresh={parking.reload} busy={parking.state === 'loading'} />

      {parking.state === 'error' && <ErrorNotice onRetry={parking.reload} />}

      <div className="summary">
        <div className="summary-top">
          <span className="summary-label">{t('parking.totalRemain', { terminal: termLabel })}</span>
          <StatusBadge status={overall} />
        </div>
        <p className="summary-value">
          {parking.state === 'loading' ? '—' : number(total)}
          <small>{t('parking.spacesUnit')}</small>
          <span className="summary-rate">{t('parking.remainRate', { rate: remainRate })}</span>
        </p>
        <Meter value={remainRate} />
        <p className="summary-meta">
          {t('parking.summaryMeta', {
            total: number(capacity),
            parked: number(parked),
            date: updatedAt || t('common.atView'),
          })}
        </p>
      </div>

      {/* 요금·예약 — 공식 「주차요금」과 「예약주차장 이용약관」에서 확인한 값만 적습니다. */}
      <div className="fee-card">
        <div className="fee-head">
          <h3>{t('parking.feeTitle')}</h3>
          <a className="fee-link tap" href={RESERVE_URL} target="_blank" rel="noopener noreferrer">
            {t('parking.reserveBtn')}
            <ArrowUpRightIcon size={13} />
          </a>
        </div>

        <dl className="fee-rows">
          <div>
            <dt>
              {t('parking.feeShort')}
              <span className="fee-tag">{t('common.official')}</span>
            </dt>
            <dd>{t('parking.feeShortDetail')}</dd>
          </div>
          <div>
            <dt>{t('parking.feeLong')}</dt>
            <dd>{t('parking.feeLongDetail')}</dd>
          </div>
        </dl>

        <p className="fee-note">{t('parking.feeNote')}</p>

        <ul className="fee-rules">
          <li>
            <b>{t('parking.reserveOpen')}</b>
          </li>
          <li>{t('parking.reservePeriod')}</li>
          <li>{t('parking.reserveDeposit')}</li>
          <li>{t('parking.reserveNoShow')}</li>
        </ul>

        <a
          className="fee-guide tap"
          href={PARKING_GUIDE_URL[terminal]}
          target="_blank"
          rel="noopener noreferrer"
        >
          {t('parking.guideBtn')}
          <ArrowUpRightIcon size={13} />
        </a>
      </div>

      {/* 공식 주차대행(발렛) — 선택한 터미널의 운영사·접수/인도 위치·제휴카드 혜택. */}
      <div className="fee-card">
        <div className="fee-head">
          <h3>{t('parking.valetTitle')}</h3>
          <a className="fee-link tap" href={valet.reserve} target="_blank" rel="noopener noreferrer">
            {t('parking.valetReserve')}
            <ArrowUpRightIcon size={13} />
          </a>
        </div>

        <p className="valet-sub">{t(valet.operator)}</p>

        <dl className="fee-rows">
          <div>
            <dt>
              {t('parking.valetFee')}
              <span className="fee-tag">{t('common.official')}</span>
            </dt>
            <dd>{t('parking.valetFeeDetail')}</dd>
          </div>
          <div>
            <dt>{t('parking.valetParkingFee')}</dt>
            <dd>{t('parking.valetParkingFeeDetail')}</dd>
          </div>
          <div>
            <dt>{t('parking.valetDrop')}</dt>
            <dd>{t(valet.drop)}</dd>
          </div>
          <div>
            <dt>{t('parking.valetPickup')}</dt>
            <dd>{t(valet.pickup)}</dd>
          </div>
        </dl>

        <p className="fee-note">{t('parking.valetNote')}</p>

        <ul className="fee-rules">
          <li>
            <b>{t('parking.valetBookBn')}</b>
            {t('parking.valetBookTx')}
          </li>
          <li>
            <b>{t('parking.valetCrossBn')}</b>
            {t('parking.valetCrossTx')}
          </li>
          <li>
            <b>{t('parking.valetRoadBn')}</b>
            {t('parking.valetRoadTx')}
          </li>
          <li>
            <b>{t('parking.valetPayBn')}</b>
            {t('parking.valetPayTx')}
          </li>
        </ul>

        <div className="valet-free">
          <h4>{t('parking.valetFreeTitle')}</h4>
          <p>{t('parking.valetFreeBody')}</p>
          <p className="valet-brands">{t(terminal === 'T2' ? 'parking.valetBrandsT2' : 'parking.valetBrandsT1')}</p>
        </div>

        <div className="valet-links">
          <a className="fee-guide tap" href={valet.tel}>
            {t('parking.valetCall', { phone: t(valet.phone) })}
          </a>
          <a className="fee-guide tap" href={valet.guide} target="_blank" rel="noopener noreferrer">
            {t('parking.valetGuide')}
            <ArrowUpRightIcon size={13} />
          </a>
        </div>
      </div>

      {parking.state === 'loading' ? (
        <Skeleton rows={5} />
      ) : parking.data.length ? (
        <div className="rowlist lot-list">
          {parking.data.map((item) => {
            const off = item.status === '미운영'
            const rate = item.total ? Math.round((item.available / item.total) * 100) : 0
            const guide = guideFor(item.name, terminal)
            return (
              <article className="lot-row" key={item.name}>
                <div className="lot-main">
                  <div className="lot-name">
                    <h3>{lotName(item.name, lang)}</h3>
                    <p className="lot-place">
                      <MapPinIcon size={12} />
                      <span>
                        {t(guide.place)} · {t(guide.access)}
                      </span>
                    </p>
                  </div>
                  <StatusBadge status={item.status} />
                </div>
                <p className="lot-value">
                  <strong>{off ? '—' : number(item.available)}</strong>
                  <span>{off ? t('parking.notOperating') : t('parking.left')}</span>
                </p>
                <div className="lot-meter">
                  <Meter value={off ? 0 : rate} tone={off ? 'muted' : 'accent'} />
                </div>
                <dl className="lot-specs">
                  <div>
                    <dt>{t('parking.summaryTotal')}</dt>
                    <dd>{off ? '—' : number(item.total)}</dd>
                  </div>
                  <div>
                    <dt>{t('parking.summaryParked')}</dt>
                    <dd>{number(item.parked)}</dd>
                  </div>
                  <div>
                    <dt>{t('parking.summaryRate')}</dt>
                    <dd>{off ? '—' : `${rate}%`}</dd>
                  </div>
                </dl>
              </article>
            )
          })}
        </div>
      ) : (
        <EmptyState>{t('parking.empty')}</EmptyState>
      )}

      <div className="panel-foot">
        <p className="source-note">{t('parking.source', { date: updatedAt || t('common.atView') })}</p>
        <p className="guide-note">{t(terminal === 'T1' ? 'parking.guideNoteT1' : 'parking.guideNoteT2')}</p>
        {(parking.state === 'sample' || parking.state === 'error') && (
          <p className="data-note" data-tone="sample">
            {t('common.sampleNote')}
          </p>
        )}
      </div>
    </section>
  )
}
