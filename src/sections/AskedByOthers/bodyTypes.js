/**
 * Kinds of body among those asked only by others. The data has no type
 * field, so the kind is read from keywords in each body's Arabic name.
 * The kinds and their keywords live in src/data/reference.json; their names
 * in each language in src/i18n (bodyType.<key>.plural / .singular).
 */
import reference from '../../data/reference.json';

/** [{ key, nameKeywords }], in matching order. */
export const BODY_TYPES = reference.bodyTypes;

/**
 * The first kind whose keywords appear in the name. Order matters, so
 * "اتحاد بلديات" (union of municipalities) is listed before "بلدية"
 * (municipality). A kind with no keywords catches everything left.
 */
export function bodyTypeOf(name) {
  const match = BODY_TYPES.find(
    (type) => type.nameKeywords.length === 0 || type.nameKeywords.some((keyword) => name.includes(keyword)),
  );
  return match.key;
}
