'use client';

import { useLayoutEffect, useRef, type ReactNode } from 'react';

/**
 * For the last block of the panel: when the panel scrolls and the block starts above its bottom
 * edge, space above the block moves it just below the edge, so that it shows only on scrolling
 * and never cut. The padding under the block counts as part of it. When the panel does not scroll,
 * everything fits and the block stays where it is. The space follows the panel's height, which
 * changes when a phone's sheet is dragged up, and the height of the content above the block.
 */
export function WholeOrBelow({ children }: { children: ReactNode }) {
  const block = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const element = block.current;
    const scroller = element ? scrollingAncestor(element) : null;
    if (!element || !scroller) return;

    const place = () => {
      element.style.paddingTop = '0px';
      const top =
        element.getBoundingClientRect().top -
        scroller.getBoundingClientRect().top +
        scroller.scrollTop;
      const edge = scroller.clientHeight;
      // The block is last, so the panel scrolls exactly when the block or the padding under it
      // crosses the edge.
      const scrolls = scroller.scrollHeight > edge + 1;
      element.style.paddingTop = scrolls && top < edge ? `${edge - top}px` : '0px';
    };

    place();
    const observer = new ResizeObserver(place);
    observer.observe(scroller);
    // The content above the block grows too, for example when older visits are loaded.
    if (element.parentElement) observer.observe(element.parentElement);
    return () => observer.disconnect();
  }, []);

  return <div ref={block}>{children}</div>;
}

function scrollingAncestor(element: HTMLElement): HTMLElement | null {
  for (let parent = element.parentElement; parent; parent = parent.parentElement) {
    const { overflowY } = getComputedStyle(parent);
    if (overflowY === 'auto' || overflowY === 'scroll') return parent;
  }
  return null;
}
