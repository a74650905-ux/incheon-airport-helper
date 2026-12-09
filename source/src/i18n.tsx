// 한/영 전환 — 화면에 나오는 모든 문장을 한 곳에서 관리합니다.
// · 기본은 한국어(ko), 언어 선택은 이 브라우저(localStorage)에만 저장합니다.
// · 시설정보는 공공데이터의 영문 필드(lang=E)를 그대로 쓰고, 없으면 국문으로 대체합니다.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

export type Lang = 'ko' | 'en'

const STORAGE_KEY = 'incheon-airport-helper.lang.v1'

/** [한국어, English] */
type Pair = [string, string]

const STRINGS: Record<string, Pair> = {
  // ── 공통 ────────────────────────────────────────────────────────────
  'app.name': ['출국 도우미', 'Departure guide'],
  'app.tagline': ['인천공항 출국 도우미', 'Incheon Airport departure guide'],
  'common.skip': ['본문으로 바로가기', 'Skip to content'],
  'common.refresh': ['새로고침', 'Refresh'],
  'common.retry': ['다시 시도', 'Try again'],
  'common.loadFailed': ['데이터를 불러오지 못했어요.', 'Could not load this data.'],
  'common.loading': ['불러오는 중', 'Loading'],
  'common.live': ['실시간', 'Live'],
  'common.liveData': ['실시간 공공데이터', 'Live open data'],
  'common.sample': ['예시 데이터', 'Sample data'],
  'common.error': ['연결 실패', 'Offline'],
  'common.sampleNote': ['※ 예시 데이터 — 실시간 연동에 실패해 예시 값으로 표시합니다.', '※ Sample data — live data failed, showing example values.'],
  'common.more': ['더 보기', 'Show more'],
  'common.close': ['접기', 'Collapse'],
  'common.free': ['무료', 'Free'],
  'common.paid': ['유료', 'Paid'],
  'common.official': ['공식', 'Official'],
  'common.partner': ['제휴', 'Affiliate'],
  'common.openNew': ['새 창에서 열기', 'Opens in a new tab'],
  'common.criteria': ['기준일', 'As of'],
  'common.atView': ['화면 열람 시점', 'when this page was opened'],
  'common.terminal1': ['제1터미널', 'Terminal 1'],
  'common.terminal2': ['제2터미널', 'Terminal 2'],
  'common.selectTerminal': ['터미널 선택', 'Terminal'],
  'common.minutes': ['분', 'min'],
  'common.hours': ['시간', 'h'],
  'common.count': ['건', 'items'],
  'language.label': ['언어', 'Language'],

  // ── 탭 ──────────────────────────────────────────────────────────────
  'tab.home': ['홈', 'Home'],
  'tab.bus': ['공항버스', 'Bus'],
  'tab.train': ['공항철도', 'Rail'],
  'tab.parking': ['주차장', 'Parking'],
  'tab.facility': ['시설 안내', 'Facilities'],
  'tab.check': ['출국 준비', 'Prepare'],
  'tabs.aria': ['주요 메뉴', 'Main menu'],

  // ── 홈 입구(런처) ───────────────────────────────────────────────────
  'home.back': ['전체 메뉴', 'All menus'],
  'home.lead': ['원하는 메뉴를 눌러 바로 확인하세요', 'Tap a card to jump straight in'],
  'home.busDesc': ['노선 검색 · 시간표 · 승차 위치', 'Routes · timetables · stops'],
  'home.busBadge': ['{n}개 노선', '{n} routes'],
  'home.trainDesc': ['서울역 출발 · 직행/일반 배차', 'Seoul Stn · express & all-stop'],
  'home.parkingDesc': ['실시간 잔여면 · 예약 · 무료 발렛', 'Live spaces · booking · valet'],
  'home.facilityDesc': ['게이트별 시설 · 맞춤 출국 동선', 'Gate facilities · departure route'],
  'home.facilityBadge': ['{n}곳', '{n} spots'],
  'home.checkDesc': ['체크리스트 · 외투보관 · 스마트패스', 'Checklist · coat room · SmartPass'],
  'home.checkTitle': ['공항 출발 전 준비', 'Before you fly'],
  'home.checkMeta': ['{total}개 중 {done}개 완료 · {rate}%', '{done} of {total} done · {rate}%'],
  'home.checkOpen': ['전체 보기', 'Open checklist'],
  'home.weatherTitle': ['날씨 · 라운지', 'Weather · Lounge'],
  'home.weatherDesc': ['인천·도착지 14개 도시 · 라운지/eSIM', '14 cities · lounge & eSIM'],
  'home.weatherBadge': ['14개 도시', '14 cities'],
  'home.footerHint': ['실시간 공공데이터 연동 · 위 T1/T2 전환 시 모든 정보가 함께 바뀝니다', 'Live open data · Switch T1/T2 above to update all menus'],

  // ── 대시보드 ────────────────────────────────────────────────────────
  'dash.title': ['오늘의 인천공항', 'Incheon Airport today'],
  'dash.nextTrain': ['다음 공항철도', 'Next AREX train'],
  'dash.fromSeoul': ['서울역 출발', 'from Seoul Station'],
  'dash.loadingTrain': ['운행 정보를 불러오는 중', 'Loading train times'],
  'dash.parking': ['주차', 'Parking'],
  'dash.spaces': ['면', 'spaces'],
  'dash.checkingParking': ['잔여 주차면 확인 중', 'Checking parking spaces'],
  'dash.check': ['출국 준비', 'Departure prep'],
  'dash.done': ['완료', 'done'],
  'dash.remaining': ['남은 항목 {n}개', '{n} left'],
  'dash.allDone': ['모든 항목을 확인했어요', 'Everything is checked'],
  'dash.partners': ['숙소·항공 · 라운지', 'Hotels · lounge'],
  'dash.trainsEnded': ['오늘 운행 종료 · 첫차 {time}', 'Service ended · first train {time}'],
  'dash.departsNow': ['지금 출발 · {no}', 'Departing now · {no}'],
  'dash.departsIn': ['{n}분 후 출발 · 도착 {arrive}', 'in {n} min · arrives {arrive}'],
  'dash.departsInHm': ['{h}시간 {m}분 후 출발', 'in {h}h {m}m'],
  'dash.departsInH': ['{h}시간 후 출발', 'in {h}h'],
  'dash.soon': ['곧 출발', 'Departing soon'],
  'dash.openTrain': ['공항철도 탭 열기', 'Open rail tab'],
  'dash.openTrainAt': ['공항철도 다음 출발 {time}, {type}. 공항철도 탭 열기', 'Next AREX train {time}, {type}. Open rail tab'],
  'dash.openParking': ['{terminal} 주차 잔여 {n}면. 주차장 탭 열기', '{terminal} parking: {n} spaces free. Open parking tab'],
  'dash.openCheck': ['출국 준비 {done}/{total} 완료. 출국 준비 탭 열기', 'Departure prep {done}/{total} done. Open prep tab'],
  'dash.remainRate': ['잔여율 {rate}% · {n}곳', '{rate}% free · {n} areas'],
  'dash.today': ['오늘의 인천공항 요약', 'Today at Incheon Airport'],

  // ── 공항버스 ────────────────────────────────────────────────────────
  'bus.title': ['공항버스', 'Airport buses'],
  'bus.aria': ['공항버스 정보', 'Airport bus information'],
  'bus.search': ['버스번호 또는 운항지역 검색', 'Search route number or area'],
  'bus.searchAria': ['지역·노선 검색', 'Search routes'],
  'bus.filterAria': ['지역 필터', 'Filter by area'],
  'bus.all': ['전체', 'All'],
  'bus.seoul': ['서울', 'Seoul'],
  'bus.gyeonggi': ['경기', 'Gyeonggi'],
  'bus.incheon': ['인천', 'Incheon'],
  'bus.region': ['지방', 'Regions'],
  'bus.night': ['심야', 'Late night'],
  'bus.resultAll': ['전체 노선 ', 'All routes '],
  'bus.resultBucket': ['{bucket} 노선 ', '{bucket} routes '],
  'bus.resultQuery': ['‘{q}’ 검색 결과 ', 'Results for “{q}” '],
  'bus.t1First': [' · 제1터미널 종점 첫차', ' · first bus to T1'],
  'bus.t2First': [' · 제2터미널 종점 첫차', ' · first bus to T2'],
  'bus.listHeadRoute': ['노선 · 방면', 'Route · destination'],
  'bus.listHeadFirst': ['T1 / T2 종점행 첫차', 'First bus: T1 / T2'],
  'bus.toAirport': ['공항행 {first}–{last}', 'To airport {first}–{last}'],
  'bus.empty': ['조건에 맞는 노선이 없습니다', 'No routes match these filters'],
  'bus.source': ['출처: 인천국제공항공사_버스정보_인천국제공항 버스 정보 · 기준일: 화면 열람 시점', 'Source: Incheon Airport Corp. bus information (data.go.kr) · as of page load'],
  'bus.routes': ['{n}개 노선', '{n} routes'],
  'bus.atTime': ['{time} 기준', 'as of {time}'],
  'bus.every': ['약 {n}분 간격', 'about every {n} min'],
  'bus.runCount': ['하루 {n}회', '{n} runs a day'],
  'bus.noTimesShort': ['시간표 미제공', 'no timetable'],
  'bus.otherHint': ['{terminal} 시간표만 제공', '{terminal} timetable only'],
  'bus.timesLead': ['{terminal} 출발 시간표 · 평일 {n}회', '{terminal} departures · {n} weekday runs'],
  'bus.weekday': ['평일', 'Weekday'],
  'bus.weekend': ['주말·공휴일', 'Weekend / holiday'],
  'bus.sameTimes': ['평일과 동일', 'Same as weekday'],
  'bus.noTimes': ['상세 시간표 미제공(첫차·막차만 안내)', 'No full timetable (first and last bus only)'],
  'bus.otherTerminal': ['이 터미널 운행 정보가 없습니다. 위의 {terminal} 버튼을 누르면 시간표를 볼 수 있습니다.', 'No departures listed for this terminal. Switch to {terminal} above to see its timetable.'],
  'bus.partialTimes': ['※ 공공데이터에 등록된 시각만 표시합니다. 전체 시간표는 제공되지 않습니다.', '※ Only the times listed in the open data are shown; the full timetable is not provided.'],
  'bus.partialShort': ['일부 시각만', 'partial times'],
  'bus.afterMidnight': ['* 표시된 시각은 자정 이후(다음 날) 출발입니다.', '* Departs after midnight (next day).'],
  'bus.timesNote': ['공공데이터에 등록된 출발 시각입니다. 도로 상황·노선 사정에 따라 달라질 수 있으니 예매처에서 한 번 더 확인하세요.', 'Departure times as listed in the open data. Times may change with traffic and route conditions — check with the operator before you travel.'],
  'bus.timesAria': ['{route} 노선 승차 위치·경유 정류장·운수사·출발 시간표', 'Route {route}: boarding, stops, operator and departures'],
  'bus.expand': ['시간표 보기', 'Show timetable'],
  'bus.collapse': ['시간표 접기', 'Hide timetable'],
  'bus.closeDetail': ['접기', 'Collapse'],

  // 펼친 상세 상단 — 승차 위치·경유 정류장·운수사
  'bus.boarding': ['승차 위치', 'Boarding'],
  'bus.routeStops': ['경유 정류장', 'Route stops'],
  'bus.operator': ['운수사', 'Operator'],
  'bus.notProvided': ['미제공', 'Not provided'],
  'bus.stopsMore': ['{n}곳 더 보기', 'Show {n} more'],
  'bus.stopsCollapse': ['정류장 접기', 'Hide stops'],
  'bus.callOperator': ['{name} {tel} 전화 걸기', 'Call {name} at {tel}'],

  // ── 예매 바로가기 ───────────────────────────────────────────────────
  'book.title': ['예매 바로가기', 'Book a seat'],
  'book.trainOfficial': ['AREX 공식 예매', 'AREX official booking'],
  'book.trainOfficialNote': ['출발 20분 전까지 · 최대 60일 이내', 'Until 20 min before departure · up to 60 days ahead'],
  'book.trainKlook': ['직통열차 할인 예매', 'Express train deal'],
  'book.trainKlookNote': ['클룩 편도 11,500원 · 제휴 링크', 'Klook one-way ₩11,500 · affiliate'],
  'book.busTmoney': ['시외버스 통합예매', 'Intercity bus booking'],
  'book.busTmoneyNote': ['티머니 · 김해 노선 제외', 'T-money · excludes Gimhae'],
  'book.busAirport': ['공항버스 노선·예매', 'Airport bus routes'],
  'book.busAirportNote': ['인천공항 공식 안내', 'Official airport page'],
  'book.affiliateNote': ['‘제휴’ 표시된 링크로 예약하면 일정액의 수수료를 받을 수 있으며, 이용 가격은 같습니다.', 'Links marked Affiliate earn us a small commission at no extra cost to you.'],

  // ── 공항철도 ────────────────────────────────────────────────────────
  'train.title': ['공항철도', 'AREX'],
  'train.aria': ['공항철도 운행 정보', 'AREX timetable'],
  'train.hint': ['서울역 출발 기준입니다. 직행열차는 서울역과 인천공항2터미널을 논스톱으로 운행하고, 일반열차는 1터미널에 정차한 뒤 2터미널에서 종착합니다.', 'Departures from Seoul Station. Express trains run non-stop to Terminal 2; all-stop trains call at Terminal 1 first.'],
  'train.kindAria': ['열차 종류 선택', 'Train type'],
  'train.all': ['전체', 'All'],
  'train.commuter': ['일반', 'All-stop'],
  'train.express': ['직행', 'Express'],
  'train.colNo': ['운행번호', 'Train'],
  'train.colKind': ['구분', 'Type'],
  'train.colDepart': ['출발', 'Departs'],
  'train.colArrive': ['도착', 'Arrives'],
  'train.colDuration': ['소요', 'Takes'],
  'train.next': ['다음', 'Next'],
  'train.showAll': ['전체 {n}편 보기', 'Show all {n} trains'],
  'train.empty': ['표시할 열차가 없습니다', 'No trains to show'],
  'train.metaDay': ['운행일 {date}', 'Service date {date}'],
  'train.metaEnded': ['운행 종료', 'service ended'],
  'train.metaUpcoming': ['지금 이후 {n}편', '{n} upcoming'],
  'train.source': ['출처: 인천국제공항공사_인천공항 공항철도 운행 정보 · 도착은 2터미널 종착 시각이며 제공되지 않는 열차는 -', 'Source: Incheon Airport Corp. AREX operation data · arrival is the Terminal 2 time; “-” when not provided'],
  'train.today': ['오늘', 'today'],
  'train.headway': ['배차 간격', 'Headway'],
  'train.headwayOne': ['약 {n}분', 'about {n} min'],
  'train.headwayLive': ['지금 이후 출발 편 기준', 'based on the next departures'],
  'train.headwayAll': ['오늘 마지막 운행 편 기준', 'based on the last trains today'],
  'train.headwayNote': ['시간표와 실제 운행은 다를 수 있습니다.', 'Actual service may differ from the timetable.'],
  'train.headwayAria': ['열차 종류별 배차 간격', 'Headway by train type'],

  // ── 주차장 ──────────────────────────────────────────────────────────
  'parking.title': ['주차장', 'Parking'],
  'parking.aria': ['주차장 현황', 'Parking availability'],
  'parking.totalRemain': ['{terminal} 전체 잔여', '{terminal} total free'],
  'parking.spacesUnit': ['면', 'spaces'],
  'parking.remainRate': ['잔여율 {rate}%', '{rate}% free'],
  'parking.summaryMeta': ['총 {total}면 중 {parked}면 주차 중 · 기준일 {date}', '{parked} of {total} spaces occupied · as of {date}'],
  'parking.lots': ['{n}곳', '{n} areas'],
  'parking.feeTitle': ['요금 · 예약', 'Rates & booking'],
  'parking.feeShort': ['단기주차장', 'Short-term'],
  'parking.feeLong': ['장기 · 예약주차장', 'Long-term · reserved'],
  'parking.feeShortDetail': ['기본 30분 1,200원 · 추가 15분 600원 · 1일 최대 24,000원', '₩1,200 / 30 min · ₩600 / 15 min · max ₩24,000 a day'],
  'parking.feeLongDetail': ['시간당 1,000원 · 1일 최대 9,000원', '₩1,000 / hour · max ₩9,000 a day'],
  'parking.feeNote': ['최초 10분 무료(소형차). 1일 이상 세우면 장기주차장이 24,000원 → 9,000원으로 쌉니다. 단기주차장은 높이 2.1m 이하 승용차만 들어갑니다.', 'First 10 min free (cars). For a full day, long-term parking costs ₩9,000 instead of ₩24,000. Short-term is cars only, under 2.1 m.'],
  'parking.reserveOpen': ['예약은 입차 45일 전 ~ 4시간 전', 'Book from 45 days to 4 hours before entry'],
  'parking.reservePeriod': ['이용 기간 1일(24시간) ~ 30일 · 입차는 예정 4시간 전~4시간 후', 'Stay 1 day (24 h) to 30 days · enter within ±4 h of your slot'],
  'parking.reserveDeposit': ['예약보증금 10,000원(주차요금 별도, 출차 후 카드사 영업일 5일 내 승인취소)', '₩10,000 deposit (not part of the fee, refunded within 5 business days)'],
  'parking.reserveNoShow': ['예정 시각 넘겨 4시간까지 입차하지 않으면 예약이 취소되고 보증금은 돌려받지 못합니다.', 'Miss the 4-hour window and the booking is cancelled with no deposit refund.'],
  'parking.reserveBtn': ['예약하기', 'Book'],
  'parking.guideBtn': ['주차장 위치 안내', 'Parking map'],
  'parking.summaryTotal': ['총 주차면', 'Capacity'],
  'parking.summaryParked': ['주차중', 'Occupied'],
  'parking.summaryRate': ['잔여율', 'Free'],
  'parking.left': ['면 남음', 'free'],
  'parking.notOperating': ['운영하지 않음', 'Not operating'],
  'parking.empty': ['주차장 정보가 없습니다', 'No parking data'],
  'parking.source': ['출처: 인천국제공항공사_주차 정보_인천공항 여객주차장 현황 · 기준일: {date}', 'Source: Incheon Airport Corp. parking status (data.go.kr) · as of {date}'],
  'parking.guideNoteT1': ['위치·이동은 인천공항 공식 주차장 안내도 기준입니다. 장기주차장·주차타워는 공항01번 무료 셔틀(8~16분 간격, 04:30~24:00), P5 예약주차장은 공항03·04번 셔틀을 이용하며 00:00~05:00에는 셔틀 없이 도보 약 30분입니다.', 'Based on the official parking map. Long-term lots and the parking tower use free shuttle 01 (every 8–16 min, 04:30–24:00); P5 reserved parking uses shuttles 03/04, and between 00:00 and 05:00 it is a 30-minute walk.'],
  'parking.guideNoteT2': ['위치·이동은 인천공항 공식 주차장 안내도 기준입니다. 장기주차장·주차타워·예약주차장은 공항02번 무료 셔틀(24시간, 터미널까지 약 15분)로 이동합니다.', 'Based on the official parking map. Long-term lots, the parking tower and reserved parking use free shuttle 02 (24 h, about 15 min to the terminal).'],
  'parking.rateSafe': ['여유', 'Plenty'],
  'parking.rateWarn': ['보통', 'Filling'],
  'parking.rateDanger': ['혼잡', 'Full'],
  'parking.rateOff': ['미운영', 'Closed'],
  'parking.guideReservedT1': ['터미널 남서쪽 · 그랜드하얏트 앞(P5)', 'South-west of the terminal · opposite Grand Hyatt (P5)'],
  'parking.guideReservedT2': ['터미널 북동쪽 별도 구역', 'Separate area north-east of the terminal'],
  'parking.guideShort': ['여객터미널 바로 앞', 'Right in front of the terminal'],
  'parking.guideTowerT1': ['장기주차장 구역 · 터미널 남쪽', 'Long-term zone · south of the terminal'],
  'parking.guideTowerT2': ['장기주차장 남·북측 주차타워', 'South and north parking towers'],
  'parking.guideLongT1West': ['터미널 남쪽 장기주차장 서편', 'Long-term lot, south-west side'],
  'parking.guideLongT1EastEnd': ['터미널 남쪽 장기주차장 동편 남단', 'Long-term lot, south-east end'],
  'parking.guideLongT1East': ['터미널 남쪽 장기주차장 동편', 'Long-term lot, east side'],
  'parking.guideLongT2': ['터미널 동쪽 장기주차장', 'Long-term lot east of the terminal'],
  'parking.access032': ['공항03·04번 셔틀', 'Shuttle 03/04'],
  'parking.access02': ['공항02번 셔틀', 'Shuttle 02'],
  'parking.access01': ['공항01번 무료 셔틀', 'Free shuttle 01'],
  'parking.accessWalk': ['도보 연결', 'Short walk'],
  'parking.valetTitle': ['공식 주차대행(발렛파킹)', 'Official valet parking'],
  'parking.valetReserve': ['주차대행 예약', 'Book valet'],
  'parking.valetOperatorT1': ['운영사 맥서브(Maxerve) · 24시간 연중무휴', 'Operated by Maxerve · 24 h, year-round'],
  'parking.valetOperatorT2': ['운영사 아마노코리아 · 24시간 연중무휴', 'Operated by Amano Korea · 24 h, year-round'],
  'parking.valetFee': ['대행료', 'Valet fee'],
  'parking.valetFeeDetail': ['일반 20,000원 · 경차·장애인·국가유공자 10,000원', '₩20,000 · ₩10,000 for compact cars, disabled, veterans'],
  'parking.valetParkingFee': ['주차요금', 'Parking fee'],
  'parking.valetParkingFeeDetail': ['대행료와 별도 후불 · 장기주차장 1일 최대 9,000원', 'Charged separately · up to ₩9,000 a day (long-term)'],
  'parking.valetDrop': ['접수', 'Drop-off'],
  'parking.valetPickup': ['인도', 'Pick-up'],
  'parking.valetDropT1': ['단기주차장 지하 1층 A구역 15번', 'Short-term B1, zone A, no. 15'],
  'parking.valetDropT2': ['단기주차장 지하 1층 서편 110~112번', 'Short-term B1, west side, nos. 110–112'],
  'parking.valetPickupT1': ['지하 3층 A32 정산소', 'B3, A32 payment desk'],
  'parking.valetPickupT2': ['단기주차장 지하 1층 동편 210번 앞 정산실', 'Short-term B1, east side, desk by no. 210'],
  'parking.valetNote': ['실내 보관(프리미엄)을 고르면 주차요금이 단기주차장 기준 1일 최대 24,000원이 됩니다. 대행료는 그대로 20,000원입니다.', 'Indoor storage (premium) costs the short-term rate, up to ₩24,000 a day; the valet fee stays ₩20,000.'],
  'parking.valetBookBn': ['사전 예약 필수', 'Book ahead'],
  'parking.valetBookTx': [' — 공항공사 안내 기준 현장 접수는 받지 않습니다. T1 맥서브는 장애인 차량만 현장 접수합니다.', ' — the airport says walk-ins are not accepted; Maxerve takes disabled vehicles on site only.'],
  'parking.valetCrossBn': ['T1 ↔ T2 교차 이용 불가', 'No T1 ↔ T2 transfer'],
  'parking.valetCrossTx': [' — 맡긴 터미널에서만 차를 찾을 수 있습니다.', ' — collect the car at the terminal where you left it.'],
  'parking.valetRoadBn': ['3층 전면도로 주차대행 금지', 'No valet on the 3F front road'],
  'parking.valetRoadTx': [' — 호객하는 사설 주차대행은 공항공사와 무관하고 피해 보상도 되지 않습니다. 공식 접수원은 ‘공식 주차대행’ 표기가 있는 유니폼을 입습니다.', ' — solicitors outside the airport are not affiliated with it and losses are not covered. Official staff wear uniforms marked “official valet”.'],
  'parking.valetPayBn': ['정산소에서 대행료부터 결제', 'Pay the valet fee first'],
  'parking.valetPayTx': [' — 주차요금을 먼저 내면 추가 주차요금이 붙을 수 있습니다.', ' — paying the parking fee first can add extra charges.'],
  'parking.valetFreeTitle': ['제휴카드로 대행료 면제', 'Valet fee waived with partner cards'],
  'parking.valetFreeBody': ['무료 발렛은 대행료 20,000원만 면제되고 주차요금은 본인이 냅니다. 카드사마다 전월 실적과 월 무료 횟수가 다르니 출국 전 카드사 앱에서 확인하세요.', 'A free valet waives only the ₩20,000 fee; parking is still yours to pay. Spending requirements and monthly limits differ by card, so check your card app before you fly.'],
  'parking.valetBrandsT2': ['아마노코리아가 공개한 T2 기준 — 마스터카드 플래티넘·티타늄·다이아몬드·월드, 비자 플래티넘·시그니처·인피니트, JCB 플래티넘·프레스티지, 유니온페이 플래티넘·다이아몬드, 아멕스 플래티늄 이상. 국내 카드사(삼성·현대·하나·롯데·KB·BC 등) 프리미엄 상품도 포함됩니다.', 'Amano Korea lists these for T2 — Mastercard Platinum, Titanium, Diamond, World; Visa Platinum, Signature, Infinite; JCB Platinum, Prestige; UnionPay Platinum, Diamond; Amex Platinum and above. Korean issuers (Samsung, Hyundai, Hana, Lotte, KB, BC and others) are included.'],
  'parking.valetBrandsT1': ['공항공사·맥서브 안내에는 카드 목록이 없습니다. 카드사 앱에서 T1 무료 발렛 대상 카드인지 확인하고, 정산소에서 그 카드를 제시하세요.', 'The airport and Maxerve list no cards for T1. Check your card app for free valet and present that card at the payment desk.'],
  'parking.valetCall': ['문의 {phone}', 'Call {phone}'],
  'parking.valetPhoneT1': ['032-743-0124', '032-743-0124'],
  'parking.valetPhoneT2': ['032-743-0750~1', '032-743-0750 or 0751'],
  'parking.valetGuide': ['공항공사 주차대행 안내', 'Airport valet guide'],

  // ── 시설 안내 ───────────────────────────────────────────────────────
  'fac.title': ['공항 시설', 'Airport facilities'],
  'fac.aria': ['공항 시설 안내', 'Airport facility guide'],
  'fac.hint': ['여객터미널 안의 약국·환전·라운지·매장 위치를 찾아보세요. 탑승동은 제1터미널에서 셔틀트레인으로 이동합니다.', 'Find pharmacies, currency exchange, lounges and shops inside the terminal. The concourse is reached by shuttle train from Terminal 1.'],
  'fac.search': ['시설명·취급품목·분류 검색 (예: 약국, 환전)', 'Search name, item or category (e.g. pharmacy)'],
  'fac.searchAria': ['시설 검색', 'Search facilities'],
  'fac.quickAria': ['추천 검색', 'Quick search'],
  'fac.termAria': ['터미널 선택', 'Terminal'],
  'fac.zoneAria': ['구역 선택', 'Area'],
  'fac.zoneAll': ['전체', 'All'],
  'fac.zoneGeneral': ['일반지역', 'Public area'],
  'fac.zoneDuty': ['면세지역', 'Duty-free area'],
  'fac.resultPrefix': ['{term} 시설 ', '{term} facilities '],
  'fac.resultQuery': ['‘{q}’ 검색 결과 ', 'Results for “{q}” '],
  'fac.resultUnit': ['곳', 'places'],
  'fac.showing': [' · {shown}곳 표시 중', ' · showing {shown}'],
  'fac.concourse': ['탑승동', 'Concourse'],
  'fac.all': ['전체', 'All'],
  'fac.duty': ['면세지역', 'Duty-free'],
  'fac.general': ['일반지역', 'Public'],
  'fac.arrival': ['입국장', 'Arrivals'],
  'fac.hoursSeparate': ['운영시간 별도 확인', 'Hours not listed'],
  'fac.hours24': ['24시간', '24 h'],
  'fac.empty': ['조건에 맞는 시설이 없습니다', 'No facilities match these filters'],
  'fac.more': ['더 보기 (남은 {n}곳)', 'Show more ({n} left)'],
  'fac.source': ['출처: 인천국제공항공사_여객터미널 시설정보 현황 · 원본 갱신 월 1회 · 기준일 {date}', 'Source: Incheon Airport Corp. terminal facility data · updated monthly · as of {date}'],
  'fac.countNote': ['원본은 {total}건으로 표기하지만 실제로는 {received}행이 전달되고, 그중 겹친 {dup}건을 빼고 {count}곳을 보여 줍니다. 나머지는 API가 제공하지 않습니다.', 'The source lists {total} items but delivers {received} rows; after removing {dup} duplicates this app shows {count} places. The rest is not provided by the API.'],
  'fac.countNoteExact': ['원본 {total}행 중 겹친 {dup}건을 빼고 {count}곳을 보여 줍니다.', 'Showing {count} places after removing {dup} duplicates from {total} source rows.'],
  'fac.errorNote': ['※ 시설 정보를 불러오지 못했습니다. 새로고침으로 다시 시도해 주세요.', '※ Facility data could not be loaded. Try refreshing.'],
  'fac.liveLabel': ['공공데이터 연동', 'Open data'],

  // ── 터미널 모식도 ───────────────────────────────────────────────────
  'map.title': ['터미널 모식도', 'Terminal layout'],
  'map.meta': ['층별 구조와 주차장 위치를 한눈에', 'Floors and parking at a glance'],
  'map.official': ['공식 지도 열기', 'Open official map'],
  'map.officialShow': ['공식 실내지도에서 층·탑승구역을 직접 봅니다', 'See every floor and boarding area on the airport’s indoor map'],
  'map.terminalNote': ['{terminal} 기준입니다. 위쪽 T1·T2 버튼으로 터미널을 바꿉니다.', 'Showing {terminal}. Switch terminals with the T1/T2 buttons above.'],
  'map.floorF4': ['4층', '4F'],
  'map.floorF3': ['3층', '3F'],
  'map.floorF2': ['2층', '2F'],
  'map.floorF1': ['1층', '1F'],
  'map.floorB1': ['지하 1층', 'B1'],
  'map.f4Short': ['식음료·상업시설', 'Dining & shops'],
  'map.f3Short': ['체크인 · 출국장', 'Check-in & departures'],
  'map.f2Short': ['안내·편의시설', 'Information & services'],
  'map.f1Short': ['입국장 · 버스', 'Arrivals & buses'],
  'map.b1Short': ['교통센터 · 철도', 'Transport hub & rail'],
  'map.f4Desc': ['식음료와 상업시설이 모인 층입니다. 출국 전 식사나 마지막 쇼핑을 하기 좋습니다.', 'Dining and shops. Good for a meal or last-minute shopping before security.'],
  'map.f3Desc': ['항공사 체크인 카운터와 출국장(보안검색·출국심사)이 있는 출국층입니다. 수하물 위탁과 탑승권 수령도 이 층에서 합니다.', 'The departure floor: airline check-in counters, security and immigration. Bag drop and boarding passes are handled here.'],
  'map.f2Desc': ['안내데스크와 편의시설이 일부 있는 층입니다. 층 이동은 엘리베이터·에스컬레이터를 이용합니다.', 'Some information desks and services. Use the lifts or escalators to change floors.'],
  'map.f1Desc': ['입국장과 버스·택시 승강장이 있는 도착층입니다. 공항버스 매표소도 1층에 있습니다.', 'Arrivals, plus bus and taxi stands. Airport bus ticket offices are on this floor.'],
  'map.b1Desc': ['공항철도와 공항버스가 연결되는 교통센터입니다. 단기주차장이 지하로 이어집니다.', 'The transport hub linking AREX and airport buses. Short-term parking connects underground.'],
  'map.facCount': ['이 층 시설 {n}곳', '{n} facilities on this floor'],
  'map.shortParking': ['단기주차장', 'Short-term'],
  'map.shortParkingNote': ['터미널 바로 앞 · 지하 1~3층', 'Next to the terminal · B1–B3'],
  'map.longParking': ['장기주차장', 'Long-term'],
  'map.longParkingNote': ['P1~P4 · 주차타워', 'P1–P4 · parking tower'],
  'map.longParkingNoteT2': ['장기주차장 · 1구역', 'Long-term lot'],
  'map.otherCat': ['기타', 'Other'],
  'map.reservedParking': ['예약주차장', 'Reserved'],
  'map.walk': ['도보 연결', 'Walk'],
  'map.shuttle': ['무료 셔틀', 'Free shuttle'],
  'map.nearTitle': ['게이트·카운터로 가까운 시설 찾기', 'Find facilities near a gate or counter'],
  'map.nearHint': ['탑승구 번호나 체크인 카운터 글자를 고르면, 시설정보에 그 위치로 적힌 곳을 보여 줍니다.', 'Pick a gate number or check-in counter letter to see facilities listed at that spot.'],
  'map.gate': ['탑승구', 'Gate'],
  'map.counter': ['체크인 카운터', 'Check-in counter'],
  'map.gateAll': ['선택 안 함', 'None'],
  'map.gateOption': ['{n}번 게이트', 'Gate {n}'],
  'map.counterOption': ['{c} 카운터', 'Counter {c}'],
  'map.nearResult': ['{label} 인근 시설 {n}곳', '{n} facilities near {label}'],
  'map.nearEmpty': ['이 위치로 적힌 시설이 아직 없습니다. 다른 게이트나 카운터를 골라 보세요.', 'No facilities are listed at this spot yet. Try another gate or counter.'],
  'map.nearMore': ['시설 안내에서 더 보기', 'See all in Facilities'],
  'map.nearPick': ['게이트나 카운터를 고르면 가까운 시설을 찾아 드립니다.', 'Choose a gate or counter to see nearby facilities.'],
  'map.legend': ['층을 누르면 그 층 안내가 아래에 표시됩니다.', 'Tap a floor to see what is on it.'],
  'map.parkingLegend': ['주차장은 터미널과 떨어져 있어 장기주차장·주차타워는 무료 셔틀, 단기주차장은 도보로 이동합니다.', 'Parking sits apart from the terminal: long-term lots use the free shuttle, short-term parking is a short walk.'],

  // ── 스마트패스 ──────────────────────────────────────────────────────
  'sp.title': ['스마트패스 (ICN SMARTPASS)', 'SmartPass (ICN SMARTPASS)'],
  'sp.lead': ['여권·얼굴·탑승권을 한 번 등록하면 출국장과 탑승구를 얼굴인식으로 통과합니다. 등록은 무료입니다.', 'Register your passport, face and boarding pass once, then pass security and boarding gates with your face. Registration is free.'],
  'sp.step1': ['여권 스캔', 'Scan passport'],
  'sp.step2': ['얼굴 등록', 'Register face'],
  'sp.step3': ['탑승권 등록', 'Add boarding pass'],
  'sp.note1': ['안면정보(ID)는 한 번 등록으로 5년, 여권을 새로 발급받으면 다시 등록해야 합니다.', 'Your face ID lasts 5 years; re-register after a new passport.'],
  'sp.note2': ['탑승권은 출국할 때마다 등록합니다. 대한항공·아시아나항공·제주항공·진에어·에어부산·에어서울·에어프레미아·이스타항공·트리니티항공은 체크인할 때 자동 등록됩니다.', 'A boarding pass is needed for each trip. Korean Air, Asiana, Jeju Air, Jin Air, Air Busan, Air Seoul, Air Premia, Eastar Jet and Trinity Airways register it automatically at check-in.'],
  'sp.note3': ['만 7세 이상 이용할 수 있고, 14세 미만은 법정대리인 동의가 필요합니다. 법무부 자동출입국심사와는 다른 서비스입니다.', 'Available from age 7; under 14 needs a guardian’s consent. Separate from the Justice Ministry’s automated immigration.'],
  'sp.note4': ['출국장은 항공사와 관계없이 쓸 수 있지만, 탑승구는 참여 항공사 게이트에서만 됩니다. 스마트패스를 써도 여권과 탑승권은 몸에 소지하세요.', 'Security lanes are open to all registered passengers; boarding gates only for participating airlines. Keep your passport and boarding pass with you.'],
  'sp.apps': ['ICN SMARTPASS 앱 외에 KB스타뱅킹·토스·신한SOL·우리WON·하나은행·네이버페이·NH올원뱅크에서도 등록할 수 있습니다.', 'You can also register in KB Star Banking, Toss, Shinhan SOL, Woori WON, Hana, Naver Pay or NH All-One Bank.'],
  'sp.official': ['스마트패스 공식 안내', 'SmartPass official guide'],
  'sp.source': ['출처: 인천국제공항 스마트패스 안내(airport.kr) · 2026-11 확인', 'Source: Incheon Airport SmartPass guide (airport.kr) · checked Nov 2026'],

  // ── 출국 준비 체크리스트 ────────────────────────────────────────────
  'check.aria': ['출국 준비 체크리스트', 'Departure checklist'],
  'check.title': ['출국 준비', 'Departure prep'],
  'check.meta': ['{done} / {total} 완료 · 이 브라우저에만 저장됩니다', '{done} / {total} done · saved only in this browser'],
  'check.rate': ['출국 준비 완료율 {rate}%', 'Departure prep {rate}% complete'],
  'check.progressBar': ['출국 준비 완료율', 'Departure prep progress'],
  'check.doneCount': ['/ {n} 완료', '/ {n} done'],
  'check.addLabel': ['준비 항목 추가', 'Add an item'],
  'check.addPlaceholder': ['예: 여행자보험 가입 확인', 'e.g. Check travel insurance'],
  'check.add': ['추가', 'Add'],
  'check.itemDelete': ['{title} 삭제', 'Delete {title}'],
  'check.empty': ['준비 항목이 없습니다. 위에서 추가해 보세요.', 'No items yet. Add one above.'],
  'check.source': ['출처: 일반적인 출국 준비 안내 · 보조배터리 기준은 국토교통부·ICAO 국제기준(2026-04-20 시행) · 이 브라우저에만 저장됩니다', 'General departure guidance · power bank rules follow MOLIT/ICAO standards (in force 20 Apr 2026) · saved only in this browser'],
  'check.default1': ['여권 유효기간 6개월 이상 확인', 'Passport valid for 6+ months'],
  'check.default1h': ['입국 국가의 여권 유효기간 조건을 다시 확인합니다.', 'Re-check the destination’s passport validity rule.'],
  'check.default2': ['항공권·탑승권 확인', 'Check ticket and terminal'],
  'check.default2h': ['항공편명과 출발 터미널을 확인합니다.', 'Confirm flight number and departure terminal.'],
  'check.default3': ['보조배터리 기내 휴대 (최대 2개)', 'Power bank in carry-on (max 2)'],
  'check.default3h': ['1인당 2개(160Wh 이하)만 반입 가능하며, 위탁수하물·기내 충전 및 사용은 금지됩니다.', 'Only 2 per person (160Wh or less); no checked bags, no charging or use on board.'],
  'check.default4': ['액체류 100ml 이하 1L 비닐봉투', 'Liquids 100ml in a 1L bag'],
  'check.default4h': ['국제선 보안검색 기준에 맞춰 준비합니다.', 'Pack to international security rules.'],
  'check.default5': ['eSIM·로밍 준비', 'eSIM or roaming ready'],
  'check.default5h': ['현지 도착 후 통신 방법을 미리 준비합니다.', 'Set up how you will get online on arrival.'],
  'check.default6': ['환전·해외결제 카드', 'Cash and travel card'],
  'check.default6h': ['현금과 해외 사용 가능 카드를 확인합니다.', 'Check cash and a card that works abroad.'],
  'check.default7': ['위탁수하물 무게 확인', 'Checked bag weight'],
  'check.default7h': ['항공권의 무료 수하물 허용량을 확인합니다.', 'Check your free baggage allowance.'],
  'check.default8': ['외투 보관 여부 확인', 'Coat storage decided'],
  'check.default8h': ['겨울 출국 시 터미널별 코트룸·세탁소 위치와 운영시간을 미리 확인합니다.', 'In winter, check each terminal’s coat room and laundry hours.'],
  'check.default9': ['공항 2시간 전 도착', 'Arrive 2 hours early'],
  'check.default9h': ['혼잡 시간에는 더 여유 있게 출발합니다.', 'Allow more time at peak hours.'],
  'check.default10': ['스마트패스(ICN SMARTPASS) 등록', 'Register ICN SMARTPASS'],
  'check.default10h': ['여권·얼굴·탑승권을 등록하면 출국장을 얼굴인식으로 통과합니다(무료).', 'Register passport, face and boarding pass to clear security by face (free).'],
  'check.msgEmpty': ['추가할 항목을 입력해 주세요.', 'Type an item to add.'],
  'check.msgDup': ['이미 목록에 있는 항목이에요.', 'That item is already on the list.'],
  'check.msgSaveFailed': ['저장하지 못했어요. 브라우저 저장 공간을 확인해 주세요.', 'Could not save. Check your browser storage.'],

  // ── 외투 보관 ───────────────────────────────────────────────────────
  'coat.title': ['외투 보관 위치', 'Coat storage'],
  'coat.selected': ['선택', 'Selected'],
  'coat.t1Item1': ['크린업에어 (T1 세탁소)', 'Cleanup Air (T1 laundry)'],
  'coat.t1Item1Detail': ['지하 1층 서편 · 06:00~22:00 · 유료', 'B1 west · 06:00–22:00 · paid'],
  'coat.t2Item1': ['한진택배 (대한항공·아시아나 무료 코트룸)', 'Hanjin (free coat room for Korean Air / Asiana)'],
  'coat.t2Item1Detail': ['맡기는 곳 3층 1번 게이트 옆 / 찾는 곳 1층 1번 게이트 옆 · 24시간', 'Drop-off beside Gate 1 on 3F / pick-up beside Gate 1 on 1F · 24 h'],
  'coat.t2Item1Sub': ['대한항공 12.1~2.28 · 아시아나 접수 12.1~12.16 · 조건 충족 시 최장 5일 무료', 'Korean Air 1 Dec–28 Feb · Asiana 1–16 Dec · up to 5 days free when eligible'],
  'coat.t2Item2': ['크린업에어 (T2 세탁소)', 'Cleanup Air (T2 laundry)'],
  'coat.t2Item2Detail': ['교통센터 동측(버스 매표구 근처) · 유료', 'Transport hub, east side (near bus tickets) · paid'],
  'coat.note': ['항공사 무료 코트룸은 편명·운영 기간 조건이 있으므로 이용 전 항공사·매장 안내를 확인해 주세요.', 'Airline coat rooms have flight and date conditions — check with the airline or shop first.'],
  'coat.source': ['출처: 인천국제공항 편의시설 안내 · 대한항공·아시아나항공 코트룸 안내(2026-11 기준)', 'Source: airport facility guide and Korean Air/Asiana coat room notices (Nov 2026)'],

  // ── 맞춤 출국 동선 ──────────────────────────────────────────────────
  'flow.title': ['맞춤 출국 동선', 'Departure route'],
  'flow.meta': ['항공사와 도착지를 고르면 순서대로 안내합니다', 'Pick your airline and destination'],
  'flow.airline': ['항공사', 'Airline'],
  'flow.airlineSkip': ['선택 안 함', 'Not selected'],
  'flow.destination': ['도착지', 'Destination'],
  'flow.gate': ['탑승구 (선택)', 'Gate (optional)'],
  'flow.gateSkip': ['탑승권에서 확인', 'Check boarding pass'],
  'flow.build': ['동선 만들기', 'Build route'],
  'flow.reset': ['초기화', 'Reset'],
  'flow.summary': ['{airline} · {terminal} · {destination}', '{airline} · {terminal} · {destination}'],
  'flow.clearedAirline': ['{terminal}로 바꿔서 {airline} 선택을 풀었습니다. 이 터미널 항공사를 다시 골라 주세요.', 'Switched to {terminal}, so the {airline} selection was cleared — it does not depart from this terminal. Pick an airline again.'],
  'flow.terminalUnknown': ['터미널을 정하려면 위 T1·T2 버튼으로 고르세요.', 'Use the T1/T2 buttons above to set the terminal.'],
  'flow.step1': ['터미널 도착 · 체크인', 'Arrive and check in'],
  'flow.step1Detail': ['{terminal} 3층 {airline} 카운터에서 탑승권을 받고 짐을 부칩니다. 카운터 위치는 출발편 안내 전광판에 표시됩니다.', 'Get your boarding pass and drop bags at the {airline} counters on 3F, {terminal}. Counter numbers are on the departure boards.'],
  'flow.step1NoAirline': ['{terminal} 3층 항공사 카운터에서 탑승권을 받고 짐을 부칩니다. 카운터 위치는 출발편 안내 전광판에 표시됩니다.', 'Get your boarding pass and drop bags at your airline counter on 3F, {terminal}. Counter numbers are on the departure boards.'],
  'flow.step2': ['약국 · 마지막 준비물', 'Pharmacy · last essentials'],
  'flow.step2Detail': ['상비약이 필요하면 출국층 약국에 들릅니다. 약사 상담은 무료이고, 처방약은 미리 챙기는 편이 좋습니다.', 'Stop by the pharmacy on the departure floor if you need anything. Advice is free; bring regular prescriptions with you.'],
  'flow.step3': ['스마트패스 등록', 'Register SmartPass'],
  'flow.step3Detail': ['출국장 앞 키오스크나 ICN SMARTPASS 앱에서 여권·얼굴·탑승권을 등록합니다. 등록은 무료이고, 출국장은 얼굴인식으로 통과합니다.', 'Register passport, face and boarding pass at the kiosk before security or in the ICN SMARTPASS app. Free, then clear security by face.'],
  'flow.step4': ['외투 보관', 'Coat storage'],
  'flow.step4Detail': ['겨울 출국이라면 외투를 맡기고 갑니다. T2는 대한항공·아시아나 무료 코트룸(조건 충족 시)이 있고, T1은 지하 1층 크린업에어(유료)를 씁니다.', 'In winter, drop your coat first. T2 has free Korean Air/Asiana coat rooms when eligible; T1 uses Cleanup Air on B1 (paid).'],
  'flow.step5': ['보안검색 · 출국장', 'Security and immigration'],
  'flow.step5Detail': ['3층 출국장으로 이동해 보안검색과 출국심사를 받습니다. 액체류는 100ml 이하, 보조배터리는 기내에 2개까지입니다.', 'Head to the 3F departure hall for security and immigration. Liquids 100 ml or less; up to 2 power banks in carry-on.'],
  'flow.step5DetailGate': ['3층 출국장 {n}번으로 이동해 보안검색과 출국심사를 받습니다. 액체류는 100ml 이하, 보조배터리는 기내에 2개까지입니다.', 'Head to security gate {n} on 3F for security and immigration. Liquids 100 ml or less; up to 2 power banks in carry-on.'],
  'flow.checkinPlace': ['체크인 카운터 {counters}', 'Check-in counters {counters}'],
  'flow.step6': ['탑승구 이동', 'Walk to the gate'],
  'flow.step6Detail': ['면세지역으로 나와 탑승구로 이동합니다. 탑승구 번호는 탑승권과 전광판에서 확인하세요.', 'Past duty-free, walk to your gate. Check the number on your boarding pass and the screens.'],
  'flow.step6Gate': ['{n}번 탑승구로 이동합니다. 탑승구 번호는 탑승권과 전광판에서 한 번 더 확인하세요.', 'Head to Gate {n}. Double-check the number on your boarding pass and the screens.'],
  'flow.step7': ['도착지 날씨 · 환전', 'Destination weather · currency'],
  'flow.step7Detail': ['{city} 현지 날씨를 확인하고, 필요하면 출국장 안 환전소에서 소액을 바꿉니다.', 'Check the weather in {city} and, if needed, change a little cash at the exchange inside the departure area.'],
  'flow.costFree': ['무료', 'Free'],
  'flow.costPaid': ['유료', 'Paid'],
  'flow.costOptional': ['필요할 때만', 'only if needed'],
  'flow.totalTitle': ['이 동선 비용', 'Cost of this route'],
  'flow.totalValue': ['무료', 'Free'],
  'flow.totalValueT1': ['무료 (+ 외투 보관 유료)', 'Free (+ paid coat room)'],
  'flow.totalNote': ['체크인·보안검색·스마트패스·탑승구 이동은 모두 무료입니다. 외투 보관만 터미널에 따라 유료(T1 크린업에어)일 수 있습니다.', 'Check-in, security, SmartPass and walking to the gate are all free. Only coat storage may cost money (Cleanup Air in T1).'],
  'flow.facilityAt': ['{name} · {floor}', '{name} · {floor}'],
  'flow.airlineNote': ['터미널은 인천공항 취항정보(2026-11 확인) 기준입니다. 체크인 카운터·출국장은 당일 운항편 기준이라 바뀔 수 있으니 출발편 안내에서 한 번 더 확인하세요.', 'Terminals follow the airport’s airline list (checked Nov 2026). Check-in counters and security gates depend on the day’s flight — confirm on the departure boards.'],
  'flow.airlineLink': ['취항정보에서 확인', 'Airline list'],
  'flow.flightLink': ['출발편 안내', 'Departures'],
  'flow.needAirlineOrTerminal': ['항공사를 고르면 터미널과 카운터 안내까지 함께 맞춰 드립니다.', 'Pick an airline and we match the terminal and counters.'],

  // ── 날씨 ────────────────────────────────────────────────────────────
  'wx.title': ['인천공항 · 도착지 날씨', 'Incheon Airport & destination weather'],
  'wx.metaLoading': ['예보를 불러오는 중', 'Loading forecast'],
  'wx.metaHint': ['도시를 누르면 현재 날씨와 5일 예보를 봅니다', 'Tap a city for current weather and a 5-day forecast'],
  'wx.refresh': ['날씨 새로고침', 'Refresh weather'],
  'wx.cityAria': ['도시 선택', 'Choose a city'],
  'wx.fail': ['날씨 예보를 불러오지 못했어요.', 'Could not load the forecast.'],
  'wx.localTime': ['현지 {time}', 'Local {time}'],
  'wx.wind': ['바람 {dir}{speed} m/s', 'Wind {dir}{speed} m/s'],
  'wx.humidity': ['습도 {n}%', 'Humidity {n}%'],
  'wx.today': ['오늘', 'Today'],
  'wx.tomorrow': ['내일', 'Tomorrow'],
  'wx.range': ['최저 {min}도 최고 {max}도', 'Low {min}° high {max}°'],
  'wx.source': ['예보 갱신 {time} KST · 오늘 최저·최고는 지금 이후 예보 기준입니다', 'updated {time} KST · today’s low/high from the remaining forecast'],
  'wx.checking': ['확인 중', 'checking'],
  'wx.condClear': ['맑음', 'Clear'],
  'wx.condPartly': ['구름 조금', 'Partly cloudy'],
  'wx.condCloud': ['흐림', 'Cloudy'],
  'wx.condFog': ['안개', 'Fog'],
  'wx.condRain': ['비', 'Rain'],
  'wx.condSleet': ['진눈깨비', 'Sleet'],
  'wx.condSnow': ['눈', 'Snow'],
  'wx.condThunder': ['천둥·번개', 'Thunder'],

  // ── 제휴 · 푸터 ─────────────────────────────────────────────────────
  'partner.title': ['숙소 · 항공 · 라운지 · 직통열차 · eSIM', 'Hotels · flights · lounge · train · eSIM'],
  'partner.disclosure': ['이 영역은 제휴 링크 안내입니다. 링크를 통해 예약·구매하시면 일정액의 수수료를 받을 수 있으며, 이용 가격은 같습니다.', 'This section contains affiliate links. We may earn a small commission, at no extra cost to you.'],
  'partner.agoda': ['아고다 호텔', 'Agoda'],
  'partner.agodaDesc': ['전 세계 호텔·숙소 예약 (한국어)', 'Hotels and stays worldwide, in Korean'],
  'partner.trip': ['트립닷컴', 'Trip.com'],
  'partner.tripDesc': ['항공권·호텔·투어 한 번에 예약 (한국어)', 'Flights, hotels and tours, in Korean'],
  'partner.lounge': ['공항 라운지', 'Airport lounge'],
  'partner.loungeDesc': ['인천·김포·김해 공항 라운지 1인 이용권', 'Lounge pass for Incheon, Gimpo or Gimhae'],
  'partner.train': ['직통열차', 'Express train'],
  'partner.trainDesc': ['서울역 ↔ 인천공항 AREX 직통열차 편도', 'Seoul Station ↔ Incheon Airport, one way'],
  'partner.esim': ['해외 eSIM', 'Travel eSIM'],
  'partner.esimDesc': ['전세계 130여 개국 데이터 eSIM', 'Data eSIM for 130+ countries'],
  // 홈(타일 바로 아래) 컴팩트 제휴 타일 — 문구만 짧게 줄이고 링크·고지문은 아래와 같습니다.
  'partner.homeTitle': ['미리 예약해 두면 편해요', 'Worth booking ahead'],
  'partner.homeTag': ['제휴', 'Partner'],
  'partner.esimHomeDesc': ['130여 개국 · 도착 후 바로 사용', '130+ countries · use on arrival'],
  'partner.agodaHomeDesc': ['전 세계 숙소 검색', 'Hotels worldwide'],
  'partner.tripHomeDesc': ['항공·숙소·투어', 'Flights · hotels'],
  'partner.loungeHomeDesc': ['1인 입장권', '1-person pass'],
  'partner.trainHomeDesc': ['서울역 ↔ 공항', 'Seoul Stn ↔ ICN'],
  'partner.go': ['바로가기', 'Open'],
  'partner.pending': ['준비 중', 'Coming soon'],
  'partner.note': ['예약·결제 조건 및 환불 규정은 이동한 제휴사 페이지에서 확인해 주세요.', 'Check booking and refund terms on the partner page.'],
  'footer.source': ['자료 출처: 인천국제공항공사 (공공데이터포털 data.go.kr · 이용허락범위 제한 없음)', 'Source: Incheon International Airport Corporation (data.go.kr open data, no usage restrictions)'],
  'footer.travelDesc': ['외국인 친구에게 보내는 영문 가이드 · eSIM·인천공항·서울', 'First-Korea-trip guide · eSIM, airport, Seoul'],
  'footer.body': ['버스·철도·주차 정보와 여객터미널 시설정보를 인천국제공항공사 공공데이터로 받아 표시합니다. 버스·철도·주차는 통신 장애나 일시적 제공 중단 때 예시 값으로 대체되고, 시설정보는 불러오지 못하면 안내와 새로고침만 표시합니다. 실제 이용 전 인천공항 공식 안내를 확인해 주세요.', 'Bus, rail, parking and terminal facility data come from Incheon Airport’s open data. Bus, rail and parking fall back to sample values during outages; facility data shows a notice and refresh instead. Please confirm details with the airport’s official guidance before you travel.'],
  'footer.weather': ['예보는 도시 현지 시각 기준이며, 실제 날씨와 다를 수 있습니다.', 'Forecasts follow each city’s local time and may differ from actual conditions.'],
  'footer.privacy': ['로그인·개인정보 입력 없음 · 방문 통계 GA4 사용 · 체크리스트 기기 저장', 'No sign-up or personal data · GA4 analytics only · Checklist saved locally'],
  'footer.licence': ['라이선스', 'licence'],
}

