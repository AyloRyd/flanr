'use client';

import Link from 'next/link';
import { useFormatter, useTranslations } from 'next-intl';
import { monthsOfVisits, type CalendarDayVisits } from '@/lib/statistics-view';
import { StatisticsCard } from './statistics-card';

interface MonthLogProps {
  /** The days of the trip calendar. */
  days: CalendarDayVisits[];
  names: Map<number, string>;
}

/** The visits with their day, month by month, newest first (§6.1). The newest month is open. */
export function MonthLog({ days, names }: MonthLogProps) {
  const t = useTranslations('statistics.log');
  const format = useFormatter();
  const months = monthsOfVisits(days);
  if (months.length === 0) return null;

  return (
    <StatisticsCard title={t('title')} aside={t('onlyDays')}>
      <ul className="flex flex-col gap-2">
        {months.map((month, index) => (
          <li key={month.month}>
            <details open={index === 0} className="group rounded-lg border">
              <summary className="flex cursor-pointer list-none items-baseline justify-between gap-3 px-3 py-2.5 [&::-webkit-details-marker]:hidden">
                <span className="font-medium">
                  {format.dateTime(new Date(`${month.month}-01T00:00:00Z`), {
                    month: 'long',
                    year: 'numeric',
                    timeZone: 'UTC',
                  })}
                </span>
                <span className="text-xs text-muted-foreground">
                  {t('monthSummary', { days: month.days.length, visits: month.visits })}
                </span>
              </summary>
              <ol className="flex flex-col border-t">
                {month.days.map((day) => (
                  <li
                    key={day.date}
                    className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2 not-last:border-b"
                  >
                    <span className="w-28 shrink-0 text-sm text-muted-foreground tabular-nums">
                      {format.dateTime(new Date(`${day.date}T00:00:00Z`), {
                        weekday: 'short',
                        day: 'numeric',
                        month: 'short',
                        timeZone: 'UTC',
                      })}
                    </span>
                    <ul className="flex flex-wrap gap-1">
                      {day.cityIds.map((cityId, position) => (
                        <li key={`${cityId}-${position}`}>
                          <Link
                            href={`/map/cities/${cityId}`}
                            className="block rounded-md bg-secondary px-2 py-0.5 text-sm hover:bg-muted"
                          >
                            {names.get(cityId) ?? cityId}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ol>
            </details>
          </li>
        ))}
      </ul>
    </StatisticsCard>
  );
}
