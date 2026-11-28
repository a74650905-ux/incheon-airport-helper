import { useState } from 'react'
import { BusTab } from './components/BusTab'
import { TrainTab } from './components/TrainTab'
import { ParkingTab } from './components/ParkingTab'
import { ChecklistTab } from './components/ChecklistTab'
import { SiteFooter } from './components/SiteFooter'
import { Header } from './components/Header'
import { LiveStatusProvider } from './components/LiveStatus'
import { BusIcon, ChecklistIcon, ParkingIcon, TrainIcon } from './components/Icons'

const TABS = [
  { id: 'bus', label: '공항버스', Icon: BusIcon },
  { id: 'train', label: '공항철도', Icon: TrainIcon },
  { id: 'parking', label: '주차장', Icon: ParkingIcon },
  { id: 'check', label: '출국 준비', Icon: ChecklistIcon },
] as const

type Tab = (typeof TABS)[number]['id']

export default function App() {
  const [active, setActive] = useState<Tab>('bus')
  const [busTerminal, setBusTerminal] = useState<'T1' | 'T2'>('T1')
  const [parkingTerminal, setParkingTerminal] = useState<'T1' | 'T2'>('T1')

  return (
    <LiveStatusProvider>
      <a className="skip-link" href="#main">
        본문으로 바로가기
      </a>

      <Header />

      {/* 데스크톱: 상단 가로 탭. 모바일: 아래 고정 탭바. */}
      <nav className="tabs-top" aria-label="주요 메뉴">
        <div className="wrap tabs-top-inner">
          {TABS.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              className="tab-top"
              aria-current={active === id ? 'page' : undefined}
              onClick={() => setActive(id)}
            >
              <Icon size={18} />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </nav>

      <main id="main" className="wrap main">
        {active === 'bus' && <BusTab terminal={busTerminal} setTerminal={setBusTerminal} />}
        {active === 'train' && <TrainTab />}
        {active === 'parking' && <ParkingTab terminal={parkingTerminal} setTerminal={setParkingTerminal} />}
        {active === 'check' && <ChecklistTab />}
        <SiteFooter />
      </main>

      <nav className="tabbar" aria-label="주요 메뉴">
        {TABS.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            className="tab"
            aria-current={active === id ? 'page' : undefined}
            onClick={() => setActive(id)}
          >
            <span className="tab-icon">
              <Icon size={21} />
            </span>
            <span className="tab-label">{label}</span>
          </button>
        ))}
      </nav>
    </LiveStatusProvider>
  )
}
