import { useMemo, useState } from 'react'
import { BusRoute, busExamples, fetchBusRoutes } from '../services/airportData'
type Props = { terminal: 'T1' | 'T2'; setTerminal: (value: 'T1' | 'T2') => void }
export function BusTab({ terminal, setTerminal }: Props) {
  const [query, setQuery] = useState('')
  const [data, setData] = useState<BusRoute[]>(busExamples)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(false)
  const [example, setExample] = useState(true)
  const load = async () => { setLoading(true); setError(false); try { const result = await fetchBusRoutes(); setData(result.data); setExample(result.example) } catch { setError(true); setData(busExamples); setExample(true) } finally { setLoading(false) } }
  const rows = useMemo(() => data.filter((item) => `${item.number} ${item.region}`.toLowerCase().includes(query.toLowerCase())), [data, query])
  const terminalTimes = (route: BusRoute) => terminal === 'T1'
    ? [{ label: 'T1 종점행 첫차', value: route.t1First, active: true }, { label: 'T2 종점행 첫차', value: route.t2First, active: false }]
    : [{ label: 'T2 종점행 첫차', value: route.t2First, active: true }, { label: 'T1 종점행 첫차', value: route.t1First, active: false }]
  return <section className="tab-panel" aria-label="공항버스 정보"><div className="section-head"><div><p className="eyebrow">출국 교통 안내</p><h2>공항버스</h2></div><button className="outline-button" onClick={load} disabled={loading}>↻ 새로고침</button></div><div className="toggle-row" aria-label="터미널 선택">{(['T1','T2'] as const).map((item) => <button key={item} className={terminal === item ? 'segment active' : 'segment'} onClick={() => setTerminal(item)}>{item} {item === 'T1' ? '제1터미널' : '제2터미널'}</button>)}</div><label className="field-label" htmlFor="bus-search">지역·노선 검색 <span>필수</span></label><input id="bus-search" className="search-input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="버스번호 또는 운항지역을 입력하세요" />{error && <div className="error-box">데이터를 불러오지 못했어요 <button onClick={load}>다시 시도</button></div>}<div className="table-caption">출처: 인천국제공항공사_버스정보_인천국제공항 버스 정보 · 기준일: 화면 열람 시점</div>{example && <p className="example-note">※ 예시 데이터 — 인증키 연결 전에는 실제 운행 정보와 다를 수 있습니다.</p>}{loading ? <Skeleton /> : <div className="bus-route-list">{rows.length ? rows.map((r) => <article className="bus-route-card" key={r.number}><div className="bus-route-title"><strong className="tabular">{r.number}</strong><span>{r.region}</span></div><dl><div><dt>공항행 첫차</dt><dd className="tabular">{r.airportFirst}</dd></div><div><dt>공항행 막차</dt><dd className="tabular">{r.airportLast}</dd></div>{terminalTimes(r).map((time) => <div key={time.label} className={time.active ? 'terminal-time selected' : 'terminal-time muted'}><dt>{time.label}{time.active && <span>선택</span>}</dt><dd className="tabular">{time.value}</dd></div>)}</dl></article>) : <div className="empty-card">연결된 데이터가 없습니다</div>}</div>}</section>
}
function Skeleton(){ return <div className="skeleton-list">{[1,2,3].map(i => <div className="skeleton" key={i} />)}</div> }
