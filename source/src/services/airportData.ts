// 인천공항 출국 도우미 — 데이터 로딩 계층 (실시간 공공데이터 연동판)
//
// GitHub Pages 는 백엔드가 없는 정적 호스팅이라 공공데이터포털 인증키를 브라우저에 둘 수 없습니다.
// 그래서 인증키를 서버에만 보관하는 무료 프록시(Cloudflare Workers)를 두고, 이 앱은 그 프록시에서 데이터를 받습니다.
//   · 프록시: https://incheon-airport-proxy.incheon-airport-helper.workers.dev  (/api/bus, /api/train, /api/parking)
//   · 인증키는 Worker Secret(DATA_GO_KR_KEY)에만 있고 이 저장소에는 없습니다. 응답에도 포함되지 않습니다.
//   · 프록시가 장애·쿼터 초과로 실패하면 아래 예시 데이터로 안전하게 폴백합니다.
const API_BASE = 'https://incheon-airport-proxy.incheon-airport-helper.workers.dev'
const USE_LIVE_API = true

// 터미널별 출발 시간표 — 공공데이터 `t1wdayt`(평일)·`t1wt`(주말·공휴일) 같은 필드를
// '자정 기준 분' 숫자 배열로 바꿔 담습니다. 화면에서 시각으로 다시 그립니다.
// 값이 비었거나 시간표라고 보기 어려우면(예: `0000, 0000`) 빈 배열입니다.
export type BusTimetable = { weekday: number[]; weekend: number[] }
// 터미널1·터미널2 각각의 출발 시간표
// (행에 보이는 첫차는 '공항으로 오는' 시각이고, 이 시간표는 터미널에서 '나가는' 출발 시각입니다.)
export type BusRoute = {
  number: string
  region: string
  airportFirst: string
  airportLast: string
  t1First: string
  t2First: string
  fare?: string
  busClass?: string
  t1: BusTimetable
  t2: BusTimetable
  // 공항 안 승차 위치 원본(예: '1F : 7A' · 'B1F : 22, 21' · 여러 층이면 '3F : 7G, 7| 1F : 2B').
  // 화면에서는 busRideBoards() 로 층별로 나눠 보여 줍니다.
  t1Ride?: string
  t2Ride?: string
  // 경유 정류장 전체 문자열 — 공항에서 시내 방향 순서입니다.
  routeInfo?: string
  // 운수사와 전화번호(예: '한국도심공항(02-551-0077~8)'). 여러 곳이면 ', ' 로 이어 옵니다.
  operator?: string
}
export type Train = { number: string; type: '일반' | '직행'; from: string; to: string; depart: string; arrive: string; duration: string; departAt: number }
export type Parking = { name: string; total: number; parked: number; available: number; status: '여유' | '보통' | '혼잡' | '미운영'; updatedAt?: string }
// 여객터미널 시설 — 터미널(terminalid)은 P01 제1터미널 / P02 탑승동 / P03 제2터미널입니다.
// 영문 필드(…En)는 공공데이터 `lang=E` 응답을 Worker 가 sn 으로 짝지어 내려준 값입니다.
// 원본에 영문이 없거나 국문과 같으면 비어 있고, 화면은 국문으로 대체합니다.
export type Facility = {
  sn: string
  name: string
  item: string
  loc: string
  lcat: string
  mcat: string
  scat: string
  duty: 'Y' | 'N' | ''
  terminal: string
  floor: string
  hours: string
  tel: string
  arrordep: string
  nameEn?: string
  itemEn?: string
  locEn?: string
  lcatEn?: string
  mcatEn?: string
  scatEn?: string
}

type LiveMeta = { fetchedAt?: string; drvDt?: string }

type BusRecord = {
  area?: string
  busnumber?: string
  toawfirst?: string
  toawlast?: string
  t1endfirst?: string
  t1endlast?: string
  t2endfirst?: string
  t2endlast?: string
  adultfare?: string
  busclass?: string
  cpname?: string
  // 터미널별 출발 시간표(평일 · 주말/공휴일) — '0510, 0540, …' 처럼 쉼표로 구분된 4자리 시각
  t1wdayt?: string | null
  t1wt?: string | null
  t2wdayt?: string | null
  t2wt?: string | null
  // 터미널별 승차 위치·경유 정류장·운수사
  t1ridelo?: string | null
  t2ridelo?: string | null
  routeinfo?: string | null
}
type TrainRecord = { drvDt?: string; trnNo?: string; trnClsfNm?: string; stnCd?: string; stopDvsnCd?: string; planDptrDttm?: string; planArrvDttm?: string }
type ParkingRecord = { floor?: string; parking?: string; parkingarea?: string; datetm?: string }
type FacilityRecord = {
  sn?: string
  facilitynm?: string
  facilityitem?: string
  lcnm?: string
  lcategorynm?: string
  mcategorynm?: string
  scategorynm?: string
  lcduty?: string
  terminalid?: string
  floorinfo?: string
  servicetime?: string
  tel?: string
  arrordep?: string
  facilitynmEn?: string
  facilityitemEn?: string
  lcnmEn?: string
  lcategorynmEn?: string
  mcategorynmEn?: string
  scategorynmEn?: string
}

