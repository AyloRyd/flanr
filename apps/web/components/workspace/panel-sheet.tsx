'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, type ReactNode } from 'react';
import { draggedHeight, isFlickUp, reachesExpand } from '@/lib/sheet';

interface PanelSheetProps {
  label: string;
  /** The page that the sheet expands to. */
  expandHref: string;
  className: string;
  children: ReactNode;
}

/** Below this width the panel opens from the bottom as a sheet (Tailwind's `sm`). */
const phoneQuery = '(max-width: 639px)';
/** How far a finger moves before the move counts as a drag and not a tap. */
const dragSlop = 6;
const snapMilliseconds = 200;

interface Drag {
  startY: number;
  startHeight: number;
  startTime: number;
  y: number;
  dragging: boolean;
}

/**
 * The city panel's frame. On a phone it is a sheet that the user drags up and down with a
 * finger (FR-MAP-004). Dragged to 90% of the screen, or flicked up, it expands to the full city
 * page; let go lower, it moves back. A drag starts only with the panel scrolled to its top, so
 * that scrolling in the panel stays scrolling.
 */
export function PanelSheet({ label, expandHref, className, children }: PanelSheetProps) {
  const router = useRouter();
  const sheet = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = sheet.current;
    if (!element) return;
    let drag: Drag | null = null;
    let expanding = false;

    const setHeight = (height: string, animate: boolean) => {
      element.style.transition = animate ? `height ${snapMilliseconds}ms ease-out` : 'none';
      element.style.maxHeight = 'none';
      element.style.height = height;
    };
    const resetHeight = () => {
      element.style.transition = '';
      element.style.maxHeight = '';
      element.style.height = '';
    };
    const expand = () => {
      expanding = true;
      drag = null;
      // Over the search bar and the map controls while the city page loads.
      element.style.zIndex = '50';
      setHeight('100svh', true);
      window.setTimeout(() => router.push(expandHref), snapMilliseconds);
    };
    const moveBack = (height: number) => {
      setHeight(`${height}px`, true);
      window.setTimeout(resetHeight, snapMilliseconds);
    };

    const onStart = (event: TouchEvent) => {
      const touch = event.touches[0];
      const startable =
        !expanding &&
        touch !== undefined &&
        event.touches.length === 1 &&
        element.scrollTop <= 0 &&
        window.matchMedia(phoneQuery).matches;
      drag =
        startable && touch
          ? {
              startY: touch.clientY,
              startHeight: element.offsetHeight,
              startTime: event.timeStamp,
              y: touch.clientY,
              dragging: false,
            }
          : null;
      if (drag) router.prefetch(expandHref);
    };
    const onMove = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (!drag || !touch) return;
      drag.y = touch.clientY;
      if (!drag.dragging) {
        if (Math.abs(drag.startY - drag.y) < dragSlop) return;
        drag.dragging = true;
      }
      // The sheet moves instead of its content scrolling.
      event.preventDefault();
      const viewport = window.innerHeight;
      const height = draggedHeight(drag.startHeight, drag.startY, drag.y, viewport);
      if (reachesExpand(height, viewport)) expand();
      else setHeight(`${height}px`, false);
    };
    const onEnd = (event: TouchEvent) => {
      const ended = drag;
      drag = null;
      if (!ended?.dragging) return;
      if (isFlickUp(ended.startY - ended.y, event.timeStamp - ended.startTime)) expand();
      else moveBack(ended.startHeight);
    };

    element.addEventListener('touchstart', onStart, { passive: true });
    element.addEventListener('touchmove', onMove, { passive: false });
    element.addEventListener('touchend', onEnd);
    element.addEventListener('touchcancel', onEnd);
    return () => {
      element.removeEventListener('touchstart', onStart);
      element.removeEventListener('touchmove', onMove);
      element.removeEventListener('touchend', onEnd);
      element.removeEventListener('touchcancel', onEnd);
    };
  }, [router, expandHref]);

  return (
    <aside ref={sheet} aria-label={label} className={className}>
      {children}
    </aside>
  );
}
