import { REQUEST_DOORS, hasDeclaredANumber } from '../../data/constants.js';
import { formatNumber as n } from '../../utils/format.js';

/**
 * The mailboxes for each view of "Where our requests went".
 * Each letter (one Gherbal request) carries a key for both views:
 *   letter.post  which box it goes to when sorted by what the body declared
 *   letter.door  which box it goes to when sorted by how it was sent
 *
 * Box names are in src/i18n: letters.box.<key> (post) and route.<key> (door).
 */
export const MAILBOXES = {
  post: [
    { key: 'declared', labelKey: 'letters.box.declared', color: '#0c9fc1' },
    { key: 'silent', labelKey: 'letters.box.silent', color: '#c25b5b' },
    { key: 'nofile', labelKey: 'letters.box.nofile', color: '#e0a030' },
  ],
  door: REQUEST_DOORS.map(({ key, color }) => ({ key, labelKey: `route.${key}`, color })),
};

/**
 * The sentence under the mailboxes for each view.
 *
 * @param view     'post' | 'door'
 * @param figures  data.figures
 * @param t        the translate function from useT()
 */
export function viewNote(view, figures, t) {
  if (view === 'post') {
    return t('letters.notePost', {
      unreported: n(figures.unreportedRequests),
      requests: n(figures.requestsAll),
      pct: figures.unreportedShare,
    });
  }
  return t('letters.noteDoor', { pct: figures.tenderShare });
}

/** One letter per Gherbal request, in random order so the boxes fill evenly. */
export function buildLetters(bodies) {
  const letters = [];

  bodies.forEach((body) => {
    let postBox;
    if (hasDeclaredANumber(body)) postBox = 'declared';
    else if (body.status === 'none') postBox = 'silent';
    else postBox = 'nofile';

    REQUEST_DOORS.forEach(({ key: door }) => {
      for (let i = 0; i < body.requestsByDoor[door]; i++) {
        letters.push({ post: postBox, door, x: -20, y: 0, targetX: 0, targetY: 0, color: '', delay: 0 });
      }
    });
  });

  return letters.sort(() => Math.random() - 0.5);
}

/** How many letters land in each box of a view. */
export function countLettersPerBox(letters, view) {
  const counts = {};
  MAILBOXES[view].forEach((box) => {
    counts[box.key] = letters.filter((letter) => letter[view] === box.key).length;
  });
  return counts;
}
