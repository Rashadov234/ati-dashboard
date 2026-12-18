import { useLayoutEffect, useState } from 'react';

/**
 * Width in pixels of the element behind `ref`, kept up to date as it resizes.
 * Only width changes cause a re-render (height changes are ignored on purpose,
 * because some elements change their own height when they re-layout).
 */
export function useElementWidth(ref) {
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return undefined;

    setWidth(element.clientWidth);

    const observer = new ResizeObserver(() => {
      setWidth((previous) => (element.clientWidth === previous ? previous : element.clientWidth));
    });
    observer.observe(element);

    return () => observer.disconnect();
  }, [ref]);

  return width;
}
