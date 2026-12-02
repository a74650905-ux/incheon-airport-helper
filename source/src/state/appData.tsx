// 앱 전체가 함께 쓰는 상태 — 대시보드 카드와 각 탭이 같은 데이터를 나눠 봅니다.
//
// 데이터 요청 자체는 `src/services/airportData.ts` 의 기존 함수를 그대로 호출합니다.
// (Cloudflare Workers 프록시 주소·파싱·폴백·예시 데이터는 손대지 않았습니다.)
// 대시보드와 탭이 같은 결과를 보도록 한 번 받은 결과를 앱 위쪽에서 보관할 뿐입니다.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import {
  BusRoute,
  Facility,
  Parking,
  Train,
  busExamples,
  fetchBusRoutes,
  fetchFacilities,
  fetchParkingLots,
  fetchTrainSchedule,
  trainExamples,
} from '../services/airportData'

export type DataState = 'loading' | 'live' | 'sample' | 'error'
export type Terminal = 'T1' | 'T2'
export type TabId = 'home' | 'bus' | 'train' | 'parking' | 'facility' | 'check'

export type ChecklistItem = { id: number; title: string; helper: string; completed: boolean }

type Load<T> = {
  data: T
  state: DataState
  fetchedAt: string
  reload: () => void
}

// 정적 배포(GitHub Pages)에서는 서버가 없으므로 체크리스트를 브라우저 localStorage 에 저장합니다.
// 키와 기본 항목, 중복 제거 규칙은 이전 버전과 같습니다.
const STORAGE_KEY = 'incheon-airport-helper.checklist.v1'
const DEFAULTS_VERSION_KEY = 'incheon-airport-helper.checklist.defaults.v3'
const defaults: [string, string][] = [
  ['여권 유효기간 6개월 이상 확인', '입국 국가의 여권 유효기간 조건을 다시 확인합니다.'],
  ['항공권·탑승권 확인', '항공편명과 출발 터미널을 확인합니다.'],
  // 2026-04-20 시행(국토교통부·ICAO 국제기준): 1인당 2개·160Wh 이하, 위탁 불가, 기내 충전·사용 금지.
  [
    '보조배터리 기내 휴대 (최대 2개)',
    '1인당 2개(160Wh 이하)만 반입 가능하며, 위탁수하물·기내 충전 및 사용은 금지됩니다.',
  ],
  ['액체류 100ml 이하 1L 비닐봉투', '국제선 보안검색 기준에 맞춰 준비합니다.'],
  ['eSIM·로밍 준비', '현지 도착 후 통신 방법을 미리 준비합니다.'],
  ['환전·해외결제 카드', '현금과 해외 사용 가능 카드를 확인합니다.'],
  ['위탁수하물 무게 확인', '항공권의 무료 수하물 허용량을 확인합니다.'],
  // 겨울 출국 — 터미널별 코트룸·세탁소 위치와 운영시간은 출국 준비 탭 '외투 보관 위치' 참고.
  ['외투 보관 여부 확인', '겨울 출국 시 터미널별 코트룸·세탁소 위치와 운영시간을 미리 확인합니다.'],
  // 스마트패스(ICN SMARTPASS) — 여권·얼굴·탑승권을 등록하면 출국장을 얼굴인식으로 통과합니다(무료).
  ['스마트패스(ICN SMARTPASS) 등록', '여권·얼굴·탑승권을 등록하면 출국장을 얼굴인식으로 통과합니다(무료).'],
  ['공항 2시간 전 도착', '혼잡 시간에는 더 여유 있게 출발합니다.'],
]

// 저장된 기본 항목 제목 → 화면 문장 키. 사용자가 직접 추가한 항목은 제목을 그대로 보여 줍니다.
export const DEFAULT_TITLE_KEYS: Record<string, { title: string; helper: string }> = {
  '여권 유효기간 6개월 이상 확인': { title: 'check.default1', helper: 'check.default1h' },
  '항공권·탑승권 확인': { title: 'check.default2', helper: 'check.default2h' },
  '보조배터리 기내 휴대 (최대 2개)': { title: 'check.default3', helper: 'check.default3h' },
  '액체류 100ml 이하 1L 비닐봉투': { title: 'check.default4', helper: 'check.default4h' },
  'eSIM·로밍 준비': { title: 'check.default5', helper: 'check.default5h' },
  '환전·해외결제 카드': { title: 'check.default6', helper: 'check.default6h' },
  '위탁수하물 무게 확인': { title: 'check.default7', helper: 'check.default7h' },
  '외투 보관 여부 확인': { title: 'check.default8', helper: 'check.default8h' },
  '스마트패스(ICN SMARTPASS) 등록': { title: 'check.default10', helper: 'check.default10h' },
  '공항 2시간 전 도착': { title: 'check.default9', helper: 'check.default9h' },
}

