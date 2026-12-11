'use client';

import type { StatisticsCity } from '@flanr/shared';
import { House } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { flagEmoji } from '@/lib/statistics-view';
import { StatisticsCard } from './statistics-card';

/** How many of the most visited cities are listed. */
const shownCities = 10;

/** The cities of the period with the most visits (§6.1). */
export function TopCitiesCard({ cities }: { cities: StatisticsCity[] }) {
  const t = useTranslations('statistics.cities');
  const shown = cities.slice(0, shownCities);

  return (
    <StatisticsCard title={t('title')} aside={cities.length}>
      <ol className="flex flex-col gap-0.5">
        {shown.map((city, index) => (
          <li key={city.id}>
            <Link
              href={`/map/cities/${city.id}`}
              className="flex items-center gap-2 rounded-lg px-1.5 py-1.5 text-sm hover:bg-muted"
            >
              <span className="w-5 text-right text-xs text-muted-foreground tabular-nums">
                {index + 1}
              </span>
              <span aria-hidden>{flagEmoji(city.countryCode)}</span>
              <span className="min-w-0 flex-1 truncate font-medium">{city.name}</span>
              {city.livedIn && (
                <House aria-label={t('livedIn')} className="size-3.5 text-muted-foreground" />
              )}
              <span className="text-xs text-muted-foreground tabular-nums">
                {t('visits', { count: city.visits })}
              </span>
            </Link>
          </li>
        ))}
      </ol>
      {cities.length > shownCities && (
        <p className="text-xs text-muted-foreground">
          {t('more', { count: cities.length - shownCities })}
        </p>
      )}
    </StatisticsCard>
  );
}
