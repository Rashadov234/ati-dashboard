/**
 * Labels and groupings shared by several sections.
 */

/** What each body status means, as shown on chips and in the case file. */
export const STATUS_LABELS = {
  none: 'Declared nothing',
  under: 'Declared fewer',
  over: 'Declared more',
  agree: 'Figures match',
  nofile: 'No file at the Commission',
};

/** Statuses of bodies that gave the Commission a number. */
export const DECLARED_STATUSES = ['under', 'over', 'agree'];

export function hasDeclaredANumber(body) {
  return DECLARED_STATUSES.includes(body.status);
}

/** The four ways ("doors") a Gherbal request reached a body, with their colours. */
export const REQUEST_DOORS = [
  { key: 'annual', label: 'Annual round', caseFileLabel: 'Annual round', color: '#1e3a5f' },
  { key: 'hotline', label: 'Hotline', caseFileLabel: 'Hotline', color: '#0c9fc1' },
  { key: 'campaigns', label: 'Campaigns', caseFileLabel: 'Campaigns', color: '#9a89cf' },
  { key: 'monaqasa', label: 'Tender requests via Monaqasa', caseFileLabel: 'Monaqasa tenders', color: '#57b384' },
];
