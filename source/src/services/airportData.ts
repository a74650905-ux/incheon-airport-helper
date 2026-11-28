// 인천공항 출국 도우미 — 데이터 로딩 계층
//
// GitHub Pages처럼 백엔드가 없는 정적 호스팅에서는 공공데이터포털 인증키를 브라우저에서
// 직접 쓸 수 없습니다(키 노출 + CORS). 그래서 기본값(USE_LIVE_API = false)은 앱에 들어 있는
// 예시 데이터를 그대로 돌려주고, 화면에는 "※ 예시 데이터" 안내가 표시됩니다.
//
// 실제 API를 붙일 때: 백엔드(프록시)를 하나 두고 아래 API_BASE 를 그 주소로 바꾼 뒤
// USE_LIVE_API 를 true 로 바꿉니다. 각 fetch 함수의 live 분기는 원본 그대로 남겨 두었습니다.
const API_BASE = ''
const USE_LIVE_API = false

export type BusRoute = { number: string; region: string; airportFirst: string; airportLast: string; t1First: string; t2First: string }
export type Train = { number: string; type: '일반' | '직행'; from: string; to: string; depart: string; arrive: string; duration: string }
export type Parking = { name: string; total: number; parked: number; available: number; status: '여유' | '보통' | '혼잡'; updatedAt?: string }
type ParkingRecord = { floor: string; parking: string; parkingarea: string; datetm: string; resultMsg: string }
type BusRecord = { area: string; busnumber: string; toawfirst: string; toawlast: string; t1endfirst: string; t2endfirst: string; resultMsg: string }

const api = (path: string, init?: RequestInit) =>
  fetch(API_BASE + '/api/' + path.replace(/^\/+/, ''), init)

const asNumber = (value: string) => Number(String(value).replace(/[^0-9.-]/g, '')) || 0
const statusFor = (available: number, total: number): Parking['status'] => {
  const rate = total ? available / total : 0
  if (rate >= 0.25) return '여유'
  if (rate >= 0.1) return '보통'
  return '혼잡'
}

// 예시 데이터는 원본 앱이 쓰던 공공데이터포털 예시 행(dfp_* 테이블 16·6·5건)과 같은 값입니다.
export const busExamples: BusRoute[] = [
  { number: '6001', region: '서울 명동·동대문', airportFirst: '04:30', airportLast: '20:00', t1First: '05:20', t2First: '05:00' },
  { number: '6002', region: '서울 청량리·신설동', airportFirst: '04:00', airportLast: '20:30', t1First: '05:30', t2First: '05:10' },
  { number: '6701', region: '서울 시청·광화문', airportFirst: '04:35', airportLast: '19:50', t1First: '05:15', t2First: '04:55' },
  { number: '6006', region: '서울 강남·잠실', airportFirst: '04:20', airportLast: '20:10', t1First: '05:10', t2First: '04:50' },
  { number: '4100', region: '경기 수원·영통', airportFirst: '04:40', airportLast: '19:40', t1First: '05:40', t2First: '05:20' },
  { number: '5400', region: '경기 성남·분당', airportFirst: '04:30', airportLast: '20:00', t1First: '05:35', t2First: '05:15' },
]
export const trainExamples: Train[] = [
  { number: 'A101', type: '직행', from: '서울역', to: '인천공항2터미널', depart: '06:10', arrive: '06:53', duration: '43분' },
  { number: 'K203', type: '일반', from: '서울역', to: '인천공항2터미널', depart: '06:00', arrive: '07:06', duration: '66분' },
  { number: 'K215', type: '일반', from: '홍대입구', to: '인천공항1터미널', depart: '06:22', arrive: '07:14', duration: '52분' },
  { number: 'A107', type: '직행', from: '서울역', to: '인천공항2터미널', depart: '06:50', arrive: '07:33', duration: '43분' },
  { number: 'K227', type: '일반', from: '서울역', to: '인천공항2터미널', depart: '06:48', arrive: '07:55', duration: '67분' },
]
const parkingSeed: [string, number, number][] = [
  // [터미널 주차장 이름, 주차중, 총면]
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

export async function fetchBusRoutes(): Promise<{ data: BusRoute[]; example: boolean }> {
  if (!USE_LIVE_API) return { data: busExamples, example: true }
  const response = await api('bus-routes?limit=100&offset=0')
  if (!response.ok) throw new Error('버스 정보를 불러오지 못했습니다.')
  const payload = await response.json() as { items?: BusRecord[]; example?: boolean }
  const data = (payload.items ?? []).map((item) => ({
    number: item.busnumber,
    region: item.area,
    airportFirst: item.toawfirst,
    airportLast: item.toawlast,
    t1First: item.t1endfirst,
    t2First: item.t2endfirst,
  })).filter((item) => item.number || item.region)
  return { data: data.length ? data : busExamples, example: payload.example !== false }
}

type TrainRecord = { trnNo: string; trnClsfNm: string; planDptrDttm: string; planArrvDttm: string; tmp1: string; tmp2: string }
const timeOnly = (value: string) => {
  const match = String(value).match(/(?:T|\s)(\d{2}:\d{2})/)
  return match?.[1] ?? String(value).slice(-5)
}
const durationOf = (depart: string, arrive: string) => {
  const start = new Date(depart.replace(' ', 'T')).getTime()
  const end = new Date(arrive.replace(' ', 'T')).getTime()
  const minutes = Math.round((end - start) / 60000)
  return Number.isFinite(minutes) && minutes > 0 ? `${minutes}분` : '-'
}

export async function fetchTrainSchedule(): Promise<{ data: Train[]; example: boolean }> {
  if (!USE_LIVE_API) return { data: trainExamples, example: true }
  const response = await api('train-schedule?limit=100&offset=0')
  if (!response.ok) throw new Error('철도 운행 정보를 불러오지 못했습니다.')
  const payload = await response.json() as { items?: TrainRecord[]; example?: boolean }
  const data = (payload.items ?? []).map((item) => {
    const type = item.trnClsfNm.includes('직행') ? '직행' : '일반'
    return {
      number: item.trnNo,
      type,
      from: item.tmp1 || '출발역 정보 없음',
      to: item.tmp2 || '도착역 정보 없음',
      depart: timeOnly(item.planDptrDttm),
      arrive: timeOnly(item.planArrvDttm),
      duration: durationOf(item.planDptrDttm, item.planArrvDttm),
    }
  }).filter((item) => item.number)
  return { data: data.length ? data : trainExamples, example: payload.example !== false }
}

export async function fetchParkingLots(terminal: 'T1' | 'T2'): Promise<{ data: Parking[]; example: boolean }> {
  if (!USE_LIVE_API) return { data: parkingExamplesFor(terminal), example: true }
  const response = await api('parking-passenger?limit=100&offset=0')
  if (!response.ok) throw new Error('주차 현황을 불러오지 못했습니다.')
  const payload = await response.json() as { items?: ParkingRecord[]; example?: boolean }
  const records = (payload.items ?? []).filter((item) => item.floor.includes(terminal))
  const data = records.map((item) => {
    const total = asNumber(item.parkingarea)
    const parked = asNumber(item.parking)
    const available = Math.max(0, total - parked)
    return { name: item.floor.replace(/^T[12]\s*/, ''), total, parked, available, status: statusFor(available, total), updatedAt: item.datetm }
  })
  return { data: data.length ? data : parkingExamples, example: payload.example !== false }
}
