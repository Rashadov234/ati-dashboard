import { useMemo } from 'react';
import { Logo } from '../../components/Logo.jsx';
import { Section } from '../../components/Section.jsx';
import { useDashboardData } from '../../data/DashboardDataContext.js';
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
      title="No file at the Commission"
      subtitle={`The Commission has no record of these ${formatNumber(data?.figures.noFileBodies)} bodies under any name, so they cannot be compared. They include customs, the national lottery and the land registry. Gherbal sent them ${formatNumber(data?.figures.noFileRequests)} requests. Their absence shows gaps in the Commission’s own list.`}
    >
      <div className="ghosts">
        {bodies.map((body) => (
          <button key={body.name} type="button" className="ghost" onClick={() => onOpenBody(body)}>
            <Logo body={body} size={40} />
            <div>
              <b className="ar">{body.name}</b>
              <span>
                {formatNumber(body.filedRequests)} requests · {formatNumber(body.filedAnswered)} answered
                {body.isAbolished ? ' · abolished' : ''}
              </span>
            </div>
          </button>
        ))}
      </div>
    </Section>
  );
}
