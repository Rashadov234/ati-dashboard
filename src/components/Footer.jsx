import { SOURCES, gherbalDashboardUrl } from '../data/constants.js';
import { useDashboardData } from '../data/DashboardDataContext.js';
import { formatDate, useLocale, useT } from '../i18n/i18n.js';
import './Footer.css';

/** Source and method notes. Links come from reference.json, the date from the data file. */
export function Footer() {
  const data = useDashboardData();
  const locale = useLocale();
  const t = useT();
  const gherbalUrl = gherbalDashboardUrl(locale);

  return (
    <footer>
      <div className="wrap">
        <p>
          <b>{t('footer.sourceLabel')}</b>{' '}
          {t('footer.source', {
            commission: t('footer.commissionName'),
            dashboard: t('footer.dashboardName'),
            url: SOURCES.commission.dashboardUrl,
            year: SOURCES.commission.year,
          })}
          {data && t('footer.registerRead', { date: formatDate(data.figures.commission.asOf, locale) })}
          {t('footer.gherbalRecords', { gherbal: t('footer.gherbalName') })} {t('footer.method')}
        </p>
        <p>
          {t('footer.publishedOn')} <a href={gherbalUrl}>{gherbalUrl.replace(/^https?:\/\//, '')}</a>.
        </p>
      </div>
    </footer>
  );
}
