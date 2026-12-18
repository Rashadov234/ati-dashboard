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
  { value: 'none', label: 'Declared nothing' },
  { value: 'under', label: 'Declared fewer' },
  { value: 'over', label: 'Declared more' },
  { value: 'agree', label: 'Match' },
  { value: 'nofile', label: 'No file' },
];

/** Sort options: each maps a body to a number, sorted from smallest to largest. */
const SORT_OPTIONS = [
  { value: 'filed', label: 'Most filed by Gherbal', sortKey: (body) => -body.filedRequests },
  { value: 'gap', label: 'Widest shortfall', sortKey: (body) => (body.declaredRequests || 0) - body.filedRequests },
  { value: 'declared', label: 'Most declared', sortKey: (body) => -(body.declaredRequests || 0) },
  {
    value: 'rate',
    label: 'Lowest answer rate to Gherbal',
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

  return (
    <Section
      id="ledger"
      title="The full ledger — 324 bodies"
      subtitle="Every body Gherbal wrote to: what it declared, what it left blank, and which has no file at all. Click a body to open its case file."
    >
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

      <ToggleGroup options={FILTER_OPTIONS} value={statusFilter} onChange={setStatusFilter} />

      <div className="card ledger">
        {data && (
          <>
            <div className="lrow lhead">
              <span />
              <span>Body</span>
              <span className="n">Declared</span>
              <span className="n">Filed</span>
              <span className="ck">Status</span>
            </div>
            {rows.map((body) => (
              <LedgerRow key={body.name} body={body} onOpen={onOpenBody} />
            ))}
          </>
        )}
      </div>

      <p className="note">{data ? `Showing ${rows.length} of 324 bodies.` : ''}</p>
    </Section>
  );
}

function LedgerRow({ body, onOpen }) {
  let declared;
  if (body.status === 'nofile') declared = '—';
  else if (body.declaredRequests == null) declared = <span style={{ color: 'var(--silent)' }}>blank</span>;
  else declared = formatNumber(body.declaredRequests);

  return (
    <button type="button" className="lrow" onClick={() => onOpen(body)}>
      <Logo body={body} size={36} />
      <span className="ar" style={{ fontWeight: 700, fontSize: 14, direction: 'rtl', textAlign: 'right' }}>
        {body.name}
      </span>
      <span className="n">
        {declared}
        {body.declaredAnswered != null && <small>{formatNumber(body.declaredAnswered)} ans.</small>}
      </span>
      <span className="n">
        {formatNumber(body.filedRequests)}
        <small>{formatNumber(body.filedAnswered)} ans.</small>
      </span>
      <span className="ck">
        <span className={`chip c-${body.status}`}>{STATUS_LABELS[body.status]}</span>
      </span>
    </button>
  );
}
