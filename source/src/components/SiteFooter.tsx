// 하단 공통 푸터 — 공공데이터 · 날씨 출처 표기 + 영문 여행 가이드(Korea Travel Hub) 연결
import { useI18n } from '../i18n'
import { ArrowUpRightIcon } from './Icons'

export function SiteFooter() {
  const { t } = useI18n()
  return (
    <footer className="site-footer">
      {/* 한국을 찾는 외국인 친구에게 보내는 영문 가이드 — 모든 탭 하단에서 한 줄로 안내합니다. */}
      <a
        className="footer-travel"
        href="https://korea-travel-hub.pages.dev/"
        target="_blank"
        rel="noopener noreferrer"
      >
        <span className="footer-travel-text">
          <strong>Korea Travel Hub</strong>
          <span>{t('footer.travelDesc')}</span>
        </span>
        <ArrowUpRightIcon size={12} />
      </a>

      <p className="footer-source">{t('footer.source')}</p>
      <p>{t('footer.body')}</p>
      <p>
        Data from{' '}
        <a href="https://www.met.no/en" target="_blank" rel="noopener noreferrer">
          MET Norway
        </a>{' '}
        (CC BY 4.0 ·{' '}
        <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">
          {t('footer.licence')}
        </a>
        ) — {t('footer.weather')}
      </p>
      <p>{t('footer.privacy')}</p>
    </footer>
  )
}
