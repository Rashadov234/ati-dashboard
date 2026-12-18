import { useDashboardData } from '../../data/DashboardDataContext.js';
import { formatNumber as n } from '../../utils/format.js';

/**
 * "Every figure in one place": the full chain of numbers behind the sieve,
 * mirroring the four blocks of the original Gherbal dashboard. Every figure
 * is read from the data file, so it stays in step with it.
 */
export function SieveSummary() {
  const data = useDashboardData();
  if (!data) return null;
  const { stats: s, commission: c } = data;

  const blocks = [
    {
      title: 'The Commission’s list',
      rows: [
        [n(c.bodies), 'public bodies that must follow the access-to-information law'],
        [`${n(c.responded)} (${c.respondedPct}%)`, 'filled in the Commission’s questionnaire'],
        [n(s.declaringRegisterWide), 'said they received at least one request'],
      ],
      sum: `Those ${s.declaringRegisterWide} split in two: Gherbal sent requests to ${s.declaringWeWroteTo}, and ${s.othersCount} were asked only by others.`,
    },
    {
      title: 'Gherbal’s records',
      rows: [
        [n(s.requestsAll), 'requests Gherbal sent: yearly round, hotline, campaigns and tenders (Monaqasa)'],
        [n(s.bodiesWritten), 'Gherbal records (bodies and departments) that received a request'],
        [
          n(s.bodiesAll),
          'bodies, once departments are grouped under their ministry (the Commission keeps one file per ministry)',
        ],
      ],
      sum: `These ${s.bodiesAll} bodies are the ones this page is about.`,
    },
    {
      title: `How the ${s.bodiesAll} bodies break down`,
      rows: [
        [n(s.declaringWeWroteTo), 'gave the Commission a number, so both sides can be compared'],
        [n(s.silentBodies), 'have a file at the Commission but reported nothing, though we sent them requests'],
        [n(s.nofile), 'have no file at the Commission at all'],
      ],
      sum: `${s.declaringWeWroteTo} + ${s.silentBodies} + ${s.nofile} = ${s.bodiesAll}`,
    },
    {
      title: `The requests, across the ${s.declaringWeWroteTo} that gave a number`,
      rows: [
        [n(s.bothTheirRequests), `requests these bodies say they received; they say they answered ${n(s.bothTheirAnswered)}`],
        [n(s.bothRequests), `requests Gherbal sent to the same bodies; ${n(s.bothAnswered)} were answered`],
        [
          n(s.requestsAll - s.bothRequests),
          'more requests Gherbal sent to bodies that reported nothing or have no file',
        ],
      ],
      sum: `${n(s.bothRequests)} + ${n(s.requestsAll - s.bothRequests)} = ${n(s.requestsAll)} requests from Gherbal in total, ${n(s.answeredAll)} of them answered.`,
    },
  ];

  return (
    <div className="card svsum">
      <h3>Every figure in one place</h3>
      <p className="note" style={{ marginTop: 0 }}>
        From the Commission’s whole list down to the bodies compared on this page, and how each number leads to the next.
      </p>
      <div className="svsum-grid">
        {blocks.map((block) => (
          <section key={block.title}>
            <h4>{block.title}</h4>
            {block.rows.map(([figure, text]) => (
              <div key={text} className="svsum-row">
                <b>{figure}</b>
                <span>{text}</span>
              </div>
            ))}
            <p className="svsum-total">{block.sum}</p>
          </section>
        ))}
      </div>
      <p className="note">
        Commission figures read from its data page (nacc.gov.lb/ati-dashboard) on {readableDate(c.asOf)}. The {c.respondedPct}% is the
        Commission’s own rounding.
      </p>
    </div>
  );
}

/** "2026-09-30" → "30 September 2026" */
function readableDate(isoDate) {
  return new Date(`${isoDate}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}
