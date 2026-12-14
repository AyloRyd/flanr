'use client';

import { usePathname, useRouter } from 'next/navigation';
import { createContext, use, useOptimistic, useTransition, type ReactNode } from 'react';
import { periodSearch, type Period } from '@/lib/stats-period';

interface StatsNavigation {
  /** The period on the page, or the one chosen while its statistics load. */
  period: Period;
  /** Whether the statistics of a newly chosen period are loading. */
  pending: boolean;
  /** Shows the statistics of another period. */
  go: (period: Period) => void;
}

const StatsNavigationContext = createContext<StatsNavigation | null>(null);

/**
 * The period of the statistics page lives in its URL, so it can be shared and the back button
 * returns to the previous one. Choosing a period shows it at once; the numbers of the old one
 * stay, dimmed, until the server has sent the new ones.
 */
export function StatsNavigationProvider({
  period,
  children,
}: {
  period: Period;
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const [shown, setShown] = useOptimistic(period);

  const go = (next: Period) =>
    startTransition(() => {
      setShown(next);
      router.push(`${pathname}${periodSearch(next)}`, { scroll: false });
    });

  return (
    <StatsNavigationContext value={{ period: shown, pending, go }}>
      {children}
    </StatsNavigationContext>
  );
}

export function useStatsNavigation(): StatsNavigation {
  const navigation = use(StatsNavigationContext);
  if (!navigation) throw new Error('useStatsNavigation is used outside StatsNavigationProvider');
  return navigation;
}
