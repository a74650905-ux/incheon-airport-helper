import { useEffect, useMemo, useState } from 'react'
import { fetchTrainSchedule, kstNowKey, Train, trainExamples } from '../services/airportData'
import { useLiveStatus } from './LiveStatus'
import { EmptyState, ErrorNotice, PanelHead, Skeleton, SourceNote } from './ui'
import { InfoIcon } from './Icons'

const KINDS = ['전체', '일반', '직행'] as const

export function TrainTab() {
  const [kind, setKind] = useState<'전체' | '일반' | '직행'>('전체')
  const [data, setData] = useState<Train[]>(trainExamples)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [example, setExample] = useState(true)
  const [fetchedAt, setFetchedAt] = useState('')
  const [drvDt, setDrvDt] = useState('')

  const load = async () => {
    setLoading(true)
    setError(false)
    try {
      const result = await fetchTrainSchedule()
      setData(result.data)
      setExample(result.example)
      setFetchedAt(result.meta.fetchedAt ?? '')
      setDrvDt(result.meta.drvDt ?? '')
    } catch {
      setError(true)
      setData(trainExamples)
      setExample(true)
      setFetchedAt('')
      setDrvDt('')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  useLiveStatus(loading ? 'loading' : error ? 'error' : example ? 'sample' : 'live')

  // 지금 이후 출발 열차만 보여줍니다. 오늘 운행이 끝났으면 마지막 10편을 남깁니다.
  const upcoming = useMemo(() => {
    const now = kstNowKey()
    const future = data.filter((t) => t.departAt >= now)
    return future.length ? future : data.slice(-10)
  }, [data])
  const ended = useMemo(() => data.filter((t) => t.departAt >= kstNowKey()).length === 0, [data])
  const rows = useMemo(() => (kind === '전체' ? upcoming : upcoming.filter((x) => x.type === kind)), [upcoming, kind])
  const nextTrain = upcoming[0]
  const dateLabel = /^\d{8}$/.test(drvDt)
    ? `${drvDt.slice(0, 4)}.${drvDt.slice(4, 6)}.${drvDt.slice(6, 8)}`
    : '오늘'

  return (
    <section className="panel" aria-label="공항철도 운행 정보">
      <PanelHead eyebrow="공항철도 운행 안내" title="공항철도" onRefresh={load} busy={loading} />

      <div className="notice">
        <InfoIcon size={18} />
        <p>
          서울역 출발 기준입니다. 직행열차는 서울역과 인천공항2터미널을 논스톱으로 운행하고, 일반열차는 1터미널에
          정차한 뒤 2터미널에서 종착합니다.
        </p>
      </div>

      <div className="chips" role="group" aria-label="열차 종류 선택">
        {KINDS.map((item) => (
          <button
            key={item}
            type="button"
            className="chip"
            aria-pressed={kind === item}
            onClick={() => setKind(item)}
          >
            {item}
          </button>
        ))}
      </div>

      <p className="date-line">
        운행일 <strong>{dateLabel}</strong>
        {!loading && !example && (
          <span className="date-sub">
            {ended ? '· 오늘 운행 종료, 마지막 열차 표시' : `· 지금 이후 ${upcoming.length}편`}
          </span>
        )}
      </p>

      {error && <ErrorNotice onRetry={load} />}

      <div className="meta-block">
        <SourceNote>
          출처: 인천국제공항공사_인천공항 공항철도 운행 정보 · 도착은 2터미널 종착 시각이며 제공되지 않는 열차는 -
        </SourceNote>
        {example ? (
          <p className="data-note" data-tone="sample">
            ※ 예시 데이터 — 실시간 연동에 실패해 예시 값으로 표시합니다.
          </p>
        ) : (
          <p className="data-note" data-tone="live">
            <span className="dot" aria-hidden="true" />
            실시간 공공데이터 연동 (인천국제공항공사)
            {fetchedAt && ` · ${fetchedAt} 기준`}
          </p>
        )}
      </div>

      {!loading && !ended && nextTrain && (
        <div className="next-departure">
          <div>
            <span className="next-label">다음 출발</span>
            <p className="next-main">
              <strong>{nextTrain.depart}</strong>
              <span className="train-no">{nextTrain.number}</span>
              <span className="type-badge" data-type={nextTrain.type}>
                {nextTrain.type}
              </span>
            </p>
          </div>
          <p className="next-meta">
            도착 {nextTrain.arrive}
            {' '}
            <br />
            {nextTrain.duration}
          </p>
        </div>
      )}

      {loading ? (
        <Skeleton rows={4} />
      ) : rows.length ? (
        <div className="timetable">
          <table>
            <colgroup>
              <col style={{ width: '27%' }} />
              <col style={{ width: '19%' }} />
              <col style={{ width: '20%' }} />
              <col style={{ width: '19%' }} />
              <col style={{ width: '15%' }} />
            </colgroup>
            <thead>
              <tr>
                <th scope="col">운행번호</th>
                <th scope="col">구분</th>
                <th scope="col" className="num">
                  출발
                </th>
                <th scope="col" className="num">
                  도착
                </th>
                <th scope="col" className="num">
                  소요
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={`${row.number}-${row.depart}`}>
                  <td className="train-no">{row.number}</td>
                  <td>
                    <span className="type-badge" data-type={row.type}>
                      {row.type}
                    </span>
                  </td>
                  <td className="num time">{row.depart}</td>
                  <td className="num time arrive">{row.arrive}</td>
                  <td className="num duration">{row.duration}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState>표시할 열차가 없습니다</EmptyState>
      )}
    </section>
  )
}