const api = (path: string) => fetch(`${API_BASE}/api/${path}`, { headers: { Accept: 'application/json' } })

const asNumber = (value: string | number | undefined) => Number(String(value ?? '').replace(/[^0-9.-]/g, '')) || 0

const statusFor = (available: number, total: number): Parking['status'] => {
  const rate = total ? available / total : 0
  if (rate >= 0.25) return '여유'
  if (rate >= 0.1) return '보통'
  return '혼잡'
}

// 공공데이터포털 버스정보 `area` 는 지역명이 아니라 코드(1~7)입니다.
const AREA_NAMES: Record<string, string> = { '1': '서울', '2': '경기', '3': '인천', '4': '강원', '5': '충청', '6': '경상', '7': '전라' }
const AREA_ORDER = ['서울', '경기', '인천', '강원', '충청', '경상', '전라']

// 공항철도 역코드는 3자리입니다(010 서울역 … 110 인천공항2터미널). 앞자리 0을 빼면 조회 결과가 0건입니다.
export const STATION_NAMES: Record<string, string> = {
  '010': '서울역', '020': '공덕', '030': '홍대입구', '040': '디지털미디어시티', '049': '마곡나루',
  '050': '김포공항', '060': '계양', '070': '검암', '075': '청라국제도시', '077': '영종', '080': '운서',
  '090': '공항화물청사', '100': '인천공항1터미널', '110': '인천공항2터미널',
}
// 앱은 '출국' 도우미이므로 서울역 출발 열차를 보여주고, 도착은 2터미널 종착 시각을 씁니다.
export const BOARD_STATION = '010'
export const AIRPORT_STATION = '110'

// 시설정보의 terminalid 는 P01·P02·P03 세 가지뿐이고, lcnm 에는 '제1교통센터' 처럼 터미널과 다른 위치도 들어 있습니다.
export const FACILITY_TERMINALS: { id: string; short: string; label: string }[] = [
  { id: 'P01', short: 'T1', label: '제1터미널' },
  { id: 'P03', short: 'T2', label: '제2터미널' },
  { id: 'P02', short: '탑승동', label: '탑승동' },
]
const TERMINAL_BY_ID: Record<string, { short: string; label: string }> = Object.fromEntries(
  FACILITY_TERMINALS.map((t) => [t.id, t]),
)
export const terminalShort = (id: string) => TERMINAL_BY_ID[id]?.short ?? '기타'
export const terminalName = (id: string) => TERMINAL_BY_ID[id]?.label ?? '인천공항'

// floorinfo 는 실데이터에서 F1~F5·B1·B2 로 옵니다(문서의 1F·1B 표기와 다름). F3 → 3층, B1 → 지하 1층.
export const floorLabel = (raw?: string) => {
  const value = String(raw ?? '').trim().toUpperCase()
  const above = value.match(/^F(\d+)$/) ?? value.match(/^(\d+)F$/)
  if (above) return `${Number(above[1])}층`
  const below = value.match(/^B(\d+)$/) ?? value.match(/^(\d+)B$/)
  if (below) return `지하 ${Number(below[1])}층`
  return value
}

// servicetime — '00:00 ~ 24:00' 은 24시간이지만, '00:00 ~ 00:00'(작품·조형물 등)과 빈 값은 운영시간이 따로 없습니다.
export const hoursLabel = (raw?: string) => {
  const value = String(raw ?? '').trim()
  if (!value) return '운영시간 별도 확인'
  const range = value.match(/^(\d{1,2}:\d{2})\s*[~\-]\s*(\d{1,2}:\d{2})$/)
  if (!range) return value
  const [, from, to] = range
  if (from === '00:00' && to === '24:00') return '24시간'
  if (from === '00:00' && to === '00:00') return '운영시간 별도 확인'
  return `${from} ~ ${to}`
}

