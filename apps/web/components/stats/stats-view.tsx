'use client';

import type { UserStats } from '@flanr/shared';
import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { historyRuler } from '@/lib/history-ruler';
import type { Period } from '@/lib/stats-period';
import { tabOfPath } from '@/lib/stats-tabs';
import { cn } from '@/lib/utils';
import { ChooseMonths } from './choose-months';
import { CityTable } from './city-table';
import { CountryTable } from './country-table';
import { HistoryRulerView } from './history-ruler-view';
import { PeriodHeader } from './period-header';
import { RatingSpread } from './rating-spread';
import { StatsJournal } from './stats-journal';
import { StatsNavigationProvider, useStatsNavigation } from './stats-navigation';
import { StatsPlaces } from './stats-places';
import { StatsRecords } from './stats-records';
import { StatsSummary } from './stats-summary';
import { StatsTabs } from './stats-tabs';
import { TripCalendar } from './trip-calendar';
import { useToday } from './use-today';

interface StatsViewProps {
  stats: UserStats;
  /** The period of the page's URL; null for all time. */
  period: Period;
  /** Today in UTC on the server, until the browser's own today is known. */
  serverToday: string;
}

/**
 * The statistics of a user over a period they choose (FR-STAT-001…004, FR-STAT-007): the
 * period's name and its numbers in a sentence, the ruler of the whole history to choose another
 * period from, and three tabs for the period: the overview of its calendar, records, places,
 * ratings and journal, and the tables of all its cities and countries.
 */
export function StatsView({ stats, period, serverToday }: StatsViewProps) {
  return (
    <StatsNavigationProvider period={period}>
      <StatsSections stats={stats} serverToday={serverToday} />
    </StatsNavigationProvider>
  );
}

function StatsSections({ stats, serverToday }: Omit<StatsViewProps, 'period'>) {
  const today = useToday(serverToday);
  const tab = tabOfPath(usePathname());
  const { pending } = useStatsNavigation();
  const ruler = useMemo(() => historyRuler(stats.history, today), [stats.history, today]);
  const firstMonth = ruler.months[0]?.month ?? today.slice(0, 7);
  // While the numbers of a newly chosen period load, the old ones stay, dimmed.
  const loading = cn('motion-safe:transition-opacity', pending && 'opacity-40');

  return (
    <div className="flex flex-col gap-16 sm:gap-20">
      <section aria-labelledby="stats-period" className="flex flex-col gap-10">
        <div className="flex flex-col gap-5">
          <PeriodHeader firstMonth={firstMonth} today={today} />
          <div aria-busy={pending} className={loading}>
            <StatsSummary stats={stats} firstDated={firstDated(stats.history)} />
          </div>
        </div>
        <HistoryRulerView
          ruler={ruler}
          undated={stats.history.undated}
          controls={
            <>
              <AllTimeButton />
              <ChooseMonths firstYear={Number(firstMonth.slice(0, 4))} today={today} />
            </>
          }
        />
      </section>
      <div className="flex flex-col gap-10">
        <StatsTabs
          tab={tab}
          counts={{ cities: stats.cities.length, countries: stats.countries.length }}
        />
        {tab === 'overview' ? (
          // Keyed by the period, so that a chosen day or an opened month starts afresh.
          <div
            key={`${stats.period.from}/${stats.period.to}`}
            aria-busy={pending}
            className={cn('flex flex-col gap-16 sm:gap-20', loading)}
          >
            <TripCalendar stats={stats} today={today} />
            <StatsRecords records={stats.records} />
            <StatsPlaces countries={stats.countries} cities={stats.cities} />
            <RatingSpread cities={stats.cities} />
            <StatsJournal stats={stats} />
          </div>
        ) : (
          // Not keyed: the search, filters and order of a table stay when the period changes.
          <div aria-busy={pending} className={loading}>
            {tab === 'cities' ? <CityTable stats={stats} /> : <CountryTable stats={stats} />}
          </div>
        )}
      </div>
    </div>
  );
}

/** When the dated visits start: the month of the first, or its year if it has only the year. */
function firstDated(history: UserStats['history']): { month: string } | { year: number } | null {
  const month = history.months[0]?.month;
  const year = history.years[0]?.year;
  if (year !== undefined && (month === undefined || `${year}` <= month.slice(0, 4)))
    return { year };
  return month === undefined ? null : { month };
}

function AllTimeButton() {
  const t = useTranslations('stats.period');
  const { period, go } = useStatsNavigation();
  const chosen = period === null;
  return (
    <Button
      variant="outline"
      aria-pressed={chosen}
      onClick={() => go(null)}
      className={cn(
        chosen &&
          'border-foreground/50 bg-muted font-semibold dark:border-foreground/50 dark:bg-muted',
      )}
    >
      {t('allTime')}
    </Button>
  );
}
