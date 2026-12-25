import { useEffect, useRef } from 'react';

/**
 * A box that scrolls sideways on a narrow screen and opens on its end, where the latest months
 * are.
 */
export function useScrolledToEnd<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const element = ref.current;
    if (element) element.scrollLeft = element.scrollWidth;
  }, []);
  return ref;
}
