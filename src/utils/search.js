/**
 * Prepares text for a name search: lower-case, and Arabic letters that the
 * register spells inconsistently treated as one letter: أ إ آ → ا, ة → ه, ى → ي.
 */
export function normalizeForSearch(text) {
  return (text || '').toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
}

/** True when `query` (already trimmed) appears in any of the given texts. */
export function matchesSearch(query, ...texts) {
  const needle = normalizeForSearch(query);
  return texts.some((text) => normalizeForSearch(text).includes(needle));
}
