// 출국 준비 — 체크리스트(브라우저 저장)와 스마트패스, 외투 보관, 맞춤 출국 동선, 제휴 안내.
// 저장 키·추가·삭제·토글·완료율 로직은 이전 버전과 같고, 목록은 구분선이 있는 행으로 보여 줍니다.
import { FormEvent, useState } from 'react'
import { useI18n } from '../i18n'
import { DEFAULT_TITLE_KEYS, useApp } from '../state/appData'
import { DepartureFlow } from './DepartureFlow'
import { PartnersSection } from './PartnersSection'
import { SmartPassSection } from './SmartPassSection'
import { PanelHead, SourceNote } from './ui'
import { CheckIcon, TrashIcon } from './Icons'
import { WeatherSection } from './WeatherSection'

const RING = 30
const CIRCUMFERENCE = 2 * Math.PI * RING

export function ChecklistTab() {
  const { checklist } = useApp()
  const { t } = useI18n()
  const [title, setTitle] = useState('')

  const submit = (e: FormEvent) => {
    e.preventDefault()
    checklist.add(title)
    if (title.trim()) setTitle('')
  }

  return (
    <>
      {/* 인천공항 · 도착지 날씨 — 출국 준비 탭 맨 위 */}
      <WeatherSection />

      <section className="panel" id="panel-top" aria-label={t('check.aria')}>
        <PanelHead
          title={t('check.title')}
          meta={t('check.meta', { done: checklist.completed, total: checklist.items.length })}
        />

        <div className="progress-card">
          <div className="ring" role="img" aria-label={t('check.rate', { rate: checklist.rate })}>
            <svg viewBox="0 0 72 72" width="72" height="72" aria-hidden="true">
              <circle className="ring-track" cx="36" cy="36" r={RING} />
              <circle
                className="ring-value"
                cx="36"
                cy="36"
                r={RING}
                strokeDasharray={CIRCUMFERENCE}
                strokeDashoffset={CIRCUMFERENCE * (1 - checklist.rate / 100)}
              />
            </svg>
            <span className="ring-label">{checklist.rate}%</span>
          </div>

          <div className="progress-text">
            <p className="progress-count">
              <strong>{checklist.completed}</strong>
              <span>{t('check.doneCount', { n: checklist.items.length })}</span>
            </p>
            <p className="progress-meta">
              {checklist.items.length - checklist.completed > 0
                ? t('dash.remaining', { n: checklist.items.length - checklist.completed })
                : t('dash.allDone')}
            </p>
            <div
              className="progress-bar"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={checklist.rate}
              aria-label={t('check.progressBar')}
            >
              <span style={{ width: `${checklist.rate}%` }} />
            </div>
          </div>
        </div>

        <form className="add-form" onSubmit={submit}>
          <label htmlFor="new-item">{t('check.addLabel')}</label>
          <div className="add-row">
            <input
              id="new-item"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t('check.addPlaceholder')}
            />
            <button type="submit" className="tap">
              {t('check.add')}
            </button>
          </div>
          {checklist.message && <p className="form-message">{t(checklist.message)}</p>}
        </form>

        {checklist.loading ? (
          <div className="skeleton-list" aria-hidden="true">
            {[1, 2, 3, 4].map((i) => (
              <div className="skeleton" key={i} />
            ))}
          </div>
        ) : checklist.items.length ? (
          <ul className="check-list">
            {checklist.items.map((item) => {
              // 기본 항목은 화면 언어에 맞춰 보여 주고, 직접 추가한 항목은 적은 그대로 둡니다.
              const known = DEFAULT_TITLE_KEYS[item.title]
              const label = known ? t(known.title) : item.title
              const helper = known ? t(known.helper) : item.helper
              return (
                <li className="check-item" data-done={item.completed} key={item.id}>
                  <label>
                    <span className="check-box">
                      <input type="checkbox" checked={item.completed} onChange={() => checklist.toggle(item)} />
                      <span className="check-visual" aria-hidden="true">
                        <CheckIcon size={13} strokeWidth={2.6} />
                      </span>
                    </span>
                    <span className="check-text">
                      <strong>{label}</strong>
                      {helper && <small>{helper}</small>}
                    </span>
                  </label>
                  <button
                    type="button"
                    className="check-del tap"
                    aria-label={t('check.itemDelete', { title: label })}
                    title={t('check.itemDelete', { title: label })}
                    onClick={() => checklist.remove(item.id)}
                  >
                    <TrashIcon size={16} />
                  </button>
                </li>
              )
            })}
          </ul>
        ) : (
          <div className="empty-card">{t('check.empty')}</div>
        )}

        <SourceNote>{t('check.source')}</SourceNote>

        <SmartPassSection />

        <CoatroomSection />

        <DepartureFlow />

        <div id="partners">
          <PartnersSection />
        </div>
      </section>
    </>
  )
}

/**
 * 외투 보관 위치 — 겨울 출국 때 터미널별 코트룸·세탁소를 찾는 안내입니다.
 * 출처: 인천국제공항 편의시설 안내(크린업에어 T1·T2 매장 위치·운영시간·전화),
 *       대한항공 뉴스룸(2026-11-23)·아시아나항공 코트룸 안내(한진택배 접수·수령 위치, 운영 기간, 무료 기준).
 */
export function CoatroomSection() {
  const { terminal } = useApp()
  const { t } = useI18n()

  return (
    <section className="coatroom" aria-labelledby="coatroom-title">
      <h2 id="coatroom-title">{t('coat.title')}</h2>

      <div className="coat-list">
        <div className="coat-term" data-active={terminal === 'T1'}>
          <p className="coat-term-name">
            {t('common.terminal1')}
            {terminal === 'T1' && <span className="coat-pick">{t('coat.selected')}</span>}
          </p>
          <div className="coat-item">
            <strong>{t('coat.t1Item1')}</strong>
            <p>
              {t('coat.t1Item1Detail')} · <a href="tel:0327431521">032-743-1521</a>
            </p>
          </div>
        </div>

        <div className="coat-term" data-active={terminal === 'T2'}>
          <p className="coat-term-name">
            {t('common.terminal2')}
            {terminal === 'T2' && <span className="coat-pick">{t('coat.selected')}</span>}
          </p>
          <div className="coat-item">
            <strong>{t('coat.t2Item1')}</strong>
            <p>{t('coat.t2Item1Detail')}</p>
            <p className="coat-sub">{t('coat.t2Item1Sub')}</p>
          </div>
          <div className="coat-item">
            <strong>{t('coat.t2Item2')}</strong>
            <p>
              {t('coat.t2Item2Detail')} · <a href="tel:0327431532">032-743-1532</a>
            </p>
          </div>
        </div>
      </div>

      <p className="coat-note">{t('coat.note')}</p>
      <p className="coat-source">{t('coat.source')}</p>
    </section>
  )
}
