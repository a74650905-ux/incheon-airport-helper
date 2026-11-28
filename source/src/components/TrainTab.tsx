// 공항철도 — 가까운 15편부터 보여 주고 '전체 보기'로 펼칩니다.
import { useEffect, useMemo, useState } from 'react'
import { kstNowKey } from '../services/airportData'
import { useApp, useNow } from '../state/appData'
import type { DataState } from '../state/appData'
import { EmptyState, ErrorNotice, PanelHead, Skeleton, SourceNote } from './ui'

const KINDS = ['전체', '일반', '직행'] as const
const BASE_COUNT = 15

const STATUS_TEXT: Record<DataState, string> = {
  loading: '불러오는 중',
  live: '실시간 공공데이터',
  sample: '예시 데이터',
  error: '실시간 연동 실패',
}

export function TrainTab() {
  const { train } = useApp()
  const [kind, setKind] = useState<'전체' | '일반' | '직행'>('전체')
  const [expanded, setExpanded] = useState(false)
  const now = useNow(30000)

  // 필터를 바꾸면 다시 15편부터 보여 줍니다.
  useEffect(() => {
    setExpanded(false)
  }, [kind])

  const upcoming = useMemo(() => {
    const nowKey = kstNowKey()
    const future = train.data.filter((t) => t.departAt >= nowKey)
    return future.length ? future : train.data.slice(-10)
  }, [train.data, now])

  const ended = useMemo(() => train.data.filter((t) => t.departAt >= kstNowKey()).length === 0, [train.data, now])
  const rows = useMemo(() => (kind === '전체' ? upcoming : upcoming.filter((x) => x.type === kind)), [upcoming, kind])
  const visible = expanded ? rows : rows.slice(0, BASE_COUNT)

  const dateLabel = /^\d{8}$/.test(train.drvDt)
    ? `${train.drvDt.slice(0, 4)}.${train.drvDt.slice(4, 6)}.${train.drvDt.slice(6, 8)}`
    : '오늘'

  const meta = (
    <>
      <span className="dot" data-tone={train.state} aria-hidden="true" />
      {STATUS_TEXT[train.state]}
      {train.state !== 'loading' && ` · 운행일 ${dateLabel}${ended ? ' · 운행 종료' : ` · 지금 이후 ${upcoming.length}편`}`}
    </>
  )

  return (
    <section className="panel" id="panel-top" aria-label="공항철도 운행 정보">
      <PanelHead title="공항철도" meta={meta} onRefresh={train.reload} busy={train.state === 'loading'} />

      <p className="hint">
        서울역 출발 기준입니다. 직행열차는 서울역과 인천공항2터미널을 논스톱으로 운행하고, 일반열차는 1터미널에
        정차한 뒤 2터미널에서 종착합니다.
      </p>

      <div className="chip-row" role="group" aria-label="열차 종류 선택">
        {KINDS.map((item) => (
          <button
            key={item}
            type="button"
            className="chip tap"
            aria-pressed={kind === item}
            onClick={() => setKind(item)}
          >
            {item}
            <span className="chip-count">
              {item === '전체' ? upcoming.length : upcoming.filter((x) => x.type === item).length}
            </span>
          </button>
        ))}
      </div>

      {train.state === 'error' && <ErrorNotice onRetry={train.reload} />}

      {train.state === 'loading' ? (
        <Skeleton rows={5} />
      ) : rows.length ? (
        <>
          <div className="timetable">
            <table>
              <colgroup>
                <col style={{ width: '28%' }} />
                <col style={{ width: '18%' }} />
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
                {visible.map((row, index) => (
                  <tr key={`${row.number}-${row.depart}`} data-next={index === 0 && kind === '전체' ? 'true' : undefined}>
                    <td className="train-cell">
                      <span className="train-no">{row.number}</span>
                      {index === 0 && kind === '전체' && <span className="next-tag">다음</span>}
                    </td>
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

          {rows.length > BASE_COUNT && (
            <button type="button" className="more-btn tap" onClick={() => setExpanded((v) => !v)} aria-expanded={expanded}>
              {expanded ? '접기' : `전체 ${rows.length}편 보기`}
            </button>
          )}
        </>
      ) : (
        <EmptyState>표시할 열차가 없습니다</EmptyState>
      )}

      <div className="panel-foot">
        <SourceNote>
          출처: 인천국제공항공사_인천공항 공항철도 운행 정보 · 도착은 2터미널 종착 시각이며 제공되지 않는 열차는 -
        </SourceNote>
        {(train.state === 'sample' || train.state === 'error') && (
          <p className="data-note" data-tone="sample">
            ※ 예시 데이터 — 실시간 연동에 실패해 예시 값으로 표시합니다.
          </p>
        )}
      </div>
    </section>
  )
}
