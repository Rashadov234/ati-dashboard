import { useMemo, useRef, useState } from 'react';
import { Logo } from '../../components/Logo.jsx';
import { Section } from '../../components/Section.jsx';
import { ToggleGroup } from '../../components/ToggleGroup.jsx';
import { useTooltip } from '../../components/Tooltip.jsx';
import { useDashboardData } from '../../data/DashboardDataContext.js';
import { useLocale, useT } from '../../i18n/i18n.js';
import { useElementWidth } from '../../hooks/useElementWidth.js';
import { formatNumber } from '../../utils/format.js';
import { bodyInitials, logoSpriteStyle } from '../../utils/logoSprite.js';
import { matchesSearch } from '../../utils/search.js';
import { ENVELOPE_VIEWS, computeTileLayout } from './tileLayout.js';
import './Envelopes.css';

/** The three grouping buttons; their counts come from the data. */
function viewOptions(figures, t) {
  return [
    { value: 'all', label: t('envelopes.viewAll', { bodies: formatNumber(figures?.bodiesAll) }) },
    { value: 'said', label: t('envelopes.viewSaid') },
    { value: 'split', label: t('envelopes.viewSplit', { count: formatNumber(figures?.gaveANumber) }) },
  ];
}

const DISPLAY_OPTIONS = ['cards', 'table']; // labels: envelopes.cards / envelopes.table

/**
 * "The bodies we sent requests to": one logo tile per body Gherbal wrote to. The tiles slide
 * between three views: all together, by what they declared, and with the
 * bodies that gave a number split further. A switch shows the same bodies,
 * in the same groups, as a table instead.
 *
 * @param mode          'all' | 'said' | 'split' (kept in App so it survives moving between pages)
 * @param onModeChange  switches the view
 * @param onOpenBody    opens a body's case file
 * @param loadFailed    true when the data file could not be loaded
 */
