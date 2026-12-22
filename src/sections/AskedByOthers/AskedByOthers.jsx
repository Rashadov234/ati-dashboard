import { useMemo, useState } from 'react';
import { Section } from '../../components/Section.jsx';
import { useDashboardData } from '../../data/DashboardDataContext.js';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion.js';
import { formatNumber, percent } from '../../utils/format.js';
import { BODY_TYPES, bodyTypeOf } from './bodyTypes.js';
import './AskedByOthers.css';

const ROWS_BEFORE_SHOW_ALL = 12;
const ROW_STAGGER_MS = 30;

/** Share-bar segments show their name above this share, just the % above the next one. */
const SHOW_NAME_ABOVE = 0.18;
const SHOW_PERCENT_ABOVE = 0.08;

/**
 * "Declared to the Commission, never asked by us": the 95 bodies asked only
 * by journalists, researchers, individuals and associations, filterable by
 * kind of body.
 */
export function AskedByOthers() {
  const data = useDashboardData();
  const [selectedType, setSelectedType] = useState('all');
  const [showAll, setShowAll] = useState(false);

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

  const selectBodyType = (type) => {
    setSelectedType(type);
    setShowAll(false);
  };
  // Tapping the selected share-bar segment again goes back to all bodies.
  const toggleShareSegment = (type) => selectBodyType(type === selectedType ? 'all' : type);

  return (
    <Section
      id="others"
      title="Asked by others, never by us"
      subtitle="95 bodies told the Commission they received 1,412 requests, none of them from Gherbal — so they came from others, such as journalists, researchers, citizens and associations. We have no numbers of our own to compare, so these are shown as reported. Choose a type of body to see who was asked, and how often."
    >
      <div className="otop">
        <div className="card ostat">
          <b>3 bodies</b>
          <span>account for 1,000 of the 1,412 requests — 71%</span>
        </div>
        <div className="card ostat">
          <b>70 of 95</b>
          <span>are municipalities, together reporting only 282 requests</span>
        </div>
        <div className="card ostat">
          <b>{data ? `${fullyAnsweredCount} of ${bodies.length}` : '87 of 95'}</b>
          <span>say they answered every single request</span>
        </div>
      </div>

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
            <ShareBar
              typeTotals={typeTotals}
              totalRequests={totalRequests}
              selectedType={selectedType}
              onToggle={toggleShareSegment}
            />
            <BodyList
              // Keyed so the rows replay their entrance whenever the selection changes
              key={`${selectedType}-${showAll}`}
              bodies={bodies.filter((body) => selectedType === 'all' || body.type === selectedType)}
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

/** A bar split by each kind's share of all requests, with a caption under it. */
function ShareBar({ typeTotals, totalRequests, selectedType, onToggle }) {
  const selected = typeTotals.find((type) => type.key === selectedType);

  const caption =
    selectedType === 'all'
      ? `All ${formatNumber(totalRequests)} requests, split by type of body. Tap a segment or a button above.`
      : `${selected.label}: ${formatNumber(selected.requests)} of ${formatNumber(totalRequests)} requests — ${percent(selected.requests, totalRequests)}%.`;

  return (
    <>
      <div className="oshare" aria-label="Share of the 1,412 requests by type of body">
        {typeTotals.map((type) => {
          const share = type.requests / totalRequests;
          let text = '';
          if (share > SHOW_NAME_ABOVE) text = `${type.label} · ${percent(type.requests, totalRequests)}%`;
          else if (share > SHOW_PERCENT_ABOVE) text = `${percent(type.requests, totalRequests)}%`;

          return (
            <button
              key={type.key}
              type="button"
              className={selectedType === 'all' || selectedType === type.key ? 'on' : ''}
              style={{ flexGrow: type.requests }}
              title={`${type.label}: ${formatNumber(type.requests)} requests`}
              onClick={() => onToggle(type.key)}
            >
              {text}
            </button>
          );
        })}
      </div>
      <div className="oshare-cap">{caption}</div>
    </>
  );
}

/** Singular name of each kind of body, shown under each body's name. */
const TYPE_NAME = Object.fromEntries(BODY_TYPES.map((type) => [type.key, type.singular]));

/**
 * Ranked table of bodies: requests received (number + bar) and how many of
 * them each body says it answered. All figures are as the bodies reported them.
 */
function BodyList({ bodies, showAll, onToggleShowAll }) {
  const reducedMotion = usePrefersReducedMotion();
  const largest = bodies[0]?.requests || 1;
  const shown = showAll ? bodies : bodies.slice(0, ROWS_BEFORE_SHOW_ALL);

  return (
    <>
      <p className="otable-note">
        Figures as each body reported them to the Commission. Gherbal sent none of these requests, so there is nothing of ours
        to compare them with.
      </p>

      <div className="olist" role="table" aria-label="Bodies asked only by others">
        <div className="orow ohead" role="row">
          <span className="rk" role="columnheader">
            #
          </span>
          <span role="columnheader">Body</span>
          <span role="columnheader">Requests received</span>
          <span className="oans" role="columnheader">
            Answered
          </span>
        </div>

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
              <span className="oans" role="cell">
                <span className={answeredAll ? 'chip c-agree' : 'chip c-nofile'}>
                  {formatNumber(body.answered)} of {formatNumber(body.requests)}
                </span>
                <small>{percent(body.answered, body.requests)}%</small>
              </span>
            </div>
          );
        })}
      </div>

      <button
        type="button"
        className="pill omore"
        style={{ display: bodies.length > ROWS_BEFORE_SHOW_ALL ? undefined : 'none' }}
        onClick={onToggleShowAll}
      >
        {showAll ? 'Show fewer' : `Show all ${bodies.length}`}
      </button>
    </>
  );
}
