'use client';

import type { StatsPeriod, UserStats } from '@flanr/shared';
import { useFormatter, useTranslations } from 'next-intl';
import { monthsPeriod } from '@/lib/stats-period';
import { useStatsNavigation } from './stats-navigation';
import { useMonthLabel, usePeriodLabel, utcDay } from './use-period-label';

interface RecordItem {
  key: string;
  label: string;
  value: string;
  detail: string;
  /** The day, the days or the month of the record, which it opens as the period. */
  period: StatsPeriod;
}

/** The period's records (FR-STAT-007), each a way into its own day, days or month. */
export function StatsRecords({ records }: { records: UserStats['records'] }) {
  const t = useTranslations('stats.records');
  const format = useFormatter();
  const periodLabel = usePeriodLabel();
  const monthLabel = useMonthLabel();
  const { go } = useStatsNavigation();
  const day = (date: string) =>
    format.dateTime(utcDay(date), { dateStyle: 'medium', timeZone: 'UTC' });

  const items: RecordItem[] = [];
  if (records.busiestDay) {
    const { date, cities, days } = records.busiestDay;
    items.push({
      key: 'day',
      label: t('busiestDay'),
      value: t('busiestDayValue', { count: cities }),
      detail: days > 1 ? t('busiestDayTies', { date: day(date), count: days }) : day(date),
      period: { from: date, to: date },
    });
  }
  if (records.longestStreak) {
    const { from, to, days } = records.longestStreak;
    items.push({
      key: 'streak',
      label: t('longestStreak'),
      value: t('streakValue', { count: days }),
      detail: periodLabel({ from, to }),
      period: { from, to },
    });
  }
  if (records.busiestMonth) {
    const { month, visits } = records.busiestMonth;
    items.push({
      key: 'month',
      label: t('busiestMonth'),
      value: t('busiestMonthValue', { count: visits }),
      detail: monthLabel(month),
      period: monthsPeriod(month, month),
    });
  }
  if (items.length === 0) return null;

  return (
    <section aria-labelledby="stats-records" className="flex flex-col gap-5">
      <h2 id="stats-records" className="text-xl font-semibold tracking-tight">
        {t('title')}
      </h2>
      <ul className="grid gap-x-8 gap-y-6 sm:grid-cols-3">
        {items.map((item) => (
          <li key={item.key}>
            <button
              type="button"
              title={t('show', { period: periodLabel(item.period) })}
              onClick={() => go(item.period)}
              className="group flex w-full flex-col items-start gap-1 border-t border-foreground/15 pt-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
            >
              <span className="text-sm text-muted-foreground">{item.label}</span>
              <span className="text-3xl font-bold tracking-tight">{item.value}</span>
              <span className="text-sm text-muted-foreground underline-offset-4 group-hover:text-foreground group-hover:underline">
                {item.detail}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
