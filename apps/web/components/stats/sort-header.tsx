import { ArrowDown, ArrowUp } from 'lucide-react';
import type { ReactNode } from 'react';
import type { ColumnSort } from '@/lib/table-sort';
import { cn } from '@/lib/utils';

/**
 * A header cell of the tables, which stays below the site's header while the table scrolls. On a
 * phone its label may wrap, so that the table fits the screen.
 */
export const headCell =
  'sticky top-[calc(var(--inset-top)+4rem+1px)] z-10 border-b border-foreground/15 bg-background/95 py-2.5 text-left align-bottom text-xs font-medium text-muted-foreground backdrop-blur sm:whitespace-nowrap';

interface SortHeaderProps<Column extends string> {
  column: Column;
  label: string;
  sort: ColumnSort<Column> | null;
  onSort: (column: Column) => void;
  /** Numbers stand at the right of their column, and so does their header. */
  numeric?: boolean;
  className?: string;
}

/**
 * The header of a column that sorts the table: a click sorts by it, another turns the order
 * round, a third goes back to the table's usual order.
 */
export function SortHeader<Column extends string>({
  column,
  label,
  sort,
  onSort,
  numeric = false,
  className,
}: SortHeaderProps<Column>) {
  const direction = sort?.column === column ? (sort.descending ? 'descending' : 'ascending') : null;
  const Arrow = direction === 'ascending' ? ArrowUp : ArrowDown;

  return (
    <th
      scope="col"
      aria-sort={direction ?? undefined}
      className={cn(headCell, numeric && 'text-right', className)}
    >
      <button
        type="button"
        onClick={() => onSort(column)}
        className={cn(
          'group inline-flex items-center gap-1 rounded-sm outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring',
          numeric ? 'flex-row-reverse text-right' : 'text-left',
          direction && 'text-foreground',
        )}
      >
        {label}
        <Arrow
          aria-hidden
          className={cn(
            'size-3.5 shrink-0',
            !direction && 'opacity-0 group-hover:opacity-50 group-focus-visible:opacity-50',
          )}
        />
      </button>
    </th>
  );
}

/** A header cell that does not sort. */
export function PlainHeader({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <th scope="col" className={cn(headCell, className)}>
      {children}
    </th>
  );
}
