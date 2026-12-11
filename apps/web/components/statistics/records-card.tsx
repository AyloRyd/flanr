'use client';

import type { UserStatistics } from '@flanr/shared';
import Link from 'next/link';
import { useFormatter, useTranslations } from 'next-intl';
import { busiestDay, flagEmoji } from '@/lib/statistics-view';
import { StatisticsCard } from './statistics-card';

interface RecordsCardProps {
  statistics: UserStatistics;
  names: Map<number, string>;
}

/** The records of the period: the day with the most cities and the most visited country. */
export function RecordsCard({ statistics, names }: RecordsCardProps) {
  const t = useTranslations('statistics.record');
  const format = useFormatter();
  const day = busiestDay(statistics.calendar.days);
  const topCountry = statistics.countries[0];

  return (
    <StatisticsCard title={t('title')}>
      <div className="flex flex-col gap-2">
        <h3 className="text-sm text-muted-foreground">{t('busiestDay')}</h3>
        {day ? (
          <>
            <p className="text-sm">
              <span className="font-semibold">
                {t('busiestDayValue', { count: new Set(day.cityIds).size })}
              </span>{' '}
              ·{' '}
              {format.dateTime(new Date(`${day.date}T00:00:00Z`), {
                dateStyle: 'long',
                timeZone: 'UTC',
              })}
            </p>
            <ul className="flex flex-wrap gap-1">
              {[...new Set(day.cityIds)].map((cityId) => (
                <li key={cityId}>
                  <Link
                    href={`/map/cities/${cityId}`}
                    className="block rounded-md bg-secondary px-2 py-0.5 text-sm hover:bg-muted"
                  >
                    {names.get(cityId) ?? cityId}
                  </Link>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="text-sm text-muted-foreground">{t('none')}</p>
        )}
      </div>
      {topCountry && (
        <div className="flex flex-col gap-1 border-t pt-3">
          <h3 className="text-sm text-muted-foreground">{t('topCountry')}</h3>
          <p className="text-sm font-medium">
            <span aria-hidden>{flagEmoji(topCountry.code)}</span> {topCountry.name}
          </p>
        </div>
      )}
    </StatisticsCard>
  );
}
