import { REQUEST_DOORS, hasDeclaredANumber } from '../../data/constants.js';

/**
 * The mailboxes for each view of "Post all 2,857 letters".
 * Each letter (one Gherbal request) carries a key for both views:
 *   letter.post  which box it goes to when sorted by what the body declared
 *   letter.door  which box it goes to when sorted by how it was sent
 */
export const MAILBOXES = {
  post: [
    { key: 'declared', label: 'To bodies that declared a number', color: '#0c9fc1' },
    { key: 'silent', label: 'To bodies that declared nothing', color: '#c25b5b' },
    { key: 'nofile', label: 'To bodies with no file', color: '#e0a030' },
  ],
  door: REQUEST_DOORS.map(({ key, label, color }) => ({ key, label, color })),
};

export const VIEW_NOTES = {
  post: '1,401 of 2,857 requests — 49% of everything Gherbal filed — went to bodies that told the Commission nothing, or that have no file. None of them appear in the Commission’s figures.',
  door: 'Nearly half of Gherbal’s requests were tender requests filed through Monaqasa; every one is an information request under the same law, and had to be declared.',
};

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
