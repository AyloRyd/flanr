'use client';

import { useRouter } from 'next/navigation';
import { useRef, type ReactNode } from 'react';
import { isSwipeUp, type TouchPoint } from '@/lib/swipe';

interface PanelSheetProps {
  label: string;
  /** The page that a swipe up opens. */
  expandHref: string;
  className: string;
  children: ReactNode;
}

/**
 * The city panel's frame. On a phone, where it opens from the bottom, a swipe up opens the full
 * city page, as a sheet on common map services does (FR-MAP-004). Only a swipe that starts with
 * the panel scrolled to its top counts, so that scrolling back up in the panel stays scrolling.
 */
export function PanelSheet({ label, expandHref, className, children }: PanelSheetProps) {
  const router = useRouter();
  const start = useRef<TouchPoint | null>(null);

  return (
    <aside
      aria-label={label}
      className={className}
      onTouchStart={(event) => {
        const touch = event.touches[0];
        const atTop = event.currentTarget.scrollTop <= 0;
        start.current = touch && atTop && event.touches.length === 1 ? point(touch) : null;
      }}
      onTouchEnd={(event) => {
        const touch = event.changedTouches[0];
        const from = start.current;
        start.current = null;
        if (from && touch && isSwipeUp(from, point(touch))) router.push(expandHref);
      }}
      onTouchCancel={() => {
        start.current = null;
      }}
    >
      {children}
    </aside>
  );
}

function point(touch: { clientX: number; clientY: number }): TouchPoint {
  return { x: touch.clientX, y: touch.clientY };
}
