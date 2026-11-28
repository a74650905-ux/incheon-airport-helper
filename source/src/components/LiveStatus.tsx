// 화면 상단의 '실시간 연동 상태' 배지.
// 각 탭이 실제로 받아온 결과(실시간/예시/실패/로컬)를 그대로 올려 보내므로,
// 배지가 실제 상태와 다른 말을 하지 않습니다.
import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

export type LiveState = 'idle' | 'loading' | 'live' | 'sample' | 'error' | 'local'

const LABELS: Record<LiveState, string> = {
  idle: '대기',
  loading: '불러오는 중',
  live: '실시간 공공데이터',
  sample: '예시 데이터',
  error: '연결 실패',
  local: '이 브라우저에 저장',
}

const LiveStatusContext = createContext<{ state: LiveState; report: (state: LiveState) => void }>({
  state: 'idle',
  report: () => {},
})

export function LiveStatusProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<LiveState>('idle')
  const value = useMemo(() => ({ state, report: setState }), [state])
  return <LiveStatusContext.Provider value={value}>{children}</LiveStatusContext.Provider>
}

/** 현재 탭의 데이터 상태를 헤더 배지로 올립니다. */
export function useLiveStatus(state: LiveState) {
  const { report } = useContext(LiveStatusContext)
  useEffect(() => {
    report(state)
  }, [state, report])
}

export function LiveBadge() {
  const { state } = useContext(LiveStatusContext)
  return (
    <p className="live-badge" data-state={state} role="status">
      <span className="live-dot" aria-hidden="true" />
      <span>{LABELS[state]}</span>
    </p>
  )
}