const pad2 = (value: string) => value.padStart(2, '0')
// 공공데이터의 '0000' 은 첫차·막차 값이 비어 있다는 표시입니다(203·302 등 실측 확인).
// 00:00 첫차처럼 보이지 않도록 '-' 로 바꿉니다.
const firstLabel = (value?: string) => (String(value ?? '').trim().replace(/[^0-9]/g, '') === '0000' ? '-' : hhmm(value))
// ── 버스 출발 시간표 파싱 ────────────────────────────────────────────────
// 원본은 '0510, 0540, 0720' 처럼 쉼표로 구분된 4자리 시각입니다. 184개 노선 전체를 확인한 결과
// 구분자는 쉼표뿐이고 값은 모두 4자리 숫자지만, '2400'·'2420'처럼 자정을 넘긴 시각이 14곳에 있습니다.
// 그래서 시각을 '자정 기준 분'으로 바꿔 두고, 24시 이상 값은 1440을 더한 큰 수로 남겨 정렬이 어긋나지 않게 합니다.
// '0000, 0000'(운행 정보 없음)이나 '0440, 0440'처럼 값이 하나뿐인 행은 시간표로 쓰지 않습니다.
const parseTimetable = (raw?: string | null): number[] => {
  if (!raw) return []
  const minutes: number[] = []
  for (const part of raw.split(',')) {
    const digits = part.trim()
    if (!/^\d{4}$/.test(digits)) continue
    const hour = Number(digits.slice(0, 2))
    const minute = Number(digits.slice(2, 4))
    // 시는 24~29(자정 넘김)까지 실제로 쓰이고, 분은 60 미만이어야 합니다.
    if (hour > 30 || minute > 59) continue
    minutes.push(hour * 60 + minute)
  }
  const unique = Array.from(new Set(minutes)).sort((a, b) => a - b)
  return unique.length >= 2 ? unique : []
}

/** '자정 기준 분' → 화면용 'HH:MM'. 자정을 넘긴 시각은 00:00~04:59 로 돌려 표기합니다. */
export const busTimeLabel = (minutes: number) => {
  const value = ((minutes % 1440) + 1440) % 1440
  return `${pad2(String(Math.floor(value / 60)))}:${pad2(String(value % 60))}`
}

/** 자정을 넘겨 출발하는 시각이 있는지 — 화면에 안내 문구를 붙일 때 씁니다. */
export const hasAfterMidnight = (times: number[]) => times.some((value) => value >= 1440)

/** 시간표가 화면에 보일 만큼 있는지(자정 이후 1~2회만 있는 노선은 '일부 시각'으로 안내). */
export const hasTimetable = (table: BusTimetable) => table.weekday.length > 0 || table.weekend.length > 0

/** 두 시간표가 같은지 — 평일과 주말이 같으면 같은 목록을 두 번 그리지 않습니다. */
export const sameTimetable = (table: BusTimetable) =>
  table.weekday.length > 0 &&
  table.weekday.length === table.weekend.length &&
  table.weekday.every((value, i) => value === table.weekend[i])

// ── 승차 위치 · 경유 정류장 · 운수사 ────────────────────────────────────
// `t1ridelo`/`t2ridelo` 원본은 '1F : 7A', 'B1F : 22, 21' 처럼 '층 : 승차구' 꼴이고,
// 111·203·302 처럼 여러 층에 정차하는 노선은 '3F : 7G, 7, 2| 1F : 2B, 13B' 처럼 '|' 로 층을 잇습니다(184개 중 17개).
export type BusRideBoard = { floor: string; gates: string[] }
export const busRideBoards = (raw?: string): BusRideBoard[] => {
  const value = String(raw ?? '').trim()
  if (!value) return []
  return value
    .split('|')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      // 층 표기가 없는 값이 와도 승차구를 잃지 않도록 ':' 앞뒤를 나눠 담습니다.
      const at = part.indexOf(':')
      const floor = at > 0 ? part.slice(0, at).trim() : ''
      const gates = (at > 0 ? part.slice(at + 1) : part)
        .split(',')
        .map((gate) => gate.trim())
        .filter(Boolean)
      // '203' 처럼 같은 승차구가 두 번 오는 값이 있어(6, 6, 2, 2, 1) 순서는 두고 한 번만 남깁니다.
      return { floor, gates: Array.from(new Set(gates)) }
    })
    .filter((board) => board.floor || board.gates.length > 0)
}

// `routeinfo` 는 '인천공항2터미널, 인천공항1터미널, 수락산역(직통), …' 처럼 쉼표로 구분됩니다.
// '신사동,더리버사이드호텔' 처럼 쉼표 뒤에 띄어쓰기가 없는 값도 있어 쉼표만 기준으로 나눕니다.
export const busStops = (raw?: string): string[] => String(raw ?? '')
  .split(',')
  .map((stop) => stop.trim())
  .filter(Boolean)