/** 도시 이름(영문) — Worker 목록의 코드와 짝을 맞춥니다. */
export const CITY_EN: Record<string, string> = {
  icn: 'Incheon Airport',
  hongkong: 'Hong Kong',
  tokyo: 'Tokyo',
  osaka: 'Osaka',
  fukuoka: 'Fukuoka',
  taipei: 'Taipei',
  bangkok: 'Bangkok',
  danang: 'Da Nang',
  singapore: 'Singapore',
  bali: 'Bali',
  paris: 'Paris',
  london: 'London',
  newyork: 'New York',
  la: 'Los Angeles',
}

const fill = (text: string, vars?: Record<string, string | number>) => {
  if (!vars) return text
  return text.replace(/\{(\w+)\}/g, (whole, name: string) => (vars[name] === undefined ? whole : String(vars[name])))
}

type I18n = {
  lang: Lang
  setLang: (lang: Lang) => void
  /** 키에 맞는 문장. 사전에 없으면 키를 그대로 보여 줍니다(개발 중 확인용). */
  t: (key: string, vars?: Record<string, string | number>) => string
  /** 사용자가 입력한 값 등 사전에 없는 문자열을 언어에 맞게 고르는 도우미. */
  pick: (ko: string, en: string) => string
  number: (value: number) => string
}

