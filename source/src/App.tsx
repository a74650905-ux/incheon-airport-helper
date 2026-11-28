import { useMemo, useState } from 'react'
import { BusTab } from './components/BusTab'
import { TrainTab } from './components/TrainTab'
import { ParkingTab } from './components/ParkingTab'
import { ChecklistTab } from './components/ChecklistTab'
import { SiteFooter } from './components/SiteFooter'
type Tab = 'bus'|'train'|'parking'|'check'
const tabs:{id:Tab;icon:string;label:string}[]=[{id:'bus',icon:'🚌',label:'공항버스'},{id:'train',icon:'🚄',label:'공항철도'},{id:'parking',icon:'🅿️',label:'주차장'},{id:'check',icon:'✅',label:'출국 준비'}]
export default function App(){const [active,setActive]=useState<Tab>('bus');const [busTerminal,setBusTerminal]=useState<'T1'|'T2'>('T1');const [parkingTerminal,setParkingTerminal]=useState<'T1'|'T2'>('T1');const today=useMemo(()=>new Intl.DateTimeFormat('ko-KR',{month:'long',day:'numeric',weekday:'short'}).format(new Date()),[])
 return <div className="app-shell"><header className="top-header"><p>출국 편의 정보</p><h1>✈️ 인천공항 출국 도우미</h1><time>{today}</time></header><main><nav className="steps" aria-label="이용 단계"><span className="current">1 교통</span><i>→</i><span>2 주차</span><i>→</i><span>3 준비</span></nav>{active==='bus'&&<BusTab terminal={busTerminal} setTerminal={setBusTerminal}/>} {active==='train'&&<TrainTab/>} {active==='parking'&&<ParkingTab terminal={parkingTerminal} setTerminal={setParkingTerminal}/>} {active==='check'&&<ChecklistTab/>}<SiteFooter/></main><nav className="bottom-tabs" aria-label="주요 메뉴">{tabs.map(tab=><button key={tab.id} className={active===tab.id?'active':''} onClick={()=>setActive(tab.id)}><span>{tab.icon}</span>{tab.label}</button>)}</nav></div>}
