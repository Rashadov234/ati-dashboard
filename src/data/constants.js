/**
 * Keys and groupings shared by several sections. The values themselves live
 * in reference.json; their labels, in each language, live in src/i18n
 * (status.<key>, route.<key>, bodyType.<key>).
 */
import reference from './reference.json';

/** Body statuses in display order: [{ key, gaveANumber }]. */
export const STATUSES = reference.statuses;

/** Statuses of bodies that gave the Commission a number. */
export const DECLARED_STATUSES = STATUSES.filter((status) => status.gaveANumber).map((status) => status.key);

export function hasDeclaredANumber(body) {
  return DECLARED_STATUSES.includes(body.status);
}

/** The four ways ("doors") a Gherbal request reached a body, with their colours: [{ key, color }]. */
export const REQUEST_DOORS = reference.requestRoutes;
