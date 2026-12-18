import { useEffect, useState } from 'react';

/**
 * Becomes true the first time the element behind `ref` is visible on screen,
 * then stops watching. `threshold` is the share of the element that must be
 * visible (0–1).
 */
export function useInViewOnce(ref, threshold) {
  const [hasEntered, setHasEntered] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element || hasEntered) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHasEntered(true);
          observer.disconnect();
        }
      },
      { threshold },
    );
    observer.observe(element);

    return () => observer.disconnect();
  }, [ref, threshold, hasEntered]);

  return hasEntered;
}
