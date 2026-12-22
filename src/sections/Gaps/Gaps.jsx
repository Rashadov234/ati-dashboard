import { useEffect, useMemo, useState } from 'react';
import { Logo } from '../../components/Logo.jsx';
import { Section } from '../../components/Section.jsx';
import { ToggleGroup } from '../../components/ToggleGroup.jsx';
import { useDashboardData } from '../../data/DashboardDataContext.js';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion.js';
import { useT } from '../../i18n/i18n.js';
import { formatNumber } from '../../utils/format.js';
import { matchesSearch } from '../../utils/search.js';
import './Gaps.css';

/** The three tabs; each count comes from the data. */
function tabOptions(statusCounts, t) {
  const count = (status) => (statusCounts ? ` (${formatNumber(statusCounts[status])})` : '');
  return ['under', 'none', 'nofile'].map((status) => ({ value: status, label: `${t(`status.${status}`)}${count(status)}` }));
}

const STAGGERED_ROWS = 20; // the first rows fade in one after another; the rest appear at once
const BAR_HEADROOM = 1.3; // the longest bar fills 1/1.3 of the track, leaving room for its label
const ROW_STAGGER_MS = 40;

/** Shortfall: how many fewer requests a body declared than Gherbal filed (negative = fewer). */
const declaredMinusFiled = (body) => (body.declaredRequests || 0) - body.filedRequests;

/**
 * "The widest gaps": every body in each of three groups, the one whose
 * declaration falls furthest short of what Gherbal filed first, in a list
 * that scrolls inside its card.
 *
 * @param mode          'under' | 'none' | 'nofile' (kept in App so it survives moving between pages)
 * @param onModeChange  switches the tab
 * @param onOpenBody    opens a body's case file
 */
export function Gaps({ mode, onModeChange, onOpenBody }) {
  const data = useDashboardData();
  const t = useT();
  const [search, setSearch] = useState('');

  // Every body in the selected tab, biggest gap first
  const groupBodies = useMemo(() => {
    if (!data) return [];
    return data.bodies
      .filter((body) => body.status === mode)
      .sort((a, b) => declaredMinusFiled(a) - declaredMinusFiled(b));
  }, [data, mode]);

  // Every body in the tab, or only the matches while searching; biggest gap first either way.
  const query = search.trim();
  const isSearching = query.length > 0;
  const rows = isSearching
    ? groupBodies.filter((body) => matchesSearch(query, body.name, body.gherbalRecordName))
    : groupBodies;

  // Bars are scaled to the whole tab, so they keep their length while typing.
  const barScale =
    Math.max(1, ...groupBodies.map((body) => Math.max(body.filedRequests, body.declaredRequests || 0))) * BAR_HEADROOM;

  return (
    <Section
      id="gaps"
      title={t('gaps.title')}
      subtitle={t('gaps.subtitle')}
    >
      <ToggleGroup options={tabOptions(data?.figures.statusCounts, t)} value={mode} onChange={onModeChange} />

      <div className="gsearch">
        <input
          type="search"
          placeholder={t('common.searchByName')}
          aria-label={t('common.searchByNameLabel')}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        {isSearching && (
          <span className="gsearch-count">
            {rows.length === 0
              ? t('gaps.searchCountNone')
              : t('gaps.searchCount', { count: rows.length, total: groupBodies.length })}
          </span>
        )}
      </div>

      <div className="card gaps">
        <div className="legend">
          <span>
            <i style={{ background: 'var(--theirs)' }} />
            {t('common.reportedToCommission')}
          </span>
          <span>
            <i style={{ background: 'var(--accent)' }} />
            {t('common.sentByGherbal')}
          </span>
          <span>
            <b style={{ color: 'var(--silent)' }}>−n</b> {t('gaps.legendMissing')}
          </span>
        </div>

        {/* The rows scroll inside the card; the legend above and the count below stay in view */}
        <div className="gscroll">
          {isSearching && rows.length === 0 && (
            <p className="gempty">{t('gaps.empty', { query })}</p>
          )}
          {rows.map((body, index) => (
            // Keyed by tab, so rows replay their entrance when the tab changes
            <GapRow
              key={`${mode}-${body.name}`}
              body={body}
              mode={mode}
              index={index}
              barScale={barScale}
              onOpen={onOpenBody}
            />
          ))}
        </div>
        {data && (
          <div className="table-count gaps-count">{t('common.tableCount', { count: rows.length, total: groupBodies.length })}</div>
        )}
      </div>
    </Section>
  );
}

function GapRow({ body, mode, index, barScale, onOpen }) {
  const reducedMotion = usePrefersReducedMotion();
  const t = useT();
  // Bars start at zero width and grow once the row is on screen.
  const [hasGrown, setHasGrown] = useState(false);

  useEffect(() => {
    let innerFrame;
    const outerFrame = requestAnimationFrame(() => {
      innerFrame = requestAnimationFrame(() => setHasGrown(true));
    });
    return () => {
      cancelAnimationFrame(outerFrame);
      cancelAnimationFrame(innerFrame);
    };
  }, []);

  const declaredWidth = ((body.declaredRequests || 0) / barScale) * 100;
  const filedWidth = (body.filedRequests / barScale) * 100;

  let declaredLabel;
  if (mode === 'nofile') declaredLabel = t('common.noFile');
  else if (body.declaredRequests == null) declaredLabel = t('gaps.reportedNothing');
  else declaredLabel = formatNumber(body.declaredRequests);

  return (
    <button
      type="button"
      className="grow"
      style={{ animationDelay: `${reducedMotion || index >= STAGGERED_ROWS ? 0 : index * ROW_STAGGER_MS}ms` }}
      onClick={() => onOpen(body)}
    >
      <Logo body={body} size={40} />
      <span className="gname ar">{body.name}</span>
      <span className="gbars">
        <span className="gb t" style={{ width: hasGrown ? `${declaredWidth}%` : undefined }}>
          <em>{declaredLabel}</em>
        </span>
        <span className="gb m" style={{ width: hasGrown ? `${filedWidth}%` : undefined }}>
          <em>{t('gaps.sent', { n: formatNumber(body.filedRequests) })}</em>
        </span>
      </span>
      <span className="gnum">
        {/* bdi keeps the minus sign in front of the number in Arabic too */}
        <bdi dir="ltr">−{formatNumber(-declaredMinusFiled(body))}</bdi>
      </span>
    </button>
  );
}
