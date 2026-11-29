// 하단 공통 푸터 — 공공데이터 · 날씨 출처 표기
import { useI18n } from '../i18n'

export function SiteFooter() {
  const { t } = useI18n()
  return (
    <footer className="site-footer">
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
