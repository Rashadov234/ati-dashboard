/**
 * Labels and groupings shared by several sections. The values themselves
 * live in reference.json; this module only shapes them for the code.
 */
import reference from './reference.json';

/** Body statuses in display order: [{ key, label, gaveANumber }]. */
export const STATUSES = reference.statuses;

/** What each body status means, as shown on chips and in the case file. */
export const STATUS_LABELS = Object.fromEntries(STATUSES.map((status) => [status.key, status.label]));

/** Statuses of bodies that gave the Commission a number. */
export const DECLARED_STATUSES = STATUSES.filter((status) => status.gaveANumber).map((status) => status.key);

export function hasDeclaredANumber(body) {
  return DECLARED_STATUSES.includes(body.status);
}

/** The four ways ("doors") a Gherbal request reached a body, with their colours: [{ key, label, color }]. */
export const REQUEST_DOORS = reference.requestRoutes;

/** Where the figures come from (names, links, the Commission dashboard's year). */
export const SOURCES = reference.sources;
