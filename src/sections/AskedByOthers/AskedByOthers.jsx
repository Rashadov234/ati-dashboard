import { useMemo, useState } from 'react';
import { Section } from '../../components/Section.jsx';
import { useDashboardData } from '../../data/DashboardDataContext.js';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion.js';
import { formatNumber, percent } from '../../utils/format.js';
import { normalizeForSearch } from '../../utils/search.js';
import { BODY_TYPES, bodyTypeOf } from './bodyTypes.js';
import './AskedByOthers.css';

const ROWS_BEFORE_SHOW_ALL = 12;
const TOP_BODIES = 3; // the first headline card is about the biggest three
const ROW_STAGGER_MS = 30;

/**
 * "Declared to the Commission, never asked by us": the 95 bodies asked only
 * by journalists, researchers, individuals and associations, filterable by
 * kind of body.
 */
export function AskedByOthers() {
  const data = useDashboardData();
  const [selectedType, setSelectedType] = useState('all');
  const [showAll, setShowAll] = useState(false);
  const [search, setSearch] = useState('');

  // Bodies with their kind, most requests first
  const bodies = useMemo(() => {
    if (!data) return [];
    return data.askedByOthers
      .map((body) => ({ ...body, type: bodyTypeOf(body.name) }))
      .sort((a, b) => b.requests - a.requests);
  }, [data]);

  const totalRequests = bodies.reduce((sum, body) => sum + body.requests, 0);

  // Totals per kind of body, largest first
  const typeTotals = useMemo(
    () =>
      BODY_TYPES.map((type) => {
        const ofType = bodies.filter((body) => body.type === type.key);
        return { ...type, bodyCount: ofType.length, requests: ofType.reduce((sum, body) => sum + body.requests, 0) };
      })
        .filter((type) => type.bodyCount > 0)
        .sort((a, b) => b.requests - a.requests),
    [bodies],
  );

  const fullyAnsweredCount = bodies.filter((body) => body.answered >= body.requests).length;

  // Headline cards: how much the biggest few account for, and the municipalities
  const topRequests = bodies.slice(0, TOP_BODIES).reduce((sum, body) => sum + body.requests, 0);
  const municipalities = typeTotals.find((type) => type.key === 'mun') ?? { bodyCount: 0, requests: 0 };

  const selectBodyType = (type) => {
    setSelectedType(type);
    setShowAll(false);
  };

  return (
    <Section
      id="others"
      title="Asked by others, never by us"
      subtitle={`${formatNumber(data?.figures.others.bodies)} bodies told the Commission they received ${formatNumber(data?.figures.others.requests)} requests, none of them from Gherbal — so they came from others, such as journalists, researchers, citizens and associations. We have no numbers of our own to compare, so these are shown as reported. Choose a type of body to see who was asked, and how often.`}
    >
      {data && (
        <div className="otop">
          <div className="card ostat">
            <b>{TOP_BODIES} bodies</b>
            <span>
              account for {formatNumber(topRequests)} of the {formatNumber(totalRequests)} requests —{' '}
              {percent(topRequests, totalRequests)}%
            </span>
          </div>
          <div className="card ostat">
            <b>
              {formatNumber(municipalities.bodyCount)} of {formatNumber(bodies.length)}
            </b>
            <span>are municipalities, together reporting only {formatNumber(municipalities.requests)} requests</span>
          </div>
          <div className="card ostat">
            <b>
              {formatNumber(fullyAnsweredCount)} of {formatNumber(bodies.length)}
            </b>
            <span>say they answered every single request</span>
          </div>
        </div>
      )}

      <div className="card obox">
        <h3 style={{ fontSize: 17, marginBottom: 10 }}>Pick a type of body</h3>

        {data && (
          <>
            <TypeButtons
              typeTotals={typeTotals}
              allTotals={{ bodyCount: bodies.length, requests: totalRequests }}
              selectedType={selectedType}
              onSelect={selectBodyType}
            />
            <BodyList
              // Keyed so the rows replay their entrance whenever the selection changes (not on every keystroke)
              key={`${selectedType}-${showAll}`}
              bodies={bodies.filter((body) => selectedType === 'all' || body.type === selectedType)}
              search={search}
              onSearchChange={setSearch}
              showAll={showAll}
              onToggleShowAll={() => setShowAll(!showAll)}
            />
          </>
        )}
      </div>
    </Section>
  );
}

