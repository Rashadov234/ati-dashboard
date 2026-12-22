import { useT } from '../i18n/i18n.js';
import { Link } from '../router.jsx';
import { Strip } from './Strip.jsx';

/** Top of every sub-page: the navy strip, a Back button and the breadcrumb trail. */
export function Crumbs({ title }) {
  const t = useT();

  return (
    <>
      <Strip />
      <nav className="wrap crumbs" aria-label={t('nav.breadcrumb')}>
        <Link className="crumbs-back" to="/">
          <span aria-hidden="true">{t('nav.backArrow')}</span> {t('nav.back')}
        </Link>
        <ol>
          <li>
            <Link to="/">{t('meta.siteTitle')}</Link>
          </li>
          <li aria-current="page">{title}</li>
        </ol>
      </nav>
    </>
  );
}