// 운수사 — '한국도심공항(02-551-0077~8)' 꼴이고, 여러 곳이면 ', ' 로 이어 옵니다.
// 이름 안에 쉼표가 들어간 곳이 있어('경기,대원고속(02-3436-6366)') 쉼표+공백으로만 자릅니다.
export type BusOperator = { name: string; tel: string; dial: string }
export const busOperators = (raw?: string): BusOperator[] => {
  const value = String(raw ?? '').trim()
  if (!value) return []
  const seen = new Set<string>()
  const list: BusOperator[] = []
  for (const part of value.split(', ').map((piece) => piece.trim()).filter(Boolean)) {
    if (seen.has(part)) continue
    seen.add(part)
    // 이름 끝의 괄호가 전화번호입니다. 괄호가 없으면 이름만 있는 것으로 봅니다.
    const match = part.match(/^(.*?)\s*\(([^()]*)\)\s*$/)
    const name = (match ? match[1] : part).trim()
    const tel = match ? match[2].trim() : ''
    // tel: 링크에는 첫 번호만 겁니다('02-551-0077~8' → 02-551-0077).
    const dial = (tel.match(/\d[\d-]{6,}/) ?? [''])[0].replace(/-+$/, '')
    if (!name) continue
    list.push({ name, tel, dial })
  }
  return list
}

// 배차 간격 추정 — 4회 이상이고 3개 이상의 간격이 90분 이내일 때만 값을 냅니다.
// (하루 몇 번 다니는 시외 노선의 '약 3시간 간격' 같은 숫자를 만들지 않기 위해서입니다.)
export function busHeadway(times: number[]): number | null {
  if (times.length < 4) return null
  const gaps = times
    .slice(1)
    .map((value, i) => value - times[i])
    .filter((gap) => gap > 0 && gap <= 90)
    .sort((a, b) => a - b)
  if (gaps.length < 3) return null
  const median = gaps[Math.floor(gaps.length / 2)]
  return median <= 60 ? median : null
}

// '0450' → '04:50'
const hhmm = (value?: string) => {
  const digits = String(value ?? '').replace(/[^0-9]/g, '')
  if (digits.length !== 4) return value ? String(value) : '-'
  return `${digits.slice(0, 2)}:${digits.slice(2, 4)}`
}
// '20261128230130' → { hm: '23:01', at: epoch(ms, KST 기준 절대 시각) }
const stamp14 = (value?: string) => {
  const digits = String(value ?? '').replace(/[^0-9]/g, '')
  if (digits.length !== 14) return null
  const parts = {
    year: Number(digits.slice(0, 4)), month: Number(digits.slice(4, 6)) - 1, day: Number(digits.slice(6, 8)),
    hour: Number(digits.slice(8, 10)), minute: Number(digits.slice(10, 12)), second: Number(digits.slice(12, 14)),
  }
  return { hm: `${pad2(String(parts.hour))}:${pad2(String(parts.minute))}`, at: Date.UTC(parts.year, parts.month, parts.day, parts.hour, parts.minute, parts.second) }
}
// '20261128230653.000' → '2026-11-28 23:06'
const prettyStamp = (value?: string) => {
  const digits = String(value ?? '').replace(/[^0-9]/g, '')
  if (digits.length < 12) return undefined
  return `${digits.slice(0, 4)}-${digits.slice(4, 6)}-${digits.slice(6, 8)} ${digits.slice(8, 10)}:${digits.slice(10, 12)}`
}

