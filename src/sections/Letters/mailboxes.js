import { REQUEST_DOORS, hasDeclaredANumber } from '../../data/constants.js';
import { formatNumber as n } from '../../utils/format.js';

/**
 * The mailboxes for each view of "Where our requests went".
 * Each letter (one Gherbal request) carries a key for both views:
 *   letter.post  which box it goes to when sorted by what the body declared
 *   letter.door  which box it goes to when sorted by how it was sent
 */
export const MAILBOXES = {
  post: [
    { key: 'declared', label: 'To bodies that gave a number', color: '#0c9fc1' },
    { key: 'silent', label: 'To bodies that reported nothing', color: '#c25b5b' },
    { key: 'nofile', label: 'To bodies with no file at the Commission', color: '#e0a030' },
  ],
  door: REQUEST_DOORS.map(({ key, label, color }) => ({ key, label, color })),
};

/**
 * The sentence under the mailboxes for each view.
 *
 * @param view     'post' | 'door'
 * @param figures  data.figures
 */
export function viewNote(view, figures) {
  if (view === 'post') {
    return `${n(figures.unreportedRequests)} of ${n(figures.requestsAll)} requests — ${figures.unreportedShare}% of everything Gherbal sent — went to bodies that told the Commission nothing, or that the Commission has no file for. None of these requests appear in the Commission’s figures.`;
  }
  return `Gherbal sends requests four ways: a yearly round of requests to public bodies, a hotline where citizens ask for help, issue-based campaigns, and requests for public tender documents through its Monaqasa platform. ${figures.tenderShare}% were tender requests. All four are information requests under the same law, so all of them should have been reported.`;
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
