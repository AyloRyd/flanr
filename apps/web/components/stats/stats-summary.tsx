import type { UserStats } from '@flanr/shared';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import type { Month } from '@/lib/stats-period';
import { useMonthLabel } from './use-period-label';

const strong = (chunks: ReactNode) => (
  <strong className="font-semibold text-foreground tabular-nums">{chunks}</strong>
);

interface StatsSummaryProps {
  stats: UserStats;
  /** When the first dated visit was, from which the time-based statistics run. */
  firstDated: { month: Month } | { year: number } | null;
}

/**
 * The period's numbers as a sentence (FR-STAT-001), the smaller ones after it, and what they
 * leave out: visits that may lie in the period without a date that places them there (BR-012),
 * and for all time where the time-based statistics start (FR-STAT-004).
 */
export function StatsSummary({ stats, firstDated }: StatsSummaryProps) {
  const t = useTranslations('stats.summary');
  const monthLabel = useMonthLabel();
  const { totals, unplaced } = stats;
  const allTime = stats.period.from === null;

  const figures: [string, ReactNode][] = [];
  const figure = (
    key: 'newCities' | 'newCountries' | 'travelDays' | 'regions' | 'livedIn',
    count: number | null,
  ) => {
    if (count) figures.push([key, t.rich(key, { count, b: strong })]);
  };
  figure('newCities', totals.newCities);
  figure('newCountries', totals.newCountries);
  figure('travelDays', totals.travelDays);
  figure('regions', totals.regions);
  figure('livedIn', totals.livedIn);

  const notes = [
    unplaced.undated > 0 && t('undated', { count: unplaced.undated }),
    unplaced.imprecise > 0 && t('imprecise', { count: unplaced.imprecise }),
    allTime &&
      firstDated &&
      t('datedFrom', {
        when: 'month' in firstDated ? monthLabel(firstDated.month) : String(firstDated.year),
      }),
  ].filter((note) => typeof note === 'string');

  return (
    <div className="flex flex-col gap-4">
      <p className="max-w-4xl text-2xl leading-snug text-balance text-muted-foreground sm:text-3xl">
        {totals.cities === 0
          ? t(allTime ? 'emptyAllTime' : 'empty')
          : t.rich('sentence', {
              visits: totals.visits,
              cities: totals.cities,
              countries: totals.countries,
              b: strong,
            })}
      </p>
      {figures.length > 0 && (
        <ul
          aria-label={t('figures')}
          className="flex flex-wrap gap-x-6 gap-y-1 text-muted-foreground"
        >
          {figures.map(([key, content]) => (
            <li key={key}>{content}</li>
          ))}
        </ul>
      )}
      {notes.length > 0 && (
        <div className="flex max-w-3xl flex-col gap-1 text-sm text-muted-foreground">
          {notes.map((note) => (
            <p key={note}>{note}</p>
          ))}
        </div>
      )}
    </div>
  );
}
