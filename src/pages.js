/**
 * The sub-pages, in the order their cards appear in the home page header.
 * Titles and descriptions are in src/i18n (pages.<key>.title / .description).
 *
 *   path         URL of the page, after the language (/en/bodies, /ar/bodies)
 *   key          its key in the language files
 *   descriptionVars(stats)  the figures its description needs, from the data file's stats
 *   strip        colour of the card's top edge
 */
const n = (value) => value.toLocaleString('en');

export const SUB_PAGES = [
  {
    path: '/bodies',
    key: 'bodies',
    descriptionVars: (s) => ({ bodies: n(s.bodiesAll) }),
    strip: 'var(--accent)',
  },
  {
    path: '/gaps',
    key: 'gaps',
    descriptionVars: () => ({}),
    strip: 'var(--silent)',
  },
  {
    path: '/asked-by-others',
    key: 'others',
    descriptionVars: (s) => ({ bodies: n(s.othersCount), requests: n(s.othersRequests) }),
    strip: 'var(--purple)',
  },
  {
    path: '/no-file',
    key: 'nofile',
    descriptionVars: (s) => ({ bodies: n(s.nofile) }),
    strip: 'var(--nofile)',
  },
];
