import { useMemo, useRef } from 'react';
import { Section } from '../../components/Section.jsx';
import { ToggleGroup } from '../../components/ToggleGroup.jsx';
import { useTooltip } from '../../components/Tooltip.jsx';
import { useDashboardData } from '../../data/DashboardDataContext.js';
import { useElementWidth } from '../../hooks/useElementWidth.js';
import { formatNumber } from '../../utils/format.js';
import { bodyInitials, logoSpriteStyle } from '../../utils/logoSprite.js';
import { computeTileLayout } from './tileLayout.js';
import './Envelopes.css';

const VIEW_OPTIONS = [
  { value: 'all', label: 'All 324 together' },
  { value: 'said', label: 'Sort by what they reported' },
  { value: 'split', label: 'Split the 108 that gave a number' },
];

/**
 * "324 envelopes": one logo tile per body Gherbal wrote to. The tiles slide
 * between three views: all together, by what they declared, and with the
 * 108 that declared a number split further.
 *
 * @param mode          'all' | 'said' | 'split' (kept in App so it survives moving between pages)
 * @param onModeChange  switches the view
 * @param onOpenBody    opens a body's case file
 * @param loadFailed    true when the data file could not be loaded
 */
export function Envelopes({ mode, onModeChange, onOpenBody, loadFailed }) {
  const data = useDashboardData();
  const fieldRef = useRef(null);
  const fieldWidth = useElementWidth(fieldRef);

  // Bodies with the most Gherbal requests first
  const bodies = useMemo(
    () => (data ? [...data.bodies].sort((a, b) => b.filedRequests - a.filedRequests) : []),
    [data],
  );

  const layout = useMemo(
    () => (bodies.length && fieldWidth ? computeTileLayout(bodies, mode, fieldWidth) : null),
    [bodies, mode, fieldWidth],
  );

  return (
    <Section
      id="envelopes"
      title="The 324 bodies we sent requests to"
      subtitle="Each tile is a public body Gherbal sent at least one request to. Sort them by what they told the Commission, then split up the ones that gave a number. Hover over a tile to see its name; click it for full details."
    >
      <ToggleGroup options={VIEW_OPTIONS} value={mode} onChange={onModeChange} />

      <div className="card env">
        <div
          ref={fieldRef}
          className={mode === 'all' ? 'field all' : 'field'}
          style={layout ? { '--t': `${layout.tileSize}px`, '--h': `${layout.height}px` } : undefined}
        >
          {loadFailed && 'The data could not load.'}
          {layout &&
            bodies.map((body, index) => (
              <BodyTile
                key={body.name}
                body={body}
                position={layout.positions[index]}
                tileSize={layout.tileSize}
                sprite={data.logoSprite}
                onOpen={onOpenBody}
              />
            ))}
          {layout && <GroupLabels groups={layout.groups} />}
        </div>
      </div>

      <p className="note">
        The Commission counts each ministry as one body, while Gherbal keeps a separate record for each department inside it. To
        compare like with like, Gherbal's 383 records are grouped into these 324 bodies.
      </p>
    </Section>
  );
}

function BodyTile({ body, position, tileSize, sprite, onOpen }) {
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
      className={`tile k-${body.status}${hasLogo ? '' : ' nl'}`}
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
  const showCounts = groups.length > 1;

  return (
    <div>
      {groups.map((group) => (
        <div
          key={group.key}
          className="glabel"
          style={{ width: group.labelWidth, transform: `translate(${group.x}px,${group.labelY}px)` }}
        >
          <i style={{ background: group.color }} />
          {showCounts && `${group.count} · `}
          {group.label}
          <span />
        </div>
      ))}
    </div>
  );
}