const seed = (): ChecklistItem[] =>
  defaults.map(([title, helper], index) => ({ id: index + 1, title, helper, completed: false }))

// 예전 기본 항목의 제목을 바꾼 경우 — 저장된 목록에서도 같은 자리에 새 제목으로 이어 줍니다.
const RENAMED_DEFAULTS: Record<string, string> = {
  '보조배터리 기내 반입': '보조배터리 기내 휴대 (최대 2개)',
}
const defaultHelper = (title: string) => defaults.find(([name]) => name === title)?.[1] ?? ''

// v7에서 새로 생긴 기본 항목 — 기존 저장 목록에는 이 항목들만 합칩니다.
const ADDED_DEFAULTS = ['보조배터리 기내 휴대 (최대 2개)', '외투 보관 여부 확인', '스마트패스(ICN SMARTPASS) 등록']

// 새로 추가된 기본 항목을 기본 목록의 자리에 끼워 넣습니다(기존 항목·완료 표시는 그대로).
// only 를 주면 그 제목만 합칩니다 — 사용자가 예전에 직접 지운 다른 항목을 되살리지 않기 위해서입니다.
function mergeDefaults(items: ChecklistItem[], only?: string[]): ChecklistItem[] {
  const titles = new Set(items.map((item) => item.title))
  let nextId = items.reduce((max, item) => Math.max(max, item.id), 0)
  const next = [...items]
  defaults.forEach(([title, helper], index) => {
    if (only && !only.includes(title)) return
    if (titles.has(title)) return
    next.splice(Math.min(index, next.length), 0, { id: ++nextId, title, helper, completed: false })
    titles.add(title)
  })
  return next
}

// 저장된 목록을 읽고, 같은 제목이 중복 저장돼 있으면 하나만 남깁니다.
function readStored(): ChecklistItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return seed()
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return seed()
    const seen = new Set<string>()
    const items: ChecklistItem[] = []
    for (const row of parsed) {
      if (!row || typeof row !== 'object') continue
      const value = row as Partial<ChecklistItem>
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
    // 제목이 바뀐 기본 항목은 새 제목으로 옮기고, 같은 제목이 둘이 되면 먼저 있던 것만 남깁니다.
    const renamedSeen = new Set<string>()
    const merged: ChecklistItem[] = []
    for (const item of items) {
      const nextTitle = RENAMED_DEFAULTS[item.title]
      const next = nextTitle ? { ...item, title: nextTitle, helper: defaultHelper(nextTitle) } : item
      if (renamedSeen.has(next.title)) continue
      renamedSeen.add(next.title)
      merged.push(next)
    }
    // 새 기본 항목은 한 번만 합칩니다. 사용자가 나중에 직접 지운 항목을 다시 살리지 않도록 버전 표시를 남깁니다.
    const upgraded = localStorage.getItem(DEFAULTS_VERSION_KEY) ? merged : mergeDefaults(merged, ADDED_DEFAULTS)
    const changed =
      upgraded.length !== items.length ||
      upgraded.some((item, i) => item.title !== items[i]?.title || item.helper !== items[i]?.helper)
    if (changed) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(upgraded))
        localStorage.setItem(DEFAULTS_VERSION_KEY, '1')
      } catch {
        /* 저장 공간이 없으면 화면에만 반영합니다. */
      }
    }
    return upgraded.length ? upgraded : seed()
  } catch {
    return seed()
  }
}