// 프록시가 실패했을 때만 쓰는 예시 데이터입니다. 화면에는 '※ 예시 데이터' 로 표시됩니다.
// 예시 데이터에는 시간표를 넣지 않습니다 — 실제 값이 아닌 시각을 시간표처럼 보여 주지 않기 위해서입니다.
const noTimes: BusTimetable = { weekday: [], weekend: [] }
export const busExamples: BusRoute[] = [
  { number: '6001', region: '서울 명동·동대문', airportFirst: '04:30', airportLast: '20:00', t1First: '05:20', t2First: '05:00', t1: noTimes, t2: noTimes },
  { number: '6002', region: '서울 청량리·신설동', airportFirst: '04:00', airportLast: '20:30', t1First: '05:30', t2First: '05:10', t1: noTimes, t2: noTimes },
  { number: '6701', region: '서울 시청·광화문', airportFirst: '04:35', airportLast: '19:50', t1First: '05:15', t2First: '04:55', t1: noTimes, t2: noTimes },
  { number: '6006', region: '서울 강남·잠실', airportFirst: '04:20', airportLast: '20:10', t1First: '05:10', t2First: '04:50', t1: noTimes, t2: noTimes },
  { number: '4100', region: '경기 수원·영통', airportFirst: '04:40', airportLast: '19:40', t1First: '05:40', t2First: '05:20', t1: noTimes, t2: noTimes },
  { number: '5400', region: '경기 성남·분당', airportFirst: '04:30', airportLast: '20:00', t1First: '05:35', t2First: '05:15', t1: noTimes, t2: noTimes },
]
// 앱의 시각 비교는 '한국 시간 벽시계를 UTC 로 옮긴 값' 하나로 맞춥니다.
// (stamp14 도 같은 규칙으로 만든 절대 시각이라 서로 비교할 수 있습니다.)
export const kstNowKey = () => {
  const kst = new Date(Date.now() + 9 * 60 * 60 * 1000)
  return Date.UTC(kst.getUTCFullYear(), kst.getUTCMonth(), kst.getUTCDate(), kst.getUTCHours(), kst.getUTCMinutes(), kst.getUTCSeconds())
}
const exampleStamp = () => {
  const kst = new Date(Date.now() + 9 * 60 * 60 * 1000)
  return Date.UTC(kst.getUTCFullYear(), kst.getUTCMonth(), kst.getUTCDate(), 6, 0, 0)
}
export const trainExamples: Train[] = [
  { number: 'A101', type: '직행', from: '서울역', to: '인천공항2터미널', depart: '06:10', arrive: '06:53', duration: '43분', departAt: exampleStamp() },
  { number: 'K203', type: '일반', from: '서울역', to: '인천공항2터미널', depart: '06:00', arrive: '07:06', duration: '66분', departAt: exampleStamp() },
  { number: 'K215', type: '일반', from: '홍대입구', to: '인천공항1터미널', depart: '06:22', arrive: '07:14', duration: '52분', departAt: exampleStamp() },
  { number: 'A107', type: '직행', from: '서울역', to: '인천공항2터미널', depart: '06:50', arrive: '07:33', duration: '43분', departAt: exampleStamp() },
  { number: 'K227', type: '일반', from: '서울역', to: '인천공항2터미널', depart: '06:48', arrive: '07:55', duration: '67분', departAt: exampleStamp() },
]
const parkingSeed: [string, number, number][] = [
  ['T1 단기 지하1층', 622, 940], ['T1 단기 지하2층', 701, 870], ['T1 단기 지하3층', 514, 760],
  ['T1 장기 P1', 2603, 2840], ['T1 장기 P2', 1834, 2560], ['T1 장기 P3', 2210, 2620], ['T1 장기 P4', 1945, 2430],
  ['T1 주차타워', 1772, 1850],
  ['T2 단기 지하1층', 495, 720], ['T2 단기 지하2층', 608, 780], ['T2 단기 지상', 362, 610],
  ['T2 장기 P1', 1768, 2360], ['T2 장기 P2', 2134, 2460], ['T2 장기 P3', 2010, 2300], ['T2 장기 P4', 1690, 2140],
  ['T2 주차타워', 1120, 1360],
]
const parkingExamplesFor = (terminal: 'T1' | 'T2'): Parking[] => parkingSeed
  .filter(([name]) => name.startsWith(terminal))
  .map(([name, parked, total]) => {
    const available = Math.max(0, total - parked)
    return { name: name.replace(/^T[12]\s*/, ''), total, parked, available, status: statusFor(available, total), updatedAt: '2026-11-26 09:00' }
  })
export const parkingExamples: Parking[] = parkingExamplesFor('T1')

