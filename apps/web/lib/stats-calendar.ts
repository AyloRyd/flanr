import { dayCount, monthsFrom, type Month, type Period } from './stats-period';

/** A year of the trip calendar, from its first day shown to its last. */
export interface CalendarYear {
  year: number;
  from: string;
  to: string;
}

/**
 * How the trip calendar shows a period (FR-STAT-003): a short period as the grids of its
 * months, oldest first, and a longer one as a row of weeks per year, newest first.
 */
export type CalendarLayout =
  { kind: 'months'; months: Month[] } | { kind: 'years'; years: CalendarYear[] };

/** A period of up to this many days shows as month grids: two whole months fit. */
const monthGridDays = 62;

const later = (a: string, b: string) => (a > b ? a : b);
const earlier = (a: string, b: string) => (a < b ? a : b);

/**
 * The calendar of a period, or of all time without one. Years before the calendar starts are
 * left out: none of their days could show a visit. Null when the period ends before it starts.
 */
export function calendarLayout(
  period: Period,
  calendarFrom: string,
  today: string,
): CalendarLayout | null {
  if (period && period.to < calendarFrom) return null;
  if (period && dayCount(period) <= monthGridDays) {
    return { kind: 'months', months: monthsFrom(period.from.slice(0, 7), period.to.slice(0, 7)) };
  }
  const from = later(period?.from ?? '', `${calendarFrom.slice(0, 4)}-01-01`);
  const to = period?.to ?? `${today.slice(0, 4)}-12-31`;
  const years: CalendarYear[] = [];
  for (let year = Number(to.slice(0, 4)); year >= Number(from.slice(0, 4)); year -= 1) {
    years.push({ year, from: later(from, `${year}-01-01`), to: earlier(to, `${year}-12-31`) });
  }
  return years.length > 0 ? { kind: 'years', years } : null;
}
