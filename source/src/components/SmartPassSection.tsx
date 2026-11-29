// 스마트패스(ICN SMARTPASS) 안내 — 출국 준비 탭.
// 출처: 인천국제공항 「스마트패스」 안내(airport.kr/ap_ko/889/subview.do, 2026-11 확인).
import { useI18n } from '../i18n'
import { ArrowUpRightIcon, ShieldCheckIcon } from './Icons'

const OFFICIAL = 'https://www.airport.kr/ap_ko/889/subview.do'

export function SmartPassSection() {
  const { t } = useI18n()

  return (
    <section className="smartpass" aria-labelledby="smartpass-title">
      <div className="sp-head">
        <span className="sp-icon" aria-hidden="true">
          <ShieldCheckIcon size={18} />
        </span>
        <div>
          <h2 id="smartpass-title">{t('sp.title')}</h2>
          <p className="sp-lead">{t('sp.lead')}</p>
        </div>
      </div>

      <ol className="sp-steps">
        <li>
          <b>01</b>
          <span>{t('sp.step1')}</span>
        </li>
        <li>
          <b>02</b>
          <span>{t('sp.step2')}</span>
        </li>
        <li>
          <b>03</b>
          <span>{t('sp.step3')}</span>
        </li>
      </ol>

      <ul className="sp-notes">
        <li>{t('sp.note1')}</li>
        <li>{t('sp.note2')}</li>
        <li>{t('sp.note3')}</li>
        <li>{t('sp.note4')}</li>
      </ul>

      <p className="sp-apps">{t('sp.apps')}</p>

      <div className="sp-foot">
        <a className="sp-link tap" href={OFFICIAL} target="_blank" rel="noopener noreferrer">
          {t('sp.official')}
          <ArrowUpRightIcon size={13} />
        </a>
        <span className="sp-src">{t('sp.source')}</span>
      </div>
    </section>
  )
}
