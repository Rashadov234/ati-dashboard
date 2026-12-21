/**
 * The sub-pages, in the order their cards appear in the home page header.
 *
 *   path         URL of the page
 *   title        card title, breadcrumb and browser-tab title
 *   description  one line under the card title, built from the data file's stats
 *   strip        colour of the card's top edge
 */
export const SITE_TITLE = 'What the administrations told the Commission';

const n = (value) => value.toLocaleString('en');

export const SUB_PAGES = [
  {
    path: '/bodies',
    title: 'Find a body',
    description: (s) => `Search all ${n(s.bodiesAll)} bodies we sent requests to`,
    strip: 'var(--accent)',
  },
  {
    path: '/gaps',
    title: 'Biggest gaps',
    description: () => 'Where reports fall furthest below what we sent',
    strip: 'var(--silent)',
  },
  {
    path: '/asked-by-others',
    title: 'Asked by others',
    description: (s) => `${n(s.othersCount)} bodies, ${n(s.othersRequests)} requests, none of them from us`,
    strip: 'var(--purple)',
  },
  {
    path: '/no-file',
    title: 'No file at the Commission',
    description: (s) => `${n(s.nofile)} bodies the Commission has no record of`,
    strip: 'var(--nofile)',
  },
];