type AppData = {
  tab: TabId
  setTab: (tab: TabId, anchor?: string) => void
  navAnchor: string | null
  navSeq: number
  terminal: Terminal
  setTerminal: (terminal: Terminal) => void
  bus: Load<BusRoute[]>
  train: Load<Train[]> & { drvDt: string }
  parking: Load<Parking[]>
  // 시설정보는 원본이 월 1회 갱신되는 정적 목록이라 건수·수집 시각을 함께 보관합니다.
  facility: Load<Facility[]> & { totalCount: number; received: number; count: number }
  // 모식도·동선에서 "시설 안내에서 보기"를 누르면 이 검색어로 시설 탭을 엽니다.
  facilityQuery: string
  setFacilityQuery: (query: string) => void
  dataState: DataState
  checklist: {
    items: ChecklistItem[]
    loading: boolean
    completed: number
    rate: number
    message: string
    toggle: (item: ChecklistItem) => void
    remove: (id: number) => void
    add: (title: string) => void
  }
}

const AppDataContext = createContext<AppData | null>(null)

export function AppDataProvider({ children }: { children: ReactNode }) {
  // 주소 끝의 #bus / #train / #parking / #facility / #check 로 바로 그 탭을 열 수 있습니다(기본은 home).
  const [nav, setNav] = useState<{ tab: TabId; anchor: string | null; seq: number }>({
    tab: ((): TabId => {
      const hash = window.location.hash.replace('#', '')
      return hash === 'bus' || hash === 'train' || hash === 'parking' || hash === 'check' || hash === 'facility'
        ? hash
        : 'home'
    })(),
    anchor: null,
    seq: 0,
  })
  const tab = nav.tab
  const setTab = useCallback((next: TabId, anchor?: string) => {
    setNav((prev) => ({ tab: next, anchor: anchor ?? null, seq: prev.seq + 1 }))
    const targetHash = next === 'home' ? '#home' : `#${next}`
    if (window.location.hash !== targetHash) {
      window.history.replaceState(null, '', targetHash)
    }
  }, [])
  const [terminal, setTerminal] = useState<Terminal>('T1')

  const [bus, setBus] = useState<{ data: BusRoute[]; state: DataState; fetchedAt: string }>({
    data: busExamples,
    state: 'loading',
    fetchedAt: '',
  })
  const [train, setTrain] = useState<{ data: Train[]; state: DataState; fetchedAt: string; drvDt: string }>({
    data: trainExamples,
    state: 'loading',
    fetchedAt: '',
    drvDt: '',
  })
  const [parking, setParking] = useState<{ data: Parking[]; state: DataState; fetchedAt: string }>({
    data: [],
    state: 'loading',
    fetchedAt: '',
  })
  const [facility, setFacility] = useState<{
    data: Facility[]
    state: DataState
    fetchedAt: string
    totalCount: number
    received: number
    count: number
  }>({ data: [], state: 'loading', fetchedAt: '', totalCount: 0, received: 0, count: 0 })

  const loadBus = useCallback(async () => {
    setBus((prev) => ({ ...prev, state: 'loading' }))
    try {
      const result = await fetchBusRoutes()
      setBus({ data: result.data, state: result.example ? 'sample' : 'live', fetchedAt: result.meta.fetchedAt ?? '' })
    } catch {
      setBus({ data: busExamples, state: 'error', fetchedAt: '' })
    }
  }, [])

  const loadTrain = useCallback(async () => {
    setTrain((prev) => ({ ...prev, state: 'loading' }))
    try {
      const result = await fetchTrainSchedule()
      setTrain({
        data: result.data,
        state: result.example ? 'sample' : 'live',
        fetchedAt: result.meta.fetchedAt ?? '',
        drvDt: result.meta.drvDt ?? '',
      })
    } catch {
      setTrain({ data: trainExamples, state: 'error', fetchedAt: '', drvDt: '' })
    }
  }, [])

  const loadParking = useCallback(async (code: Terminal) => {
    setParking((prev) => ({ ...prev, state: 'loading' }))
    try {
      const result = await fetchParkingLots(code)
      setParking({ data: result.data, state: result.example ? 'sample' : 'live', fetchedAt: result.meta.fetchedAt ?? '' })
    } catch {
      setParking({ data: [], state: 'error', fetchedAt: '' })
    }
  }, [])

  const loadFacility = useCallback(async () => {
    setFacility((prev) => ({ ...prev, state: 'loading' }))
    try {
      const result = await fetchFacilities()
      setFacility({
        data: result.data,
        // 시설은 예시 데이터로 대신 채우지 않습니다. 받은 자료가 없으면 연결 실패로 표시합니다.
        state: result.data.length ? 'live' : 'error',
        fetchedAt: result.meta.fetchedAt ?? '',
        totalCount: result.meta.totalCount,
        received: result.meta.received,
        count: result.meta.count,
      })
    } catch {
      setFacility((prev) => ({ ...prev, data: [], state: 'error', fetchedAt: '' }))
    }
  }, [])

  useEffect(() => {
    loadBus()
    loadTrain()
  }, [loadBus, loadTrain])

  useEffect(() => {
    loadFacility()
  }, [loadFacility])

  useEffect(() => {
    loadParking(terminal)
  }, [loadParking, terminal])

  // ── 체크리스트 ────────────────────────────────────────────────────────
  const [items, setItems] = useState<ChecklistItem[]>([])
  const [checkLoading, setCheckLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [facilityQuery, setFacilityQuery] = useState('')

  useEffect(() => {
    setItems(readStored())
    setCheckLoading(false)
  }, [])

  const save = useCallback((next: ChecklistItem[]) => {
    setItems(next)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      setMessage('check.msgSaveFailed')
    }
  }, [])

  const toggle = useCallback(
    (item: ChecklistItem) => save(items.map((x) => (x.id === item.id ? { ...x, completed: !x.completed } : x))),
    [items, save],
  )

  const remove = useCallback((id: number) => save(items.filter((x) => x.id !== id)), [items, save])

  const add = useCallback(
    (title: string) => {
      const nextTitle = title.trim()
      if (!nextTitle) {
        setMessage('check.msgEmpty')
        return
      }
      if (items.some((item) => item.title === nextTitle)) {
        setMessage('check.msgDup')
        return
      }
      const nextId = items.reduce((max, item) => Math.max(max, item.id), 0) + 1
      save([...items, { id: nextId, title: nextTitle, helper: '', completed: false }])
      setMessage('')
    },
    [items, save],
  )

  const completed = useMemo(() => items.filter((x) => x.completed).length, [items])
  const rate = items.length ? Math.round((completed / items.length) * 100) : 0

  // 헤더 배지는 실제 응답 상태를 그대로 반영합니다(실시간 / 예시 / 연결 실패 / 불러오는 중).
  // 헤더 배지는 실시간으로 바뀌는 운행·주차·버스 상태만 반영합니다.
  // 시설정보는 원본이 월 1회 갱신되는 목록이라 '실시간' 배지에서 빼고, 탭 안에서 직접 상태를 보여 줍니다.
  const states = [bus.state, train.state, parking.state]
  const dataState: DataState = states.includes('error')
    ? 'error'
    : states.includes('live')
      ? 'live'
      : states.includes('loading')
        ? 'loading'
        : 'sample'

  const value: AppData = {
    tab,
    setTab,
    navAnchor: nav.anchor,
    navSeq: nav.seq,
    terminal,
    setTerminal,
    bus: { data: bus.data, state: bus.state, fetchedAt: bus.fetchedAt, reload: loadBus },
    train: {
      data: train.data,
      state: train.state,
      fetchedAt: train.fetchedAt,
      drvDt: train.drvDt,
      reload: loadTrain,
    },
    parking: { data: parking.data, state: parking.state, fetchedAt: parking.fetchedAt, reload: () => loadParking(terminal) },
    facility: {
      data: facility.data,
      state: facility.state,
      fetchedAt: facility.fetchedAt,
      totalCount: facility.totalCount,
      received: facility.received,
      count: facility.count,
      reload: loadFacility,
    },
    facilityQuery,
    setFacilityQuery,
    dataState,
    checklist: { items, loading: checkLoading, completed, rate, message, toggle, remove, add },
  }

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>
}

export function useApp(): AppData {
  const value = useContext(AppDataContext)
  if (!value) throw new Error('useApp 은 AppDataProvider 안에서만 쓸 수 있습니다.')
  return value
}

/** 분 단위 표시를 갱신하기 위한 현재 시각 훅. */
export function useNow(interval = 30000) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), interval)
    return () => window.clearInterval(id)
  }, [interval])
  return now
}
