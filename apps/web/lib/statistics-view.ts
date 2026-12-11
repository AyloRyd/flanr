import type { TripCalendar } from '@flanr/shared';

/** The flag of a country as an emoji, from its ISO 3166-1 alpha-2 code. */
export function flagEmoji(countryCode: string): string {
  const regionalIndicatorA = 0x1f1e6;
  return [...countryCode.toUpperCase()]
    .map((letter) => String.fromCodePoint(regionalIndicatorA + letter.charCodeAt(0) - 65))
    .join('');
}

export type CalendarDayVisits = TripCalendar['days'][number];

/** The days of one month with visits, newest first. */
export interface MonthOfVisits {
  /** YYYY-MM. */
  month: string;
  days: CalendarDayVisits[];
  visits: number;
}

/** The days of the calendar grouped by month, newest month and day first. */
export function monthsOfVisits(days: CalendarDayVisits[]): MonthOfVisits[] {
  const months = new Map<string, MonthOfVisits>();
  for (const day of [...days].sort((a, b) => (a.date < b.date ? 1 : -1))) {
    const key = day.date.slice(0, 7);
    const month = months.get(key) ?? { month: key, days: [], visits: 0 };
    month.days.push(day);
    month.visits += day.cityIds.length;
    months.set(key, month);
  }
  return [...months.values()];
}

/** The day with the most different cities; the latest of several. Null without days. */
export function busiestDay(days: CalendarDayVisits[]): CalendarDayVisits | null {
  let best: CalendarDayVisits | null = null;
  for (const day of days) {
    const cities = new Set(day.cityIds).size;
    if (!best || cities >= new Set(best.cityIds).size) best = day;
  }
  return best && new Set(best.cityIds).size > 1 ? best : null;
}
