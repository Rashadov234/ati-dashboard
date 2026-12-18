import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from './usePrefersReducedMotion.js';

const DURATION_MS = 800;

/**
 * Animates a number towards `target` over 0.8s with an ease-out curve.
 * Whenever `target` changes, counting continues from the value currently shown.
 *
 * @param target      the number to count to
 * @param startFrom   the number shown on first render (defaults to `target`, i.e. no animation)
 */
export function useCountUp(target, startFrom = target) {
  const [displayed, setDisplayed] = useState(startFrom);
  const currentValue = useRef(startFrom);

  useEffect(() => {
    const from = currentValue.current;

    if (prefersReducedMotion || from === target) {
      currentValue.current = target;
      setDisplayed(target);
      return undefined;
    }

    const startTime = performance.now();
    let frame;

    const tick = (now) => {
      const progress = Math.min(1, (now - startTime) / DURATION_MS);
      const eased = 1 - (1 - progress) ** 3;
      const value = Math.round(from + (target - from) * eased);

      currentValue.current = value;
      setDisplayed(value);

      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target]);

  return displayed;
}
