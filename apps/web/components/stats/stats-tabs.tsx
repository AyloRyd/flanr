'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';
import type { ComponentProps } from 'react';
import { periodSearch } from '@/lib/stats-period';
import { statsTabs, tabPath, withParam, type StatsTab } from '@/lib/stats-tabs';
import { cn } from '@/lib/utils';
import { useStatsNavigation } from './stats-navigation';

/** The tab bar, which a link to a tab from further down the page brings into view. */
const tabBarId = 'stats-tabs';

interface TabLinkProps extends Omit<ComponentProps<typeof Link>, 'href' | 'onNavigate'> {
  tab: StatsTab;
  /** A country whose cities the city table opens with. */
  country?: string;
}

/**
 * A link to a tab of the statistics, for the period on the page. The tabs show the same
 * statistics, so the browser switches between them without asking the server again; the address
 * changes as with any link, so a tab can be shared, reloaded and left with the back button.
 */
export function TabLink({ tab, country, ...props }: TabLinkProps) {
  const pathname = usePathname();
  const { period } = useStatsNavigation();
  const search = periodSearch(period);
  const href = `${tabPath(pathname, tab)}${country ? withParam(search, 'country', country) : search}`;

  return (
    <Link
      {...props}
      href={href}
      prefetch={false}
      onNavigate={(event) => {
        event.preventDefault();
        window.history.pushState(null, '', href);
        document.getElementById(tabBarId)?.scrollIntoView({ block: 'nearest' });
      }}
    />
  );
}

interface StatsTabsProps {
  tab: StatsTab;
  /** How many cities and countries the tables of the period have. */
  counts: Record<Exclude<StatsTab, 'overview'>, number>;
}

/** The overview of the period, and the tables of all its cities and countries (FR-STAT-007). */
export function StatsTabs({ tab, counts }: StatsTabsProps) {
  const t = useTranslations('stats.tabs');
  return (
    <nav
      id={tabBarId}
      aria-label={t('label')}
      // Clear of the site's header when a link further down brings it into view.
      className="flex scroll-mt-24 gap-7 border-b"
    >
      {statsTabs.map((each) => (
        <TabLink
          key={each}
          tab={each}
          aria-current={each === tab ? 'page' : undefined}
          className={cn(
            '-mb-px flex items-baseline gap-2 rounded-t-sm border-b-2 pb-3 outline-none focus-visible:ring-2 focus-visible:ring-ring',
            each === tab
              ? 'border-foreground font-semibold'
              : 'border-transparent text-muted-foreground hover:border-foreground/30 hover:text-foreground',
          )}
        >
          {t(each)}
          {each !== 'overview' && (
            <span className="text-sm font-normal text-muted-foreground tabular-nums">
              {counts[each]}
            </span>
          )}
        </TabLink>
      ))}
    </nav>
  );
}
