// '공항 출발 전 준비 (제휴 안내)' 카드 섹션
//
// 세시간전(3hoursahead.com) 스튜디오에서 발급한 실제 제휴 단축 링크 3종을 연결했습니다.
// url 이 빈 카드는 '준비 중' 상태로 표시되고, 누를 수 없는 안내 카드로 남습니다.
// 링크를 바꿀 때는 PARTNER_LINKS 의 url 만 교체하면 됩니다.
import type { ComponentType } from 'react'
import { ArrowUpRightIcon, InfoIcon, LoungeIcon, SignalIcon, TrainIcon } from './Icons'

type Partner = { id: 'lounge' | 'train' | 'esim'; title: string; desc: string; url: string }

const PARTNER_ICONS: Record<Partner['id'], ComponentType<{ size?: number }>> = {
  lounge: LoungeIcon,
  train: TrainIcon,
  esim: SignalIcon,
}

const PARTNER_LINKS: Partner[] = [
  {
    id: 'lounge',
    title: '공항 라운지',
    desc: '인천·김포·김해 공항 라운지 1인 이용권',
    url: 'https://3ha.in/r/974294',
  },
  {
    id: 'train',
    title: '직통열차',
    desc: '서울역 ↔ 인천공항 AREX 직통열차 편도',
    url: 'https://3ha.in/r/974313',
  },
  {
    id: 'esim',
    title: '해외 eSIM',
    desc: '전세계 130여 개국 데이터 eSIM',
    url: 'https://3ha.in/r/974302',
  },
]

export function PartnersSection() {
  return (
    <section className="partners" aria-labelledby="partner-title">
      <div className="partners-head">
        <p className="eyebrow">제휴 안내</p>
        <h2 id="partner-title">공항 출발 전 준비</h2>
      </div>
      <p className="partner-disclosure">
        <InfoIcon size={15} />
        <span>
          이 영역은 제휴 링크 안내입니다. 링크를 통해 예약·구매하시면 일정액의 수수료를 받을 수 있으며, 이용 가격은
          같습니다.
        </span>
      </p>
      <ul className="partner-list">
        {PARTNER_LINKS.map((item) => {
          const Glyph = PARTNER_ICONS[item.id]
          return (
            <li key={item.id}>
              {item.url ? (
                <a className="partner-card" href={item.url} target="_blank" rel="noopener noreferrer sponsored">
                  <span className="partner-icon" aria-hidden="true">
                    <Glyph size={22} />
                  </span>
                  <span className="partner-text">
                    <strong>{item.title}</strong>
                    <small>{item.desc}</small>
                  </span>
                  <span className="partner-go">
                    바로가기
                    <ArrowUpRightIcon size={14} />
                  </span>
                </a>
              ) : (
                <div className="partner-card pending" aria-disabled="true">
                  <span className="partner-icon" aria-hidden="true">
                    <Glyph size={22} />
                  </span>
                  <span className="partner-text">
                    <strong>{item.title}</strong>
                    <small>{item.desc}</small>
                  </span>
                  <span className="partner-state">준비 중</span>
                </div>
              )}
            </li>
          )
        })}
      </ul>
      <p className="partner-note">예약·결제 조건 및 환불 규정은 이동한 제휴사 페이지에서 확인해 주세요.</p>
    </section>
  )
}
