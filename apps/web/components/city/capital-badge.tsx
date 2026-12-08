import type { CapitalStatus } from '@flanr/shared';
import { Crown } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * What a city is the capital of, with a crown: in amber for a country's capital, quieter for a
 * region's. The same on the map's city card and in the city panel.
 */
export function CapitalBadge({
  status,
  label,
  className,
}: {
  status: Exclude<CapitalStatus, 'none'>;
  label: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium',
        status === 'national'
          ? 'bg-amber-100 text-amber-900 dark:bg-amber-400/15 dark:text-amber-200'
          : 'bg-muted text-muted-foreground',
        className,
      )}
    >
      <Crown aria-hidden className="size-3" />
      {label}
    </span>
  );
}
