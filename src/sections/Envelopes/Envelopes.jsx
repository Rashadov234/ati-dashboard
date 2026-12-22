import { useMemo, useRef, useState } from 'react';
import { Logo } from '../../components/Logo.jsx';
import { Section } from '../../components/Section.jsx';
import { ToggleGroup } from '../../components/ToggleGroup.jsx';
import { useTooltip } from '../../components/Tooltip.jsx';
import { STATUS_LABELS } from '../../data/constants.js';
import { useDashboardData } from '../../data/DashboardDataContext.js';
import { useElementWidth } from '../../hooks/useElementWidth.js';
import { formatNumber } from '../../utils/format.js';
import { bodyInitials, logoSpriteStyle } from '../../utils/logoSprite.js';
import { matchesSearch } from '../../utils/search.js';
import { ENVELOPE_VIEWS, computeTileLayout } from './tileLayout.js';
import './Envelopes.css';

/** The three grouping buttons; their counts come from the data. */
function viewOptions(figures) {
  return [
    { value: 'all', label: `All ${formatNumber(figures?.bodiesAll)} together` },
    { value: 'said', label: 'Sort by what they reported' },
    { value: 'split', label: `Split the ${formatNumber(figures?.gaveANumber)} that gave a number` },
  ];
}

const DISPLAY_OPTIONS = [
  { value: 'cards', label: 'Cards' },
  { value: 'table', label: 'Table' },
];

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
      title={`The ${formatNumber(data?.figures.bodiesAll)} bodies we sent requests to`}
      subtitle="Each tile is a public body Gherbal sent at least one request to. Sort them by what they told the Commission, then split up the ones that gave a number. Hover over a tile to see its name; click it for full details. Prefer a list? Switch to the table."
    >
      <div className="env-controls">
        <ToggleGroup options={viewOptions(data?.figures)} value={mode} onChange={onModeChange} />
        <div className="fview">
          <span className="fview-label">View</span>
          <div className="viewswitch" role="group" aria-label="Show as cards or table">
            {DISPLAY_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                className={option.value === display ? 'on' : undefined}
                aria-pressed={option.value === display}
                onClick={() => setDisplay(option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="env-search">
        <input
          type="search"
          placeholder="Search by body name…"
          aria-label="Search bodies by name"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        {matchingNames && (
          <span className="env-search-count">
            {matchingNames.size === 0
              ? 'No body matches'
              : `${matchingNames.size} of ${bodies.length} bodies match${display === 'cards' ? ' (the others are faded)' : ''}`}
          </span>
        )}
      </div>

      {loadFailed && <div className="card env">The data could not load.</div>}
      {data &&
        (display === 'cards' ? (
          <TileField bodies={bodies} mode={mode} sprite={data.logoSprite} matchingNames={matchingNames} onOpenBody={onOpenBody} />
        ) : (
          <BodyTable bodies={bodies} mode={mode} matchingNames={matchingNames} query={query} onOpenBody={onOpenBody} />
        ))}

      <p className="note">
        The Commission counts each ministry as one body, while Gherbal keeps a separate record for each department inside it. To
        compare like with like, Gherbal's {formatNumber(data?.figures.gherbalRecords)} records are grouped into these{' '}
        {formatNumber(data?.figures.bodiesAll)} bodies.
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
              position={layout.positions[index]}
              tileSize={layout.tileSize}
              sprite={sprite}
              isDimmed={matchingNames != null && !matchingNames.has(body.name)}
              onOpen={onOpenBody}
            />
          ))}
        {layout && <GroupLabels groups={layout.groups} />}
      </div>
    </div>
  );
}

/**
 * The same bodies as a table, in the same groups as the selected view
 * (each group under a heading row with its colour and count).
 */
function BodyTable({ bodies, mode, matchingNames, query, onOpenBody }) {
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
            <th aria-label="Logo" />
            <th>Body</th>
            <th className="num">Reported to the Commission</th>
            <th className="num">Sent by Gherbal</th>
            <th>Status</th>
          </tr>
        </thead>
        {groups.length === 0 && (
          <tbody>
            <tr>
              <td colSpan={5} className="env-empty">
                No body name matches “{query}”. Try fewer letters.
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
                  {group.label}{' '}
                  <span>
                    · {matchingNames ? `${group.bodies.length} of ${group.total}` : group.total} bodies
                  </span>
                </th>
              </tr>
            )}
            {group.bodies.map((body) => (
              <BodyTableRow key={body.name} body={body} onOpen={onOpenBody} />
            ))}
          </tbody>
        ))}
      </table>
    </div>
  );
}

function BodyTableRow({ body, onOpen }) {
  let reported;
  if (body.status === 'nofile') reported = <span className="env-muted">no file</span>;
  else if (body.declaredRequests == null) reported = <span className="env-nothing">nothing</span>;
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
        {body.declaredAnswered != null && <small>{formatNumber(body.declaredAnswered)} answered</small>}
      </td>
      <td className="num">
        {formatNumber(body.filedRequests)}
        <small>{formatNumber(body.filedAnswered)} answered</small>
      </td>
      <td>
        <span className={`chip c-${body.status}`}>{STATUS_LABELS[body.status]}</span>
      </td>
    </tr>
  );
}

function BodyTile({ body, position, tileSize, sprite, isDimmed, onOpen }) {
  const tooltip = useTooltip();
  const hasLogo = body.logoIndex >= 0;

  const declaredText =
    body.status === 'nofile' ? 'no file' : body.declaredRequests == null ? 'nothing' : formatNumber(body.declaredRequests);
  const tooltipContent = (
    <>
      <b className="ar">{body.name}</b>
      <br />
      Reported to the Commission: {declaredText} · Sent by Gherbal: {formatNumber(body.filedRequests)}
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
          {group.label}
          <span />
        </div>
      ))}
    </div>
  );
}
