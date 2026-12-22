import { gherbalDashboardUrl } from '../data/constants.js';
import { useLocale, useT } from '../i18n/i18n.js';
import { Link, parsePath, usePathname } from '../router.jsx';

/**
 * The thin navy strip at the very top of every page: the language switch
 * (same page, other language) and a link to Gherbal's own dashboard.
 */
export function Strip() {
  const locale = useLocale();
  const t = useT();
  const { page } = parsePath(usePathname());
  const otherLocale = locale === 'en' ? 'ar' : 'en';

  return (
    <div className="strip">
      <div className="wrap strip-inner">
        <Link
          className="strip-link strip-lang"
          to={page}
          locale={otherLocale}
          lang={otherLocale}
          hrefLang={otherLocale}
          aria-label={t('nav.otherLanguageLabel')}
          onClick={() => {
            // Stay where the reader was: navigate() scrolls to the top, so put the scroll position back.
            const y = window.scrollY;
            requestAnimationFrame(() => window.scrollTo(0, y));
          }}
        >
          {t('nav.otherLanguage')}
        </Link>
        <a className="strip-link" href={gherbalDashboardUrl(locale)}>
          {t('nav.originalDashboard')}
        </a>
      </div>
    </div>
  );
}
