'use client';

import type { UserStatistics } from '@flanr/shared';
import { ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { flagEmoji } from '@/lib/statistics-view';
import { StatisticsCard } from './statistics-card';

type Country = UserStatistics['countries'][number];

/** How many countries are listed until the viewer asks for all of them. */
const shownCountries = 8;

/** The countries of the period with their first-level regions (FR-STAT-002). */
export function CountriesCard({ countries }: { countries: Country[] }) {
  const t = useTranslations('statistics.countries');
  const [all, setAll] = useState(false);
  const widest = Math.max(...countries.map((country) => country.cities), 1);
  const shown = all ? countries : countries.slice(0, shownCountries);

  return (
    <StatisticsCard title={t('title')} aside={countries.length}>
      <ul className="flex flex-col gap-1">
        {shown.map((country) => (
          <li key={country.code}>
            <details className="group rounded-lg">
              <summary className="flex cursor-pointer list-none items-center gap-2 rounded-lg px-1.5 py-1.5 hover:bg-muted [&::-webkit-details-marker]:hidden">
                <ChevronRight
                  aria-hidden
                  className="size-3.5 shrink-0 text-muted-foreground transition-transform group-open:rotate-90"
                />
                <span aria-hidden>{flagEmoji(country.code)}</span>
                <span className="min-w-0 flex-1 truncate text-sm font-medium">{country.name}</span>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {t('cityCount', { count: country.cities })}
                </span>
              </summary>
              <Bar share={country.cities / widest} />
              <ul
                aria-label={t('regions', { country: country.name })}
                className="mt-1 mb-2 ml-7 flex flex-col gap-0.5"
              >
                {country.regions.map((region) => (
                  <li key={region.name ?? ''} className="flex items-baseline gap-2 text-sm">
                    <span className="min-w-0 flex-1 truncate text-muted-foreground">
                      {region.name ?? t('noRegion')}
                    </span>
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {t('cityCount', { count: region.cities })} ·{' '}
                      {t('visitCount', { count: region.visits })}
                    </span>
                  </li>
                ))}
              </ul>
            </details>
          </li>
        ))}
      </ul>
      {countries.length > shownCountries && (
        <button
          type="button"
          onClick={() => setAll(!all)}
          className="self-start rounded-md px-1.5 text-xs text-muted-foreground hover:text-foreground"
        >
          {all ? t('showFewer') : t('showAll', { count: countries.length })}
        </button>
      )}
    </StatisticsCard>
  );
}

/** A thin bar under a country, as long as its share of the cities of the widest country. */
function Bar({ share }: { share: number }) {
  return (
    <div aria-hidden className="mx-1.5 mb-1 h-1 rounded-sm bg-muted">
      <div className="h-1 rounded-sm bg-emerald-500/70" style={{ width: `${share * 100}%` }} />
    </div>
  );
}
