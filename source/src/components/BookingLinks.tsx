// 예매 바로가기 — 공항철도·공항버스 탭 위쪽의 두 칸짜리 링크 행.
// 공식 링크와 제휴 링크를 같은 모양으로 두되, 제휴에는 '제휴' 표시를 붙여 구분합니다.
import type { ComponentType } from 'react'
import { useI18n } from '../i18n'
import { ArrowUpRightIcon } from './Icons'

export type BookingLink = {
  id: string
  title: string
  note: string
  href: string
  Icon: ComponentType<{ size?: number }>
  partner?: boolean
}

export function BookingLinks({ links }: { links: BookingLink[] }) {
  const { t } = useI18n()
  if (!links.length) return null

  return (
    <div className="book-block">
      <p className="book-label">{t('book.title')}</p>
      <div className="book-row">
        {links.map(({ id, title, note, href, Icon, partner }) => (
          <a
            className="book-card tap"
            key={id}
            href={href}
            target="_blank"
            rel={partner ? 'noopener noreferrer sponsored' : 'noopener noreferrer'}
          >
            <span className="book-icon" aria-hidden="true">
              <Icon size={18} />
            </span>
            <span className="book-text">
              <strong>
                {title}
                {partner && <span className="book-tag">{t('common.partner')}</span>}
              </strong>
              <small>{note}</small>
            </span>
            <ArrowUpRightIcon size={14} className="book-go" />
          </a>
        ))}
      </div>
      {links.some((link) => link.partner) && <p className="book-note">{t('book.affiliateNote')}</p>}
    </div>
  )
}