/** One button per kind of body, plus "All bodies". */
function TypeButtons({ typeTotals, allTotals, selectedType, onSelect }) {
  const options = [{ key: 'all', label: 'All bodies', ...allTotals }, ...typeTotals];

  return (
    <div className="otypes">
      {options.map((type) => (
        <button
          key={type.key}
          type="button"
          className={type.key === selectedType ? 'otype on' : 'otype'}
          onClick={() => onSelect(type.key)}
        >
          <b>{type.label}</b>
          <span>
            {type.bodyCount} {type.bodyCount === 1 ? 'body' : 'bodies'} · {formatNumber(type.requests)} requests
          </span>
        </button>
      ))}
    </div>
  );
}

/** Singular name of each kind of body, shown under each body's name. */
const TYPE_NAME = Object.fromEntries(BODY_TYPES.map((type) => [type.key, type.singular]));

/**
 * Ranked table of bodies: requests received (number + bar) and how many of
 * them each body says it answered. All figures are as the bodies reported them.
 */
function BodyList({ bodies, search, onSearchChange, showAll, onToggleShowAll }) {
  const reducedMotion = usePrefersReducedMotion();
  // Bars are scaled to the largest body of the selected type, so they don't jump while typing.
  const largest = bodies[0]?.requests || 1;

  const query = normalizeForSearch(search.trim());
  const isSearching = query.length > 0;
  const matches = isSearching ? bodies.filter((body) => normalizeForSearch(body.name).includes(query)) : bodies;
  // While searching, every match is shown.
  const shown = showAll || isSearching ? matches : matches.slice(0, ROWS_BEFORE_SHOW_ALL);

  return (
    <>
      <p className="otable-note">
        All figures are as each body reported them to the Commission: how many requests it received, how many it says it
        answered, and that as a percentage. Gherbal sent none of these requests, so there is nothing of ours to compare them
        with.
      </p>

      <div className="osearch">
        <input
          type="search"
          placeholder="Search by body name…"
          aria-label="Search bodies by name"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
        />
        {isSearching && (
          <span className="osearch-count">
            {matches.length === 0
              ? 'No body matches'
              : `${matches.length} of ${bodies.length} ${bodies.length === 1 ? 'body' : 'bodies'} match`}
          </span>
        )}
      </div>

      <div className="olist" role="table" aria-label="Bodies asked only by others">
        <div className="orow ohead" role="row">
          <span className="rk" role="columnheader">
            #
          </span>
          <span role="columnheader">Body</span>
          <span role="columnheader">Requests received</span>
          <span className="oanswered" role="columnheader">
            Says it answered
          </span>
          <span className="orate" role="columnheader">
            Answer rate
          </span>
        </div>

        {isSearching && matches.length === 0 && (
          <p className="oempty">No body name matches “{search.trim()}”. Try fewer letters, or pick “All bodies” above.</p>
        )}

        {shown.map((body, index) => {
          const answeredAll = body.answered >= body.requests;
          return (
            <div
              key={body.name}
              className="orow"
              role="row"
              style={{ animationDelay: `${reducedMotion ? 0 : Math.min(index, ROWS_BEFORE_SHOW_ALL) * ROW_STAGGER_MS}ms` }}
            >
              <span className="rk" role="cell">
                {index + 1}
              </span>
              <span className="onm" role="cell">
                <b className="ar">{body.name}</b>
                <small>{TYPE_NAME[body.type]}</small>
              </span>
              <span className="otrack" role="cell">
                <em>
                  {formatNumber(body.requests)}
                  <small className="omob"> received</small>
                </em>
                <span className="obar">
                  <i style={{ width: `${Math.max(1, (body.requests / largest) * 100)}%` }} />
                </span>
              </span>
              <span className="oanswered" role="cell">
                {formatNumber(body.answered)}
                <small className="omob"> answered</small>
              </span>
              <span className="orate" role="cell">
                <span className={answeredAll ? 'chip c-agree' : 'chip c-nofile'}>{percent(body.answered, body.requests)}%</span>
              </span>
            </div>
          );
        })}
      </div>

      <button
        type="button"
        className="pill omore"
        style={{ display: !isSearching && bodies.length > ROWS_BEFORE_SHOW_ALL ? undefined : 'none' }}
        onClick={onToggleShowAll}
      >
        {showAll ? 'Show fewer' : `Show all ${bodies.length}`}
      </button>
    </>
  );
}
