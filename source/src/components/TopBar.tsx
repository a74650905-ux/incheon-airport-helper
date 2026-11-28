// 상단 바 — 흰 바탕 + 1px 보더. 브랜드 · (데스크톱) 탭 · 실시간 상태 · 전역 T1/T2.
import { useApp } from '../state/appData'
import type { DataState, TabId } from '../state/appData'
import { BusIcon, ChecklistIcon, FacilityIcon, ParkingIcon, PlaneIcon, TrainIcon } from './Icons'

export const TABS: { id: TabId; label: string; Icon: typeof BusIcon }[] = [
  { id: 'bus', label: '공항버스', Icon: BusIcon },
  { id: 'train', label: '공항철도', Icon: TrainIcon },
  { id: 'parking', label: '주차장', Icon: ParkingIcon },
  { id: 'facility', label: '시설 안내', Icon: FacilityIcon },
  { id: 'check', label: '출국 준비', Icon: ChecklistIcon },
]

const STATUS: Record<DataState, { label: string; tone: string }> = {
  loading: { label: '불러오는 중', tone: 'loading' },
  live: { label: '실시간', tone: 'live' },
  sample: { label: '예시 데이터', tone: 'sample' },
  error: { label: '연결 실패', tone: 'error' },
}

function LiveBadge({ state }: { state: DataState }) {
  const info = STATUS[state]
  return (
    <p className="live" data-state={info.tone} role="status" title="공공데이터 연동 상태">
      <span className="live-dot" aria-hidden="true" />
      <span>{info.label}</span>
    </p>
  )
}

export function TopBar() {
  const { tab, setTab, terminal, setTerminal, dataState } = useApp()

  return (
    <header className="topbar">
      <div className="wrap topbar-inner">
        <a className="brand" href="#main" aria-label="인천공항 출국 도우미 — 맨 위로">
          <span className="brand-mark" aria-hidden="true">
            <PlaneIcon size={16} />
          </span>
          <span className="brand-text">
            <b className="brand-icn">ICN</b>
            출국 도우미
          </span>
        </a>

        <nav className="topnav" aria-label="주요 메뉴">
          {TABS.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              className="topnav-item tap"
              aria-current={tab === id ? 'page' : undefined}
              onClick={() => setTab(id)}
            >
              <Icon size={16} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="topbar-right">
          <LiveBadge state={dataState} />
          <div className="tswitch" role="group" aria-label="터미널 선택">
            {(['T1', 'T2'] as const).map((code) => (
              <button
                key={code}
                type="button"
                aria-pressed={terminal === code}
                onClick={() => setTerminal(code)}
                title={code === 'T1' ? '제1터미널' : '제2터미널'}
              >
                {code}
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  )
}
