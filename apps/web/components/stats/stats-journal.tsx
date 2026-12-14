'use client';

import type { StatsCity, UserStats } from '@flanr/shared';
import { useFormatter, useTranslations } from 'next-intl';
import { useMemo, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { entryVisits, journalEntries, type JournalEntry } from '@/lib/stats-journal';
import { monthsPeriod, yearPeriod } from '@/lib/stats-period';
import { CityLink } from './city-link';
import { useStatsNavigation } from './stats-navigation';
import { useMonthLabel, usePeriodLabel, utcDay } from './use-period-label';

/** How many months the journal shows before the button for all of them. */
const shownEntries = 4;

/**
 * The period's dated visits month by month, the latest first (FR-STAT-007): each day with its
 * cities, and the visits that have only the month or the year as "sometime" in it.
 */
export function StatsJournal({ stats }: { stats: UserStats }) {
  const t = useTranslations('stats.journal');
  const [all, setAll] = useState(false);
  const entries = useMemo(() => journalEntries(stats), [stats]);
  const cities = useMemo(
    () => new Map(stats.cities.map((city) => [city.cityId, city])),
    [stats.cities],
  );
  const dated = entries.reduce((sum, entry) => sum + entryVisits(entry), 0);
  // Only all time counts the undated visits (BR-012).
  const undated = stats.totals.visits - dated;
  if (entries.length === 0 && undated === 0) return null;
  const shown = all ? entries : entries.slice(0, shownEntries);

  return (
    <section aria-labelledby="stats-journal" className="flex max-w-3xl flex-col gap-6">
      <h2 id="stats-journal" className="text-xl font-semibold tracking-tight">
        {t('title')}
      </h2>
      <ol className="flex flex-col gap-10">
        {shown.map((entry) => (
          <JournalEntryView key={entry.key} entry={entry} cities={cities} />
        ))}
      </ol>
      {shown.length < entries.length && (
        <Button variant="outline" className="self-start" onClick={() => setAll(true)}>
          {t('showAll', { count: entries.length })}
        </Button>
      )}
      {undated > 0 && (
        <p className="text-sm text-muted-foreground">{t('undated', { count: undated })}</p>
      )}
    </section>
  );
}

interface JournalEntryViewProps {
  entry: JournalEntry;
  cities: ReadonlyMap<number, StatsCity>;
}

function JournalEntryView({ entry, cities }: JournalEntryViewProps) {
  const t = useTranslations('stats.journal');
  const format = useFormatter();
  const monthLabel = useMonthLabel();
  const periodLabel = usePeriodLabel();
  const { go } = useStatsNavigation();
  // A key of four digits is a year: the visits that have only the year.
  const isYear = entry.key.length === 4;
  const period = isYear ? yearPeriod(Number(entry.key)) : monthsPeriod(entry.key, entry.key);
  const title = isYear ? entry.key : monthLabel(entry.key);
  const sometime = isYear
    ? entry.key
    : format.dateTime(utcDay(`${entry.key}-01`), { month: 'long', timeZone: 'UTC' });

  return (
    <li className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-4 border-b border-foreground/15 pb-2">
        <h3 className="text-lg font-semibold">
          <button
            type="button"
            title={t('showMonth', { month: periodLabel(period) })}
            onClick={() => go(period)}
            className="rounded-sm underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            {title}
          </button>
        </h3>
        <span className="text-sm text-muted-foreground">
          {t('visits', { count: entryVisits(entry) })}
        </span>
      </div>
      <ul className="flex flex-col gap-2">
        {entry.days.map((day) => (
          <JournalRow
            key={day.date}
            label={
              <time dateTime={day.date}>
                {format.dateTime(utcDay(day.date), {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                  timeZone: 'UTC',
                })}
              </time>
            }
            cityIds={day.cityIds}
            cities={cities}
          />
        ))}
        {entry.sometime.length > 0 && (
          <JournalRow
            label={t('sometime', { month: sometime })}
            cityIds={entry.sometime}
            cities={cities}
          />
        )}
      </ul>
    </li>
  );
}

interface JournalRowProps {
  label: ReactNode;
  cityIds: number[];
  cities: ReadonlyMap<number, StatsCity>;
}

/** A day, or the "sometime" of a month or year, with its cities, each once and its count. */
function JournalRow({ label, cityIds, cities }: JournalRowProps) {
  const counts = new Map<number, number>();
  for (const cityId of cityIds) counts.set(cityId, (counts.get(cityId) ?? 0) + 1);
  return (
    <li className="grid grid-cols-[7rem_minmax(0,1fr)] gap-3 sm:grid-cols-[8rem_minmax(0,1fr)]">
      <span className="text-sm text-muted-foreground tabular-nums">{label}</span>
      <span className="flex flex-wrap gap-x-4 gap-y-1">
        {[...counts].map(([cityId, count]) => {
          const city = cities.get(cityId);
          return (
            city && (
              <span key={cityId} className="inline-flex min-w-0 items-baseline gap-1">
                <CityLink city={city} />
                {count > 1 && (
                  <span className="text-sm text-muted-foreground tabular-nums">×{count}</span>
                )}
              </span>
            )
          );
        })}
      </span>
    </li>
  );
}
