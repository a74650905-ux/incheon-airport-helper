import { useEffect } from 'react'
import { AppDataProvider, useApp } from './state/appData'
import { TABS, TopBar } from './components/TopBar'
import { Dashboard } from './components/Dashboard'
import { BusTab } from './components/BusTab'
import { TrainTab } from './components/TrainTab'
import { ParkingTab } from './components/ParkingTab'
import { FacilityTab } from './components/FacilityTab'
import { ChecklistTab } from './components/ChecklistTab'
import { SiteFooter } from './components/SiteFooter'

function Shell() {
  const { tab, setTab, navAnchor, navSeq } = useApp()

  // 탭을 바꾸면 화면 맨 위(대시보드)로, 특정 위치를 지정했으면 그 위치로 이동합니다.
  useEffect(() => {
    if (navSeq === 0) return
    const target = navAnchor ? document.getElementById(navAnchor) : null
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    else window.scrollTo({ top: 0, behavior: 'auto' })
  }, [navSeq, navAnchor])

  return (
    <>
      <a className="skip-link" href="#main">
        본문으로 바로가기
      </a>

      <TopBar />

      <main id="main" className="wrap main">
        <Dashboard compact={tab !== 'bus'} />

        {tab === 'bus' && <BusTab />}
        {tab === 'train' && <TrainTab />}
        {tab === 'parking' && <ParkingTab />}
        {tab === 'facility' && <FacilityTab />}
        {tab === 'check' && <ChecklistTab />}

        <SiteFooter />
      </main>

      <nav className="tabbar" aria-label="주요 메뉴">
        {TABS.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            className="tab tap"
            aria-current={tab === id ? 'page' : undefined}
            onClick={() => setTab(id)}
          >
            <span className="tab-icon">
              <Icon size={20} />
            </span>
            <span className="tab-label">{label}</span>
          </button>
        ))}
      </nav>
    </>
  )
}

export default function App() {
  return (
    <AppDataProvider>
      <Shell />
    </AppDataProvider>
  )
}
