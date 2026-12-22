/**
 * Kinds of body among the 95 asked only by others. The data has no type
 * field, so the kind is read from keywords in each body's Arabic name.
 */
export const BODY_TYPES = [
  { key: 'mun', label: 'Municipalities', singular: 'Municipality' },
  { key: 'assoc', label: 'Associations', singular: 'Association' },
  { key: 'chamber', label: 'Chambers of commerce', singular: 'Chamber of commerce' },
  { key: 'caza', label: 'Caza administrations', singular: 'Caza administration' },
  { key: 'union', label: 'Unions of municipalities', singular: 'Union of municipalities' },
  { key: 'inst', label: 'Public institutions', singular: 'Public institution' },
];

/**
 * Order matters: "اتحاد بلديات" (union of municipalities) must be checked
 * before "بلدية" (municipality). SESOBEL, a children's charity, has no
 * keyword in its name, so it is matched by name.
 */
export function bodyTypeOf(name) {
  if (/اتحاد بلديات/.test(name)) return 'union';
  if (/بلدية/.test(name)) return 'mun';
  if (/جمعية|SESOBEL/.test(name)) return 'assoc';
  if (/غرفة/.test(name)) return 'chamber';
  if (/قائمقامية/.test(name)) return 'caza';
  return 'inst';
}