const I18nContext = createContext<I18n | null>(null)

function readLang(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'en' || saved === 'ko') return saved
  } catch {
    /* 저장 공간을 못 쓰면 한국어로 시작합니다. */
  }
  return 'ko'
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => readLang())

  const setLang = useCallback((next: Lang) => {
    setLangState(next)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      /* 저장하지 못해도 이번 화면에는 반영합니다. */
    }
  }, [])

  // 화면 언어에 맞춰 문서 언어·제목도 바꿉니다(스크린리더·검색엔진).
  // 제목은 index.html 의 <title>·og:title 과 같은 문장을 씁니다 — JS 로 제목을 덮어써도 검색 결과와
  // 공유 카드의 제목이 어긋나지 않게 하기 위해서입니다.
  useEffect(() => {
    document.documentElement.lang = lang
    document.title =
      lang === 'ko'
        ? '인천공항 출국 도우미 — 공항버스·주차·출국 준비'
        : 'Incheon Airport Departure Guide — Bus & AREX times, parking, departure prep'
  }, [lang])

  const value = useMemo<I18n>(() => {
    const t = (key: string, vars?: Record<string, string | number>) => {
      const pair = STRINGS[key]
      if (!pair) return key
      return fill(lang === 'ko' ? pair[0] : pair[1], vars)
    }
    return {
      lang,
      setLang,
      t,
      pick: (ko: string, en: string) => (lang === 'ko' ? ko : en),
      number: (v: number) => new Intl.NumberFormat(lang === 'ko' ? 'ko-KR' : 'en-US').format(v),
    }
  }, [lang, setLang])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n(): I18n {
  const value = useContext(I18nContext)
  if (!value) throw new Error('useI18n 은 I18nProvider 안에서만 쓸 수 있습니다.')
  return value
}

export const LANGUAGE_KEYS = Object.keys(STRINGS)
