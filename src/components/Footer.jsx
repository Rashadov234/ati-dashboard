import { SOURCES } from '../data/constants.js';
import { useDashboardData } from '../data/DashboardDataContext.js';
import './Footer.css';

/** "2026-09-30" → "30 September 2026" */
function readableDate(isoDate) {
  return new Date(`${isoDate}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

/** Source and method notes. Names and links come from reference.json, the date from the data file. */
export function Footer() {
  const data = useDashboardData();
  const { commission, gherbal } = SOURCES;

  return (
    <footer>
      <div className="wrap">
        <p>
          <b>Source.</b> {commission.name}, {commission.dashboardName} ({commission.dashboardUrl}), {commission.year}
          {data && <>, register read {readableDate(data.figures.commission.asOf)}</>}; {gherbal.name} request records.
          Gherbal's number for each body counts every request it sent there — through its yearly round, its hotline, its
          campaigns and its tender requests on Monaqasa. A request counts as "answered" when the body handed over the
          information, fully or in part. Being sent elsewhere, being refused, or Gherbal finding the document on its own does not
          count as an answer.
        </p>
        <p>
          Data as published on <a href={gherbal.dashboardUrl}>{gherbal.dashboardLabel}</a>.
        </p>
      </div>
    </footer>
  );
}
