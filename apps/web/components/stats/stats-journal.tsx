'use client';

import type { StatsCity, UserStats } from '@flanr/shared';
import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useFormatter, useTranslations } from 'next-intl';
import { useId, useMemo, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { flagEmoji } from '@/lib/flag';
import { entryVisits, journalEntries, type JournalEntry } from '@/lib/stats-journal';
import { monthsPeriod, yearPeriod } from '@/lib/stats-period';
import { cn } from '@/lib/utils';
import { useStatsNavigation } from './stats-navigation';
import { useMonthLabel, usePeriodLabel, utcDay } from './use-period-label';

/** How many months the journal lists before the button for all of them. */
const shownEntries = 12;

/**
 * The period's dated visits month by month, the latest first (FR-STAT-007). Each month folds
 * open to a timeline of its days and their cities; the latest starts open. The visits that have
 * only the month or the year are "sometime" in it.
 */
export function StatsJournal({ stats }: { stats: UserStats }) {
  const t = useTranslations('stats.journal');
  const entries = useMemo(() => journalEntries(stats), [stats]);
  const cities = useMemo(
    () => new Map(stats.cities.map((city) => [city.cityId, city])),
    [stats.cities],
  );
  const [open, setOpen] = useState<ReadonlySet<string>>(
    () => new Set(entries.slice(0, 1).map((entry) => entry.key)),
  );
  const [all, setAll] = useState(false);
  const dated = entries.reduce((sum, entry) => sum + entryVisits(entry), 0);
  // Only all time counts the undated visits (BR-012).
  const undated = stats.totals.visits - dated;
  if (entries.length === 0 && undated === 0) return null;
  const shown = all ? entries : entries.slice(0, shownEntries);

  const toggle = (key: string) =>
    setOpen((current) => {
      const next = new Set(current);
      if (!next.delete(key)) next.add(key);
      return next;
    });

  return (
    <section aria-labelledby="stats-journal" className="flex max-w-3xl flex-col gap-4">
      <h2 id="stats-journal" className="text-xl font-semibold tracking-tight">
        {t('title')}
      </h2>
      {shown.length > 0 && (
        <ol className="flex flex-col border-b border-foreground/10">
          {shown.map((entry) => (
            <JournalMonth
              key={entry.key}
              entry={entry}
              cities={cities}
              open={open.has(entry.key)}
              onToggle={() => toggle(entry.key)}
            />
          ))}
        </ol>
      )}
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

interface JournalMonthProps {
  entry: JournalEntry;
  cities: ReadonlyMap<number, StatsCity>;
  open: boolean;
  onToggle: () => void;
}

/** A month of the journal, or the visits of a year that have only the year. */
function JournalMonth({ entry, cities, open, onToggle }: JournalMonthProps) {
  const t = useTranslations('stats.journal');
  const format = useFormatter();
  const monthLabel = useMonthLabel();
  const periodLabel = usePeriodLabel();
  const { go } = useStatsNavigation();
  const panel = useId();
  // A key of four digits is a year: the visits that have only the year.
  const isYear = entry.key.length === 4;
  const period = isYear ? yearPeriod(Number(entry.key)) : monthsPeriod(entry.key, entry.key);
  const visits = entryVisits(entry);
  const sometime = isYear
    ? entry.key
    : format.dateTime(utcDay(`${entry.key}-01`), { month: 'long', timeZone: 'UTC' });

  return (
    <li className="border-t border-foreground/10">
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panel}
          onClick={onToggle}
          className="group flex w-full items-center gap-3 rounded-sm py-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ChevronRight
            aria-hidden
            className={cn(
              'size-4 shrink-0 text-muted-foreground group-hover:text-foreground motion-safe:transition-transform',
              open && 'rotate-90',
            )}
          />
          <span className="font-semibold group-hover:underline group-hover:underline-offset-4">
            {isYear ? entry.key : monthLabel(entry.key)}
          </span>
          <span className="ml-auto text-sm text-muted-foreground tabular-nums">
            {entry.days.length > 0
              ? t('facts', { days: entry.days.length, visits })
              : t('visits', { count: visits })}
          </span>
        </button>
      </h3>
      <div id={panel} hidden={!open} className="pb-4">
        <ol className="ml-2 border-l border-foreground/15 pl-6">
          {entry.days.map((day) => (
            <JournalDay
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
            <JournalDay
              label={t('sometime', { month: sometime })}
              cityIds={entry.sometime}
              cities={cities}
            />
          )}
        </ol>
        <button
          type="button"
          onClick={() => go(period)}
          className="mt-2 ml-8 rounded-sm text-sm text-muted-foreground underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring"
        >
          {t('showMonth', { month: periodLabel(period) })}
        </button>
      </div>
    </li>
  );
}

interface JournalDayProps {
  label: ReactNode;
  cityIds: number[];
  cities: ReadonlyMap<number, StatsCity>;
}

/** A day on the timeline, or the "sometime" of a month or year, with its cities. */
function JournalDay({ label, cityIds, cities }: JournalDayProps) {
  const t = useTranslations('stats.journal');
  const counts = new Map<number, number>();
  for (const cityId of cityIds) counts.set(cityId, (counts.get(cityId) ?? 0) + 1);

  return (
    <li className="relative flex flex-col gap-1.5 py-2 sm:flex-row sm:items-start sm:gap-4">
      {/* The day's dot on the line of the timeline. */}
      <span
        aria-hidden
        className="absolute top-4 -left-[1.78125rem] size-2 rounded-full bg-visits-3 ring-4 ring-background"
      />
      <span className="shrink-0 pt-0.5 text-sm text-muted-foreground tabular-nums sm:w-32">
        {label}
      </span>
      <span className="flex min-w-0 flex-1 flex-wrap gap-1.5">
        {[...counts].map(([cityId, count]) => {
          const city = cities.get(cityId);
          return city && <CityChip key={cityId} city={city} count={count} />;
        })}
      </span>
      {counts.size > 1 && (
        <span className="hidden shrink-0 pt-1 text-xs text-muted-foreground sm:block">
          {t('cities', { count: counts.size })}
        </span>
      )}
    </li>
  );
}

/** A city of a day, leading to it on the map, with how often it was visited that day. */
function CityChip({ city, count }: { city: StatsCity; count: number }) {
  return (
    <Link
      href={`/map/cities/${city.cityId}`}
      className="inline-flex max-w-full min-w-0 items-center gap-1.5 rounded-md border border-foreground/15 px-2 py-0.5 text-sm outline-none hover:border-foreground/35 hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span aria-hidden className="shrink-0">
        {flagEmoji(city.countryCode)}
      </span>
      <span className="truncate">{city.name}</span>
      {count > 1 && (
        <span className="shrink-0 text-xs text-muted-foreground tabular-nums">×{count}</span>
      )}
    </Link>
  );
}
