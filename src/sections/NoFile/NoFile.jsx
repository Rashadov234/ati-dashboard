import { useMemo } from 'react';
import { Logo } from '../../components/Logo.jsx';
import { Section } from '../../components/Section.jsx';
import { useDashboardData } from '../../data/DashboardDataContext.js';
import { useT } from '../../i18n/i18n.js';
import { formatNumber } from '../../utils/format.js';
import './NoFile.css';

/**
 * "Not in the register at all": the 38 bodies the Commission holds no file
 * for, shown as dashed "ghost" cards, most requests first.
 *
 * @param onOpenBody  opens a body's case file
 */
export function NoFile({ onOpenBody }) {
  const data = useDashboardData();
  const t = useT();

  const bodies = useMemo(
    () =>
      data
        ? data.bodies.filter((body) => body.status === 'nofile').sort((a, b) => b.filedRequests - a.filedRequests)
        : [],
    [data],
  );

  return (
    <Section
      id="ghosts"
      title={t('nofile.title')}
      subtitle={t('nofile.subtitle', {
        bodies: formatNumber(data?.figures.noFileBodies),
        requests: formatNumber(data?.figures.noFileRequests),
      })}
    >
      <div className="ghosts">
        {bodies.map((body) => (
          <button key={body.name} type="button" className="ghost" onClick={() => onOpenBody(body)}>
            <Logo body={body} size={40} />
            <div>
              <b className="ar">{body.name}</b>
              <span>
                {t('nofile.card', { requests: formatNumber(body.filedRequests), answered: formatNumber(body.filedAnswered) })}
                {body.isAbolished ? t('nofile.abolished') : ''}
              </span>
            </div>
          </button>
        ))}
      </div>
    </Section>
  );
}
