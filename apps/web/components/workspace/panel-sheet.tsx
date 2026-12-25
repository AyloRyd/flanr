'use client';

import { ArrowLeft, Maximize2, X } from 'lucide-react';
import Link from 'next/link';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Button } from '@/components/ui/button';
import { draggedHeight, isFlickUp, reachesExpand } from '@/lib/sheet';
import { cn } from '@/lib/utils';

/** Below this width the panel opens from the bottom as a sheet (Tailwind's `sm`). */
const phoneQuery = '(max-width: 639px)';
/** How far a finger moves before the move counts as a drag and not a tap. */
const dragSlop = 6;
const snapMilliseconds = 200;

interface Sheet {
  expanded: boolean;
  expand: () => void;
  collapse: () => void;
}

const SheetContext = createContext<Sheet>({
  expanded: false,
  expand: () => {},
  collapse: () => {},
});

interface Drag {
  startY: number;
  startHeight: number;
  startTime: number;
  y: number;
  dragging: boolean;
}

interface PanelSheetProps {
  label: string;
  /** The frame: its place, size, border and corners. Its content scrolls inside it. */
  className: string;
  /** The content is still loading. */
  busy?: boolean;
  children: ReactNode;
}

/**
 * The city panel's frame. On a phone it is a sheet that the user drags up and down with a
 * finger (FR-MAP-004). Dragged to 90% of the screen, or flicked up, it fills the screen in
 * place: it already holds what the city page shows, so nothing has to load. Let go lower, it
 * moves back. Full, a drag down from its top, or its back button, brings it back to its height.
 * A drag starts only with the panel scrolled to its top, so that scrolling in it stays scrolling.
 * The content scrolls inside the frame, so that the frame's round corners also clip the scrollbar.
 */
export function PanelSheet({ label, className, busy = false, children }: PanelSheetProps) {
  const sheet = useRef<HTMLElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  const expandedRef = useRef(false);
  /** The height of the sheet before it filled the screen, to go back to. */
  const collapsedHeight = useRef(0);

  const animateTo = useCallback((height: string, then?: () => void) => {
    const element = sheet.current;
    if (!element) return;
    element.style.transition = `height ${snapMilliseconds}ms ease-out`;
    element.style.maxHeight = 'none';
    element.style.height = height;
    if (then) window.setTimeout(then, snapMilliseconds);
  }, []);

  const resetHeight = useCallback(() => {
    const element = sheet.current;
    if (!element) return;
    for (const property of [
      'transition',
      'maxHeight',
      'height',
      'zIndex',
      'borderRadius',
    ] as const) {
      element.style[property] = '';
    }
  }, []);

  const expand = useCallback(() => {
    const element = sheet.current;
    if (!element || expandedRef.current) return;
    if (!collapsedHeight.current) collapsedHeight.current = element.offsetHeight;
    expandedRef.current = true;
    setExpanded(true);
    // Over the search bar and the map controls.
    element.style.zIndex = '50';
    element.style.borderRadius = '0';
    animateTo('100svh');
  }, [animateTo]);

  const collapse = useCallback(() => {
    const element = sheet.current;
    if (!element || !expandedRef.current) return;
    expandedRef.current = false;
    setExpanded(false);
    if (content.current) content.current.scrollTop = 0;
    animateTo(`${collapsedHeight.current}px`, () => {
      collapsedHeight.current = 0;
      resetHeight();
    });
  }, [animateTo, resetHeight]);

  useEffect(() => {
    const element = sheet.current;
    if (!element) return;
    let drag: Drag | null = null;

    const follow = (height: number) => {
      element.style.transition = 'none';
      element.style.maxHeight = 'none';
      element.style.height = `${height}px`;
    };

    const onStart = (event: TouchEvent) => {
      const touch = event.touches[0];
      const startable =
        touch !== undefined &&
        event.touches.length === 1 &&
        (content.current?.scrollTop ?? 0) <= 0 &&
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
    };
    const onMove = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (!drag || !touch) return;
      drag.y = touch.clientY;
      if (!drag.dragging) {
        const moved = drag.startY - drag.y;
        if (Math.abs(moved) < dragSlop) return;
        // A full sheet only moves down; up, its content scrolls.
        if (expandedRef.current && moved > 0) {
          drag = null;
          return;
        }
        if (!expandedRef.current) collapsedHeight.current = drag.startHeight;
        drag.dragging = true;
      }
      // The sheet moves instead of its content scrolling.
      event.preventDefault();
      const viewport = window.innerHeight;
      const height = draggedHeight(drag.startHeight, drag.startY, drag.y, viewport);
      if (!expandedRef.current && reachesExpand(height, viewport)) {
        drag = null;
        expand();
      } else {
        follow(height);
      }
    };
    const onEnd = (event: TouchEvent) => {
      const ended = drag;
      drag = null;
      if (!ended?.dragging) return;
      const movedUp = ended.startY - ended.y;
      const time = event.timeStamp - ended.startTime;
      const viewport = window.innerHeight;
      const height = draggedHeight(ended.startHeight, ended.startY, ended.y, viewport);
      if (expandedRef.current) {
        if (isFlickUp(-movedUp, time) || !reachesExpand(height, viewport)) collapse();
        else animateTo('100svh');
      } else if (isFlickUp(movedUp, time)) {
        expand();
      } else {
        animateTo(`${ended.startHeight}px`, resetHeight);
      }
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
  }, [animateTo, collapse, expand, resetHeight]);

  const value = useMemo(() => ({ expanded, expand, collapse }), [expanded, expand, collapse]);

  return (
    <SheetContext.Provider value={value}>
      <aside
        ref={sheet}
        aria-label={label}
        aria-busy={busy || undefined}
        data-expanded={expanded || undefined}
        className={cn('flex flex-col overflow-hidden', className)}
      >
        <div ref={content} className="min-h-0 flex-1 overflow-y-auto">
          {children}
        </div>
      </aside>
    </SheetContext.Provider>
  );
}

