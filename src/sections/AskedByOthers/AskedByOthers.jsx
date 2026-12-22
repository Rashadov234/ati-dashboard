import { useMemo, useState } from 'react';
import { Section } from '../../components/Section.jsx';
import { useDashboardData } from '../../data/DashboardDataContext.js';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion.js';
import { useT } from '../../i18n/i18n.js';
import { formatNumber, percent } from '../../utils/format.js';
import { normalizeForSearch } from '../../utils/search.js';
import { BODY_TYPES, bodyTypeOf } from './bodyTypes.js';
import './AskedByOthers.css';

const STAGGERED_ROWS = 12; // the first rows fade in one after another; the rest appear at once
const TOP_BODIES = 3; // the first headline card is about the biggest three
const ROW_STAGGER_MS = 30;

/**
 * "Declared to the Commission, never asked by us": the 95 bodies asked only
 * by journalists, researchers, individuals and associations, filterable by
 * kind of body.
 */
export function AskedByOthers() {
  const data = useDashboardData();
  const t = useT();
  const [selectedType, setSelectedType] = useState('all');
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

  return (
    <Section
      id="others"
      title={t('others.title')}
      subtitle={t('others.subtitle', {
        bodies: formatNumber(data?.figures.others.bodies),
        requests: formatNumber(data?.figures.others.requests),
      })}
    >
      {data && (
        <div className="otop">
          <div className="card ostat">
            <b>{t('others.topBodies', { count: TOP_BODIES })}</b>
            <span>
              {t('others.topShare', {
                top: formatNumber(topRequests),
                total: formatNumber(totalRequests),
                pct: percent(topRequests, totalRequests),
              })}
            </span>
          </div>
          <div className="card ostat">
            <b>{t('others.countOf', { count: formatNumber(municipalities.bodyCount), total: formatNumber(bodies.length) })}</b>
            <span>{t('others.munText', { requests: formatNumber(municipalities.requests) })}</span>
          </div>
          <div className="card ostat">
            <b>{t('others.countOf', { count: formatNumber(fullyAnsweredCount), total: formatNumber(bodies.length) })}</b>
            <span>{t('others.fullText')}</span>
          </div>
        </div>
      )}

      <div className="card obox">
        <h3 style={{ fontSize: 17, marginBottom: 10 }}>{t('others.pickType')}</h3>

        {data && (
          <>
            <TypeButtons
              typeTotals={typeTotals}
              allTotals={{ bodyCount: bodies.length, requests: totalRequests }}
              selectedType={selectedType}
              onSelect={setSelectedType}
            />
            <BodyList
              // Keyed so the rows replay their entrance whenever the selection changes (not on every keystroke)
              key={selectedType}
              bodies={bodies.filter((body) => selectedType === 'all' || body.type === selectedType)}
              search={search}
              onSearchChange={setSearch}
            />
          </>
        )}
      </div>
    </Section>
  );
}

/** One button per kind of body, plus "All bodies". */
function TypeButtons({ typeTotals, allTotals, selectedType, onSelect }) {
  const t = useT();
  const options = [
    { key: 'all', label: t('others.allBodies'), ...allTotals },
    ...typeTotals.map((type) => ({ ...type, label: t(`bodyType.${type.key}.plural`) })),
  ];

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
            {t('others.typeCount', { count: type.bodyCount, requests: formatNumber(type.requests) })}
          </span>
        </button>
      ))}
    </div>
  );
}

/**
 * Ranked table of bodies: requests received (number + bar) and how many of
 * them each body says it answered. All figures are as the bodies reported them.
 * Every body is listed; the table scrolls inside its box, under a fixed header.
 */
function BodyList({ bodies, search, onSearchChange }) {
  const reducedMotion = usePrefersReducedMotion();
  const t = useT();
  // Bars are scaled to the largest body of the selected type, so they don't jump while typing.
  const largest = bodies[0]?.requests || 1;

  const query = normalizeForSearch(search.trim());
  const isSearching = query.length > 0;
  const shown = isSearching ? bodies.filter((body) => normalizeForSearch(body.name).includes(query)) : bodies;

  return (
    <>
      <p className="otable-note">{t('others.tableNote')}</p>

      <div className="osearch">
        <input
          type="search"
          placeholder={t('common.searchByName')}
          aria-label={t('common.searchByNameLabel')}
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
        />
        {isSearching && (
          <span className="osearch-count">
            {shown.length === 0
              ? t('others.noMatch')
              : t('others.matchCount', { matched: shown.length, count: bodies.length })}
          </span>
        )}
      </div>

      <div className="olist" role="table" aria-label={t('others.tableLabel')}>
        <div className="orow ohead" role="row">
          <span className="rk" role="columnheader">
            #
          </span>
          <span role="columnheader">{t('common.body')}</span>
          <span role="columnheader">{t('others.colReceived')}</span>
          <span className="oanswered" role="columnheader">
            {t('others.colAnswered')}
          </span>
          <span className="orate" role="columnheader">
            {t('others.colRate')}
          </span>
        </div>

        {isSearching && shown.length === 0 && (
          <p className="oempty">{t('others.empty', { query: search.trim() })}</p>
        )}

        {shown.map((body, index) => {
          const answeredAll = body.answered >= body.requests;
          return (
            <div
              key={body.name}
              className="orow"
              role="row"
              style={{ animationDelay: `${reducedMotion || index >= STAGGERED_ROWS ? 0 : index * ROW_STAGGER_MS}ms` }}
            >
              <span className="rk" role="cell">
                {index + 1}
              </span>
              <span className="onm" role="cell">
                <b className="ar">{body.name}</b>
                <small>{t(`bodyType.${body.type}.singular`)}</small>
              </span>
              <span className="otrack" role="cell">
                <em>
                  {formatNumber(body.requests)}
                  <small className="omob">{t('others.received')}</small>
                </em>
                <span className="obar">
                  <i style={{ width: `${Math.max(1, (body.requests / largest) * 100)}%` }} />
                </span>
              </span>
              <span className="oanswered" role="cell">
                {formatNumber(body.answered)}
                <small className="omob">{t('others.answered')}</small>
              </span>
              <span className="orate" role="cell">
                <span className={answeredAll ? 'chip c-agree' : 'chip c-nofile'}>{percent(body.answered, body.requests)}%</span>
              </span>
            </div>
          );
        })}
      </div>
      <div className="table-count otable-count">{t('common.tableCount', { count: shown.length, total: bodies.length })}</div>
    </>
  );
}
