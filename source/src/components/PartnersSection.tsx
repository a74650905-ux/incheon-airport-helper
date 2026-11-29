// '공항 출발 전 준비 (제휴 안내)' 카드 섹션
//
// 세시간전(3hoursahead.com) 스튜디오에서 발급한 실제 제휴 단축 링크 3종을 연결했습니다.
// 링크·rel·대가성 고지문·안내 문구는 이전 버전과 같습니다. 링크를 바꿀 때는 PARTNER_LINKS 의 url 만 교체합니다.
import type { ComponentType } from 'react'
import { useI18n } from '../i18n'
import { ArrowUpRightIcon, InfoIcon, LoungeIcon, SignalIcon, TrainIcon } from './Icons'

type Partner = { id: 'lounge' | 'train' | 'esim'; title: string; desc: string; url: string }

const PARTNER_ICONS: Record<Partner['id'], ComponentType<{ size?: number }>> = {
  lounge: LoungeIcon,
  train: TrainIcon,
  esim: SignalIcon,
}

const PARTNER_URLS: Record<Partner['id'], string> = {
  lounge: 'https://3ha.in/r/974294',
  train: 'https://3ha.in/r/974313',
  esim: 'https://3ha.in/r/974302',
}

const PARTNER_KEYS: Record<Partner['id'], { title: string; desc: string }> = {
  lounge: { title: 'partner.lounge', desc: 'partner.loungeDesc' },
  train: { title: 'partner.train', desc: 'partner.trainDesc' },
  esim: { title: 'partner.esim', desc: 'partner.esimDesc' },
}

const ORDER: Partner['id'][] = ['lounge', 'train', 'esim']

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
