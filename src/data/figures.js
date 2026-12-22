/**
 * Every figure shown on the site, worked out once from public/ati-data.json.
 * No section writes a number into its text: it reads it from here, so a new
 * data file updates the whole site.
 *
 *   raw.stats  totals as published by Gherbal
 *   raw.nacc   the Commission's register-wide figures
 *   bodies     the normalized rows (see normalizeData.js)
 *   others     the bodies asked only by others: [{ name, requests, answered }]
 */
export function computeFigures(raw, bodies, others) {
  const stats = raw.stats;
  const nacc = raw.nacc;
  const sum = (list, value) => list.reduce((total, item) => total + value(item), 0);
  const percent = (part, whole) => (whole ? Math.round((part / whole) * 100) : 0);

  // Bodies Gherbal wrote to, by what they reported
  const statusCounts = { none: 0, under: 0, over: 0, agree: 0, nofile: 0 };
  bodies.forEach((body) => {
    statusCounts[body.status] = (statusCounts[body.status] || 0) + 1;
  });

  // The Commission's register, step by step
  const neverFilled = nacc.bodies - nacc.responded;
  const filledNone = nacc.responded - stats.declaringRegisterWide;
  // The silent bodies sit in one of those two piles; the register doesn't say which,
  // so the sieve takes them from both in proportion to the piles' sizes.
  const silentFromNeverFilled = Math.round((stats.silentBodies * neverFilled) / (neverFilled + filledNone));

  // Over the bodies that gave a number and that Gherbal also wrote to
  const otherRequests = stats.bothTheirRequests - stats.bothRequests;
  const claimedToOthers = stats.bothTheirAnswered - stats.bothAnswered;

  // Requests that never reach the Commission's figures
  const unreportedRequests = stats.silentRequests + stats.nofileRequests;

  // Requests by route
  const requestsByRoute = {
    annual: sum(bodies, (body) => body.requestsByDoor.annual),
    hotline: sum(bodies, (body) => body.requestsByDoor.hotline),
    campaigns: sum(bodies, (body) => body.requestsByDoor.campaigns),
    monaqasa: sum(bodies, (body) => body.requestsByDoor.monaqasa),
  };

  return {
    // Bodies Gherbal wrote to
    bodiesAll: stats.bodiesAll, // 324
    gherbalRecords: stats.bodiesWritten, // 383 records, before departments are grouped into ministries
    statusCounts, // { none, under, over, agree, nofile }
    gaveANumber: stats.declaringWeWroteTo, // 108
    silentBodies: stats.silentBodies, // 178
    noFileBodies: stats.nofile, // 38

    // Gherbal's requests
    requestsAll: stats.requestsAll, // 2,857
    answeredAll: stats.answeredAll,
    silentRequests: stats.silentRequests, // 1,255
    noFileRequests: stats.nofileRequests, // 146
    unreportedRequests, // 1,401
    unreportedShare: percent(unreportedRequests, stats.requestsAll), // 49
    requestsByRoute,
    tenderShare: percent(requestsByRoute.monaqasa, stats.requestsAll),

    // The Commission's register
    commission: {
      bodies: nacc.bodies, // 1,480
      responded: nacc.responded, // 984
      respondedPct: nacc.respondedPct, // as the Commission rounds it
      neverFilled, // 496
      declaredARequest: stats.declaringRegisterWide, // 203
      filledNone, // 781
      askedByGherbal: stats.declaringWeWroteTo, // 108
      askedOnlyByOthers: stats.othersCount, // 95
      silentFromNeverFilled,
      silentFromFilledNone: stats.silentBodies - silentFromNeverFilled,
      asOf: nacc.asOf, // "2026-09-30"
    },

    // Said vs recorded, over the bodies that gave a number
    compared: {
      bodies: stats.declaringWeWroteTo,
      theirRequests: stats.bothTheirRequests, // 2,354
      theirAnswered: stats.bothTheirAnswered, // 2,095
      ourRequests: stats.bothRequests, // 1,456
      ourAnswered: stats.bothAnswered, // 883
      theirAnswerRate: percent(stats.bothTheirAnswered, stats.bothTheirRequests), // 89
      ourAnswerRate: percent(stats.bothAnswered, stats.bothRequests), // 61
      ourShareOfTheirRequests: percent(stats.bothRequests, stats.bothTheirRequests), // 62
      otherRequests, // 898
      claimedToOthers, // 1,212
      answersBeyondRequests: claimedToOthers - otherRequests, // 314
    },

    // Bodies asked only by others
    others: {
      bodies: others.length, // 95
      requests: sum(others, (body) => body.requests), // 1,412
      fullyAnswered: others.filter((body) => body.answered >= body.requests).length,
    },
  };
}
