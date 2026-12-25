import { useFormatter, useTranslations } from 'next-intl';
import { isWholeMonths, isWholeYears, type Month, type Period } from '@/lib/stats-period';

/** A calendar day as a date at its midnight in UTC, which the formatter is told to use. */
export const utcDay = (day: string) => new Date(`${day}T00:00:00Z`);

/**
 * The name of a period, as short as it can say it: "All time", "2026", "2024 – 2026",
 * "May 2026", "March – May 2026" or "May 10 – June 2, 2026".
 */
export function usePeriodLabel(): (period: Period) => string {
  const t = useTranslations('stats.period');
  const format = useFormatter();
  return (period) => {
    if (!period) return t('allTime');
    const parts = isWholeYears(period)
      ? ({ year: 'numeric' } as const)
      : isWholeMonths(period)
        ? ({ month: 'long', year: 'numeric' } as const)
        : ({ day: 'numeric', month: 'long', year: 'numeric' } as const);
    const range = format.dateTimeRange(utcDay(period.from), utcDay(period.to), {
      ...parts,
      timeZone: 'UTC',
    });
    // Node puts thin spaces around the dash of a range and browsers plain ones; plain spaces
    // everywhere keep the page the server renders the same as the one the browser hydrates.
    return range.replace(/\s/g, ' ');
  };
}

/** The name of a month: "May 2026". */
export function useMonthLabel(): (month: Month) => string {
  const format = useFormatter();
  return (month) =>
    format.dateTime(utcDay(`${month}-01`), { month: 'long', year: 'numeric', timeZone: 'UTC' });
}
