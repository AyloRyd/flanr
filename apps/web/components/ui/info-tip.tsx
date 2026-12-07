'use client';

import { Info } from 'lucide-react';
import { useId, useState } from 'react';
import { cn } from '@/lib/utils';

interface InfoTipProps {
  /** The accessible name of the icon. */
  label: string;
  text: string;
  /** Where the note stands, relative to the nearest positioned parent. */
  className?: string;
}

/**
 * A small info icon with a note that shows while the pointer is on it or it has the focus, and
 * on a tap on touch screens. Drawn by the page, not as the browser's tooltip.
 */
export function InfoTip({ label, text, className }: InfoTipProps) {
  const id = useId();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        aria-label={label}
        aria-describedby={id}
        aria-expanded={open}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onClick={() => setOpen(true)}
        onKeyDown={(event) => event.key === 'Escape' && setOpen(false)}
        className="grid size-5 shrink-0 place-items-center rounded-full text-muted-foreground hover:text-foreground focus-visible:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
      >
        <Info aria-hidden className="size-3.5" />
      </button>
      <span
        id={id}
        role="tooltip"
        className={cn(
          'pointer-events-none absolute z-50 rounded-lg border bg-popover px-3 py-2 text-xs leading-relaxed text-popover-foreground shadow-md transition-opacity',
          open ? 'opacity-100' : 'opacity-0',
          className,
        )}
      >
        {text}
      </span>
    </>
  );
}