export async function fetchBusRoutes(): Promise<{ data: BusRoute[]; example: boolean; meta: LiveMeta }> {
  if (!USE_LIVE_API) return { data: busExamples, example: true, meta: {} }
  const response = await api('bus')
  if (!response.ok) throw new Error('버스 정보를 불러오지 못했습니다.')
  const payload = await response.json() as { ok?: boolean; items?: BusRecord[]; fetchedAt?: string }
  if (payload.ok === false) throw new Error('버스 정보를 불러오지 못했습니다.')
  const data = (payload.items ?? [])
    .filter((item) => {
      const raw = String(item.busnumber ?? '').trim()
      const info = String(item.routeinfo ?? '').trim()
      return !raw.includes('폐선') && !info.includes('폐선')
    })
    .map((item) => {
      const raw = String(item.busnumber ?? '').trim()
      // '6009(가락1동주민센터)', 'N6000(강남고속터미널(심야))' → 노선번호와 괄호 안 설명을 나눕니다.
      const parenAt = raw.indexOf('(')
      const number = (parenAt > 0 ? raw.slice(0, parenAt) : raw).trim()
      const rawDetail = parenAt > 0 ? raw.slice(parenAt + 1).replace(/\)$/, '').trim() : ''
      // 'N6000(강남고속터미널(심야))' 처럼 안쪽 괄호는 살리고, 짝이 맞지 않으면 괄호를 지웁니다.
      const detail = (rawDetail.match(/\(/g) || []).length === (rawDetail.match(/\)/g) || []).length ? rawDetail : rawDetail.replace(/[()]/g, '')
      const firstStop = String(item.routeinfo ?? '').split(',')[0]?.trim() ?? ''
      const displayDetail = detail || firstStop
      const areaName = AREA_NAMES[String(item.area ?? '')] ?? String(item.area ?? '')
      // '17000, 17000'(일반·우등 동일) 같은 값이 오므로 숫자만 뽑아 중복을 지우고 범위로 표시합니다.
      const fares = Array.from(new Set(String(item.adultfare ?? '').split(',').map((part) => Number(part.replace(/[^0-9]/g, ''))).filter((n) => n > 0)))
      return {
        number,
        region: [areaName, displayDetail].filter(Boolean).join(' · '),
        airportFirst: hhmm(item.toawfirst),
        airportLast: hhmm(item.toawlast),
        t1First: firstLabel(item.t1endfirst),
        t2First: firstLabel(item.t2endfirst),
        fare: fares.length === 0 ? '' : fares.length === 1 ? fares[0].toLocaleString() : Math.min(...fares).toLocaleString() + '~' + Math.max(...fares).toLocaleString(),
        busClass: item.busclass ?? '',
        areaName,
        t1: { weekday: parseTimetable(item.t1wdayt), weekend: parseTimetable(item.t1wt) },
        t2: { weekday: parseTimetable(item.t2wdayt), weekend: parseTimetable(item.t2wt) },
        t1Ride: String(item.t1ridelo ?? '').trim(),
        t2Ride: String(item.t2ridelo ?? '').trim(),
        routeInfo: String(item.routeinfo ?? '').trim(),
        operator: String(item.cpname ?? '').trim(),
      }
    })
    // busnumber 가 비어 있는 행은 노선을 식별할 수 없어 제외합니다.
    .filter((item) => Boolean(item.number))
    .sort((a, b) => {
      const areaDiff = AREA_ORDER.indexOf(a.areaName) - AREA_ORDER.indexOf(b.areaName)
      if (areaDiff !== 0) return areaDiff
      return a.number.localeCompare(b.number, 'ko', { numeric: true })
    })
  return { data: data.length ? data : busExamples, example: data.length === 0, meta: { fetchedAt: payload.fetchedAt } }
}

export async function fetchTrainSchedule(): Promise<{ data: Train[]; example: boolean; meta: LiveMeta }> {
  if (!USE_LIVE_API) return { data: trainExamples, example: true, meta: {} }
  const response = await api('train')
  if (!response.ok) throw new Error('철도 운행 정보를 불러오지 못했습니다.')
  const payload = await response.json() as { ok?: boolean; items?: TrainRecord[]; terminalItems?: TrainRecord[]; fetchedAt?: string; drvDt?: string }
  if (payload.ok === false) throw new Error('철도 운행 정보를 불러오지 못했습니다.')

  // 2터미널 종착 시각을 운행번호로 연결합니다. (같은 열차의 다른 정류장 행)
  const arrivalByTrain = new Map<string, string>()
  for (const row of payload.terminalItems ?? []) {
    if (row.stopDvsnCd === '4' && row.trnNo && row.planArrvDttm) arrivalByTrain.set(row.trnNo, row.planArrvDttm)
  }

  const data = (payload.items ?? [])
    // 서울역에서는 시발(1) 행이 곧 공항 방면 출발 열차입니다. 종착(4) 행은 공항에서 오는 열차라 제외합니다.
    .filter((row) => row.trnNo && row.stopDvsnCd === '1' && row.planDptrDttm)
    .map((row) => {
      const depart = stamp14(row.planDptrDttm)
      const arrival = stamp14(arrivalByTrain.get(row.trnNo as string))
      const minutes = depart && arrival ? Math.round((arrival.at - depart.at) / 60000) : 0
      return {
        number: String(row.trnNo),
        // trnClsfNm 은 'Dirc'(직행) / 'Comm'(일반) 코드로 옵니다.
        type: (row.trnClsfNm === 'Dirc' ? '직행' : '일반') as Train['type'],
        from: STATION_NAMES[row.stnCd ?? ''] ?? '서울역',
        to: STATION_NAMES[AIRPORT_STATION],
        depart: depart ? depart.hm : '-',
        arrive: arrival ? arrival.hm : '-',
        duration: minutes > 0 ? `${minutes}분` : '-',
        departAt: depart ? depart.at : 0,
      }
    })
    // 응답은 최신순이라 시간 오름차순으로 다시 정렬합니다.
    .sort((a, b) => a.departAt - b.departAt)

  return { data: data.length ? data : trainExamples, example: data.length === 0, meta: { fetchedAt: payload.fetchedAt, drvDt: payload.drvDt } }
}

