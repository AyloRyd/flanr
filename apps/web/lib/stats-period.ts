import { lastDayOfMonth, parseVisitDate, type StatsPeriod } from '@flanr/shared';

/**
 * The period of the statistics page (FR-STAT-007): from its first day to its last, as
 * YYYY-MM-DD; null for all time. The page keeps it in its URL in the shortest form that says it:
 * `?from=2024&to=2026` for whole years, `?from=2026-03&to=2026-05` for whole months, and days
 * otherwise.
 */
export type Period = StatsPeriod | null;

/** A month as YYYY-MM. */
export type Month = string;

/** The first or the last day of a period's end written as YYYY, YYYY-MM or YYYY-MM-DD. */
function endDay(value: string, end: 'first' | 'last'): string | null {
  const parsed = parseVisitDate(value);
  if (!parsed || end === 'first' || parsed.precision === 'day') return parsed?.start ?? null;
  return parsed.precision === 'month'
    ? lastDayOfMonth(parsed.start)
    : `${parsed.start.slice(0, 4)}-12-31`;
}

const single = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

/** The period of the page's query string; all time without one, or with one that is no period. */
export function periodFromSearch(params: {
  from?: string | string[] | undefined;
  to?: string | string[] | undefined;
}): Period {
  const fromValue = single(params.from);
  const toValue = single(params.to);
  if (!fromValue || !toValue) return null;
  const from = endDay(fromValue, 'first');
  const to = endDay(toValue, 'last');
  return from && to && from <= to ? { from, to } : null;
}

/** The query string of a period, empty for all time. */
export function periodSearch(period: Period): string {
  if (!period) return '';
  const cut = isWholeYears(period) ? 4 : isWholeMonths(period) ? 7 : 10;
  return `?from=${period.from.slice(0, cut)}&to=${period.to.slice(0, cut)}`;
}

/** Whether a period starts on the first day of a month and ends on the last day of one. */
export function isWholeMonths(period: StatsPeriod): boolean {
  return period.from.endsWith('-01') && period.to === lastDayOfMonth(period.to);
}

/** Whether a period runs from the first of January to the end of December. */
export function isWholeYears(period: StatsPeriod): boolean {
  return period.from.endsWith('-01-01') && period.to.endsWith('-12-31');
}

/** The month `count` months after `month`; before it for a negative count. */
export function addMonths(month: Month, count: number): Month {
  const [year = 0, number = 1] = month.split('-').map(Number);
  const index = year * 12 + number - 1 + count;
  return `${Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, '0')}`;
}

/** How many months there are from `from` to `to`, both counted. */
export function monthCount(from: Month, to: Month): number {
  const [fromYear = 0, fromMonth = 1] = from.split('-').map(Number);
  const [toYear = 0, toMonth = 1] = to.split('-').map(Number);
  return (toYear - fromYear) * 12 + toMonth - fromMonth + 1;
}

/** The months from `from` to `to`, both included. */
export function monthsFrom(from: Month, to: Month): Month[] {
  return Array.from({ length: Math.max(0, monthCount(from, to)) }, (_, index) =>
    addMonths(from, index),
  );
}

/** The period from the first day of one month to the last day of another. */
export function monthsPeriod(from: Month, to: Month): StatsPeriod {
  const [first, last] = from <= to ? [from, to] : [to, from];
  return { from: `${first}-01`, to: lastDayOfMonth(`${last}-01`) };
}

/** A whole year as a period. */
export function yearPeriod(year: number): StatsPeriod {
  return { from: `${year}-01-01`, to: `${year}-12-31` };
}

const dayMs = 24 * 60 * 60 * 1000;
const dayNumber = (day: string) => Date.parse(`${day}T00:00:00Z`) / dayMs;
const dayOf = (number: number) => new Date(number * dayMs).toISOString().slice(0, 10);

/**
 * The period of the same length right before or after a period: the month before a month, the
 * year before a year, the three years before three years, and so on for any number of months or
 * days.
 */
export function stepPeriod(period: StatsPeriod, direction: -1 | 1): StatsPeriod {
  if (isWholeMonths(period)) {
    const from = period.from.slice(0, 7);
    const to = period.to.slice(0, 7);
    const shift = monthCount(from, to) * direction;
    return monthsPeriod(addMonths(from, shift), addMonths(to, shift));
  }
  const shift = dayCount(period) * direction;
  return { from: dayOf(dayNumber(period.from) + shift), to: dayOf(dayNumber(period.to) + shift) };
}

/** How many days a period has, both ends counted. */
export function dayCount(period: StatsPeriod): number {
  return dayNumber(period.to) - dayNumber(period.from) + 1;
}
