import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** What a tile shows: its icon, what it is about, and the state it changes. */
export interface TileLook {
  icon: ReactNode;
  label: string;
  /** The state the tile changes, such as the user's rating or the lists the city is in. */
  state: ReactNode;
}

type ActionTileProps = TileLook & Omit<ComponentProps<'button'>, 'children' | 'value'>;

/**
 * A large button that shows a piece of the user's own data and opens what changes it, for the
 * row of the user's rating, lived-in mark and lists in the city panel (FR-CITY-004). It has no
 * frame of its own: the row frames its tiles together, as one block.
 */
export function ActionTile({ icon, label, state, className, ...props }: ActionTileProps) {
  return (
    <button
      type="button"
      className={cn(
        'flex h-full w-full min-w-0 flex-col items-start gap-1.5 bg-background p-3 text-left transition-colors hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset focus-visible:outline-none disabled:opacity-50',
        className,
      )}
      {...props}
    >
      <span className="text-muted-foreground [&_svg]:size-4.5">{icon}</span>
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-sm font-medium break-words">{state}</span>
    </button>
  );
}
