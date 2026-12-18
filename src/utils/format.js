/** Formats a number with thousands separators ("1,480"). null/undefined → "—". */
export function formatNumber(value) {
  return value == null ? '—' : Number(value).toLocaleString('en');
}

/** Rounds a ratio to a whole percentage. */
export function percent(part, whole) {
  return Math.round((part / whole) * 100);
}
