import { useDashboardData } from '../data/DashboardDataContext.js';
import { useT } from '../i18n/i18n.js';
import { SUB_PAGES } from '../pages.js';
import { Link } from '../router.jsx';
import { Strip } from './Strip.jsx';
import './Hero.css';

/** Home page header: navy strip, headline, and a card for each sub-page. */
export function Hero() {
  const data = useDashboardData();
  const t = useT();

  return (
    <header className="hero">
      <Strip />
      <div className="wrap">
        <div className="hero-text">
          <h1>{t('meta.headline')}</h1>
        </div>

        <nav className="pagelinks" aria-label={t('nav.pages')}>
          {SUB_PAGES.map((page) => (
            <Link key={page.path} className="pagelink" to={page.path} style={{ '--s': page.strip }}>
              <b>{t(`pages.${page.key}.title`)}</b>
              <span>{data ? t(`pages.${page.key}.description`, page.descriptionVars(data.stats)) : '\u00a0'}</span>
              <span className="open">{t('nav.openPage')}</span>
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
