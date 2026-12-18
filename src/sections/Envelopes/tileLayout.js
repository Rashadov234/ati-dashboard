import { DECLARED_STATUSES } from '../../data/constants.js';

/**
 * The three views of the tile field. Each view is a list of groups; every
 * body falls into the first group whose `includes` test it passes.
 */
export const ENVELOPE_VIEWS = {
  all: [{ key: 'all', label: 'All 324 bodies Gherbal wrote to', color: 'var(--accent)', includes: () => true }],
  said: [
    { key: 'declared', label: 'Gave a number', color: 'var(--accent)', includes: (b) => DECLARED_STATUSES.includes(b.status) },
    { key: 'nothing', label: 'Reported nothing', color: 'var(--silent)', includes: (b) => b.status === 'none' },
    { key: 'nofile', label: 'No file at the Commission', color: 'var(--nofile)', includes: (b) => b.status === 'nofile' },
  ],
  split: [
    { key: 'under', label: 'Reported fewer than we sent', color: 'var(--silent)', includes: (b) => b.status === 'under' },
    { key: 'over', label: 'Reported more than we sent', color: 'var(--purple)', includes: (b) => b.status === 'over' },
    { key: 'agree', label: 'Numbers match', color: 'var(--green)', includes: (b) => b.status === 'agree' },
    {
      key: 'rest',
      label: 'Reported nothing / no file',
      color: 'var(--faint)',
      includes: (b) => b.status === 'none' || b.status === 'nofile',
    },
  ],
};

const TILE_GAP = 4;
const COLUMN_GAP_IN_TILES = 1; // empty tile-width between side-by-side groups
const LABEL_HEIGHT_SIDE_BY_SIDE = 48; // room for a two-line label above each group column
const LABEL_HEIGHT_STACKED = 30; // room for a one-line label above each stacked group
const SPACE_BETWEEN_STACKED_GROUPS = 46;

/** Tile size for the available width: smaller tiles on smaller screens. */
function tileSizeFor(width) {
  if (width < 520) return 26;
  if (width < 900) return 32;
  return 38;
}

/**
 * Works out where every tile goes.
 *
 * @param bodies  bodies in display order (most requests first)
 * @param view    'all' | 'said' | 'split'
 * @param width   width of the field in pixels
 * @returns {
 *   tileSize,
 *   positions: [{ x, y }] — one per body, same order as `bodies`,
 *   groups:    [{ ...group, count, x, labelY, labelWidth }],
 *   height     total field height
 * }
 */
export function computeTileLayout(bodies, view, width) {
  const groups = ENVELOPE_VIEWS[view];
  const tileSize = tileSizeFor(width);
  const step = tileSize + TILE_GAP;
  const totalColumns = Math.floor((width + TILE_GAP) / step);

  const groupIndexOfBody = bodies.map((body) => groups.findIndex((group) => group.includes(body)));
  const counts = groups.map((_, groupIndex) => groupIndexOfBody.filter((index) => index === groupIndex).length);

  // Where each group starts and how many columns it gets
  const columnsAvailable = totalColumns - COLUMN_GAP_IN_TILES * (groups.length - 1);
  const fitsSideBySide = groups.length > 1 && columnsAvailable >= groups.length * 4 && width > 640;
  let groupBoxes;

  if (groups.length === 1) {
    groupBoxes = [{ x: 0, y: LABEL_HEIGHT_STACKED, columns: totalColumns, labelY: 0 }];
  } else if (fitsSideBySide) {
    groupBoxes = sideBySideColumns(counts, columnsAvailable, step);
  } else {
    groupBoxes = stackedRows(counts, totalColumns, step);
  }

  // Place each body in its group, row by row
  const filledInGroup = groups.map(() => 0);
  let height = 0;
  const positions = bodies.map((_, bodyIndex) => {
    const groupIndex = groupIndexOfBody[bodyIndex];
    const box = groupBoxes[groupIndex];
    const slot = filledInGroup[groupIndex]++;

    const x = box.x + (slot % box.columns) * step;
    const y = box.y + Math.floor(slot / box.columns) * step;
    height = Math.max(height, y + tileSize);
    return { x, y };
  });

  return {
    tileSize,
    positions,
    height: height + 10,
    groups: groups.map((group, i) => ({
      ...group,
      count: counts[i],
      x: groupBoxes[i].x,
      labelY: groupBoxes[i].labelY,
      labelWidth: groupBoxes[i].columns * step - TILE_GAP,
    })),
  };
}

/** Groups side by side, each with columns in proportion to its size (at least 3). */
function sideBySideColumns(counts, columnsAvailable, step) {
  const total = counts.reduce((sum, count) => sum + count, 0);
  const columns = counts.map((count) => Math.max(3, Math.round((columnsAvailable * count) / total)));

  // Rounding can overshoot: take columns back from the widest group.
  let excess = columns.reduce((sum, c) => sum + c, 0) - columnsAvailable;
  while (excess > 0) {
    const widest = columns.indexOf(Math.max(...columns));
    columns[widest]--;
    excess--;
  }

  let x = 0;
  return columns.map((columnCount) => {
    const box = { x, y: LABEL_HEIGHT_SIDE_BY_SIDE, columns: columnCount, labelY: 0 };
    x += (columnCount + COLUMN_GAP_IN_TILES) * step;
    return box;
  });
}

/** Groups stacked one under another, each using the full width. */
function stackedRows(counts, totalColumns, step) {
  let y = LABEL_HEIGHT_STACKED;
  return counts.map((count) => {
    const box = { x: 0, y, columns: totalColumns, labelY: y - LABEL_HEIGHT_STACKED };
    y += Math.ceil(count / totalColumns) * step + SPACE_BETWEEN_STACKED_GROUPS;
    return box;
  });
}
