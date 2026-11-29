// 여러 탭이 함께 쓰는 작은 UI 조각들.
import type { ReactNode } from 'react'
import { useI18n } from '../i18n'
import { AlertIcon, RefreshIcon } from './Icons'
import type { Parking } from '../services/airportData'

/**
 * 탭 제목 — 제목 위에 작은 영문/소제목 라벨(eyebrow)을 붙이지 않습니다.
 * 제목의 크기·굵기·자간만으로 위계를 만들고, 오른쪽에는 상태와 새로고침만 둡니다.
 */
export function PanelHead({
  title,
  meta,
  onRefresh,
  busy,
}: {
  title: string
  meta?: ReactNode
  onRefresh?: () => void
  busy?: boolean
}) {
  const { t } = useI18n()
  return (
    <div className="panel-head">
      <div className="panel-head-main">
        <h2>{title}</h2>
        {meta && <p className="panel-meta">{meta}</p>}
      </div>
      {onRefresh && (
        <button
          type="button"
          className="btn-icon tap"
          onClick={onRefresh}
          disabled={busy}
          aria-busy={busy}
          aria-label={t('common.refresh')}
          title={t('common.refresh')}
        >
          <RefreshIcon size={17} className={busy ? 'spin' : undefined} />
        </button>
      )}
    </div>
  )
}

const TONE: Record<Parking['status'], string> = {
  여유: 'safe',
  보통: 'warn',
  혼잡: 'danger',
  미운영: 'muted',
}

const STATUS_LABEL: Record<Parking['status'], string> = {
  여유: 'parking.rateSafe',
  보통: 'parking.rateWarn',
  혼잡: 'parking.rateDanger',
  미운영: 'parking.rateOff',
}

/** 상태 배지 — 색은 점 하나에만 쓰고 글자는 뉴트럴 톤으로 둡니다. */
export function StatusBadge({ status, onDark }: { status: Parking['status']; onDark?: boolean }) {
  const { t } = useI18n()
  return (
    <span className="status" data-tone={TONE[status]} data-on-dark={onDark ? 'true' : undefined}>
      {t(STATUS_LABEL[status])}
    </span>
  )
}

export function SourceNote({ children }: { children: ReactNode }) {
  return <p className="source-note">{children}</p>
}

export function ErrorNotice({ onRetry }: { onRetry: () => void }) {
  const { t } = useI18n()
  return (
    <div className="alert" role="alert">
      <AlertIcon size={17} />
      <p>
        {t('common.loadFailed')}{' '}
        <button type="button" onClick={onRetry}>
          {t('common.retry')}
        </button>
      </p>
    </div>
  )
}

export function Skeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="skeleton-list" aria-hidden="true">
      {Array.from({ length: rows }, (_, i) => (
        <div className="skeleton" key={i} />
      ))}
    </div>
  )
}

export function EmptyState({ children }: { children: ReactNode }) {
  return <div className="empty-card">{children}</div>
}

/** 미터 게이지 — 남은 비율을 한 줄로 보여 줍니다. */
export function Meter({ value, tone }: { value: number; tone?: 'accent' | 'muted' }) {
  return (
    <span className="meter" data-tone={tone ?? 'accent'} aria-hidden="true">
      <span style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </span>
  )
}
