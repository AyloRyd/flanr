import { lastDayOfMonth, type UserStats } from '@flanr/shared';
import { addMonths, monthsFrom, type Month, type Period } from './stats-period';

/** A month of the history ruler with its visits that have a day or a month. */
export interface RulerMonth {
  month: Month;
  visits: number;
}

/** A year of the ruler: where its months are, and its visits that have only the year. */
export interface RulerYear {
  year: number;
  /** The index of its first month on the ruler. */
  start: number;
  /** How many of its months are on the ruler. */
  span: number;
  yearOnly: number;
}

/** Every dated visit of the user, month by month, to choose a period from (FR-STAT-007). */
export interface HistoryRuler {
  months: RulerMonth[];
  years: RulerYear[];
  /** The most visits in one month, at least 1: a bar of this many fills the ruler's height. */
  peak: number;
  /** Which month names fit under the bars: every one, the first of each quarter, or none. */
  monthLabels: 'every' | 'quarters' | 'none';
}

/** The ruler shows at least a year, so that a short history still reads as months. */
const minimumMonths = 12;

const earliest = (months: Month[]) =>
  months.reduce((first, month) => (month < first ? month : first));
const latest = (months: Month[]) => months.reduce((last, month) => (month > last ? month : last));

/**
 * The ruler from the user's first dated visit to the current month. A visit with only a year
 * puts the whole year on it.
 */
export function historyRuler(history: UserStats['history'], today: string): HistoryRuler {
  const firstMonth = history.months[0]?.month;
  const firstYear = history.years[0]?.year;
  const last = latest([today.slice(0, 7), ...history.months.map(({ month }) => month)]);
  const first = earliest([
    addMonths(last, 1 - minimumMonths),
    ...(firstMonth ? [firstMonth] : []),
    ...(firstYear === undefined ? [] : [`${firstYear}-01`]),
  ]);

  const visits = new Map(history.months.map((entry) => [entry.month, entry.visits]));
  const months = monthsFrom(first, last).map((month) => ({
    month,
    visits: visits.get(month) ?? 0,
  }));
  const yearOnly = new Map(history.years.map((entry) => [entry.year, entry.visits]));
  const years: RulerYear[] = [];
  months.forEach(({ month }, index) => {
    const year = Number(month.slice(0, 4));
    const current = years.at(-1);
    if (current?.year === year) current.span += 1;
    else years.push({ year, start: index, span: 1, yearOnly: yearOnly.get(year) ?? 0 });
  });

  return {
    months,
    years,
    peak: Math.max(1, ...months.map((month) => month.visits)),
    monthLabels: months.length <= 36 ? 'every' : months.length <= 72 ? 'quarters' : 'none',
  };
}

/** The share of the ruler's height that a month's bar fills: a sliver at least for one visit. */
export function barHeight(visits: number, peak: number): number {
  return visits === 0 ? 0 : Math.max(0.1, visits / peak);
}

/**
 * Whether a month lies in a period: wholly, in part (a period of days that starts or ends inside
 * it), or not. Every month lies in all time.
 */
export function monthInPeriod(month: Month, period: Period): 'whole' | 'part' | 'none' {
  if (!period) return 'whole';
  const first = `${month}-01`;
  const last = lastDayOfMonth(first);
  if (last < period.from || first > period.to) return 'none';
  return first >= period.from && last <= period.to ? 'whole' : 'part';
}