// ── 공항철도 배차 간격 추정 ──────────────────────────────────────────
// 서울역 출발 시각(departAt)만으로 같은 종류 열차끼리의 간격을 계산합니다.
//   · 지금 이후 출발이 2편 이상이면 그 앞쪽 5편의 간격으로 '지금 시간대' 간격을 냅니다.
//   · 오늘 운행이 끝났으면 마지막 5편의 간격으로 대신하고, 그 사실을 화면에 밝힙니다.
// 2시간을 넘는 간격(운행 공백·자정 넘김)은 평균에서 뺍니다.
export type TrainHeadway = { minutes: number; live: boolean }
export function trainHeadway(trains: Train[], type: Train['type'], nowMs: number): TrainHeadway | null {
  const departures = trains
    .filter((item) => item.type === type && item.departAt > 0)
    .map((item) => item.departAt)
    .sort((a, b) => a - b)
  const upcoming = departures.filter((at) => at >= nowMs)
  const live = upcoming.length >= 2
  const window = live ? upcoming.slice(0, 5) : departures.slice(-5)
  const gaps = window
    .slice(1)
    .map((at, i) => Math.round((at - window[i]) / 60000))
    .filter((gap) => gap > 0 && gap <= 120)
  if (!gaps.length) return null
  gaps.sort((a, b) => a - b)
  return { minutes: gaps[Math.floor(gaps.length / 2)], live }
}

export async function fetchFacilities(): Promise<{
  data: Facility[]
  meta: LiveMeta & { totalCount: number; received: number; count: number }
}> {
  const empty = { totalCount: 0, received: 0, count: 0 }
  if (!USE_LIVE_API) return { data: [], meta: empty }
  const response = await api('facilities')
  if (!response.ok) throw new Error('시설 정보를 불러오지 못했습니다.')
  const payload = await response.json() as {
    ok?: boolean
    items?: FacilityRecord[]
    fetchedAt?: string
    totalCount?: number
    received?: number
    count?: number
  }
  if (payload.ok === false) throw new Error('시설 정보를 불러오지 못했습니다.')
  const data: Facility[] = (payload.items ?? [])
    .map((item) => {
      const record: Facility = {
        sn: String(item.sn ?? ''),
        name: String(item.facilitynm ?? '').trim(),
        item: String(item.facilityitem ?? '').trim(),
        loc: String(item.lcnm ?? '').trim(),
        lcat: String(item.lcategorynm ?? '').trim(),
        mcat: String(item.mcategorynm ?? '').trim(),
        scat: String(item.scategorynm ?? '').trim(),
        duty: (String(item.lcduty ?? '').trim() === 'Y' ? 'Y' : String(item.lcduty ?? '').trim() === 'N' ? 'N' : '') as Facility['duty'],
        terminal: String(item.terminalid ?? '').trim(),
        floor: String(item.floorinfo ?? '').trim(),
        hours: String(item.servicetime ?? '').trim(),
        tel: String(item.tel ?? '').trim(),
        arrordep: String(item.arrordep ?? '').trim(),
      }
      // 영문 값은 있을 때만 담습니다 — 없으면 화면이 국문을 그대로 씁니다.
      const nameEn = String(item.facilitynmEn ?? '').trim()
      const itemEn = String(item.facilityitemEn ?? '').trim()
      const locEn = String(item.lcnmEn ?? '').trim()
      const lcatEn = String(item.lcategorynmEn ?? '').trim()
      const mcatEn = String(item.mcategorynmEn ?? '').trim()
      const scatEn = String(item.scategorynmEn ?? '').trim()
      if (nameEn) record.nameEn = nameEn
      if (itemEn) record.itemEn = itemEn
      if (locEn) record.locEn = locEn
      if (lcatEn) record.lcatEn = lcatEn
      if (mcatEn) record.mcatEn = mcatEn
      if (scatEn) record.scatEn = scatEn
      return record
    })
    .filter((item) => item.name)
    // 같은 터미널끼리 모으고 이름순으로 — 원본은 sn 순서라 층·구역이 뒤섞여 있습니다.
    // '[경복궁면세점] …', '% 아라비카' 처럼 이름 앞에 붙은 기호는 빼고 비교해 첫 글자로 정렬합니다.
    .sort((a, b) => {
      const order = (id: string) => FACILITY_TERMINALS.findIndex((t) => t.id === id)
      const diff = order(a.terminal) - order(b.terminal)
      if (diff !== 0) return diff
      const key = (name: string) => name.replace(/^[^0-9A-Za-z가-힣]+/, '')
      return key(a.name).localeCompare(key(b.name), 'ko')
    })
  return {
    data,
    meta: {
      fetchedAt: payload.fetchedAt,
      totalCount: payload.totalCount ?? 0,
      received: payload.received ?? data.length,
      count: payload.count ?? data.length,
    },
  }
}

