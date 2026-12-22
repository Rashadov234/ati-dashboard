import { useMemo, useState } from 'react';
import { Logo } from '../../components/Logo.jsx';
import { Section } from '../../components/Section.jsx';
import { ToggleGroup } from '../../components/ToggleGroup.jsx';
import { STATUSES } from '../../data/constants.js';
import { useDashboardData } from '../../data/DashboardDataContext.js';
import { useT } from '../../i18n/i18n.js';
import { formatNumber } from '../../utils/format.js';
import './Ledger.css';

/** "All", then one filter per status. */
const FILTERS = ['all', ...STATUSES.map((status) => status.key)];

/** Sort options: each maps a body to a number, sorted from smallest to largest. */
const SORT_OPTIONS = [
  { value: 'filed', labelKey: 'ledger.sortFiled', sortKey: (body) => -body.filedRequests },
  { value: 'gap', labelKey: 'ledger.sortGap', sortKey: (body) => (body.declaredRequests || 0) - body.filedRequests },
  { value: 'declared', labelKey: 'ledger.sortDeclared', sortKey: (body) => -(body.declaredRequests || 0) },
  {
    value: 'rate',
    labelKey: 'ledger.sortRate',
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
  const t = useT();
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

  const filterOptionsWithCounts = useMemo(
    () =>
      FILTERS.map((value) => {
        const label = value === 'all' ? t('ledger.filterAll') : t(`status.${value}`);
        if (!data) return { value, label };
        const count = value === 'all' ? data.bodies.length : data.bodies.filter((body) => body.status === value).length;
        return { value, label: `${label} (${count})` };
      }),
    [data, t],
  );

  return (
    <Section
      id="ledger"
      title={t('ledger.title', { bodies: formatNumber(data?.figures.bodiesAll) })}
      subtitle={t('ledger.subtitle')}
    >
      <ToggleGroup options={filterOptionsWithCounts} value={statusFilter} onChange={setStatusFilter} />

      <div className="ltools">
        <input
          type="search"
          placeholder={t('ledger.search')}
          aria-label={t('ledger.searchLabel')}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <select aria-label={t('ledger.sort')} value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {t(option.labelKey)}
            </option>
          ))}
        </select>
      </div>

      <div className="card ledger">
        {data && (
          <>
            <div className="lrow lhead">
              <span />
              <span>{t('common.body')}</span>
              <span className="n">{t('ledger.reported')}</span>
              <span className="n">{t('common.sentByGherbal')}</span>
              <span className="ck">{t('common.status')}</span>
            </div>
            {rows.map((body) => (
              <LedgerRow key={body.name} body={body} onOpen={onOpenBody} />
            ))}
            <div className="table-count">{t('common.tableCount', { count: rows.length, total: data.bodies.length })}</div>
          </>
        )}
      </div>
    </Section>
  );
}

function LedgerRow({ body, onOpen }) {
  const t = useT();
  let declared;
  if (body.status === 'nofile') declared = '—';
  else if (body.declaredRequests == null) declared = <span style={{ color: 'var(--silent)' }}>{t('common.nothing')}</span>;
  else declared = formatNumber(body.declaredRequests);

  return (
    <button type="button" className="lrow" onClick={() => onOpen(body)}>
      <Logo body={body} size={36} />
      <span className="ar" style={{ fontWeight: 700, fontSize: 14, direction: 'rtl', textAlign: 'right' }}>
        {body.name}
      </span>
      <span className="n">
        {declared}
        {body.declaredAnswered != null && <small>{t('common.answered', { n: formatNumber(body.declaredAnswered) })}</small>}
      </span>
      <span className="n">
        {formatNumber(body.filedRequests)}
        <small>{t('common.answered', { n: formatNumber(body.filedAnswered) })}</small>
      </span>
      <span className="ck">
        <span className={`chip c-${body.status}`}>{t(`status.${body.status}`)}</span>
      </span>
    </button>
  );
}
