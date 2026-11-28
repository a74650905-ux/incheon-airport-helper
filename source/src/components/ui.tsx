// 여러 탭이 함께 쓰는 작은 UI 조각들.
import type { ReactNode } from 'react'
import { AlertIcon, RefreshIcon } from './Icons'
import type { Parking } from '../services/airportData'

export function PanelHead({
  eyebrow,
  title,
  onRefresh,
  busy,
}: {
  eyebrow: string
  title: string
  onRefresh?: () => void
  busy?: boolean
}) {
  return (
    <div className="panel-head">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2>{title}</h2>
      </div>
      {onRefresh && (
        <button type="button" className="btn-ghost" onClick={onRefresh} disabled={busy} aria-busy={busy}>
          <RefreshIcon size={16} className={busy ? 'spin' : undefined} />
          <span>새로고침</span>
        </button>
      )}
    </div>
  )
}

/** 터미널 선택 — 알약형 세그먼트 컨트롤 */
export function TerminalSwitch({
  value,
  onChange,
  label,
}: {
  value: 'T1' | 'T2'
  onChange: (value: 'T1' | 'T2') => void
  label: string
}) {
  return (
    <div className="switch" role="group" aria-label={label}>
      {(['T1', 'T2'] as const).map((code) => (
        <button
          key={code}
          type="button"
          className="switch-btn"
          aria-pressed={value === code}
          onClick={() => onChange(code)}
        >
          <span className="switch-code">{code}</span>
          <span className="switch-name">{code === 'T1' ? '제1터미널' : '제2터미널'}</span>
        </button>
      ))}
    </div>
  )
}

const TONE: Record<Parking['status'], string> = {
  여유: 'safe',
  보통: 'warn',
  혼잡: 'danger',
  미운영: 'muted',
}

export function StatusBadge({ status }: { status: Parking['status'] }) {
  return (
    <span className="status" data-tone={TONE[status]}>
      {status}
    </span>
  )
}

export function SourceNote({ children }: { children: ReactNode }) {
  return <p className="source-note">{children}</p>
}

export function ErrorNotice({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="alert" role="alert">
      <AlertIcon size={18} />
      <p>
        데이터를 불러오지 못했어요.{' '}
        <button type="button" onClick={onRetry}>
          다시 시도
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
