// '공항 출발 전 준비 (제휴 안내)' 카드 섹션
//
// 세시간전(3hoursahead.com) 스튜디오에서 발급한 실제 제휴 단축 링크 5종을 연결했습니다.
// (아고다 한국어 메인 · 트립닷컴 한국어 메인 · 라운지 · 직통열차 · eSIM)
// 링크·rel·대가성 고지문·안내 문구는 이전 버전과 같습니다. 링크를 바꿀 때는 PARTNER_URLS 의 url 만 교체합니다.
import type { ComponentType } from 'react'
import { useI18n } from '../i18n'
import { ArrowUpRightIcon, BedIcon, InfoIcon, LoungeIcon, PlaneIcon, SignalIcon, TrainIcon } from './Icons'

type Partner = { id: 'agoda' | 'trip' | 'lounge' | 'train' | 'esim'; title: string; desc: string; url: string }

const PARTNER_ICONS: Record<Partner['id'], ComponentType<{ size?: number }>> = {
  agoda: BedIcon,
  trip: PlaneIcon,
  lounge: LoungeIcon,
  train: TrainIcon,
  esim: SignalIcon,
}

const PARTNER_URLS: Record<Partner['id'], string> = {
  agoda: 'https://3ha.in/r/1036583',
  trip: 'https://3ha.in/r/1036591',
  lounge: 'https://3ha.in/r/974294',
  train: 'https://3ha.in/r/974313',
  esim: 'https://3ha.in/r/974302',
}

const PARTNER_KEYS: Record<Partner['id'], { title: string; desc: string }> = {
  agoda: { title: 'partner.agoda', desc: 'partner.agodaDesc' },
  trip: { title: 'partner.trip', desc: 'partner.tripDesc' },
  lounge: { title: 'partner.lounge', desc: 'partner.loungeDesc' },
  train: { title: 'partner.train', desc: 'partner.trainDesc' },
  esim: { title: 'partner.esim', desc: 'partner.esimDesc' },
}

const ORDER: Partner['id'][] = ['agoda', 'trip', 'lounge', 'train', 'esim']

export function PartnersSection() {
  const { t } = useI18n()
  return (
    <section className="partners" aria-labelledby="partner-title">
      <h2 id="partner-title">{t('partner.title')}</h2>
      <p className="partner-disclosure">
        <InfoIcon size={14} />
        <span>{t('partner.disclosure')}</span>
      </p>
      <ul className="partner-list">
        {ORDER.map((id) => {
          const Glyph = PARTNER_ICONS[id]
          const keys = PARTNER_KEYS[id]
          const url = PARTNER_URLS[id]
          return (
            <li key={id}>
              {url ? (
                <a className="partner-card tap" href={url} target="_blank" rel="noopener noreferrer sponsored">
                  <span className="partner-icon" aria-hidden="true">
                    <Glyph size={20} />
                  </span>
                  <span className="partner-text">
                    <strong>{t(keys.title)}</strong>
                    <small>{t(keys.desc)}</small>
                  </span>
                  <span className="partner-go">
                    {t('partner.go')}
                    <ArrowUpRightIcon size={13} />
                  </span>
                </a>
              ) : (
                <div className="partner-card pending" aria-disabled="true">
                  <span className="partner-icon" aria-hidden="true">
                    <Glyph size={20} />
                  </span>
                  <span className="partner-text">
                    <strong>{t(keys.title)}</strong>
                    <small>{t(keys.desc)}</small>
                  </span>
                  <span className="partner-state">{t('partner.pending')}</span>
                </div>
              )}
            </li>
          )
        })}
      </ul>
      <p className="partner-note">{t('partner.note')}</p>
    </section>
  )
}

/**
 * 홈 화면의 컴팩트 제휴 타일 — 상단 6개 메뉴 타일 바로 아래에서 체크리스트 위에 놓습니다.
 * 링크·rel·고지 문구는 위 PartnersSection 과 같은 값을 쓰고, 카드만 2단으로 줄여 높이를 아낍니다.
 * (eSIM 은 한 줄 전체를 쓰는 대표 카드, 라운지·직통열차와 아고다·트립닷컴은 반씩 나눠 2단)
 */
export function HomePartners() {
  const { t } = useI18n()
  const items: { id: Partner['id']; wide: boolean; descKey: string; theme: string }[] = [
    { id: 'esim', wide: true, descKey: 'partner.esimHomeDesc', theme: 'hub-blue' },
    { id: 'lounge', wide: false, descKey: 'partner.loungeHomeDesc', theme: 'hub-amber' },
    { id: 'train', wide: false, descKey: 'partner.trainHomeDesc', theme: 'hub-indigo' },
    { id: 'agoda', wide: false, descKey: 'partner.agodaHomeDesc', theme: 'hub-teal' },
    { id: 'trip', wide: false, descKey: 'partner.tripHomeDesc', theme: 'hub-sky' },
  ]

  return (
    <section className="hub-partners" aria-labelledby="hub-partners-title">
      <div className="hub-partners-head">
        <h2 id="hub-partners-title" className="hub-partners-title">
          {t('partner.homeTitle')}
        </h2>
        <span className="hub-partners-tag">{t('partner.homeTag')}</span>
      </div>

      <ul className="hub-partners-grid">
        {items.map(({ id, wide, descKey, theme }) => {
          const Glyph = PARTNER_ICONS[id]
          const keys = PARTNER_KEYS[id]
          return (
            <li key={id} className={wide ? 'hub-partners-wide' : undefined}>
              <a
                className={`hub-partner tap ${theme}`}
                href={PARTNER_URLS[id]}
                target="_blank"
                rel="noopener noreferrer sponsored"
              >
                <span className="hub-partner-icon" aria-hidden="true">
                  <Glyph size={18} />
                </span>
                <span className="hub-partner-text">
                  <strong>{t(keys.title)}</strong>
                  <small>{t(descKey)}</small>
                </span>
                <span className="hub-partner-go" aria-hidden="true">
                  {wide && <span>{t('partner.go')}</span>}
                  <ArrowUpRightIcon size={13} />
                </span>
              </a>
            </li>
          )
        })}
      </ul>

      <p className="hub-partners-note">
        <InfoIcon size={12} />
        <span>{t('partner.disclosure')}</span>
      </p>
    </section>
  )
}
