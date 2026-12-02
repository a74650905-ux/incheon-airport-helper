// 상단 바 — 흰 바탕 + 1px 보더. 브랜드 · (데스크톱) 탭 · 실시간 상태 · 언어 · 전역 T1/T2.
import { useI18n } from '../i18n'
import { useApp } from '../state/appData'
import type { DataState, TabId } from '../state/appData'
import { BusIcon, ChecklistIcon, FacilityIcon, HomeIcon, ParkingIcon, PlaneIcon, TrainIcon } from './Icons'

type TabDef = { id: TabId; labelKey: string; Icon: typeof BusIcon }

export const TABS: TabDef[] = [
  { id: 'home', labelKey: 'tab.home', Icon: HomeIcon },
  { id: 'bus', labelKey: 'tab.bus', Icon: BusIcon },
  { id: 'train', labelKey: 'tab.train', Icon: TrainIcon },
  { id: 'parking', labelKey: 'tab.parking', Icon: ParkingIcon },
  { id: 'facility', labelKey: 'tab.facility', Icon: FacilityIcon },
  { id: 'check', labelKey: 'tab.check', Icon: ChecklistIcon },
]

const STATUS: Record<DataState, string> = {
  loading: 'common.loading',
  live: 'common.live',
  sample: 'common.sample',
  error: 'common.error',
}

function LiveBadge({ state }: { state: DataState }) {
  const { t } = useI18n()
  return (
    <p className="live" data-state={state} role="status" title={t('common.liveData')}>
      <span className="live-dot" aria-hidden="true" />
      <span>{t(STATUS[state])}</span>
    </p>
  )
}

function LanguageToggle() {
  const { lang, setLang, t } = useI18n()
  const next = lang === 'ko' ? 'en' : 'ko'
  return (
    <button
      type="button"
      className="langswitch tap"
      onClick={() => setLang(next)}
      aria-label={`${t('language.label')}: ${next === 'en' ? 'English' : '한국어'}`}
      title={next === 'en' ? 'English' : '한국어'}
      lang={next}
    >
      {next === 'en' ? 'EN' : 'KO'}
    </button>
  )
}

export function TopBar() {
  const { tab, setTab, terminal, setTerminal, dataState } = useApp()
  const { t } = useI18n()

  return (
    <header className="topbar">
      <div className="wrap topbar-inner">
        <button type="button" className="brand tap" onClick={() => setTab('home')} aria-label={t('app.tagline')}>
          <span className="brand-mark" aria-hidden="true">
            <PlaneIcon size={16} />
          </span>
          <span className="brand-text">
            <b className="brand-icn">ICN</b>
            {t('app.name')}
          </span>
        </button>

        <nav className="topnav" aria-label={t('tabs.aria')}>
          {TABS.map(({ id, labelKey, Icon }) => (
            <button
              key={id}
              type="button"
              className="topnav-item tap"
              aria-current={tab === id ? 'page' : undefined}
              onClick={() => setTab(id)}
            >
              <Icon size={16} />
              <span>{t(labelKey)}</span>
            </button>
          ))}
        </nav>

        <div className="topbar-right">
          <LiveBadge state={dataState} />
          <LanguageToggle />
          <div className="tswitch" role="group" aria-label={t('common.selectTerminal')}>
            {(['T1', 'T2'] as const).map((code) => (
              <button
                key={code}
                type="button"
                aria-pressed={terminal === code}
                onClick={() => setTerminal(code)}
                title={t(code === 'T1' ? 'common.terminal1' : 'common.terminal2')}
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
