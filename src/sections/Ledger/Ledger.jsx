import { useMemo, useState } from 'react';
import { Logo } from '../../components/Logo.jsx';
import { Section } from '../../components/Section.jsx';
import { ToggleGroup } from '../../components/ToggleGroup.jsx';
import { STATUS_LABELS } from '../../data/constants.js';
import { useDashboardData } from '../../data/DashboardDataContext.js';
import { formatNumber } from '../../utils/format.js';
import './Ledger.css';

const FILTER_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'none', label: 'Reported nothing' },
  { value: 'under', label: 'Reported fewer' },
  { value: 'over', label: 'Reported more' },
  { value: 'agree', label: 'Numbers match' },
  { value: 'nofile', label: 'No file at the Commission' },
];

/** Sort options: each maps a body to a number, sorted from smallest to largest. */
const SORT_OPTIONS = [
  { value: 'filed', label: 'Most requests from Gherbal', sortKey: (body) => -body.filedRequests },
  { value: 'gap', label: 'Most requests missing', sortKey: (body) => (body.declaredRequests || 0) - body.filedRequests },
  { value: 'declared', label: 'Most requests reported', sortKey: (body) => -(body.declaredRequests || 0) },
  {
    value: 'rate',
    label: 'Answered fewest of Gherbal’s requests (%)',
    sortKey: (body) => (body.filedRequests ? body.filedAnswered / body.filedRequests : 1),
  },
];

/** Text searched for each body: its name, Gherbal's name for it, and any merged records. */
function searchableText(body) {
  return [body.name, body.gherbalRecordName || '', ...body.mergedRecords.map((record) => record.name)]
    .join(' ')
    .toLowerCase();
}

/**
 * "The full ledger": every body Gherbal wrote to, with search, a status
 * filter and sorting.
 *
 * @param onOpenBody  opens a body's case file
 */
export function Ledger({ onOpenBody }) {
  const data = useDashboardData();
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('filed');
  const [statusFilter, setStatusFilter] = useState('all');

  const rows = useMemo(() => {
    if (!data) return [];
    const query = search.trim().toLowerCase();
    const { sortKey } = SORT_OPTIONS.find((option) => option.value === sortBy);

    return data.bodies
      .filter((body) => statusFilter === 'all' || body.status === statusFilter)
      .filter((body) => !query || searchableText(body).includes(query))
      .sort((a, b) => sortKey(a) - sortKey(b));
  }, [data, search, sortBy, statusFilter]);

  const filterOptionsWithCounts = useMemo(() => {
    if (!data) return FILTER_OPTIONS;
    return FILTER_OPTIONS.map((option) => {
      const count =
        option.value === 'all' ? data.bodies.length : data.bodies.filter((body) => body.status === option.value).length;
      return { ...option, label: `${option.label} (${count})` };
    });
  }, [data]);

  return (
    <Section
      id="ledger"
      title={`All ${formatNumber(data?.figures.bodiesAll)} bodies, one by one`}
      subtitle="Every body Gherbal sent requests to: what it reported to the Commission, and what Gherbal sent it. Search, filter or sort, and click any body for full details."
    >
      <ToggleGroup options={filterOptionsWithCounts} value={statusFilter} onChange={setStatusFilter} />

      <div className="ltools">
        <input
          type="search"
          placeholder="Search a body…"
          aria-label="Search bodies"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <select aria-label="Sort" value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="card ledger">
        {data && (
          <>
            <div className="lrow lhead">
              <span />
              <span>Body</span>
              <span className="n">Reported</span>
              <span className="n">Sent by Gherbal</span>
              <span className="ck">Status</span>
            </div>
            {rows.map((body) => (
              <LedgerRow key={body.name} body={body} onOpen={onOpenBody} />
            ))}
          </>
        )}
      </div>

      <p className="note">{data ? `Showing ${rows.length} of ${data.bodies.length} bodies.` : ''}</p>
    </Section>
  );
}

function LedgerRow({ body, onOpen }) {
  let declared;
  if (body.status === 'nofile') declared = '—';
  else if (body.declaredRequests == null) declared = <span style={{ color: 'var(--silent)' }}>nothing</span>;
  else declared = formatNumber(body.declaredRequests);

  return (
    <button type="button" className="lrow" onClick={() => onOpen(body)}>
      <Logo body={body} size={36} />
      <span className="ar" style={{ fontWeight: 700, fontSize: 14, direction: 'rtl', textAlign: 'right' }}>
        {body.name}
      </span>
      <span className="n">
        {declared}
        {body.declaredAnswered != null && <small>{formatNumber(body.declaredAnswered)} answered</small>}
      </span>
      <span className="n">
        {formatNumber(body.filedRequests)}
        <small>{formatNumber(body.filedAnswered)} answered</small>
      </span>
      <span className="ck">
        <span className={`chip c-${body.status}`}>{STATUS_LABELS[body.status]}</span>
      </span>
    </button>
  );
}
