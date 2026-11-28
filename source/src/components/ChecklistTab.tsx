// 출국 준비 — 체크리스트(브라우저 저장)와 외투 보관 위치, 제휴 안내.
// 저장 키·추가·삭제·토글·완료율 로직은 이전 버전과 같고, 목록은 구분선이 있는 행으로 보여 줍니다.
import { FormEvent, useState } from 'react'
import { useApp } from '../state/appData'
import { PartnersSection } from './PartnersSection'
import { PanelHead, SourceNote } from './ui'
import { CheckIcon, TrashIcon } from './Icons'
import { WeatherSection } from './WeatherSection'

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
    <>
      {/* 인천공항 · 도착지 날씨 — 출국 준비 탭 맨 위 */}
      <WeatherSection />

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
          출처: 일반적인 출국 준비 안내 · 보조배터리 기준은 국토교통부·ICAO 국제기준(2026-04-20 시행) · 기준일:
          화면 열람 시점 · 이 브라우저에만 저장됩니다
        </SourceNote>

        <CoatroomSection />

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

  return (
    <section className="coatroom" aria-labelledby="coatroom-title">
      <h2 id="coatroom-title">외투 보관 위치</h2>

      <div className="coat-list">
        <div className="coat-term" data-active={terminal === 'T1'}>
          <p className="coat-term-name">
            제1여객터미널
            {terminal === 'T1' && <span className="coat-pick">선택</span>}
          </p>
          <div className="coat-item">
            <strong>크린업에어 (T1 세탁소)</strong>
            <p>
              지하 1층 서편 · 06:00~22:00 · 유료 ·{' '}
              <a href="tel:0327431521">032-743-1521</a>
            </p>
          </div>
        </div>

        <div className="coat-term" data-active={terminal === 'T2'}>
          <p className="coat-term-name">
            제2여객터미널
            {terminal === 'T2' && <span className="coat-pick">선택</span>}
          </p>
          <div className="coat-item">
            <strong>한진택배 (대한항공·아시아나 무료 코트룸)</strong>
            <p>맡기는 곳 3층 1번 게이트 옆 / 찾는 곳 1층 1번 게이트 옆 · 24시간</p>
            <p className="coat-sub">대한항공 12.1~2.28 · 아시아나 접수 12.1~12.16 · 조건 충족 시 최장 5일 무료</p>
          </div>
          <div className="coat-item">
            <strong>크린업에어 (T2 세탁소)</strong>
            <p>
              교통센터 동측(버스 매표구 근처) · 유료 ·{' '}
              <a href="tel:0327431532">032-743-1532</a>
            </p>
          </div>
        </div>
      </div>

      <p className="coat-note">
        항공사 무료 코트룸은 편명·운영 기간 조건이 있으므로 이용 전 항공사·매장 안내를 확인해 주세요.
      </p>
      <p className="coat-source">
        출처: 인천국제공항 편의시설 안내 · 대한항공·아시아나항공 코트룸 안내(2026-11 기준)
      </p>
    </section>
  )
}
