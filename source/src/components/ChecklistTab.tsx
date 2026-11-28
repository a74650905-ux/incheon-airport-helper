import { FormEvent, useEffect, useMemo, useState } from 'react'
import { PartnersSection } from './PartnersSection'
import { useLiveStatus } from './LiveStatus'
import { PanelHead, SourceNote } from './ui'
import { CheckIcon, TrashIcon } from './Icons'

type Item = { id: number; title: string; helper: string; completed: boolean }

// 정적 배포(GitHub Pages)에서는 서버가 없으므로 체크리스트를 브라우저 localStorage 에 저장합니다.
const STORAGE_KEY = 'incheon-airport-helper.checklist.v1'
const defaults: [string, string][] = [
  ['여권 유효기간 6개월 이상 확인', '입국 국가의 여권 유효기간 조건을 다시 확인합니다.'],
  ['항공권·탑승권 확인', '항공편명과 출발 터미널을 확인합니다.'],
  ['보조배터리 기내 반입', '160Wh 이하만 가능하며 위탁수하물에는 넣을 수 없습니다.'],
  ['액체류 100ml 이하 1L 비닐봉투', '국제선 보안검색 기준에 맞춰 준비합니다.'],
  ['eSIM·로밍 준비', '현지 도착 후 통신 방법을 미리 준비합니다.'],
  ['환전·해외결제 카드', '현금과 해외 사용 가능 카드를 확인합니다.'],
  ['위탁수하물 무게 확인', '항공권의 무료 수하물 허용량을 확인합니다.'],
  ['공항 2시간 전 도착', '혼잡 시간에는 더 여유 있게 출발합니다.'],
]

const seed = (): Item[] => defaults.map(([title, helper], index) => ({ id: index + 1, title, helper, completed: false }))

// 저장된 목록을 읽고, 같은 제목이 중복 저장돼 있으면 하나만 남깁니다.
function readStored(): Item[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return seed()
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return seed()
    const seen = new Set<string>()
    const items: Item[] = []
    for (const row of parsed) {
      if (!row || typeof row !== 'object') continue
      const value = row as Partial<Item>
      const title = String(value.title ?? '').trim()
      if (!title || seen.has(title)) continue
      seen.add(title)
      items.push({
        id: Number(value.id) || items.length + 1,
        title,
        helper: String(value.helper ?? ''),
        completed: Boolean(value.completed),
      })
    }
    return items.length ? items : seed()
  } catch {
    return seed()
  }
}

export function ChecklistTab() {
  useLiveStatus('local')

  const [items, setItems] = useState<Item[]>([])
  const [loading, setLoading] = useState(true)
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    setItems(readStored())
    setLoading(false)
  }, [])

  const save = (next: Item[]) => {
    setItems(next)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      setMessage('저장하지 못했어요. 브라우저 저장 공간을 확인해 주세요.')
    }
  }

  const completed = useMemo(() => items.filter((x) => x.completed).length, [items])
  const completionRate = items.length ? Math.round((completed / items.length) * 100) : 0
  const toggle = (item: Item) => save(items.map((x) => (x.id === item.id ? { ...x, completed: !x.completed } : x)))
  const remove = (id: number) => save(items.filter((x) => x.id !== id))
  const add = (e: FormEvent) => {
    e.preventDefault()
    const nextTitle = title.trim()
    if (!nextTitle) {
      setMessage('추가할 항목을 입력해 주세요.')
      return
    }
    if (items.some((item) => item.title === nextTitle)) {
      setMessage('이미 목록에 있는 항목이에요.')
      return
    }
    const nextId = items.reduce((max, item) => Math.max(max, item.id), 0) + 1
    save([...items, { id: nextId, title: nextTitle, helper: '', completed: false }])
    setTitle('')
    setMessage('')
  }

  return (
    <section className="panel" aria-label="출국 준비 체크리스트">
      <PanelHead eyebrow="내 출국 준비" title="출국 준비" />

      <div className="progress">
        <div className="progress-head">
          <div>
            <span className="progress-label">완료 현황</span>
            <p className="progress-count">
              <strong>{completed}</strong>
              <span>/ {items.length}</span>
            </p>
          </div>
          <div className="progress-side">
            <span className="progress-label">완료율</span>
            <p className="progress-rate">
              <strong>{completionRate}</strong>
              <span>%</span>
            </p>
          </div>
        </div>
        <div
          className="meter"
          role="progressbar"
          aria-label="출국 준비 완료율"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={completionRate}
        >
          <span style={{ width: `${completionRate}%` }} />
        </div>
        <p className="progress-meta">
          {items.length - completed > 0 ? `남은 항목 ${items.length - completed}개` : '모든 항목을 확인했어요'}
        </p>
        <SourceNote>
          출처: 일반적인 출국 준비 안내 · 기준일: 화면 열람 시점 · 이 브라우저에만 저장됩니다
        </SourceNote>
      </div>

      <form className="add-form" onSubmit={add}>
        <label htmlFor="new-item">준비 항목 추가</label>
        <div className="add-row">
          <input
            id="new-item"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="예: 여행자보험 가입 확인"
          />
          <button type="submit">추가</button>
        </div>
        {message && <p className="form-message">{message}</p>}
      </form>

      {loading ? (
        <div className="skeleton-list" aria-hidden="true">
          {[1, 2, 3, 4].map((i) => (
            <div className="skeleton" key={i} />
          ))}
        </div>
      ) : items.length ? (
        <ul className="check-list">
          {items.map((item) => (
            <li className="check-item" data-done={item.completed} key={item.id}>
              <label>
                <span className="check-box">
                  <input type="checkbox" checked={item.completed} onChange={() => toggle(item)} />
                  <span className="check-visual" aria-hidden="true">
                    <CheckIcon size={14} strokeWidth={2.5} />
                  </span>
                </span>
                <span className="check-text">
                  <strong>{item.title}</strong>
                  {item.helper && <small>{item.helper}</small>}
                </span>
              </label>
              <button
                type="button"
                className="check-del"
                aria-label={`${item.title} 삭제`}
                title="삭제"
                onClick={() => remove(item.id)}
              >
                <TrashIcon size={16} />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="empty-card">준비 항목이 없습니다. 위에서 추가해 보세요.</div>
      )}

      <PartnersSection />
    </section>
  )
}
