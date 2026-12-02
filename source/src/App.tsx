import { useEffect } from 'react'
import { I18nProvider, useI18n } from './i18n'
import { AppDataProvider, useApp } from './state/appData'
import { TABS, TopBar } from './components/TopBar'
import { HomeHub } from './components/HomeHub'
import { ArrowLeftIcon } from './components/Icons'
import { BusTab } from './components/BusTab'
import { TrainTab } from './components/TrainTab'
import { ParkingTab } from './components/ParkingTab'
import { FacilityTab } from './components/FacilityTab'
import { ChecklistTab } from './components/ChecklistTab'
import { SiteFooter } from './components/SiteFooter'

function Shell() {
  const { tab, setTab, navAnchor, navSeq } = useApp()
  const { t } = useI18n()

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
        {t('common.skip')}
      </a>

      <TopBar />

      <main id="main" className="wrap main">
        {tab === 'home' ? (
          <HomeHub />
        ) : (
          <>
            <div className="subhead">
              <button type="button" className="subhead-back tap" onClick={() => setTab('home')}>
                <ArrowLeftIcon size={16} />
                <span>{t('home.back')}</span>
              </button>
              <span className={`subhead-pill subhead-${tab}`}>
                {t(TABS.find((x) => x.id === tab)?.labelKey ?? 'tab.home')}
              </span>
            </div>

            {tab === 'bus' && <BusTab />}
            {tab === 'train' && <TrainTab />}
            {tab === 'parking' && <ParkingTab />}
            {tab === 'facility' && <FacilityTab />}
            {tab === 'check' && <ChecklistTab />}
          </>
        )}

        <SiteFooter />
      </main>

      <nav className="tabbar" aria-label={t('tabs.aria')}>
        {TABS.map(({ id, labelKey, Icon }) => (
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
            <span className="tab-label">{t(labelKey)}</span>
          </button>
        ))}
      </nav>
    </>
  )
}

export default function App() {
  return (
    <I18nProvider>
      <AppDataProvider>
        <Shell />
      </AppDataProvider>
    </I18nProvider>
  )
}