export function Envelopes({ mode, onModeChange, onOpenBody, loadFailed }) {
  const data = useDashboardData();
  const t = useT();
  const [display, setDisplay] = useState('cards');
  const [search, setSearch] = useState('');

  // Bodies with the most Gherbal requests first
  const bodies = useMemo(
    () => (data ? [...data.bodies].sort((a, b) => b.filedRequests - a.filedRequests) : []),
    [data],
  );

  // Names of the bodies matching the search (null when not searching)
  const query = search.trim();
  const matchingNames = useMemo(() => {
    if (!query) return null;
    return new Set(
      bodies
        .filter((body) =>
          matchesSearch(query, body.name, body.gherbalRecordName, ...body.mergedRecords.map((record) => record.name)),
        )
        .map((body) => body.name),
    );
  }, [bodies, query]);

  return (
    <Section
      id="envelopes"
      title={t('envelopes.title', { bodies: formatNumber(data?.figures.bodiesAll) })}
      subtitle={t('envelopes.subtitle')}
    >
      <div className="env-controls">
        <ToggleGroup options={viewOptions(data?.figures, t)} value={mode} onChange={onModeChange} />
        <div className="fview">
          <span className="fview-label">{t('envelopes.display')}</span>
          <div className="viewswitch" role="group" aria-label={t('envelopes.displayLabel')}>
            {DISPLAY_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                className={option === display ? 'on' : undefined}
                aria-pressed={option === display}
                onClick={() => setDisplay(option)}
              >
                {t(`envelopes.${option}`)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="env-search">
        <input
          type="search"
          placeholder={t('common.searchByName')}
          aria-label={t('common.searchByNameLabel')}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        {matchingNames && (
          <span className="env-search-count">
            {matchingNames.size === 0
              ? t('envelopes.noMatch')
              : t(display === 'cards' ? 'envelopes.matchCountFaded' : 'envelopes.matchCount', {
                  count: matchingNames.size,
                  total: bodies.length,
                })}
          </span>
        )}
      </div>

      {loadFailed && <div className="card env">{t('common.loadFailed')}</div>}
      {data &&
        (display === 'cards' ? (
          <TileField bodies={bodies} mode={mode} sprite={data.logoSprite} matchingNames={matchingNames} onOpenBody={onOpenBody} />
        ) : (
          <BodyTable bodies={bodies} mode={mode} matchingNames={matchingNames} query={query} onOpenBody={onOpenBody} />
        ))}

      <p className="note">
        {t('envelopes.note', {
          records: formatNumber(data?.figures.gherbalRecords),
          bodies: formatNumber(data?.figures.bodiesAll),
        })}
      </p>
    </Section>
  );
}

/**
 * The field of logo tiles. It is its own component so that it measures its
 * width afresh every time it is shown (after switching back from the table).
 */
function TileField({ bodies, mode, sprite, matchingNames, onOpenBody }) {
  const fieldRef = useRef(null);
  const fieldWidth = useElementWidth(fieldRef);
  // Arabic reads right to left, so the layout is mirrored: x is measured from the right edge.
  const isRightToLeft = useLocale() === 'ar';
  const placeX = (x, width) => (isRightToLeft ? fieldWidth - x - width : x);

  const layout = useMemo(
    () => (fieldWidth ? computeTileLayout(bodies, mode, fieldWidth) : null),
    [bodies, mode, fieldWidth],
  );

  return (
    <div className="card env">
      <div
        ref={fieldRef}
        className={mode === 'all' ? 'field all' : 'field'}
        style={layout ? { '--t': `${layout.tileSize}px`, '--h': `${layout.height}px` } : undefined}
      >
        {layout &&
          bodies.map((body, index) => (
            <BodyTile
              key={body.name}
              body={body}
              position={{ x: placeX(layout.positions[index].x, layout.tileSize), y: layout.positions[index].y }}
              tileSize={layout.tileSize}
              sprite={sprite}
              isDimmed={matchingNames != null && !matchingNames.has(body.name)}
              onOpen={onOpenBody}
            />
          ))}
        {layout && <GroupLabels groups={layout.groups.map((group) => ({ ...group, x: placeX(group.x, group.labelWidth) }))} />}
      </div>
    </div>
  );
}

/**
 * The same bodies as a table, in the same groups as the selected view
 * (each group under a heading row with its colour and count).
 */
function BodyTable({ bodies, mode, matchingNames, query, onOpenBody }) {
  const t = useT();
  const groups = useMemo(() => {
    const views = ENVELOPE_VIEWS[mode];
    const grouped = views.map((group) => ({ ...group, bodies: [] }));
    // Every body goes in the first group whose test it passes, as with the tiles.
    bodies.forEach((body) => {
      const group = grouped.find((candidate) => candidate.includes(body));
      if (group) group.bodies.push(body);
    });
    return grouped
      .map((group) => ({
        ...group,
        total: group.bodies.length,
        bodies: matchingNames ? group.bodies.filter((body) => matchingNames.has(body.name)) : group.bodies,
      }))
      .filter((group) => group.bodies.length > 0);
  }, [bodies, mode, matchingNames]);

  const showGroupHeadings = ENVELOPE_VIEWS[mode].length > 1;

  return (
    <div className="card env-table-wrap">
      <table className="env-table">
        <thead>
          <tr>
            <th aria-label={t('envelopes.logo')} />
            <th>{t('common.body')}</th>
            <th className="num">{t('common.reportedToCommission')}</th>
            <th className="num">{t('common.sentByGherbal')}</th>
            <th>{t('common.status')}</th>
          </tr>
        </thead>
        {groups.length === 0 && (
          <tbody>
            <tr>
              <td colSpan={5} className="env-empty">
                {t('envelopes.emptyTable', { query })}
              </td>
            </tr>
          </tbody>
        )}
        {groups.map((group) => (
          <tbody key={group.key}>
            {showGroupHeadings && (
              <tr className="env-group">
                <th colSpan={5} scope="rowgroup">
                  <i style={{ background: group.color }} />
                  {t(`envelopes.group.${group.key}`)}{' '}
                  <span>
                    {matchingNames
                      ? t('envelopes.groupCountFiltered', { count: group.bodies.length, total: group.total })
                      : t('envelopes.groupCount', { count: group.total })}
                  </span>
                </th>
              </tr>
            )}
            {group.bodies.map((body) => (
              <BodyTableRow key={body.name} body={body} onOpen={onOpenBody} />
            ))}
          </tbody>
        ))}
        <tfoot>
          <tr>
            <td colSpan={5} className="table-count">
              {t('common.tableCount', { count: matchingNames ? matchingNames.size : bodies.length, total: bodies.length })}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

function BodyTableRow({ body, onOpen }) {
  const t = useT();
  let reported;
  if (body.status === 'nofile') reported = <span className="env-muted">{t('common.noFile')}</span>;
  else if (body.declaredRequests == null) reported = <span className="env-nothing">{t('common.nothing')}</span>;
  else reported = formatNumber(body.declaredRequests);

  const open = () => onOpen(body);

  return (
    <tr
      tabIndex={0}
      onClick={open}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          open();
        }
      }}
    >
      <td>
        <Logo body={body} size={36} />
      </td>
      <td className="env-name ar">{body.name}</td>
      <td className="num">
        {reported}
        {body.declaredAnswered != null && <small>{t('common.answered', { n: formatNumber(body.declaredAnswered) })}</small>}
      </td>
      <td className="num">
        {formatNumber(body.filedRequests)}
        <small>{t('common.answered', { n: formatNumber(body.filedAnswered) })}</small>
      </td>
      <td>
        <span className={`chip c-${body.status}`}>{t(`status.${body.status}`)}</span>
      </td>
    </tr>
  );
}

function BodyTile({ body, position, tileSize, sprite, isDimmed, onOpen }) {
  const tooltip = useTooltip();
  const t = useT();
  const hasLogo = body.logoIndex >= 0;

  const declaredText =
    body.status === 'nofile'
      ? t('common.noFile')
      : body.declaredRequests == null
        ? t('common.nothing')
        : formatNumber(body.declaredRequests);
  const tooltipContent = (
    <>
      <b className="ar">{body.name}</b>
      <br />
      {t('envelopes.tooltip', { reported: declaredText, sent: formatNumber(body.filedRequests) })}
    </>
  );

  return (
    <button
      type="button"
      className={`tile k-${body.status}${hasLogo ? '' : ' nl'}${isDimmed ? ' dim' : ''}`}
      aria-label={body.name}
      style={{
        transform: `translate(${position.x}px,${position.y}px)`,
        ...logoSpriteStyle(body.logoIndex, tileSize, sprite),
      }}
      onMouseEnter={(event) => tooltip.show(event, tooltipContent)}
      onMouseMove={(event) => tooltip.move(event)}
      onMouseLeave={() => tooltip.hide()}
      onClick={() => {
        tooltip.hide();
        onOpen(body);
      }}
    >
      {hasLogo ? '' : bodyInitials(body.name)}
    </button>
  );
}

/** Colour swatch, count and name above each group of tiles. */
function GroupLabels({ groups }) {
  const t = useT();

  return (
    <div>
      {groups.map((group) => (
        <div
          key={group.key}
          className="glabel"
          style={{ width: group.labelWidth, transform: `translate(${group.x}px,${group.labelY}px)` }}
        >
          <i style={{ background: group.color }} />
          {`${group.count} · `}
          {t(`envelopes.group.${group.key}`)}
          <span />
        </div>
      ))}
    </div>
  );
}
