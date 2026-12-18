const query = typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

/**
 * True when the visitor has asked their system to reduce motion.
 * Read once when the page loads, like the animations that use it.
 */
export const prefersReducedMotion = Boolean(query?.matches);

export function usePrefersReducedMotion() {
  return prefersReducedMotion;
}
