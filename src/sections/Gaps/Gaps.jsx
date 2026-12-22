import { useEffect, useMemo, useState } from 'react';
import { Logo } from '../../components/Logo.jsx';
import { Section } from '../../components/Section.jsx';
import { ToggleGroup } from '../../components/ToggleGroup.jsx';
import { useDashboardData } from '../../data/DashboardDataContext.js';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion.js';
import { formatNumber } from '../../utils/format.js';
import { matchesSearch } from '../../utils/search.js';
import './Gaps.css';

/** The three tabs; each count comes from the data. */
function tabOptions(statusCounts) {
  const count = (status) => (statusCounts ? ` (${formatNumber(statusCounts[status])})` : '');
  return [
    { value: 'under', label: `Reported fewer${count('under')}` },
    { value: 'none', label: `Reported nothing${count('none')}` },
    { value: 'nofile', label: `No file at the Commission${count('nofile')}` },
  ];
}

const ROWS_SHOWN = 20;
const BAR_HEADROOM = 1.3; // the longest bar fills 1/1.3 of the track, leaving room for its label
const ROW_STAGGER_MS = 40;

/** Shortfall: how many fewer requests a body declared than Gherbal filed (negative = fewer). */
const declaredMinusFiled = (body) => (body.declaredRequests || 0) - body.filedRequests;

/**
 * "The widest gaps": the 20 bodies whose declaration falls furthest short of
 * what Gherbal filed, for each of three groups.
 *
 * @param mode          'under' | 'none' | 'nofile' (kept in App so it survives moving between pages)
 * @param onModeChange  switches the tab
 * @param onOpenBody    opens a body's case file
 */
export function Gaps({ mode, onModeChange, onOpenBody }) {
  const data = useDashboardData();
  const [search, setSearch] = useState('');

  // Every body in the selected tab, biggest gap first
  const groupBodies = useMemo(() => {
    if (!data) return [];
    return data.bodies
      .filter((body) => body.status === mode)
      .sort((a, b) => declaredMinusFiled(a) - declaredMinusFiled(b));
  }, [data, mode]);

  // Without a search: the top 20. With one: every match in the tab, still biggest gap first.
  const query = search.trim();
  const isSearching = query.length > 0;
  const rows = isSearching
    ? groupBodies.filter((body) => matchesSearch(query, body.name, body.gherbalRecordName))
    : groupBodies.slice(0, ROWS_SHOWN);

  // Bars are scaled to the whole tab, so they keep their length while typing.
  const barScale =
    Math.max(1, ...groupBodies.map((body) => Math.max(body.filedRequests, body.declaredRequests || 0))) * BAR_HEADROOM;

  return (
    <Section
      id="gaps"
      title="The biggest gaps"
      subtitle={`The ${ROWS_SHOWN} bodies in each group whose reported number falls furthest below the number of requests Gherbal sent them. Search to find any body in the group. Click any row for full details.`}
    >
      <ToggleGroup options={tabOptions(data?.figures.statusCounts)} value={mode} onChange={onModeChange} />

      <div className="gsearch">
        <input
          type="search"
          placeholder="Search by body name…"
          aria-label="Search bodies by name"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        {isSearching && (
          <span className="gsearch-count">
            {rows.length === 0
              ? 'No body matches in this tab'
              : `${rows.length} of ${groupBodies.length} bodies in this tab match`}
          </span>
        )}
      </div>

      <div className="card gaps">
        <div className="legend">
          <span>
            <i style={{ background: 'var(--theirs)' }} />
            Reported to the Commission
          </span>
          <span>
            <i style={{ background: 'var(--accent)' }} />
            Sent by Gherbal
          </span>
          <span>
            <b style={{ color: 'var(--silent)' }}>−n</b> requests missing from their report
          </span>
        </div>

        <div>
          {isSearching && rows.length === 0 && (
            <p className="gempty">No body in this tab matches “{query}”. Try fewer letters, or another tab.</p>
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
      </div>
    </Section>
  );
}

function GapRow({ body, mode, index, barScale, onOpen }) {
  const reducedMotion = usePrefersReducedMotion();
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
  if (mode === 'nofile') declaredLabel = 'no file';
  else if (body.declaredRequests == null) declaredLabel = 'reported nothing';
  else declaredLabel = formatNumber(body.declaredRequests);

  return (
    <button
      type="button"
      className="grow"
      style={{ animationDelay: `${reducedMotion ? 0 : index * ROW_STAGGER_MS}ms` }}
      onClick={() => onOpen(body)}
    >
      <Logo body={body} size={40} />
      <span className="gname ar">{body.name}</span>
      <span className="gbars">
        <span className="gb t" style={{ width: hasGrown ? `${declaredWidth}%` : undefined }}>
          <em>{declaredLabel}</em>
        </span>
        <span className="gb m" style={{ width: hasGrown ? `${filedWidth}%` : undefined }}>
          <em>{formatNumber(body.filedRequests)} sent</em>
        </span>
      </span>
      <span className="gnum">−{formatNumber(-declaredMinusFiled(body))}</span>
    </button>
  );
}
