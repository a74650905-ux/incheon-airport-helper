// 출국 준비 — 체크리스트(브라우저 저장)와 제휴 안내.
// 저장 키·추가·삭제·토글·완료율 로직은 이전 버전과 같고, 목록은 구분선이 있는 행으로 보여 줍니다.
import { FormEvent, useState } from 'react'
import { useApp } from '../state/appData'
import { PartnersSection } from './PartnersSection'
import { PanelHead, SourceNote } from './ui'
import { CheckIcon, TrashIcon } from './Icons'

const RING = 30
const CIRCUMFERENCE = 2 * Math.PI * RING

export function ChecklistTab() {
  const { checklist } = useApp()
  const [title, setTitle] = useState('')

  const submit = (e: FormEvent) => {
    e.preventDefault()
    checklist.add(title)
    if (title.trim()) setTitle('')
  }

  return (
    <section className="panel" id="panel-top" aria-label="출국 준비 체크리스트">
      <PanelHead
        title="출국 준비"
        meta={`${checklist.completed} / ${checklist.items.length} 완료 · 이 브라우저에만 저장됩니다`}
      />

      <div className="progress-card">
        <div className="ring" role="img" aria-label={`출국 준비 완료율 ${checklist.rate}%`}>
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
            <span>/ {checklist.items.length} 완료</span>
          </p>
          <p className="progress-meta">
            {checklist.items.length - checklist.completed > 0
              ? `남은 항목 ${checklist.items.length - checklist.completed}개`
              : '모든 항목을 확인했어요'}
          </p>
          <div className="progress-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={checklist.rate} aria-label="출국 준비 완료율">
            <span style={{ width: `${checklist.rate}%` }} />
          </div>
        </div>
      </div>

      <form className="add-form" onSubmit={submit}>
        <label htmlFor="new-item">준비 항목 추가</label>
        <div className="add-row">
          <input
            id="new-item"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="예: 여행자보험 가입 확인"
          />
          <button type="submit" className="tap">
            추가
          </button>
        </div>
        {checklist.message && <p className="form-message">{checklist.message}</p>}
      </form>

      {checklist.loading ? (
        <div className="skeleton-list" aria-hidden="true">
          {[1, 2, 3, 4].map((i) => (
            <div className="skeleton" key={i} />
          ))}
        </div>
      ) : checklist.items.length ? (
        <ul className="check-list">
          {checklist.items.map((item) => (
            <li className="check-item" data-done={item.completed} key={item.id}>
              <label>
                <span className="check-box">
                  <input type="checkbox" checked={item.completed} onChange={() => checklist.toggle(item)} />
                  <span className="check-visual" aria-hidden="true">
                    <CheckIcon size={13} strokeWidth={2.6} />
                  </span>
                </span>
                <span className="check-text">
                  <strong>{item.title}</strong>
                  {item.helper && <small>{item.helper}</small>}
                </span>
              </label>
              <button
                type="button"
                className="check-del tap"
                aria-label={`${item.title} 삭제`}
                title="삭제"
                onClick={() => checklist.remove(item.id)}
              >
                <TrashIcon size={16} />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="empty-card">준비 항목이 없습니다. 위에서 추가해 보세요.</div>
      )}

      <SourceNote>
        출처: 일반적인 출국 준비 안내 · 기준일: 화면 열람 시점 · 이 브라우저에만 저장됩니다
      </SourceNote>

      <div id="partners">
        <PartnersSection />
      </div>
    </section>
  )
}
