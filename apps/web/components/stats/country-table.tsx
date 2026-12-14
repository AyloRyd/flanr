'use client';

import type { UserStats } from '@flanr/shared';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { RatingValue } from '@/components/city/rating-value';
import {
  countryDescendingFirst,
  countryRows,
  sortCountries,
  type CountryColumn,
  type CountrySort,
} from '@/lib/country-table';
import { flagEmoji } from '@/lib/flag';
import { nextSort } from '@/lib/table-sort';
import { cn } from '@/lib/utils';
import { NewBadge } from './badges';
import { PlainHeader, SortHeader } from './sort-header';
import { TabLink } from './stats-tabs';

/** The columns a phone leaves out, so that the table fits its screen. */
const phoneHidden = (column: CountryColumn) =>
  column === 'regions' || column === 'livedIn' ? 'hidden sm:table-cell' : undefined;

/**
 * Every country of the period with its cities, visits, regions and the mean of the user's
 * ratings (FR-STAT-002, FR-STAT-007), the most visited first; any column sorts it. A country
 * opens the city table with its cities.
 */
export function CountryTable({ stats }: { stats: UserStats }) {
  const t = useTranslations('stats.countryTable');
  const rows = useMemo(
    () => countryRows(stats.countries, stats.cities),
    [stats.countries, stats.cities],
  );
  const [sort, setSort] = useState<CountrySort | null>(null);
  const shown = useMemo(() => sortCountries(rows, sort), [rows, sort]);
  if (rows.length === 0) return <p className="text-muted-foreground">{t('empty')}</p>;

  // The column of lived-in cities only where the user has some (BR-016: all time only).
  const columns: CountryColumn[] = [
    'country',
    'cities',
    'visits',
    'regions',
    ...(rows.some((row) => row.livedIn > 0) ? (['livedIn'] as const) : []),
    'rating',
  ];
  const onSort = (column: CountryColumn) =>
    setSort((current) => nextSort(current, column, countryDescendingFirst[column]));
  const cell = 'border-t border-foreground/10 py-2.5 pr-3 align-middle last:pr-0 sm:pr-4';

  return (
    <section aria-label={t('caption')}>
      <table className="w-full border-separate border-spacing-0 text-sm">
        <caption className="sr-only">{t('caption')}</caption>
        <thead>
          <tr>
            <PlainHeader className="w-8 pr-3 text-right sm:w-10">
              <span aria-hidden>#</span>
              <span className="sr-only">{t('columns.order')}</span>
            </PlainHeader>
            {columns.map((column) => (
              <SortHeader
                key={column}
                column={column}
                label={t(`columns.${column}`)}
                sort={sort}
                onSort={onSort}
                numeric={countryDescendingFirst[column]}
                className={cn('pr-3 last:pr-0 sm:pr-4', phoneHidden(column))}
              />
            ))}
          </tr>
        </thead>
        <tbody>
          {shown.map((row, index) => (
            <tr key={row.code} className="hover:bg-muted/40">
              <td
                className={cn(cell, 'pr-3 text-right text-xs text-muted-foreground tabular-nums')}
              >
                {index + 1}
              </td>
              <td className={cell}>
                {/* A name wraps only between words, so the column fits its longest word. */}
                <div className="flex items-baseline gap-2">
                  <span aria-hidden className="shrink-0">
                    {flagEmoji(row.code)}
                  </span>
                  <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
                    <TabLink
                      tab="cities"
                      country={row.code}
                      title={t('showCities', { country: row.name })}
                      className="rounded-sm font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {row.name}
                    </TabLink>
                    {row.isNew && <NewBadge />}
                  </div>
                </div>
              </td>
              <td className={cn(cell, 'text-right tabular-nums')}>{row.cities}</td>
              <td className={cn(cell, 'text-right tabular-nums')}>{row.visits}</td>
              <td className={cn(cell, phoneHidden('regions'), 'text-right tabular-nums')}>
                {row.regions > 0 && row.regions}
              </td>
              {columns.includes('livedIn') && (
                <td className={cn(cell, phoneHidden('livedIn'), 'text-right tabular-nums')}>
                  {row.livedIn > 0 && <span className="text-lived">{row.livedIn}</span>}
                </td>
              )}
              <td className={cn(cell, 'w-12 text-right')}>
                {row.rating !== null && (
                  <RatingValue value={row.rating} className="min-w-9 px-1 py-0.5 text-xs" />
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
