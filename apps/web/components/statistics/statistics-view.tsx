'use client';

import type { UserStatistics } from '@flanr/shared';
import { Info, Lock } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import type { StatisticsPeriod } from '@/lib/statistics-period';
import { CountriesCard } from './countries-card';
import { MonthLog } from './month-log';
import { PeriodPicker } from './period-picker';
import { RecordsCard } from './records-card';
import { StatisticsCard } from './statistics-card';
import { SummaryTiles } from './summary-tiles';
import { TopCitiesCard } from './top-cities-card';
import { TripCalendarView } from './trip-calendar';

interface StatisticsViewProps {
  path: string;
  period: StatisticsPeriod;
  statistics: UserStatistics | 'private';
  /** Whether the viewer is the owner of the profile. */
  own: boolean;
}

/** The statistics tab of a profile (FR-STAT-001…004, FR-STAT-007, §6.1). */
export function StatisticsView({ path, period, statistics, own }: StatisticsViewProps) {
  const t = useTranslations('statistics');

  return (
    <div className="flex flex-col gap-6">
      <PeriodPicker key={`${period.from}-${period.to}`} path={path} period={period} />
      {statistics === 'private' ? (
        <p className="flex items-center gap-2 rounded-xl border p-4 text-sm text-muted-foreground">
          <Lock aria-hidden className="size-4 shrink-0" />
          {t('private')}
        </p>
      ) : (
        <Statistics statistics={statistics} own={own} />
      )}
    </div>
  );
}

function Statistics({ statistics, own }: { statistics: UserStatistics; own: boolean }) {
  const t = useTranslations('statistics');
  const names = useMemo(
    () => new Map(statistics.cities.map((city) => [city.id, city.name])),
    [statistics.cities],
  );
  const { calendar } = statistics;

  return (
    <>
      <SummaryTiles summary={statistics.summary} />
      {statistics.notCounted > 0 && (
        <p className="-mt-3 flex items-start gap-2 text-sm text-muted-foreground">
          <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
          {t('notCounted', { count: statistics.notCounted })}
        </p>
      )}

      {statistics.summary.cities === 0 ? (
        <p className="rounded-xl border p-6 text-center text-sm text-muted-foreground">
          {own ? t('emptyOwn') : t('empty')}
        </p>
      ) : (
        <>
          <StatisticsCard title={t('calendar.title')}>
            <TripCalendarView
              key={`${calendar.from}-${calendar.to}`}
              calendar={calendar}
              names={names}
            />
          </StatisticsCard>

          <div className="grid gap-4 lg:grid-cols-3">
            <CountriesCard countries={statistics.countries} />
            <TopCitiesCard cities={statistics.cities} />
            <RecordsCard statistics={statistics} names={names} />
          </div>

          <MonthLog days={calendar.days} names={names} />
        </>
      )}
    </>
  );
}