interface SheetBarProps {
  /** Further buttons, before the expand button. */
  actions?: ReactNode;
  /** The full city page, which the expand button opens on wide screens. */
  pageHref: string;
  closeHref: string;
  /** Called as well when the panel is closed. */
  onClose?: () => void;
  labels: { expand: string; close: string; back: string };
}

/**
 * The bar at the top of the panel. On a phone the expand button fills the screen with the sheet
 * instead of opening the page, and a full sheet has a back button instead.
 */
export function SheetBar({ actions, pageHref, closeHref, onClose, labels }: SheetBarProps) {
  const { expanded, expand, collapse } = useContext(SheetContext);

  return (
    <div className="sticky top-0 z-10 flex justify-end gap-1 bg-background/95 p-2 backdrop-blur">
      {expanded ? (
        <Button
          variant="ghost"
          size="icon"
          className="mr-auto"
          aria-label={labels.back}
          title={labels.back}
          onClick={collapse}
        >
          <ArrowLeft />
        </Button>
      ) : (
        // The handle of the sheet on phones, a hint that it can be dragged.
        <span
          aria-hidden
          className="absolute top-1.5 left-1/2 h-1 w-10 -translate-x-1/2 rounded-full bg-muted-foreground/40 sm:hidden"
        />
      )}
      {actions}
      {!expanded && (
        <Button variant="ghost" size="icon" asChild>
          <Link
            href={pageHref}
            aria-label={labels.expand}
            title={labels.expand}
            onClick={(event) => {
              if (!window.matchMedia(phoneQuery).matches) return;
              event.preventDefault();
              expand();
            }}
          >
            <Maximize2 />
          </Link>
        </Button>
      )}
      <Button variant="ghost" size="icon" asChild>
        <Link
          href={closeHref}
          aria-label={labels.close}
          title={labels.close}
          onClick={() => onClose?.()}
        >
          <X />
        </Link>
      </Button>
    </div>
  );
}
