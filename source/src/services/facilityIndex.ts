// 시설정보 원문(lcnm)에서 탑승구 번호와 체크인 카운터 글자를 뽑아 두는 도우미.
//
// 원문 표기가 제각각이라(‘3층 면세지역 209번 게이트 부근’, ‘3층 일반지역 체크인카운터 J-K 사이’,
// ‘3층 일반지역 L체크인카운터 인근’) 정규식 두 벌로 번호·글자만 뽑고, 화면에는 원문 위치를 그대로 보여 줍니다.
import type { Facility } from './airportData'

const GATE_PATTERN = /(\d{1,3})\s*번\s*게이트/g
const COUNTER_PATTERN = /([A-Z])\s*(?:[-–~]\s*([A-Z]))?\s*(?:체크인)?\s*카운터/g
const COUNTER_AFTER = /카운터\s*([A-Z])(?:\s*[-–~]\s*([A-Z]))?/g

export function gatesIn(loc: string): number[] {
  const found = new Set<number>()
  for (const match of loc.matchAll(GATE_PATTERN)) {
    const value = Number(match[1])
    if (Number.isFinite(value) && value > 0 && value < 1000) found.add(value)
  }
  return Array.from(found)
}

export function countersIn(loc: string): string[] {
  const found = new Set<string>()
  for (const pattern of [COUNTER_PATTERN, COUNTER_AFTER]) {
    for (const match of loc.matchAll(pattern)) {
      const from = match[1]
      const to = match[2]
      if (from) found.add(from)
      if (to && from && to.charCodeAt(0) - from.charCodeAt(0) === 1) found.add(to)
    }
  }
  return Array.from(found)
}

export type TerminalIndex = {
  gates: number[]
  counters: string[]
  byGate: Map<number, Facility[]>
  byCounter: Map<string, Facility[]>
}

export type FacilityIndex = Record<string, TerminalIndex>

/** 시설 목록을 터미널별 게이트·카운터 색인으로 만듭니다. */
export function buildFacilityIndex(facilities: Facility[]): FacilityIndex {
  const index: FacilityIndex = {}
  const bucket = (terminal: string): TerminalIndex => {
    if (!index[terminal]) {
      index[terminal] = { gates: [], counters: [], byGate: new Map(), byCounter: new Map() }
    }
    return index[terminal]
  }

  for (const facility of facilities) {
    if (!facility.terminal || !facility.loc) continue
    const entry = bucket(facility.terminal)
    for (const gate of gatesIn(facility.loc)) {
      const list = entry.byGate.get(gate) ?? []
      list.push(facility)
      entry.byGate.set(gate, list)
    }
    for (const counter of countersIn(facility.loc)) {
      const list = entry.byCounter.get(counter) ?? []
      list.push(facility)
      entry.byCounter.set(counter, list)
    }
  }

  for (const entry of Object.values(index)) {
    entry.gates = Array.from(entry.byGate.keys()).sort((a, b) => a - b)
    entry.counters = Array.from(entry.byCounter.keys()).sort()
  }
  return index
}

/**
 * 고른 게이트·카운터에 적힌 시설을 가까운 순서로 돌려줍니다.
 * 게이트는 정확히 같은 번호를 먼저, 없으면 ±1~2번까지 넓혀서 찾습니다.
 */
export function facilitiesNear(
  index: FacilityIndex,
  terminal: string,
  options: { gate?: number | null; counter?: string | null; limit?: number },
): { items: Facility[]; usedGate?: number; widened: boolean } {
  const entry = index[terminal]
  const limit = options.limit ?? 6
  if (!entry) return { items: [], widened: false }

  const picked: Facility[] = []
  const seen = new Set<string>()
  const push = (list: Facility[] = []) => {
    for (const facility of list) {
      if (seen.has(facility.sn)) continue
      seen.add(facility.sn)
      picked.push(facility)
      if (picked.length >= limit) return
    }
  }

  if (options.gate) {
    const exact = entry.byGate.get(options.gate)
    if (exact && exact.length) {
      push(exact)
      return { items: picked, usedGate: options.gate, widened: false }
    }
    // 바로 옆 게이트에 적힌 시설까지 넓혀서 보여 줍니다(같은 구역 안내).
    for (const distance of [1, 2]) {
      for (const candidate of [options.gate - distance, options.gate + distance]) {
        const list = entry.byGate.get(candidate)
        if (list && list.length) {
          push(list)
          if (picked.length >= limit) return { items: picked, usedGate: candidate, widened: true }
        }
      }
    }
  }

  if (options.counter) {
    push(entry.byCounter.get(options.counter))
  }
  return { items: picked, usedGate: options.gate ?? undefined, widened: false }
}

// 공공데이터 영문 분류명이 비어 있는 항목(1,003곳 중 기타시설 136·교통시설 20·출입국시설 8 등)만
// 아래 표로 영문을 채웁니다. 표에 없는 값은 국문을 그대로 보여 줍니다(추측해서 새 이름을 만들지 않음).
const CATEGORY_EN: Record<string, string> = {
  기타시설: 'Other facilities',
  교통시설: 'Transport',
  출입국시설: 'Immigration',
  문화예술시설: 'Arts & culture',
  체크인카운터: 'Check-in counter',
  주차장: 'Parking',
  버스승차장: 'Bus stop',
  버스매표소: 'Bus ticket office',
  환승장: 'Transfer area',
  판판면세점입국장: 'Arrivals duty-free',
}

export function categoryText(ko: string, en: string | undefined, lang: 'ko' | 'en'): string {
  if (!ko) return ''
  if (lang === 'ko') return ko
  return en || CATEGORY_EN[ko] || ko
}

/** 언어에 맞는 시설 이름·위치. 영문 값이 없으면 국문을 그대로 씁니다. */
export function facilityName(facility: Facility, lang: 'ko' | 'en'): string {
  return lang === 'en' ? facility.nameEn || facility.name : facility.name
}

export function facilityLoc(facility: Facility, lang: 'ko' | 'en'): string {
  if (lang === 'ko') return facility.loc
  // 공공데이터 영문 위치는 쉼표 뒤 띄어쓰기가 빠진 곳이 있습니다('Terminal 2,Check-In Hall').
  return facility.locEn ? facility.locEn.replace(/,(?=\S)/g, ', ') : facility.loc
}

export function facilityCategory(facility: Facility, lang: 'ko' | 'en'): string {
  return (
    categoryText(facility.scat, facility.scatEn, lang) ||
    categoryText(facility.mcat, facility.mcatEn, lang) ||
    ''
  )
}

/** 터미널·용도에 맞는 시설 하나를 고릅니다(약국 등). 출국층(F3)을 먼저 봅니다. */
export function findFacility(
  facilities: Facility[],
  terminal: string,
  keywords: string[],
  preferredFloor = 'F3',
  preferDuty?: 'Y' | 'N',
): Facility | null {
  const pool = facilities.filter((item) => item.terminal === terminal)
  const hit = (item: Facility) => {
    const haystack = [item.name, item.scat, item.mcat, item.item, item.nameEn, item.scatEn, item.mcatEn, item.itemEn]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
    return keywords.some((keyword) => haystack.includes(keyword.toLowerCase()))
  }
  const matches = pool.filter(hit)
  if (!matches.length) return null
  if (preferDuty) {
    const exact = matches.find((item) => item.floor === preferredFloor && item.duty === preferDuty)
    if (exact) return exact
    const dutyOnly = matches.find((item) => item.duty === preferDuty)
    if (dutyOnly) return dutyOnly
  }
  return matches.find((item) => item.floor === preferredFloor) ?? matches[0]
}
