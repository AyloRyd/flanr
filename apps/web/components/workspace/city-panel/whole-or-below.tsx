'use client';

import { useLayoutEffect, useRef, type ReactNode } from 'react';

/**
 * Keeps a block from showing cut in half at the bottom edge of the panel: where it would cross
 * the edge, space above it moves it just below the edge, so that it shows whole or only on
 * scrolling. A block that fits whole, or lies below the edge anyway, stays where it is. The space
 * follows the panel's height, which changes when a phone's sheet is dragged up, and the height of
 * the content above the block.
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
      const bottom = top + element.offsetHeight;
      const edge = scroller.clientHeight;
      const cut = top < edge && bottom > edge;
      element.style.paddingTop = cut ? `${edge - top}px` : '0px';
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