export async function fetchParkingLots(terminal: 'T1' | 'T2'): Promise<{ data: Parking[]; example: boolean; meta: LiveMeta }> {
  if (!USE_LIVE_API) return { data: parkingExamplesFor(terminal), example: true, meta: {} }
  const response = await api('parking')
  if (!response.ok) throw new Error('주차 현황을 불러오지 못했습니다.')
  const payload = await response.json() as { ok?: boolean; items?: ParkingRecord[]; fetchedAt?: string }
  if (payload.ok === false) throw new Error('주차 현황을 불러오지 못했습니다.')
  const records = (payload.items ?? []).filter((item) => String(item.floor ?? '').includes(terminal))
  const data = records.map((item) => {
    const total = asNumber(item.parkingarea)
    const parked = asNumber(item.parking)
    // parkingarea 가 0 이면 미운영 주차장입니다. 0 으로 나누면 혼잡도가 왜곡되므로 따로 표시합니다.
    if (total <= 0) {
      return { name: String(item.floor ?? '').replace(/^T[12]\s*/, ''), total: 0, parked, available: 0, status: '미운영' as const, updatedAt: prettyStamp(item.datetm) }
    }
    const available = Math.max(0, total - parked)
    return { name: String(item.floor ?? '').replace(/^T[12]\s*/, ''), total, parked, available, status: statusFor(available, total), updatedAt: prettyStamp(item.datetm) }
  })
  return { data: data.length ? data : parkingExamplesFor(terminal), example: data.length === 0, meta: { fetchedAt: payload.fetchedAt } }
}

// ── 세계 날씨 (Cloudflare Worker 경유 · MET Norway Locationforecast 2.0) ────
// 브라우저가 api.met.no 를 직접 부르지 않고 프록시를 거칩니다(MET 약관 권장).
// 허용 도시 목록·좌표·캐시는 Worker 에 고정되어 있고, 여기서는 코드만 보냅니다.
export type WeatherNow = {
  temperature: number | null
  symbol: string
  condition: string
  group: string
  night: boolean
  windSpeed: number | null
  windFrom: string
  humidity: number | null
  pressure: number | null
}

export type WeatherDay = {
  date: string
  weekday: string
  label: string
  min: number
  max: number
  symbol: string
  condition: string
  group: string
  night: boolean
}

export type Weather = {
  city: { code: string; name: string; country: string; timeZone: string }
  localTime: string
  now: WeatherNow
  daily: WeatherDay[]
  updatedAt: string
  fetchedAt: string
}

// 화면 칩 순서 — 서버(worker.mjs WEATHER_CITIES)의 코드와 같아야 합니다.
export const WEATHER_CITIES: { code: string; name: string }[] = [
  { code: 'icn', name: '인천공항' },
  { code: 'hongkong', name: '홍콩' },
  { code: 'tokyo', name: '도쿄' },
  { code: 'osaka', name: '오사카' },
  { code: 'fukuoka', name: '후쿠오카' },
  { code: 'taipei', name: '타이베이' },
  { code: 'bangkok', name: '방콕' },
  { code: 'danang', name: '다낭' },
  { code: 'singapore', name: '싱가포르' },
  { code: 'bali', name: '발리' },
  { code: 'paris', name: '파리' },
  { code: 'london', name: '런던' },
  { code: 'newyork', name: '뉴욕' },
  { code: 'la', name: 'LA' },
]

export async function fetchWeather(code: string): Promise<Weather> {
  const response = await api('weather?city=' + encodeURIComponent(code))
  const payload = await response.json() as (Partial<Weather> & { ok?: boolean; error?: string })
  if (!response.ok || payload.ok === false) {
    throw new Error(payload.error || '날씨 예보를 불러오지 못했습니다.')
  }
  const daily = Array.isArray(payload.daily) ? payload.daily : []
  if (!payload.city || !payload.now || daily.length === 0) {
    throw new Error('날씨 예보를 불러오지 못했습니다.')
  }
  return {
    city: payload.city,
    localTime: String(payload.localTime ?? ''),
    now: payload.now,
    daily,
    updatedAt: String(payload.updatedAt ?? ''),
    fetchedAt: String(payload.fetchedAt ?? ''),
  }
}
