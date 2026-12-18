/**
 * Kinds of body among the 95 asked only by others. The data has no type
 * field, so the kind is read from keywords in each body's Arabic name.
 */
export const BODY_TYPES = [
  { key: 'mun', label: 'Municipalities' },
  { key: 'assoc', label: 'Associations' },
  { key: 'chamber', label: 'Chambers of commerce' },
  { key: 'caza', label: 'Caza administrations' },
  { key: 'union', label: 'Unions of municipalities' },
  { key: 'inst', label: 'Public institutions' },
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
