import { computeFigures } from './figures.js';

/**
 * The data file (public/ati-data.json) is stored with short keys to keep it
 * small. This module turns it into objects with descriptive names, so the
 * rest of the app never has to guess what `t` or `ma` means.
 *
 * Raw body row keys:
 *   b    body name (Arabic, as in the Commission's register)
 *   o    name of the matching record in Gherbal's register (or a note such as "5 سجلات عندنا")
 *   k    status: 'none' | 'under' | 'over' | 'agree' | 'nofile'
 *   t    requests the body declared to the Commission (null = left blank)
 *   ta   requests the body says it answered
 *   m    requests Gherbal filed with the body
 *   ma   Gherbal requests that were answered
 *   rf   Gherbal requests that were refused
 *   an / h / c / q   Gherbal requests by "door": annual round, hotline, campaigns, Monaqasa tenders
 *   l    index of the body's logo in public/logos.webp (-1 = no logo)
 *   gone true when the body has been abolished
 *   mem  Gherbal records folded into this body: [name, filed, answered]
 *
 * Raw "others" row: [name, requests declared, requests answered]
 */

export function normalizeDashboardData(raw) {
  const bodies = raw.rows.map(normalizeBody);
  const askedByOthers = raw.others.map(([name, requests, answered]) => ({ name, requests, answered }));
  return {
    bodies,
    askedByOthers,
    figures: computeFigures(raw, bodies, askedByOthers), // every figure the site shows (see figures.js)
    logoSprite: raw.sprite, // { cols, rows, size }
    stats: raw.stats, // totals as published by Gherbal (see the "stats" block of the file)
    commission: raw.nacc, // the Commission's register-wide figures: { bodies, responded, respondedPct, asOf, ... }
  };
}

function normalizeBody(row) {
  return {
    name: row.b,
    gherbalRecordName: row.o,
    status: row.k,
    declaredRequests: row.t,
    declaredAnswered: row.ta,
    filedRequests: row.m,
    filedAnswered: row.ma,
    refused: row.rf,
    requestsByDoor: {
      annual: row.an,
      hotline: row.h,
      campaigns: row.c,
      monaqasa: row.q,
    },
    logoIndex: row.l,
    isAbolished: Boolean(row.gone),
    mergedRecords: row.mem.map(([name, filed, answered]) => ({ name, filed, answered })),
  };
}
