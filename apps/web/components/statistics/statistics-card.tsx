import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface StatisticsCardProps {
  title: string;
  /** Something at the right end of the title, such as a count. */
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
}

/** A block of the statistics page with its title. */
export function StatisticsCard({ title, aside, children, className }: StatisticsCardProps) {
  return (
    <section className={cn('flex flex-col gap-4 rounded-xl border bg-card p-4 sm:p-5', className)}>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-base font-semibold">{title}</h2>
        {aside && <span className="text-sm text-muted-foreground">{aside}</span>}
      </div>
      {children}
    </section>
  );
}
